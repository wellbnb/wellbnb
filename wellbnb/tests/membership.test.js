const test = require("node:test");
const assert = require("node:assert/strict");
const {
  createHandler,
  getConfig,
  handler,
  hasSubscription,
} = require("../netlify/functions/membership");

function mockStripe(customers, subscriptions) {
  return {
    customers: {
      async *list() {
        yield* customers;
      },
    },
    subscriptions: {
      async *list({ customer, status }) {
        assert.equal(status, "active");
        yield* subscriptions[customer] || [];
      },
    },
  };
}

test("recognizes an active subscription to an allowed plan among multiple customers", async () => {
  const stripe = mockStripe([{ id: "one" }, { id: "two" }], {
    one: [{ items: { data: [{ price: { id: "unrelated" } }] } }],
    two: [{ items: { data: [{ price: { id: "paid-plan" } }] } }],
  });
  assert.equal(await hasSubscription(stripe, "member@example.test", ["paid-plan"]), true);
});

test("does not grant access for an unrelated subscription", async () => {
  const stripe = mockStripe([{ id: "one" }], {
    one: [{ items: { data: [{ price: { id: "other-plan" } }] } }],
  });
  assert.equal(await hasSubscription(stripe, "member@example.test", ["paid-plan"]), false);
});

test("fails closed when the test service is not configured", async () => {
  const response = await handler({ httpMethod: "POST", headers: {}, body: "{}" });
  assert.equal(response.statusCode, 503);
});

test("accepts live configuration only with a live key and HTTPS site URL", () => {
  const config = {
    PAYWALL_MODE: "live",
    STRIPE_LIVE_SECRET_KEY: "sk_live_private",
    STRIPE_LIVE_PRICE_MINDFUL: "price_mindful",
    STRIPE_LIVE_PRICE_HOLISTIC: "price_holistic",
    STRIPE_LIVE_PRICE_LONGEVITY: "price_longevity",
    SUPABASE_URL: "https://example.supabase.co",
    SUPABASE_PUBLISHABLE_KEY: "publishable",
    PAYWALL_LIVE_SITE_URL: "https://mywellbnb.com",
  };
  assert.equal(getConfig(config).mode, "live");
  assert.equal(getConfig({ ...config, STRIPE_LIVE_SECRET_KEY: "sk_test_private" }), null);
  assert.equal(getConfig({ ...config, PAYWALL_LIVE_SITE_URL: "http://mywellbnb.com" }), null);
});

test("keeps the existing local test configuration compatible", () => {
  const config = getConfig({
    STRIPE_TEST_SECRET_KEY: "sk_test_private",
    STRIPE_TEST_PRICE_MINDFUL: "mindful",
    STRIPE_TEST_PRICE_HOLISTIC: "holistic",
    STRIPE_TEST_PRICE_LONGEVITY: "longevity",
    SUPABASE_URL: "https://example.supabase.co",
    SUPABASE_PUBLISHABLE_KEY: "publishable",
    PAYWALL_TEST_SITE_URL: "http://localhost:8889",
  });
  assert.equal(config.mode, "test");
  assert.equal(config.site.origin, "http://localhost:8889");
});

test("creates live checkout only for a valid monthly price and verified user", async () => {
  const env = {
    PAYWALL_MODE: "live",
    STRIPE_LIVE_SECRET_KEY: "sk_live_private",
    STRIPE_LIVE_PRICE_MINDFUL: "price_mindful",
    STRIPE_LIVE_PRICE_HOLISTIC: "price_holistic",
    STRIPE_LIVE_PRICE_LONGEVITY: "price_longevity",
    SUPABASE_URL: "https://example.supabase.co",
    SUPABASE_PUBLISHABLE_KEY: "publishable",
    PAYWALL_LIVE_SITE_URL: "https://mywellbnb.com",
  };
  let checkoutOptions;
  const stripe = {
    customers: { async *list() {} },
    subscriptions: { async *list() {} },
    prices: {
      async retrieve(id) {
        return {
          id,
          active: true,
          livemode: true,
          currency: "usd",
          unit_amount: 900,
          recurring: { interval: "month", interval_count: 1 },
        };
      },
    },
    checkout: {
      sessions: {
        async create(options) {
          checkoutOptions = options;
          return { url: "https://checkout.stripe.com/session" };
        },
      },
    },
  };
  class MockStripe {
    constructor(key) {
      assert.equal(key, env.STRIPE_LIVE_SECRET_KEY);
      return stripe;
    }
  }
  const liveHandler = createHandler({
    env,
    Stripe: MockStripe,
    createClient: () => ({
      auth: {
        async getUser(token) {
          assert.equal(token, "valid-token");
          return {
            data: {
              user: {
                id: "supabase-user",
                email: "member@example.test",
                email_confirmed_at: "verified",
              },
            },
            error: null,
          };
        },
      },
    }),
  });
  const response = await liveHandler({
    httpMethod: "POST",
    headers: { authorization: "Bearer valid-token" },
    body: JSON.stringify({ action: "checkout", plan: "mindful" }),
  });
  assert.equal(response.statusCode, 200);
  assert.equal(JSON.parse(response.body).url, "https://checkout.stripe.com/session");
  assert.equal(checkoutOptions.mode, "subscription");
  assert.equal(checkoutOptions.customer_email, "member@example.test");
  assert.equal(checkoutOptions.line_items[0].price, "price_mindful");
  assert.equal(checkoutOptions.success_url, "https://mywellbnb.com/membership?checkout=success");
});

