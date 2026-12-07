const Stripe = require("stripe");

const plans = [
  { name: "Mindful", key: "MINDFUL", amount: 900 },
  { name: "Holistic", key: "HOLISTIC", amount: 1900 },
  { name: "Longevity", key: "LONGEVITY", amount: 2900 },
];

async function checkPrices(stripe, env, mode = "test") {
  if (!["test", "live"].includes(mode)) throw new Error("Invalid Stripe mode.");
  const results = [];
  for (const plan of plans) {
    const id = env[`STRIPE_${mode.toUpperCase()}_PRICE_${plan.key}`];
    if (!id) {
      results.push({ name: plan.name, error: "Price ID is missing." });
      continue;
    }
    try {
      const price = await stripe.prices.retrieve(id);
      if (!price.active || price.livemode !== (mode === "live") || price.currency !== "usd" ||
          price.unit_amount !== plan.amount || price.recurring?.interval !== "month" ||
          price.recurring.interval_count !== 1) {
        results.push({ name: plan.name, error: `Price is not an active ${mode} price for the expected monthly USD amount.` });
      } else {
        results.push({ name: plan.name, error: null });
      }
    } catch (error) {
      if (error.type === "StripeInvalidRequestError" && error.code === "resource_missing") {
        results.push({ name: plan.name, error: mode === "test" ? "Price not found in this sandbox." : "Price not found in this live account." });
      } else if (error.type === "StripePermissionError") {
        results.push({ name: plan.name, error: `The ${mode} key cannot read prices.` });
      } else if (error.type === "StripeAuthenticationError") {
        results.push({ name: plan.name, error: mode === "test" ? "Stripe rejected the sandbox key." : "Stripe rejected the live key." });
      } else if (error.type === "StripeConnectionError") {
        results.push({ name: plan.name, error: "Could not connect to Stripe." });
      } else if (error.type === "StripeInvalidRequestError") {
        results.push({ name: plan.name, error: "Stripe rejected the price request. Check the price ID." });
      } else if (error.type === "StripeRateLimitError") {
        results.push({ name: plan.name, error: "Stripe is rate-limiting requests. Try again later." });
      } else {
        const status = Number.isInteger(error.statusCode) ? ` (HTTP ${error.statusCode})` : "";
        results.push({ name: plan.name, error: `Could not check the price${status}.` });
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
