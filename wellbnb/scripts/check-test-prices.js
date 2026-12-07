const Stripe = require("stripe");

const plans = [
  { name: "Mindful", key: "STRIPE_TEST_PRICE_MINDFUL", amount: 900 },
  { name: "Holistic", key: "STRIPE_TEST_PRICE_HOLISTIC", amount: 1900 },
  { name: "Longevity", key: "STRIPE_TEST_PRICE_LONGEVITY", amount: 2900 },
];

async function checkPrices(stripe, env) {
  const results = [];
  for (const plan of plans) {
    const id = env[plan.key];
    if (!id) {
      results.push({ name: plan.name, error: "Price ID is missing." });
      continue;
    }
    try {
      const price = await stripe.prices.retrieve(id);
      if (!price.active || price.livemode || price.currency !== "usd" ||
          price.unit_amount !== plan.amount || price.recurring?.interval !== "month" ||
          price.recurring.interval_count !== 1) {
        results.push({ name: plan.name, error: "Price is not an active test price for the expected monthly USD amount." });
      } else {
        results.push({ name: plan.name, error: null });
      }
    } catch (error) {
      if (error.type === "StripeInvalidRequestError" && error.code === "resource_missing") {
        results.push({ name: plan.name, error: "Price not found in this sandbox." });
      } else if (error.type === "StripePermissionError") {
        results.push({ name: plan.name, error: "The test key cannot read prices." });
      } else {
        results.push({ name: plan.name, error: "Could not check the price. Check the sandbox key and connection." });
      }
    }
  }
  return results;
}

async function main() {
  const key = process.env.STRIPE_TEST_SECRET_KEY;
  if (!/^(sk|rk)_test_/.test(key || "")) {
    console.error("A Stripe sandbox key is missing. Do not share the key.");
    process.exitCode = 1;
    return;
  }

  const results = await checkPrices(new Stripe(key), process.env);
  for (const result of results) {
    console.log(`${result.name}: ${result.error || "OK"}`);
  }
  if (results.some((result) => result.error)) process.exitCode = 1;
}

if (require.main === module) main().catch(() => {
  console.error("Could not check Stripe. Do not share your secret key.");
  process.exitCode = 1;
});

module.exports = { checkPrices };
