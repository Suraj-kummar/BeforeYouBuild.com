/**
 * src/routes/report.$id.tsx
 *
 * Public shareable report page — /report/abc123
 * Anyone can view this link, no login needed.
 * Free users see 3 sections. Pro users (or report owner) see all 7.
 */

import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Share2, Check, ArrowLeft, TrendingUp, Download } from "lucide-react";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { ReportContent } from "@/components/ReportContent";
import { getReportById, type SavedReportFull } from "@/lib/supabase";
import { useSubscription } from "@/hooks/useSubscription";
import type { ValidationReport } from "@/lib/validate";

export const Route = createFileRoute("/report/$id")({
  head: () => ({
    meta: [{ title: "Idea Validation Report — BeforeYouBuild" }],
  }),
  component: SharedReportPage,
});

function SharedReportPage() {
  const { id } = Route.useParams();
  const [saved, setSaved] = useState<SavedReportFull | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);
  const { isPaid } = useSubscription();

  const handleExportPDF = () => {
    window.print();
  };

  useEffect(() => {
    getReportById(id).then((data) => {
      if (!data) setNotFound(true);
      else setSaved(data);
      setLoading(false);
    });
  }, [id]);

  const shareReport = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin h-6 w-6 rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (notFound || !saved) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <SiteNav />
        <main className="flex-1 flex items-center justify-center px-5">
          <div className="text-center">
            <p className="text-4xl mb-4">🔍</p>
            <h1 className="text-2xl font-bold mb-2">Report not found</h1>
            <p className="text-muted-foreground mb-6">
              This link may have expired or been deleted.
            </p>
            <Link
              to="/app"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-emerald px-5 py-3 text-sm font-semibold text-background shadow-glow-sm hover:opacity-90"
            >
              Validate your own idea <TrendingUp className="h-4 w-4" />
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const report = saved.report as ValidationReport;

  return (
    <div className="min-h-screen flex flex-col">
      <SiteNav />
      <main className="mx-auto w-full max-w-4xl px-5 py-12 flex-1 space-y-6">
        {/* Back + actions */}
        <div className="flex items-center justify-between print:hidden">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> BeforeYouBuild
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={shareReport}
              className="inline-flex items-center gap-2 rounded-lg border border-border/60 bg-surface px-3 py-2 text-xs font-medium hover:border-primary/30 transition-colors"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Share2 className="h-3.5 w-3.5" />}
              {copied ? "Copied!" : "Share"}
            </button>
            {isPaid && (
              <button
                onClick={handleExportPDF}
                className="inline-flex items-center gap-2 rounded-lg border border-primary/40 bg-primary/10 px-3 py-2 text-xs font-medium text-primary hover:bg-primary/20 transition-colors"
              >
                <Download className="h-3.5 w-3.5" /> Export PDF
              </button>
            )}
          </div>
        </div>

        {/* Idea */}
        <div className="rounded-xl border border-border/40 bg-surface/50 px-4 py-3 text-sm text-muted-foreground">
          <span className="text-muted-foreground/50 text-xs font-medium uppercase tracking-wider mr-2">
            Idea:
          </span>
          {saved.idea}
        </div>

        <ReportContent report={report} isPaid={isPaid} />

        {/* Share banner */}
        <section className="rounded-2xl border border-border/60 bg-surface p-6 flex flex-col md:flex-row items-center justify-between gap-5 shadow-soft">
          <div>
            <h3 className="text-lg font-semibold">Validate your own idea</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Free. Takes 60 seconds. Powered by Claude AI + live web search.
            </p>
          </div>
          <Link
            to="/app"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-emerald px-5 py-2.5 text-sm font-semibold text-background shadow-glow-sm hover:opacity-90 hover:shadow-glow transition-all shrink-0"
          >
            Try it free <TrendingUp className="h-4 w-4" />
          </Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
