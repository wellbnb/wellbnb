import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { membershipRequest, supabase } from "../membership";

const plans = [
  { id: "mindful", label: "Mindful — $9/month" },
  { id: "holistic", label: "Holistic — $19/month" },
  { id: "longevity", label: "Longevity — $29/month" },
];

export default function MembershipPage() {
  const [params] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase) {
      setStatus("Membership sign-in is not configured.");
      return;
    }
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) setStatus("Unable to load your session. Please try again.");
      else setToken(data.session?.access_token ?? null);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setToken(session?.access_token ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function signIn(event: React.FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/membership` },
    });
    setStatus(error ? error.message : "Check your email for your sign-in link.");
    setBusy(false);
  }

  async function signInWithPassword() {
    if (!supabase) return;
    if (!email || !password) {
      setStatus("Enter your test account email and password.");
      return;
    }
    setBusy(true);
    setStatus("");
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setStatus(error.message);
      else setPassword("");
    } catch (error) {
      console.error("Password sign-in failed", error);
      setStatus("Unable to sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function checkout(plan: string) {
    if (!token) return;
    setBusy(true);
    setStatus("");
    try {
      const result = await membershipRequest(token, "checkout", plan);
      if (!result.url) throw new Error("Checkout could not be started.");
      window.location.assign(result.url);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Checkout could not be started.");
      setBusy(false);
    }
  }

  async function signOut() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    setStatus(error ? error.message : "You’ve signed out.");
  }

  return (
    <main style={{ background: "#251529", color: "#fff", minHeight: "100vh", padding: 32 }}>
      <div style={{ maxWidth: 600, margin: "auto" }}>
        <h1>Membership test</h1>
        <p>Use the email address associated with your subscription.</p>
        {!token ? (
          <form onSubmit={signIn}>
            <label htmlFor="membership-email">Email address</label>
            <input id="membership-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            <label htmlFor="membership-password">Test account password</label>
            <input id="membership-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" disabled={busy || !supabase} onClick={signInWithPassword}>Sign in with password</button>
            <button type="submit" disabled={busy || !supabase}>Email me a sign-in link</button>
          </form>
        ) : (
          <>
            <p>You’re signed in. If you already have a paid subscription, you can enter the site.</p>
            <p><Link to="/travel" style={{ color: "#e0b3ff" }}>Enter the site</Link></p>
            <h2>Choose a test subscription</h2>
            {plans.map((plan) => (
              <p key={plan.id}>
                <button disabled={busy} onClick={() => checkout(plan.id)}>
                  {plan.label}{params.get("plan") === plan.id ? " (selected)" : ""}
                </button>
              </p>
            ))}
            <button onClick={signOut}>Sign out</button>
          </>
        )}
        {status && <p role="status">{status}</p>}
      </div>
    </main>
  );
}
