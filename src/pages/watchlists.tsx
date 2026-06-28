import { useState } from "react";
import { Link } from "react-router-dom";
import { Star, Bookmark, ArrowRight, Download } from "lucide-react";

import { cn } from "@/lib/utils";
import { sicLabel, useCompanyMap, useCompanies } from "@/lib/companies";
import type { InsuranceCompany } from "@/lib/companies";
import { sicTone } from "@/lib/badges";
import { companyName, titleCase } from "@/lib/format";
import { useWatchlist } from "@/lib/use-watchlist";

export default function WatchlistsPage() {
  const { ciks, ready, toggle } = useWatchlist();
  const map = useCompanyMap();
  const { isLoading } = useCompanies();

  const loading = !ready || isLoading;

  const companies = ciks
    .map((cik) => map.get(cik.padStart(10, "0")))
    .filter(Boolean) as InsuranceCompany[];

  const [downloading, setDownloading] = useState(false);
  const onDownloadPdf = async () => {
    setDownloading(true);
    try {
      const { downloadCompaniesPdf } = await import("@/lib/pdf");
      await downloadCompaniesPdf(companies, {
        title: "My Watchlist",
        subtitle: `${companies.length} tracked carriers`,
        filename: "quill-watchlist.pdf",
      });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-6 sm:px-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Watchlists</h1>
          <p className="mt-1 text-sm text-foreground/55">
            Companies you&apos;re tracking. Star any carrier to add it here.
          </p>
        </div>
        {!loading && companies.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              onClick={onDownloadPdf}
              disabled={downloading}
              className="flex items-center gap-2 rounded-lg border border-line bg-card px-3 py-2 text-sm font-medium transition hover:bg-canvas disabled:opacity-60"
            >
              <Download className="size-4" />
              {downloading ? "Preparing…" : "PDF"}
            </button>
            <button
              onClick={() => companies.forEach((c) => toggle(c.cik))}
              className="rounded-lg border border-line bg-card px-3 py-2 text-sm font-medium transition hover:bg-canvas"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="mt-20 flex flex-col items-center justify-center text-center text-sm text-foreground/55">
          Loading your watchlist…
        </div>
      ) : companies.length === 0 ? (
        <div className="mt-20 flex flex-col items-center justify-center text-center">
          <div className="flex size-16 items-center justify-center rounded-2xl border border-line bg-canvas">
            <Bookmark className="size-7 text-foreground/45" />
          </div>
          <p className="mt-5 text-base font-medium">No tracked companies yet</p>
          <p className="mt-1.5 max-w-md text-sm leading-relaxed text-foreground/55">
            Browse insurance carriers and tap the star to start a watchlist.
          </p>
          <Link
            to="/companies"
            className="mt-5 flex items-center gap-2 rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background transition hover:bg-foreground/90"
          >
            Browse companies
            <ArrowRight className="size-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-5 overflow-hidden rounded-xl border border-line">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-canvas">
                <tr className="text-left text-xs font-medium uppercase tracking-wide text-foreground/45">
                  <th className="px-4 py-2.5 font-medium">Company</th>
                  <th className="px-4 py-2.5 font-medium">Line of business</th>
                  <th className="hidden px-4 py-2.5 font-medium md:table-cell">
                    Headquarters
                  </th>
                  <th className="px-4 py-2.5 font-medium">Exchange</th>
                  <th className="w-10 px-4 py-2.5"></th>
                </tr>
              </thead>
              <tbody>
                {companies.map((c) => (
                  <tr
                    key={c.cik}
                    className="border-t border-line transition hover:bg-canvas"
                  >
                    <td className="px-4 py-2.5">
                      <Link
                        to={`/companies/${c.cik}`}
                        className="flex items-center gap-3"
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-canvas text-[0.7rem] font-semibold text-foreground/70 ring-1 ring-line">
                          {c.ticker.slice(0, 3)}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-medium">
                            {companyName(c.name)}
                          </span>
                          <span className="block text-xs text-foreground/50">
                            {c.ticker} · CIK {c.cik}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={cn(
                          "inline-flex rounded-md px-2 py-0.5 text-xs font-medium",
                          sicTone(c.sic)
                        )}
                      >
                        {sicLabel(c.sic)}
                      </span>
                    </td>
                    <td className="hidden px-4 py-2.5 text-foreground/65 md:table-cell">
                      {titleCase(c.city)}
                      {c.state ? `, ${c.state}` : ""}
                    </td>
                    <td className="px-4 py-2.5 text-foreground/65">
                      {c.exchange || "—"}
                    </td>
                    <td className="px-4 py-2.5">
                      <button
                        onClick={() => toggle(c.cik)}
                        title="Remove from watchlist"
                        aria-label="Remove from watchlist"
                        className="flex size-7 items-center justify-center rounded-md text-foreground/35 transition hover:bg-line/60 hover:text-foreground"
                      >
                        <Star className="size-4 fill-lime text-lime-active" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
