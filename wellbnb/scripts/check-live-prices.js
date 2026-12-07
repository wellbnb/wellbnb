const Stripe = require("stripe");
const { checkPrices } = require("./check-test-prices");

async function main() {
  const key = process.env.STRIPE_LIVE_SECRET_KEY;
  if (!/^(sk|rk)_live_/.test(key || "")) {
    console.error("A Stripe live key is missing. Do not share the key.");
    process.exitCode = 1;
    return;
  }

  const results = await checkPrices(new Stripe(key), process.env, "live");
  for (const result of results) {
    console.log(`${result.name}: ${result.error || "OK"}`);
  }
  if (results.some((result) => result.error)) process.exitCode = 1;
}

if (require.main === module) main().catch(() => {
  console.error("Could not check Stripe. Do not share your secret key.");
  process.exitCode = 1;
});
