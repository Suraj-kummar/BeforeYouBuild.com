/**
 * src/lib/checkout.ts
 *
 * TanStack Start server functions for Stripe checkout.
 * These are the entry points called by client components.
 */

import { createClient } from "@supabase/supabase-js";
import { createServerFn } from "@tanstack/react-start";
import { createCheckoutSession, handleStripeWebhook } from "./stripe";

function getAuthedUserClient(accessToken: string) {
  const url = process.env.VITE_SUPABASE_URL ?? process.env.SUPABASE_URL;
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY ?? process.env.SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error("Supabase is not configured on the server.");
  }

  return createClient(url, anonKey, {
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}

// ── Start Checkout Session ────────────────────────────────────────────────────

export const startCheckout = createServerFn({ method: "POST" })
  .inputValidator(
    (data: { accessToken: string; plan: "pro" | "startup" }) => data
  )
  .handler(async ({ data }) => {
    if (!data.accessToken) {
      throw new Error("Authentication required to start checkout.");
    }

    const supabase = getAuthedUserClient(data.accessToken);
    const { data: userData, error } = await supabase.auth.getUser(data.accessToken);
    if (error || !userData.user) {
      throw new Error("Invalid or expired session. Please sign in again.");
    }

    // origin must be reconstructed on server — use env (Netlify sets URL automatically)
    const origin =
      process.env.APP_URL ??
      process.env.VITE_APP_URL ??
      process.env.URL ??
      "http://localhost:8080";

    return createCheckoutSession({
      userId: userData.user.id,
      email: userData.user.email ?? "",
      plan: data.plan,
      origin,
    });
  });

// ── Stripe Webhook Handler ────────────────────────────────────────────────────

export const processWebhook = createServerFn({ method: "POST" })
  .inputValidator((data: { body: string; signature: string }) => data)
  .handler(async ({ data }) => {
    return handleStripeWebhook(data.body, data.signature);
  });
