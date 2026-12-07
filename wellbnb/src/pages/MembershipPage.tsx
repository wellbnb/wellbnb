import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { membershipRequest, supabase } from "../membership";
import "./MembershipPage.css";

const plans = [
  { id: "mindful", name: "Mindful", price: "$9", discount: "10% off bookings and trainings" },
  { id: "holistic", name: "Holistic", price: "$19", discount: "15% off bookings and trainings" },
  { id: "longevity", name: "Longevity", price: "$29", discount: "25% off bookings and trainings" },
];

export default function MembershipPage() {
  const [params] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [accountEmail, setAccountEmail] = useState<string | null>(null);
  const [membershipActive, setMembershipActive] = useState(false);
  const [membershipLoading, setMembershipLoading] = useState(false);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [checkoutPlan, setCheckoutPlan] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState("");

  useEffect(() => {
    if (!supabase) {
      setStatus("Membership sign-in is not configured.");
      setSessionLoading(false);
      return;
    }
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) setStatus("Unable to load your session. Please try again.");
      else {
        setToken(data.session?.access_token ?? null);
        setAccountEmail(data.session?.user.email ?? null);
      }
      setSessionLoading(false);
    }).catch((error) => {
      console.error("Unable to load membership session", error);
      setStatus("Unable to load your session. Please try again.");
      setSessionLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setToken(session?.access_token ?? null);
      setAccountEmail(session?.user.email ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!token) {
      setMembershipActive(false);
      setMembershipLoading(false);
      return;
    }

    setMembershipActive(false);
    setMembershipLoading(true);
    membershipRequest(token, "status").then((result) => {
      if (!cancelled) {
        setMembershipActive(Boolean(result.active));
        setStatus("");
      }
    }).catch((error) => {
      console.error("Unable to check membership status", error);
      if (!cancelled) setStatus("Unable to check your membership. Please try again.");
    }).finally(() => {
      if (!cancelled) setMembershipLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [token]);

  async function signIn(event: React.FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${window.location.origin}/membership` },
      });
      setStatus(error ? error.message : "Check your email for your sign-in link.");
    } catch (error) {
      console.error("Email sign-in failed", error);
      setStatus("Unable to send the sign-in link. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function signInWithPassword() {
    if (!supabase) return;
    if (!email || !password) {
      setStatus("Enter your email and password.");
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

  async function resetPassword() {
    if (!supabase) return;
    if (!email) {
      setStatus("Enter your email address first.");
      return;
    }
    setBusy(true);
    setStatus("");
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/membership?recovery=1`,
      });
      setStatus(error ? error.message : "If an account exists for that email, a reset link has been sent.");
    } catch (error) {
      console.error("Password reset request failed", error);
      setStatus("Unable to send the reset link. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function updatePassword(event: React.FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setStatus("");
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) setStatus(error.message);
      else {
        setNewPassword("");
        setStatus("Your password has been saved.");
      }
    } catch (error) {
      console.error("Password update failed", error);
      setStatus("Unable to update your password. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function checkout(plan: string) {
    if (!token) return;
    setBusy(true);
    setCheckoutPlan(plan);
    setCheckoutError("");
    setStatus("");
    try {
      const result = await membershipRequest(token, "checkout", plan);
      if (!result.url) throw new Error("Checkout could not be started.");
      window.location.assign(result.url);
    } catch (error) {
      setCheckoutError(error instanceof Error ? error.message : "Checkout could not be started.");
      setBusy(false);
    }
  }

  async function manageMembership() {
    if (!token) return;
    setBusy(true);
    setStatus("");
    try {
      const result = await membershipRequest(token, "portal");
      if (!result.url) throw new Error("Membership management could not be opened.");
      window.location.assign(result.url);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Membership management could not be opened.");
      setBusy(false);
    }
  }

  async function signOut() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    setStatus(error ? error.message : "You’ve signed out.");
  }

  return (
    <main className="membership">
      <div className="membership__container">
        <header className="membership__intro">
          <span className="membership__eyebrow">WELLNESS MEETS TRAVEL</span>
          <h1>Your journey to feeling well starts here.</h1>
          <p>Join WellBnB for wellness experiences, wherever life takes you.</p>
        </header>
        {params.get("checkout") === "success" && (
          <p className="membership__status" role="status">
            We’re confirming your payment and membership. Access will open once the payment is verified.
          </p>
        )}
        {params.get("checkout") === "cancelled" && (
          <p className="membership__status" role="status">
            Checkout was cancelled. No membership change was made.
          </p>
        )}

        {sessionLoading ? (
          <p className="membership__loading" role="status">Loading your membership…</p>
        ) : !token ? (
          <section className="membership__card membership__signin" aria-labelledby="membership-title">
            <h2 id="membership-title">Welcome to WellBnB</h2>
            <p>Sign in or create an account to choose your membership.</p>
            <form onSubmit={signIn}>
              <label htmlFor="membership-email">Email address</label>
              <input id="membership-email" type="email" autoComplete="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              <p className="membership__hint">Already a member? Use the email associated with your subscription.</p>
              <label htmlFor="membership-password">Password <span className="membership__optional">(optional)</span></label>
              <input id="membership-password" type="password" autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <button className="membership__button membership__button--primary" type="button" disabled={busy || !supabase} onClick={signInWithPassword}>Sign in with password</button>
              <div className="membership__divider"><span>or</span></div>
              <button className="membership__button membership__button--outline" type="submit" disabled={busy || !supabase}>Email me a sign-in link</button>
              <button className="membership__text-button" type="button" disabled={busy || !supabase} onClick={resetPassword}>Forgot your password?</button>
            </form>
          </section>
        ) : (
          <>
            <section className="membership__welcome">
              <div>
                <span className="membership__eyebrow">WELCOME IN</span>
                <h2>{membershipActive ? "Your membership is active." : "Choose the plan that moves you."}</h2>
                <p>Signed in{accountEmail ? ` as ${accountEmail}` : ""}.</p>
                {membershipActive && <p><Link to="/travel">Enter the site</Link>.</p>}
              </div>
              <button className="membership__text-button" type="button" disabled={busy} onClick={signOut}>Sign out</button>
            </section>
            {membershipLoading ? (
              <p className="membership__loading" role="status">Checking your membership…</p>
            ) : membershipActive ? (
              <section className="membership__card membership__password">
                <h2>Manage your membership</h2>
                <p>Update your payment details or cancel your subscription securely through Stripe.</p>
                <button className="membership__button membership__button--primary" type="button" disabled={busy} onClick={manageMembership}>Manage membership</button>
              </section>
            ) : (
            <div className="membership__plans">
              <p className="membership__billing-note">
                Memberships renew monthly until cancelled. You can cancel any time from your membership account.
              </p>
              {plans.map((plan) => (
                <article className={`membership__card membership__plan${params.get("plan") === plan.id ? " membership__plan--selected" : ""}`} key={plan.id}>
                  {params.get("plan") === plan.id && <span className="membership__selected">YOUR SELECTION</span>}
                  <h3>{plan.name}</h3>
                  <p className="membership__price">{plan.price}<span> / month</span></p>
                  <p>{plan.discount}</p>
                  <p>Access to WellBnB yoga, fitness, and wellness videos.</p>
                  <button className="membership__button membership__button--primary" type="button" disabled={busy} onClick={() => checkout(plan.id)}>
                    {busy && checkoutPlan === plan.id ? "Opening checkout…" : `Choose ${plan.name}`}
                  </button>
                  {checkoutPlan === plan.id && checkoutError && (
                    <p className="membership__checkout-error" role="alert">{checkoutError}</p>
                  )}
                </article>
              ))}
            </div>
            )}
            <section className="membership__card membership__password">
              <h2>Set or change your password</h2>
              <p>Use a password for your next sign-in, or continue with email links.</p>
              <form onSubmit={updatePassword}>
                <label htmlFor="new-password">New password</label>
                <input id="new-password" type="password" autoComplete="new-password" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                <button className="membership__button membership__button--outline" type="submit" disabled={busy}>Save password</button>
              </form>
            </section>
          </>
        )}
        {status && <p className="membership__status" role="status">{status}</p>}
      </div>
    </main>
  );
}
