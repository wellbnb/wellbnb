import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { membershipRequest, paywallEnabled, supabase } from "../membership";

export default function MembershipGate({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<"loading" | "allowed" | "denied" | "error">("loading");
  const { pathname } = useLocation();
  const [verifiedPath, setVerifiedPath] = useState("");

  useEffect(() => {
    if (!paywallEnabled) {
      setStatus("allowed");
      return;
    }
    if (!supabase) {
      setStatus("error");
      return;
    }
    const client = supabase;
    let cancelled = false;
    let requestId = 0;
    setStatus("loading");
    async function check() {
      const currentRequest = ++requestId;
      const { data, error } = await client.auth.getSession();
      if (cancelled || currentRequest !== requestId) return;
      if (error) {
        setStatus("error");
      } else if (!data.session) {
        setStatus("denied");
      } else {
        try {
          const membership = await membershipRequest(data.session.access_token, "status");
          if (!cancelled && currentRequest === requestId) {
            setVerifiedPath(pathname);
            setStatus(membership.active ? "allowed" : "denied");
          }
        } catch (error) {
          console.error("Membership check failed", error);
          if (!cancelled && currentRequest === requestId) setStatus("error");
        }
      }
    }
    check();
    const { data } = client.auth.onAuthStateChange(() => {
      requestId++;
      setStatus("loading");
      setTimeout(check, 0);
    });
    return () => {
      cancelled = true;
      data.subscription.unsubscribe();
    };
  }, [pathname]);

  if (!paywallEnabled || (status === "allowed" && verifiedPath === pathname)) return <>{children}</>;
  return (
    <main style={{ background: "#251529", color: "white", minHeight: "100vh", padding: 32 }}>
      {(status === "loading" || (status === "allowed" && verifiedPath !== pathname)) && <p>Checking your membership...</p>}
      {status === "error" && <p>We couldn’t verify your membership. Please try again later.</p>}
      {status === "denied" && (
        <>
          <h1>Members only</h1>
          <p>Sign in with the email used for your paid membership.</p>
          <Link to="/membership" style={{ color: "#e0b3ff" }}>Sign in or subscribe</Link>
        </>
      )}
    </main>
  );
}
