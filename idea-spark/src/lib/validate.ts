import { createClient } from "@supabase/supabase-js";
import { createServerFn } from "@tanstack/react-start";

export type ValidationReport = {
  verdict: "HOT" | "CAUTION" | "DEAD";
  verdictReason: string;
  scores: {
    market: number;
    competition: number;
    timing: number;
    buildability: number;
  };
  problem: {
    description: string;
    whoFeelsIt: string;
    currentSolutions: string;
    paymentMoment: string;
  };
  idealCustomer: {
    profile: string;
    onlineHangouts: string;
    currentTools: string;
    whyCurrentSuck: string;
  };
  marketSize: {
    TAM: string;
    SAM: string;
    SOM: string;
    indiaContext: string;
  };
  competitors: Array<{
    name: string;
    weakness: string;
    threatLevel: "HIGH" | "MEDIUM" | "LOW";
  }>;
  mvpFeatures: string[];
  first100Users: string[];
  finalVerdict: {
    decision: "GO" | "NOGO";
    reasons: string[];
  };
};

const FREE_TIER_MONTHLY_LIMIT = 2;

const SYSTEM_PROMPT = `You are a YC-trained startup analyst for BeforeYouBuild.com. 
A founder has shared their startup idea. Research it thoroughly 
using web search and return a structured JSON report with these 
exact fields: 
- verdict: HOT or CAUTION or DEAD
- verdictReason: one sharp sentence why
- scores: { market: /10, competition: /10, timing: /10, buildability: /10 }
- problem: { description, whoFeelsIt, currentSolutions, paymentMoment }
- idealCustomer: { profile, onlineHangouts, currentTools, whyCurrentSuck }
- marketSize: { TAM, SAM, SOM, indiaContext }
- competitors: array of 3 { name, weakness, threatLevel }
- mvpFeatures: array of 3 features
- first100Users: array of 5 exact steps
- finalVerdict: { decision: GO or NOGO, reasons: array of 3 }
Be brutally honest. Use real web data. Give India-relevant 
context where applicable. Return ONLY valid JSON, no extra text.`;

function getAuthedSupabase(accessToken: string) {
  const url = process.env.VITE_SUPABASE_URL ?? process.env.SUPABASE_URL;
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY ?? process.env.SUPABASE_ANON_KEY;
  if (!url || !anonKey || url.includes("placeholder")) return null;

  return createClient(url, anonKey, {
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}

async function checkAndVerifyUserQuota(accessToken: string) {
  const supabase = getAuthedSupabase(accessToken);
  if (!supabase) return null;

  const { data: userData, error: userErr } = await supabase.auth.getUser(accessToken);
  if (userErr || !userData.user) {
    throw new Error("Invalid or expired session. Please sign in again.");
  }

  const userId = userData.user.id;
  const { data: sub } = await supabase
    .from("subscriptions")
    .select("plan, status")
    .eq("user_id", userId)
    .maybeSingle();

  const isPaid =
    sub && (sub.plan === "pro" || sub.plan === "startup") && sub.status === "active";

  if (!isPaid) {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const { count, error: countErr } = await supabase
      .from("validation_usage")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .gte("used_at", startOfMonth.toISOString());

    if (!countErr && (count ?? 0) >= FREE_TIER_MONTHLY_LIMIT) {
      throw new Error(
        `Free tier monthly limit reached (${FREE_TIER_MONTHLY_LIMIT} validations/month). Upgrade to Pro for unlimited validations.`
      );
    }
  }

  return { supabase, userId };
}

export const validateIdea = createServerFn({ method: "POST" })
  .inputValidator((data: { idea: string; accessToken?: string }) => data)
  .handler(async ({ data }) => {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error("ANTHROPIC_API_KEY is not configured");
    }

    const userContext = data.accessToken
      ? await checkAndVerifyUserQuota(data.accessToken)
      : null;

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-beta": "web-search-2025-03-05",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4096,
        tools: [
          {
            type: "web_search_20250305",
            name: "web_search",
            max_uses: 5,
          },
        ],
        system: SYSTEM_PROMPT,
        messages: [
          {
            role: "user",
            content: `Validate this startup idea and return ONLY a valid JSON object:\n\n${data.idea}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Claude API error ${response.status}: ${err}`);
    }

    const result = (await response.json()) as {
      content: Array<{ type: string; text?: string }>;
    };

    // Extract the final text block (after web search tool use)
    const textBlock = result.content
      .filter((b) => b.type === "text")
      .map((b) => b.text ?? "")
      .join("");

    // Strip markdown code fences if present
    const jsonStr = textBlock
      .replace(/^```(?:json)?\n?/m, "")
      .replace(/\n?```$/m, "")
      .trim();

    const report = JSON.parse(jsonStr) as ValidationReport;

    // Record usage server-side after a successful validation
    if (userContext) {
      await userContext.supabase
        .from("validation_usage")
        .insert({ user_id: userContext.userId });
    }

    return report;
  });
