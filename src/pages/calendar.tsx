import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, CalendarDays } from "lucide-react";

import { cn } from "@/lib/utils";
import type { FeedRow } from "@/lib/api";
import { getFilings } from "@/lib/api";
import { formTone, formLabel } from "@/lib/forms";
import { companyName, formatDate, relativeDate } from "@/lib/format";

const CHIPS = [
  { label: "Key filings", forms: "8-K,10-K,10-Q,DEF 14A,S-1,S-3,424B5" },
  { label: "Annual & quarterly", forms: "10-K,10-Q" },
  { label: "Current 8-K", forms: "8-K" },
  { label: "All forms", forms: "" },
];

export default function CalendarPage() {
  const [forms, setForms] = useState(CHIPS[0].forms);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["calendar", forms],
    queryFn: () => getFilings({ forms: forms || undefined }),
  });

  const error = isError || Boolean(data?.error);
  const rows = data?.rows ?? [];

  // group by filing date
  const groups: { date: string; rows: FeedRow[] }[] = [];
  const idx = new Map<string, number>();
  for (const r of rows) {
    if (!idx.has(r.filedAt)) {
      idx.set(r.filedAt, groups.length);
      groups.push({ date: r.filedAt, rows: [] });
    }
    groups[idx.get(r.filedAt)!].rows.push(r);
  }

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-6 sm:px-6">
      <h1 className="text-xl font-semibold tracking-tight">Filing Calendar</h1>
      <p className="mt-1 text-sm text-foreground/55">
        Recent insurance filings organized by the day they hit EDGAR.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {CHIPS.map((c) => (
          <button
            key={c.label}
            onClick={() => setForms(c.forms)}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition",
              forms === c.forms
                ? "border-foreground bg-foreground text-background"
                : "border-line bg-card text-foreground/70 hover:bg-canvas"
            )}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-20 w-full animate-pulse rounded-xl bg-line/50"
              />
            ))}
          </div>
        ) : error ? (
          <p className="py-12 text-center text-sm text-foreground/55">
            Couldn&apos;t reach EDGAR. Try again.
          </p>
        ) : groups.length === 0 ? (
          <p className="py-12 text-center text-sm text-foreground/55">
            No filings found.
          </p>
        ) : (
          <div className="space-y-6">
            {groups.map((g) => (
              <div key={g.date} className="flex gap-4">
                {/* Date rail */}
                <div className="w-28 shrink-0 pt-1.5">
                  <div className="flex items-center gap-1.5 text-sm font-semibold">
                    <CalendarDays className="size-4 text-foreground/40" />
                    {formatDate(g.date)}
                  </div>
                  <p className="mt-0.5 pl-5.5 text-xs text-foreground/45">
                    {relativeDate(g.date)} · {g.rows.length}
                  </p>
                </div>
                {/* Filings */}
                <div className="flex-1 overflow-hidden rounded-xl border border-line">
                  {g.rows.map((r, i) => (
                    <div
                      key={r.accessionNoDash + i}
                      className={cn(
                        "flex items-center gap-3 px-4 py-2.5 transition hover:bg-canvas",
                        i > 0 && "border-t border-line"
                      )}
                    >
                      <span
                        className={cn(
                          "inline-flex shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold",
                          formTone(r.form)
                        )}
                      >
                        {r.form}
                      </span>
                      {r.isSeed ? (
                        <Link
                          to={`/companies/${r.cik}`}
                          className="font-medium hover:underline"
                        >
                          {companyName(r.company)}
                        </Link>
                      ) : (
                        <span className="font-medium text-foreground/80">
                          {companyName(r.company)}
                        </span>
                      )}
                      <span className="hidden text-sm text-foreground/55 sm:block">
                        {formLabel(r.form)}
                      </span>
                      <a
                        href={r.documentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-auto flex size-7 items-center justify-center rounded-md text-foreground/45 transition hover:bg-line/60 hover:text-foreground"
                        aria-label="Open on SEC.gov"
                      >
                        <ExternalLink className="size-4" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