test("rejects a live checkout price that does not match the advertised plan", async () => {
  const env = {
    PAYWALL_MODE: "live",
    STRIPE_LIVE_SECRET_KEY: "sk_live_private",
    STRIPE_LIVE_PRICE_MINDFUL: "price_mindful",
    STRIPE_LIVE_PRICE_HOLISTIC: "price_holistic",
    STRIPE_LIVE_PRICE_LONGEVITY: "price_longevity",
    SUPABASE_URL: "https://example.supabase.co",
    SUPABASE_PUBLISHABLE_KEY: "publishable",
    PAYWALL_LIVE_SITE_URL: "https://mywellbnb.com",
  };
  const stripe = {
    customers: { async *list() {} },
    subscriptions: { async *list() {} },
    prices: {
      async retrieve(id) {
        return {
          id,
          active: true,
          livemode: false,
          currency: "usd",
          unit_amount: 900,
          recurring: { interval: "month", interval_count: 1 },
        };
      },
    },
  };
  class MockStripe {
    constructor() {
      return stripe;
    }
  }
  const liveHandler = createHandler({
    env,
    Stripe: MockStripe,
    createClient: () => ({
      auth: {
        async getUser() {
          return {
            data: {
              user: { id: "user", email: "member@example.test", email_confirmed_at: "verified" },
            },
            error: null,
          };
        },
      },
    }),
  });
  const response = await liveHandler({
    httpMethod: "POST",
    headers: { authorization: "Bearer valid-token" },
    body: JSON.stringify({ action: "checkout", plan: "mindful" }),
  });
  assert.equal(response.statusCode, 503);
  assert.match(JSON.parse(response.body).error, /isn’t available/);
});

test("creates a Stripe customer portal session for an active member", async () => {
  const env = {
    PAYWALL_MODE: "live",
    STRIPE_LIVE_SECRET_KEY: "sk_live_private",
    STRIPE_LIVE_PRICE_MINDFUL: "price_mindful",
    STRIPE_LIVE_PRICE_HOLISTIC: "price_holistic",
    STRIPE_LIVE_PRICE_LONGEVITY: "price_longevity",
    SUPABASE_URL: "https://example.supabase.co",
    SUPABASE_PUBLISHABLE_KEY: "publishable",
    PAYWALL_LIVE_SITE_URL: "https://mywellbnb.com",
  };
  let portalOptions;
  const stripe = {
    customers: {
      async *list() {
        yield { id: "cus_member" };
      },
    },
    subscriptions: {
      async *list() {
        yield { items: { data: [{ price: { id: "price_mindful" } }] } };
      },
    },
    billingPortal: {
      sessions: {
        async create(options) {
          portalOptions = options;
          return { url: "https://billing.stripe.com/session" };
        },
      },
    },
  };
  class MockStripe {
    constructor() {
      return stripe;
    }
  }
  const liveHandler = createHandler({
    env,
    Stripe: MockStripe,
    createClient: () => ({
      auth: {
        async getUser() {
          return {
            data: {
              user: { id: "user", email: "member@example.test", email_confirmed_at: "verified" },
            },
            error: null,
          };
        },
      },
    }),
  });
  const response = await liveHandler({
    httpMethod: "POST",
    headers: { authorization: "Bearer valid-token" },
    body: JSON.stringify({ action: "portal" }),
  });
  assert.equal(response.statusCode, 200);
  assert.equal(portalOptions.customer, "cus_member");
  assert.equal(portalOptions.return_url, "https://mywellbnb.com/membership");
});
