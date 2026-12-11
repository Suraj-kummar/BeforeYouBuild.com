import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [{ title: "Terms of Service — BeforeYouBuild" }],
  }),
  component: TermsPage,
});

function TermsPage() {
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

        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Terms of Service</h1>
        <p className="text-sm text-muted-foreground">
          Guidelines for using BeforeYouBuild.com and its AI market validation reports.
        </p>

        <section className="rounded-2xl border border-border/60 bg-surface p-6 space-y-4 text-sm text-foreground/80 leading-relaxed">
          <div>
            <h2 className="font-semibold text-foreground mb-1">1. Advisory Nature of Reports</h2>
            <p>
              Validation reports and Spark AI chat responses are AI-generated research aids. Always
              verify market figures, competitors, and customer demand directly before making
              financial or business commitments.
            </p>
          </div>
          <div>
            <h2 className="font-semibold text-foreground mb-1">2. Usage Limits &amp; Plans</h2>
            <p>
              Free accounts include 2 validations per calendar month. Paid Pro and Startup
              subscriptions renew monthly via Stripe and can be cancelled anytime.
            </p>
          </div>
          <div>
            <h2 className="font-semibold text-foreground mb-1">3. Acceptable Use</h2>
            <p>
              Do not abuse automated scraping, bypass usage limits, or submit unlawful content.
              Shared report links are publicly readable unless deleted by the report owner.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
