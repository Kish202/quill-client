import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Building2,
  FileText,
  BookText,
  Bookmark,
  ArrowUpRight,
  ArrowRight,
  Search,
  GitCompare,
} from "lucide-react";

import { sicLabel } from "@/lib/companies";
import { sicTone } from "@/lib/badges";
import { formTone } from "@/lib/forms";
import { companyName, formatDate, relativeDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { getHome } from "@/lib/api";
import { WatchlistStat } from "@/components/home/watchlist-stat";

const plays = [
  { title: "Browse carriers", desc: "Explore 83 insurance companies by line of business and state.", icon: Building2, href: "/companies", tint: "bg-[#e8eef7] text-[#3d5570]" },
  { title: "Track a company", desc: "Add a carrier to a watchlist and get alerted on every new filing.", icon: Bookmark, href: "/watchlists", tint: "bg-[#eef6e2] text-[#5f7a2e]" },
  { title: "Search 10-Ks", desc: "Full-text search across annual reports, risk factors, and MD&A.", icon: Search, href: "/search", tint: "bg-[#f6eee2] text-[#8a5a2e]" },
  { title: "Compare financials", desc: "Line up revenue, net income, and assets from XBRL data.", icon: GitCompare, href: "/financials", tint: "bg-[#f3e8f7] text-[#7a3d70]" },
];

export default function HomePage() {
  const { user } = useAuth();
  const first = (user?.name || "").split(/[\s._-]+/)[0];
  const greetName = first
    ? first.charAt(0).toUpperCase() + first.slice(1).toLowerCase()
    : "";

  const { data, isLoading } = useQuery({ queryKey: ["home"], queryFn: getHome });

  const fmt = (n: number) => (n >= 10000 ? "10,000+" : n.toLocaleString());
  const stats = [
    { label: "Insurance companies tracked", value: data ? String(data.companies) : null, icon: Building2 },
    { label: "Filings this week", value: data ? fmt(data.filingsThisWeek) : null, icon: FileText },
    { label: "8-K reports (30d)", value: data ? fmt(data.eightK30d) : null, icon: BookText },
  ];
  const recent = data?.recent ?? [];

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-[1.75rem]">
            Welcome{greetName ? `, ${greetName}` : " back"} <span className="font-normal">👋</span>
          </h1>
          <p className="mt-1 text-sm text-foreground/55">
            Here&apos;s what&apos;s new across insurance filings on EDGAR.
          </p>
        </div>
      </div>

      {/* KPI cards */}
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-line bg-card p-4 transition hover:border-foreground/40"
          >
            <span className="flex size-9 items-center justify-center rounded-lg bg-canvas">
              <s.icon className="size-[18px] text-foreground/60" />
            </span>
            {s.value === null ? (
              <div className="mt-3 h-7 w-16 animate-pulse rounded bg-line/70" />
            ) : (
              <p className="mt-3 text-2xl font-semibold tracking-tight">{s.value}</p>
            )}
            <p className="mt-0.5 text-sm text-foreground/55">{s.label}</p>
          </div>
        ))}
        <WatchlistStat />
      </div>

      {/* Plays */}
      <h2 className="mt-9 text-sm font-semibold uppercase tracking-wide text-foreground/45">
        Jump back in
      </h2>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {plays.map((p) => (
          <Link
            key={p.title}
            to={p.href}
            className="group rounded-xl border border-line bg-card p-4 transition hover:border-foreground/40"
          >
            <span className={cn("flex size-10 items-center justify-center rounded-xl", p.tint)}>
              <p.icon className="size-5" />
            </span>
            <div className="mt-3 flex items-center justify-between">
              <h3 className="font-medium">{p.title}</h3>
              <ArrowUpRight className="size-4 text-foreground/30 transition group-hover:text-foreground/70" />
            </div>
            <p className="mt-1 text-sm leading-relaxed text-foreground/55">{p.desc}</p>
          </Link>
        ))}
      </div>

      {/* Recent filings */}
      <div className="mt-9 overflow-hidden rounded-xl border border-line bg-card">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="font-semibold">Recent insurance filings</h2>
          <Link
            to="/filings"
            className="flex items-center gap-1 text-sm font-medium text-foreground/60 transition hover:text-foreground"
          >
            View all
            <ArrowRight className="size-4" />
          </Link>
        </div>
        {isLoading ? (
          <div className="px-4 py-10 text-center text-sm text-foreground/55">
            Loading live filings…
          </div>
        ) : recent.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-foreground/55">
            Couldn&apos;t load live filings right now.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="text-left text-xs font-medium uppercase tracking-wide text-foreground/40">
                  <th className="px-4 py-2.5 font-medium">Company</th>
                  <th className="px-4 py-2.5 font-medium">Form</th>
                  <th className="hidden px-4 py-2.5 font-medium md:table-cell">Line of business</th>
                  <th className="px-4 py-2.5 font-medium">Filed</th>
                </tr>
              </thead>
              <tbody>
                {recent.slice(0, 8).map((f, i) => (
                  <tr key={f.accessionNoDash + i} className="border-t border-line transition hover:bg-canvas">
                    <td className="px-4 py-3">
                      {f.isSeed ? (
                        <Link to={`/companies/${f.cik}`} className="font-medium hover:underline">
                          {companyName(f.company)}
                        </Link>
                      ) : (
                        <span className="font-medium">{companyName(f.company)}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("inline-flex rounded-md px-2 py-0.5 text-xs font-semibold", formTone(f.form))}>
                        {f.form}
                      </span>
                    </td>
                    <td className="hidden px-4 py-3 md:table-cell">
                      {f.sic ? (
                        <span className={cn("inline-flex rounded-md px-2 py-0.5 text-xs font-medium", sicTone(f.sic))}>
                          {sicLabel(f.sic)}
                        </span>
                      ) : (
                        <span className="text-foreground/40">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-foreground/60">
                      {formatDate(f.filedAt)}
                      <span className="ml-1.5 text-xs text-foreground/40">{relativeDate(f.filedAt)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
