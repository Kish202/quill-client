import { useState } from "react";
import { Download, FileDown, Building2, FileText, Loader2, Check } from "lucide-react";

import { cn } from "@/lib/utils";
import { useCompanies } from "@/lib/companies";
import { getFilings } from "@/lib/api";
import { companyName } from "@/lib/format";

function csvEscape(v: string) {
  return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}
function toCsv(headers: string[], rows: (string | number)[][]) {
  return [headers, ...rows]
    .map((r) => r.map((c) => csvEscape(String(c ?? ""))).join(","))
    .join("\n");
}
function download(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

type ActionState = "idle" | "loading" | "done";

export default function ExportsPage() {
  const { data: companies = [] } = useCompanies();
  const [done, setDone] = useState<string | null>(null);
  const [loading, setLoading] = useState<string | null>(null);

  const flash = (key: string) => {
    setDone(key);
    setTimeout(() => setDone((d) => (d === key ? null : d)), 2000);
  };
  const stateOf = (key: string): ActionState =>
    loading === key ? "loading" : done === key ? "done" : "idle";

  /* --------------------------------- CSV --------------------------------- */

  const exportCompanies = () => {
    const csv = toCsv(
      ["Name", "Ticker", "CIK", "SIC", "Line of business", "Exchange", "State", "City"],
      companies.map((c) => [
        companyName(c.name),
        c.ticker,
        c.cik,
        c.sic,
        c.sicDescription,
        c.exchange,
        c.state,
        c.city,
      ])
    );
    download("quill-companies.csv", csv);
    flash("companies");
  };

  const exportFilings = async () => {
    setLoading("filings");
    try {
      const data = await getFilings({ forms: "8-K,10-K,10-Q,DEF 14A,S-1,S-3,424B5" });
      const csv = toCsv(
        ["Company", "Ticker", "Form", "Filed", "CIK", "Accession", "Document URL"],
        (data.rows || []).map((r) => [
          companyName(r.company),
          r.ticker,
          r.form,
          r.filedAt,
          r.cik,
          r.accessionNoDash,
          r.documentUrl,
        ])
      );
      download("quill-recent-filings.csv", csv);
      flash("filings");
    } catch {
      /* ignore */
    } finally {
      setLoading(null);
    }
  };

  /* --------------------------------- PDF --------------------------------- */

  const exportCompaniesPdf = async () => {
    setLoading("companies-pdf");
    try {
      const { downloadCompaniesPdf } = await import("@/lib/pdf");
      await downloadCompaniesPdf(companies, {
        title: "Insurance Companies",
        subtitle: `Company index — ${companies.length} carriers`,
        filename: "quill-companies.pdf",
      });
      flash("companies-pdf");
    } finally {
      setLoading(null);
    }
  };

  const exportFilingsPdf = async () => {
    setLoading("filings-pdf");
    try {
      const data = await getFilings({ forms: "8-K,10-K,10-Q,DEF 14A,S-1,S-3,424B5" });
      const { downloadFilingsPdf } = await import("@/lib/pdf");
      await downloadFilingsPdf(data.rows || [], {
        title: "Recent Insurance Filings",
        subtitle: `${(data.rows || []).length} filings from EDGAR`,
        filename: "quill-recent-filings.pdf",
      });
      flash("filings-pdf");
    } catch {
      /* ignore */
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="mx-auto max-w-[820px] px-4 py-6 sm:px-6">
      <h1 className="text-xl font-semibold tracking-tight">Exports</h1>
      <p className="mt-1 text-sm text-foreground/55">
        Download Quill data as CSV for analysis, or as a formatted PDF report.
      </p>

      <div className="mt-6 space-y-4">
        <ExportCard
          icon={Building2}
          title="Insurance companies"
          desc={`All ${companies.length} tracked insurers with CIK, ticker, SIC, exchange, and headquarters.`}
          onCsv={exportCompanies}
          csvState={stateOf("companies")}
          onPdf={exportCompaniesPdf}
          pdfState={stateOf("companies-pdf")}
        />
        <ExportCard
          icon={FileText}
          title="Recent filings"
          desc="The latest key filings across the insurance universe, pulled live from EDGAR."
          onCsv={exportFilings}
          csvState={stateOf("filings")}
          onPdf={exportFilingsPdf}
          pdfState={stateOf("filings-pdf")}
        />
      </div>
    </div>
  );
}

function ExportCard({
  icon: Icon,
  title,
  desc,
  onCsv,
  csvState,
  onPdf,
  pdfState,
}: {
  icon: typeof Building2;
  title: string;
  desc: string;
  onCsv: () => void;
  csvState: ActionState;
  onPdf: () => void;
  pdfState: ActionState;
}) {
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-xl border border-line bg-card p-4">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-canvas">
        <Icon className="size-5 text-foreground/60" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="font-medium">{title}</h2>
        <p className="mt-0.5 text-sm leading-relaxed text-foreground/55">{desc}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <ActionButton variant="outline" icon={FileDown} label="PDF" onClick={onPdf} state={pdfState} />
        <ActionButton variant="solid" icon={Download} label="CSV" onClick={onCsv} state={csvState} />
      </div>
    </div>
  );
}

function ActionButton({
  variant,
  icon: Icon,
  label,
  onClick,
  state,
}: {
  variant: "solid" | "outline";
  icon: typeof Download;
  label: string;
  onClick: () => void;
  state: ActionState;
}) {
  const solid = variant === "solid";
  return (
    <button
      onClick={onClick}
      disabled={state === "loading"}
      className={cn(
        "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition disabled:opacity-60",
        solid
          ? "bg-foreground text-background hover:bg-foreground/90"
          : "border border-line bg-card hover:bg-canvas"
      )}
    >
      {state === "loading" ? (
        <Loader2 className="size-4 animate-spin" />
      ) : state === "done" ? (
        <Check className="size-4" />
      ) : (
        <Icon className="size-4" />
      )}
      {state === "done" ? "Done" : label}
    </button>
  );
}
