const test = require("node:test");
const assert = require("node:assert/strict");
const { handler, hasSubscription } = require("../netlify/functions/membership");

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
