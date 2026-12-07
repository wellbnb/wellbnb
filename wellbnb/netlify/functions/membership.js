const Stripe = require("stripe");
const { createClient } = require("@supabase/supabase-js");

async function hasSubscription(stripe, email, prices) {
  for await (const customer of stripe.customers.list({ email, limit: 100 })) {
    for await (const subscription of stripe.subscriptions.list({
      customer: customer.id,
      status: "active",
      limit: 100,
    })) {
      if (subscription.items.data.some((item) => prices.includes(item.price.id))) {
        return true;
      }
    }
  }
  return false;
}

function reply(statusCode, body) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    body: JSON.stringify(body),
  };
}

exports.hasSubscription = hasSubscription;
exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return reply(405, { error: "Method not allowed." });

  const { STRIPE_TEST_SECRET_KEY, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, PAYWALL_TEST_SITE_URL } = process.env;
  const prices = {
    mindful: process.env.STRIPE_TEST_PRICE_MINDFUL,
    holistic: process.env.STRIPE_TEST_PRICE_HOLISTIC,
    longevity: process.env.STRIPE_TEST_PRICE_LONGEVITY,
  };
  if (!/^(sk|rk)_test_/.test(STRIPE_TEST_SECRET_KEY || "") || !SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY || !PAYWALL_TEST_SITE_URL || Object.values(prices).some((price) => !price)) {
    return reply(503, { error: "Test membership is not configured." });
  }

  const token = (event.headers.authorization || event.headers.Authorization || "").match(/^Bearer (.+)$/i)?.[1];
  if (!token) return reply(401, { error: "Please sign in first." });

  let input;
  try {
    input = JSON.parse(event.body || "");
  } catch {
    return reply(400, { error: "Invalid request." });
  }
  if (!input || !["status", "checkout"].includes(input.action)) {
    return reply(400, { error: "Invalid request." });
  }
  if (input.action === "checkout" && (typeof input.plan !== "string" || !Object.hasOwn(prices, input.plan))) {
    return reply(400, { error: "Invalid plan." });
  }

  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user?.email || !data.user.email_confirmed_at) {
      return reply(401, { error: "Please sign in with a verified email." });
    }

    const stripe = new Stripe(STRIPE_TEST_SECRET_KEY);
    const active = await hasSubscription(stripe, data.user.email, Object.values(prices));
    if (input.action === "status") return reply(200, { active });
    if (active) return reply(409, { error: "You already have an active subscription." });

    const site = new URL(PAYWALL_TEST_SITE_URL);
    if (site.protocol !== "https:" && !(site.protocol === "http:" && ["localhost", "127.0.0.1"].includes(site.hostname))) {
      throw new Error("Invalid test site URL.");
    }
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer_email: data.user.email,
      line_items: [{ price: prices[input.plan], quantity: 1 }],
      success_url: new URL("/membership?checkout=success", site).href,
      cancel_url: new URL("/membership?checkout=cancelled", site).href,
    });
    if (!session.url) throw new Error("Stripe returned no checkout URL.");
    return reply(200, { url: session.url });
  } catch (error) {
    console.error("Test membership request failed", error);
    return reply(500, { error: "Unable to process your membership request. Please try again later." });
  }
};
