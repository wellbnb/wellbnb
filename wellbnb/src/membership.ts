import { createClient } from "@supabase/supabase-js";

const mode = process.env.REACT_APP_PAYWALL_MODE;

export const paywallEnabled = mode === "test" || mode === "live";

const url = process.env.REACT_APP_SUPABASE_URL;
const key = process.env.REACT_APP_SUPABASE_PUBLISHABLE_KEY;

export const supabase =
  paywallEnabled && url && key ? createClient(url, key) : null;

export async function membershipRequest(
  token: string,
  action: "status" | "checkout" | "portal",
  plan?: string
): Promise<{ active?: boolean; url?: string }> {
  const response = await fetch("/.netlify/functions/membership", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ action, plan }),
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || "Unable to check your membership.");
  }
  return result;
}
