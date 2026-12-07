const Stripe = require("stripe");
const { createClient } = require("@supabase/supabase-js");

const expectedPrices = {
  mindful: 900,
  holistic: 1900,
  longevity: 2900,
};

async function findCustomer(stripe, email, prices) {
  let existingCustomer = null;
  for await (const customer of stripe.customers.list({ email, limit: 100 })) {
    existingCustomer ||= customer;
    for await (const subscription of stripe.subscriptions.list({
      customer: customer.id,
      status: "active",
      limit: 100,
    })) {
      if (subscription.items.data.some((item) => prices.includes(item.price.id))) {
        return { customer, active: true };
      }
    }
  }
  return { customer: existingCustomer, active: false };
}

async function hasSubscription(stripe, email, prices) {
  return (await findCustomer(stripe, email, prices)).active;
}

function reply(statusCode, body) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
    body: JSON.stringify(body),
  };
}

function getConfig(env) {
  const mode = env.PAYWALL_MODE || (env.STRIPE_TEST_SECRET_KEY ? "test" : null);
  if (!["test", "live"].includes(mode)) return null;

  const suffix = mode.toUpperCase();
  const secretKey = env[`STRIPE_${suffix}_SECRET_KEY`];
  const prices = Object.fromEntries(
    Object.keys(expectedPrices).map((plan) => [
      plan,
      env[`STRIPE_${suffix}_PRICE_${plan.toUpperCase()}`],
    ])
  );
  const siteUrl =
    env[`PAYWALL_${suffix}_SITE_URL`] ||
    (mode === "test" ? env.PAYWALL_TEST_SITE_URL : null) ||
    env.PAYWALL_SITE_URL;

  if (
    !new RegExp(`^(sk|rk)_${mode}_`).test(secretKey || "") ||
    !env.SUPABASE_URL ||
    !env.SUPABASE_PUBLISHABLE_KEY ||
    !siteUrl ||
    Object.values(prices).some((price) => !price)
  ) {
    return null;
  }

  let site;
  try {
    site = new URL(siteUrl);
  } catch {
    return null;
  }
  const localhost =
    mode === "test" && ["localhost", "127.0.0.1"].includes(site.hostname);
  if (site.protocol !== "https:" && !(localhost && site.protocol === "http:")) {
    return null;
  }

  return {
    mode,
    secretKey,
    prices,
    site,
    supabaseUrl: env.SUPABASE_URL,
    supabaseKey: env.SUPABASE_PUBLISHABLE_KEY,
  };
}

function createHandler(dependencies = {}) {
  const StripeClient = dependencies.Stripe || Stripe;
  const makeSupabaseClient = dependencies.createClient || createClient;
  const env = dependencies.env || process.env;

  return async (event) => {
    if (event.httpMethod !== "POST") {
      return reply(405, { error: "Method not allowed." });
    }
    const config = getConfig(env);
    if (!config) return reply(503, { error: "Membership is not configured." });

    const headers = event.headers || {};
    const token = (headers.authorization || headers.Authorization || "").match(
      /^Bearer (.+)$/i
    )?.[1];
    if (!token) return reply(401, { error: "Please sign in first." });

    let input;
    try {
      input = JSON.parse(event.body || "");
    } catch {
      return reply(400, { error: "Invalid request." });
    }
    if (
      !input ||
      !["status", "checkout", "portal"].includes(input.action) ||
      (input.action === "checkout" &&
        (typeof input.plan !== "string" ||
          !Object.hasOwn(config.prices, input.plan)))
    ) {
      return reply(400, {
        error: input?.action === "checkout" ? "Invalid plan." : "Invalid request.",
      });
    }

    try {
      const supabase = makeSupabaseClient(
        config.supabaseUrl,
        config.supabaseKey,
        { auth: { persistSession: false, autoRefreshToken: false } }
      );
      const { data, error } = await supabase.auth.getUser(token);
      if (error || !data.user?.email || !data.user.email_confirmed_at) {
        return reply(401, { error: "Please sign in with a verified email." });
      }

      const stripe = new StripeClient(config.secretKey);
      const member = await findCustomer(
        stripe,
        data.user.email,
        Object.values(config.prices)
      );
      if (input.action === "status") {
        return reply(200, { active: member.active });
      }
      if (input.action === "portal") {
        if (!member.active || !member.customer) {
          return reply(409, { error: "No active membership was found." });
        }
        const session = await stripe.billingPortal.sessions.create({
          customer: member.customer.id,
          return_url: new URL("/membership", config.site).href,
        });
        if (!session.url) throw new Error("Stripe returned no portal URL.");
        return reply(200, { url: session.url });
      }
      if (member.active) {
        return reply(409, {
          error: "You already have an active subscription.",
        });
      }

      let price;
      try {
        price = await stripe.prices.retrieve(config.prices[input.plan]);
      } catch (error) {
        if (error.type === "StripeInvalidRequestError") {
          return reply(503, {
            error: "This membership plan isn’t available right now.",
          });
        }
        throw error;
      }
      if (
        !price.active ||
        price.livemode !== (config.mode === "live") ||
        price.currency !== "usd" ||
        price.unit_amount !== expectedPrices[input.plan] ||
        price.recurring?.interval !== "month" ||
        price.recurring.interval_count !== 1
      ) {
        return reply(503, {
          error: "This membership plan isn’t available right now.",
        });
      }

      const sessionOptions = {
        mode: "subscription",
        line_items: [{ price: price.id, quantity: 1 }],
        success_url: new URL("/membership?checkout=success", config.site).href,
        cancel_url: new URL("/membership?checkout=cancelled", config.site).href,
        subscription_data: { metadata: { supabase_user_id: data.user.id } },
      };
      if (member.customer) {
        sessionOptions.customer = member.customer.id;
      } else {
        sessionOptions.customer_email = data.user.email;
      }
      const session = await stripe.checkout.sessions.create(sessionOptions);
      if (!session.url) throw new Error("Stripe returned no checkout URL.");
      return reply(200, { url: session.url });
    } catch (error) {
      console.error("Membership request failed", error);
      return reply(500, {
        error: "Unable to process your membership request. Please try again later.",
      });
    }
  };
}

exports.findCustomer = findCustomer;
exports.hasSubscription = hasSubscription;
exports.getConfig = getConfig;
exports.createHandler = createHandler;
exports.handler = createHandler();
