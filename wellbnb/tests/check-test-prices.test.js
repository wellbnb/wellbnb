const test = require("node:test");
const assert = require("node:assert/strict");
const { checkPrices } = require("../scripts/check-test-prices");

test("checks active monthly test prices and reports unavailable prices without exposing details", async () => {
  const stripe = {
    prices: {
      async retrieve(id) {
        if (id === "missing") {
          throw Object.assign(new Error("sensitive detail"), {
            type: "StripeInvalidRequestError",
            code: "resource_missing",
          });
        }
        return {
          active: true,
          livemode: false,
          currency: "usd",
          unit_amount: id === "mindful" ? 900 : 100,
          recurring: { interval: "month", interval_count: 1 },
        };
      },
    },
  };
  const results = await checkPrices(stripe, {
    STRIPE_TEST_PRICE_MINDFUL: "mindful",
    STRIPE_TEST_PRICE_HOLISTIC: "missing",
    STRIPE_TEST_PRICE_LONGEVITY: "wrong-amount",
  });
  assert.equal(results[0].error, null);
  assert.equal(results[1].error, "Price not found in this sandbox.");
  assert.match(results[2].error, /expected monthly USD amount/);
});
