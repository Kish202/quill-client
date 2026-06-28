import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";

import { sicLabel, useCompanyMap } from "@/lib/companies";
import { sicTone } from "@/lib/badges";
import { companyName, formatUsdCompact } from "@/lib/format";
import { cn } from "@/lib/utils";
import { getFinancials } from "@/lib/api";

export default function FinancialsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["financials"],
    queryFn: getFinancials,
  });
  const companyMap = useCompanyMap();

  const rows = [...(data?.rows ?? [])].sort(
    (a, b) => (b.fin?.revenue ?? 0) - (a.fin?.revenue ?? 0)
  );
  const maxRevenue = Math.max(1, ...rows.map((r) => r.fin?.revenue ?? 0));

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-6 sm:px-6">
      <h1 className="text-xl font-semibold tracking-tight">Financial Data</h1>
      <p className="mt-1 text-sm text-foreground/55">
        Headline annual metrics for major insurers, parsed live from XBRL
        company facts (latest 10-K).
      </p>

      <div className="mt-5 overflow-hidden rounded-xl border border-line">
        {isLoading ? (
          <div className="px-4 py-10 text-center text-sm text-foreground/55">
            Loading financials…
          </div>
        ) : rows.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-foreground/55">
            Couldn&apos;t load financials right now.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-canvas">
                <tr className="text-left text-xs font-medium uppercase tracking-wide text-foreground/45">
                  <th className="px-4 py-2.5 font-medium">Company</th>
                  <th className="px-4 py-2.5 text-right font-medium">Revenue</th>
                  <th className="hidden px-4 py-2.5 text-right font-medium sm:table-cell">
                    Net income
                  </th>
                  <th className="hidden px-4 py-2.5 text-right font-medium md:table-cell">
                    Total assets
                  </th>
                  <th className="hidden px-4 py-2.5 text-right font-medium lg:table-cell">
                    Equity
                  </th>
                  <th className="px-4 py-2.5 text-right font-medium">FY</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ cik, fin }) => {
                  const seed = companyMap.get(cik);
                  if (!seed) return null;
                  const pct = fin?.revenue
                    ? Math.round((fin.revenue / maxRevenue) * 100)
                    : 0;
                  return (
                    <tr
                      key={cik}
                      className="border-t border-line transition hover:bg-canvas"
                    >
                      <td className="px-4 py-2.5">
                        <Link
                          to={`/companies/${cik}`}
                          className="flex items-center gap-3"
                        >
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-canvas text-[0.7rem] font-semibold text-foreground/70 ring-1 ring-line">
                            {seed.ticker.slice(0, 3)}
                          </span>
                          <span>
                            <span className="block font-medium">
                              {companyName(seed.name)}
                            </span>
                            <span
                              className={cn(
                                "mt-0.5 inline-flex rounded-md px-1.5 py-0.5 text-[0.65rem] font-medium",
                                sicTone(seed.sic)
                              )}
                            >
                              {sicLabel(seed.sic)}
                            </span>
                          </span>
                        </Link>
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <span className="font-semibold tabular-nums">
                          {formatUsdCompact(fin?.revenue ?? undefined)}
                        </span>
                        <span className="mt-1 ml-auto block h-1 w-20 overflow-hidden rounded-full bg-line">
                          <span
                            className="block h-full rounded-full bg-chart-1"
                            style={{ width: `${pct}%` }}
                          />
                        </span>
                      </td>
                      <td className="hidden px-4 py-2.5 text-right tabular-nums text-foreground/75 sm:table-cell">
                        {formatUsdCompact(fin?.netIncome ?? undefined)}
                      </td>
                      <td className="hidden px-4 py-2.5 text-right tabular-nums text-foreground/75 md:table-cell">
                        {formatUsdCompact(fin?.assets ?? undefined)}
                      </td>
                      <td className="hidden px-4 py-2.5 text-right tabular-nums text-foreground/75 lg:table-cell">
                        {formatUsdCompact(fin?.equity ?? undefined)}
                      </td>
                      <td className="px-4 py-2.5 text-right text-foreground/55">
                        {fin?.fy ?? "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Link
        to="/companies"
        className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-foreground/60 transition hover:text-foreground"
      >
        Open a company for full filings & financials
        <ArrowRight className="size-4" />
      </Link>
    </div>
  );
}
