import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [{ title: "Privacy Policy — BeforeYouBuild" }],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SiteNav />
      <main className="mx-auto w-full max-w-3xl px-5 py-14 flex-1 space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>

        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Privacy Policy</h1>
        <p className="text-sm text-muted-foreground">
          BeforeYouBuild stores only the data needed to run your startup idea validations and
          manage your account.
        </p>

        <section className="rounded-2xl border border-border/60 bg-surface p-6 space-y-4 text-sm text-foreground/80 leading-relaxed">
          <div>
            <h2 className="font-semibold text-foreground mb-1">1. Account &amp; Auth Data</h2>
            <p>
              When you sign in via Google OAuth or email magic link through Supabase, we store your
              email address and user ID to track monthly validation limits, saved reports, and
              subscription status.
            </p>
          </div>
          <div>
            <h2 className="font-semibold text-foreground mb-1">2. Idea Submissions &amp; Reports</h2>
            <p>
              Ideas submitted to the validator are sent to the Anthropic API to generate your
              market validation report. If you are signed in, generated reports are saved to your
              account and can be deleted anytime from My Reports.
            </p>
          </div>
          <div>
            <h2 className="font-semibold text-foreground mb-1">3. Payments</h2>
            <p>
              Subscription payments are processed by Stripe. We store only your Stripe customer ID,
              subscription ID, plan tier, and billing period status—never your card details.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
