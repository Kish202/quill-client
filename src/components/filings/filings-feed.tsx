import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Search, ExternalLink, FileText, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import type { FeedRow, FilingsResponse } from "@/lib/api";
import { formTone, formLabel } from "@/lib/forms";
import { formatDate, relativeDate, companyName } from "@/lib/format";

const CHIPS: { label: string; forms: string }[] = [
  { label: "Key filings", forms: "8-K,10-K,10-Q,DEF 14A,S-1,S-3,424B5" },
  { label: "Current 8-K", forms: "8-K" },
  { label: "Annual 10-K", forms: "10-K" },
  { label: "Quarterly 10-Q", forms: "10-Q" },
  { label: "Proxy DEF 14A", forms: "DEF 14A" },
  { label: "Insider 3/4/5", forms: "3,4,5" },
  { label: "All forms", forms: "" },
];

export function FilingsFeed({
  mode,
  defaultForms,
  initialQuery,
}: {
  mode: "feed" | "search";
  defaultForms?: string;
  initialQuery?: string;
}) {
  const [q, setQ] = useState(initialQuery ?? "");
  const [debouncedQ, setDebouncedQ] = useState(initialQuery ?? "");
  const [forms, setForms] = useState(
    defaultForms ?? (mode === "feed" ? CHIPS[0].forms : "")
  );
  const [rows, setRows] = useState<FeedRow[]>([]);
  const [total, setTotal] = useState(0);
  const [from, setFrom] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reqId = useRef(0);

  // debounce the search query
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q]);

  const fetchPage = useCallback(
    async (nextFrom: number, append: boolean) => {
      // In search mode, require a query before hitting the API.
      if (mode === "search" && !debouncedQ) {
        setRows([]);
        setTotal(0);
        setError(null);
        return;
      }
      const id = ++reqId.current;
      append ? setLoadingMore(true) : setLoading(true);
      setError(null);
      try {
        const sp = new URLSearchParams();
        if (debouncedQ) sp.set("q", debouncedQ);
        if (forms) sp.set("forms", forms);
        if (nextFrom) sp.set("from", String(nextFrom));
        const res = await fetch(`/api/filings?${sp.toString()}`, {
          credentials: "include",
        });
        const data: FilingsResponse = await res.json();
        if (id !== reqId.current) return; // stale
        if (data.error) setError("Couldn't reach EDGAR. Try again.");
        setTotal(data.total ?? 0);
        setRows((prev) => (append ? [...prev, ...data.rows] : data.rows));
      } catch {
        if (id === reqId.current) setError("Couldn't reach EDGAR. Try again.");
      } finally {
        if (id === reqId.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [debouncedQ, forms, mode]
  );

  useEffect(() => {
    setFrom(0);
    fetchPage(0, false);
  }, [fetchPage]);

  const loadMore = () => {
    const next = from + 100;
    setFrom(next);
    fetchPage(next, true);
  };

  return (
    <div>
      {/* Search input (search mode only) */}
      {mode === "search" && (
        <div className="relative mb-4">
          <Search className="absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-foreground/40" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder='Search filing text — e.g. "hurricane", "reserve development", "cyber"…'
            className="h-11 w-full rounded-xl border border-line bg-card pl-11 pr-3 text-sm text-foreground outline-none transition placeholder:text-foreground/45 focus:border-ink/30 focus:ring-2 focus:ring-ink/5"
          />
        </div>
      )}

      {/* Form chips */}
      <div className="flex flex-wrap items-center gap-1.5 pb-3">
        {CHIPS.map((c) => (
          <button
            key={c.label}
            onClick={() => setForms(c.forms)}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition",
              forms === c.forms
                ? "border-ink bg-foreground text-background"
                : "border-line bg-card text-foreground/70 hover:bg-canvas"
            )}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Result count */}
      <div className="flex items-center justify-between pb-2 text-sm text-foreground/55">
        {mode === "search" && !debouncedQ ? (
          <span>Type a query to search the full text of insurance filings.</span>
        ) : loading ? (
          <span>Searching EDGAR…</span>
        ) : (
          <span>
            <span className="font-semibold text-foreground">
              {total >= 10000 ? "10,000+" : total.toLocaleString()}
            </span>{" "}
            {debouncedQ ? "matching filings" : "recent filings"}
          </span>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-canvas">
            <tr className="text-left text-xs font-medium uppercase tracking-wide text-foreground/45">
              <th className="px-4 py-2.5 font-medium">Form</th>
              <th className="px-4 py-2.5 font-medium">Company</th>
              <th className="hidden px-4 py-2.5 font-medium sm:table-cell">
                Description
              </th>
              <th className="px-4 py-2.5 font-medium">Filed</th>
              <th className="w-10 px-4 py-2.5"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(8)].map((_, i) => (
                <tr key={i} className="border-t border-line">
                  <td className="px-4 py-3" colSpan={5}>
                    <div className="h-4 w-full animate-pulse rounded bg-line/70" />
                  </td>
                </tr>
              ))
            ) : error && rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-sm text-foreground/55">
                  {error}
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-sm text-foreground/55">
                  {mode === "search" && debouncedQ
                    ? "No insurance filings match that query."
                    : "No filings found."}
                </td>
              </tr>
            ) : (
              rows.map((r, i) => (
                <tr
                  key={r.accessionNoDash + i}
                  className="border-t border-line transition hover:bg-canvas"
                >
                  <td className="px-4 py-2.5">
                    <span
                      className={cn(
                        "inline-flex rounded-md px-2 py-0.5 text-xs font-semibold",
                        formTone(r.form)
                      )}
                    >
                      {r.form}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    {r.isSeed ? (
                      <Link
                        to={`/companies/${r.cik}`}
                        className="font-medium text-foreground hover:underline"
                      >
                        {companyName(r.company)}
                      </Link>
                    ) : (
                      <span className="text-foreground/75">{companyName(r.company)}</span>
                    )}
                    {r.ticker && (
                      <span className="ml-2 text-xs text-foreground/45">{r.ticker}</span>
                    )}
                  </td>
                  <td className="hidden px-4 py-2.5 text-foreground/65 sm:table-cell">
                    {formLabel(r.form)}
                  </td>
                  <td className="px-4 py-2.5 text-foreground/65">
                    {formatDate(r.filedAt)}
                    <span className="ml-1.5 text-xs text-foreground/40">
                      {relativeDate(r.filedAt)}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <a
                      href={r.documentUrl}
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

      {/* Load more */}
      {!loading && rows.length > 0 && rows.length < total && (
        <div className="mt-4 flex flex-col items-center gap-1.5">
          {error && (
            <p className="text-xs text-foreground/55">
              EDGAR hiccuped — try loading more again.
            </p>
          )}
          <button
            onClick={loadMore}
            disabled={loadingMore}
            className="flex items-center gap-2 rounded-lg border border-line bg-card px-4 py-2 text-sm font-medium transition hover:bg-canvas disabled:opacity-60"
          >
            {loadingMore && <Loader2 className="size-4 animate-spin" />}
            Load more
          </button>
        </div>
      )}

      {rows.length > 0 && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-foreground/45">
          <FileText className="size-3.5" />
          Documents open on SEC.gov EDGAR. Showing {rows.length} of{" "}
          {total >= 10000 ? "10,000+" : total.toLocaleString()}.
        </p>
      )}
    </div>
  );
}
