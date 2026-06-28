import { useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Search, FileText } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Filing } from "@/lib/api";
import { formLabel, formTone } from "@/lib/forms";
import { formatDate, formatBytes, companyName } from "@/lib/format";

export type FilingRow = Filing & {
  cik?: string;
  companyName?: string;
};

export function FilingsTable({
  filings,
  showCompany = false,
}: {
  filings: FilingRow[];
  showCompany?: boolean;
}) {
  const [form, setForm] = useState("all");
  const [q, setQ] = useState("");

  const formChips = useMemo(() => {
    const counts = new Map<string, number>();
    for (const f of filings) counts.set(f.form, (counts.get(f.form) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [filings]);

  const rows = useMemo(() => {
    const query = q.trim().toLowerCase();
    return filings.filter((f) => {
      if (form !== "all" && f.form !== form) return false;
      if (
        query &&
        !f.form.toLowerCase().includes(query) &&
        !f.primaryDocDescription.toLowerCase().includes(query) &&
        !(f.companyName || "").toLowerCase().includes(query)
      )
        return false;
      return true;
    });
  }, [filings, form, q]);

  return (
    <div>
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2 pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <Chip active={form === "all"} onClick={() => setForm("all")}>
            All ({filings.length})
          </Chip>
          {formChips.map(([f, n]) => (
            <Chip key={f} active={form === f} onClick={() => setForm(f)}>
              {f} ({n})
            </Chip>
          ))}
        </div>
        <div className="relative ml-auto w-full sm:w-56">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-foreground/40" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter filings…"
            className="h-8 w-full rounded-lg border border-line bg-card pl-9 pr-3 text-sm outline-none transition placeholder:text-foreground/45 focus:border-ink/30 focus:ring-2 focus:ring-ink/5"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-canvas">
            <tr className="text-left text-xs font-medium uppercase tracking-wide text-foreground/45">
              <th className="px-4 py-2.5 font-medium">Form</th>
              {showCompany && <th className="px-4 py-2.5 font-medium">Company</th>}
              <th className="px-4 py-2.5 font-medium">Description</th>
              <th className="px-4 py-2.5 font-medium">Filed</th>
              <th className="hidden px-4 py-2.5 font-medium md:table-cell">Period</th>
              <th className="hidden px-4 py-2.5 font-medium lg:table-cell">Size</th>
              <th className="w-10 px-4 py-2.5"></th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={showCompany ? 7 : 6}
                  className="px-4 py-12 text-center text-sm text-foreground/55"
                >
                  No filings match.
                </td>
              </tr>
            ) : (
              rows.map((f, i) => (
                <tr
                  key={f.accessionNumber + i}
                  className="border-t border-line transition hover:bg-canvas"
                >
                  <td className="px-4 py-2.5">
                    <span
                      className={cn(
                        "inline-flex rounded-md px-2 py-0.5 text-xs font-semibold",
                        formTone(f.form)
                      )}
                    >
                      {f.form}
                    </span>
                  </td>
                  {showCompany && (
                    <td className="px-4 py-2.5">
                      {f.cik ? (
                        <Link
                          to={`/companies/${f.cik}`}
                          className="font-medium text-foreground hover:underline"
                        >
                          {companyName(f.companyName)}
                        </Link>
                      ) : (
                        companyName(f.companyName)
                      )}
                    </td>
                  )}
                  <td className="px-4 py-2.5 text-foreground/75">
                    {f.primaryDocDescription || formLabel(f.form)}
                  </td>
                  <td className="px-4 py-2.5 text-foreground/65">
                    {formatDate(f.filingDate)}
                  </td>
                  <td className="hidden px-4 py-2.5 text-foreground/65 md:table-cell">
                    {f.reportDate ? formatDate(f.reportDate) : "—"}
                  </td>
                  <td className="hidden px-4 py-2.5 text-foreground/55 lg:table-cell">
                    {formatBytes(f.size)}
                  </td>
                  <td className="px-4 py-2.5">
                    <a
                      href={f.documentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex size-7 items-center justify-center rounded-md text-foreground/45 transition hover:bg-line/60 hover:text-foreground"
                      aria-label="Open filing on SEC.gov"
                    >
                      <ExternalLink className="size-4" />
                    </a>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="mt-2 flex items-center gap-1.5 text-xs text-foreground/45">
        <FileText className="size-3.5" />
        Documents open on SEC.gov EDGAR. Showing {rows.length} of {filings.length} filings.
      </p>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1 text-xs font-medium transition",
        active
          ? "border-ink bg-foreground text-background"
          : "border-line bg-card text-foreground/70 hover:bg-canvas"
      )}
    >
      {children}
    </button>
  );
}
