import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  ExternalLink,
  Download,
  Hash,
  MapPin,
  CalendarDays,
  Landmark,
  Building2,
  Globe,
} from "lucide-react";
import { useState, type ReactNode } from "react";

import { getCompany } from "@/lib/api";
import { sicLabel } from "@/lib/companies";
import { sicTone } from "@/lib/badges";
import {
  formatDate,
  titleCase,
  formatFiscalYearEnd,
  formatUsdCompact,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import { WatchlistButton } from "@/components/companies/watchlist-button";
import { FilingsTable } from "@/components/companies/filings-table";

const bareCik = (c: string) => String(Number(c.replace(/\D/g, "")));

export default function CompanyDetailPage() {
  const { cik = "" } = useParams<{ cik: string }>();
  const padded = cik.replace(/\D/g, "").padStart(10, "0");

  const { data, isLoading, isError } = useQuery({
    queryKey: ["company", padded],
    queryFn: () => getCompany(padded),
  });
  const [downloading, setDownloading] = useState(false);

  const onDownloadPdf = async () => {
    if (!data) return;
    setDownloading(true);
    try {
      const { downloadCompanyPdf } = await import("@/lib/pdf");
      await downloadCompanyPdf(data);
    } finally {
      setDownloading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1100px] px-4 py-6 sm:px-6">
        <div className="h-5 w-28 animate-pulse rounded bg-line/70" />
        <div className="mt-4 h-44 animate-pulse rounded-2xl bg-line/40" />
        <div className="mt-6 h-64 animate-pulse rounded-xl bg-line/30" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="mx-auto max-w-[1100px] px-4 py-16 text-center sm:px-6">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-line bg-canvas">
          <Building2 className="size-6 text-foreground/40" />
        </div>
        <p className="mt-4 font-medium">Company not found</p>
        <p className="mt-1 text-sm text-foreground/55">
          We couldn&apos;t load filings for CIK {padded}.
        </p>
        <Link
          to="/companies"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-foreground/70 hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to companies
        </Link>
      </div>
    );
  }

  const { company: sub, filings, financials } = data;
  const biz = sub.address;
  const ticker = sub.tickers?.[0] || "";
  const sic = sub.sic || "";

  const kpis = [
    { label: "Total revenue", val: financials?.revenue ?? null },
    { label: "Net income", val: financials?.netIncome ?? null },
    { label: "Total assets", val: financials?.assets ?? null },
    { label: "Shareholders' equity", val: financials?.equity ?? null },
  ];
  const hasFinancials = kpis.some((k) => k.val != null);

  const counts = filings.reduce<Record<string, number>>((acc, f) => {
    acc[f.form] = (acc[f.form] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-6 sm:px-6">
      <Link
        to="/companies"
        className="inline-flex items-center gap-1.5 text-sm text-foreground/55 transition hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Companies
      </Link>

      {/* Header card */}
      <div className="mt-4 rounded-2xl border border-line bg-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-canvas text-base font-semibold text-foreground/70 ring-1 ring-line">
              {ticker.slice(0, 3) || "—"}
            </span>
            <div>
              <h1 className="text-xl font-semibold tracking-tight">{titleCase(sub.name)}</h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-foreground/60">
                {ticker && (
                  <span className="font-medium text-foreground">
                    {ticker}
                    {sub.exchanges?.[0] ? ` · ${sub.exchanges[0]}` : ""}
                  </span>
                )}
                {sic && (
                  <span className={cn("inline-flex rounded-md px-2 py-0.5 text-xs font-medium", sicTone(sic))}>
                    {sicLabel(sic)}
                  </span>
                )}
                <span className="text-foreground/45">{filings.length} recent filings</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <WatchlistButton cik={padded} />
            <button
              onClick={onDownloadPdf}
              disabled={downloading}
              className="flex items-center gap-2 rounded-lg border border-line bg-card px-3 py-2 text-sm font-medium transition hover:bg-canvas disabled:opacity-60"
            >
              <Download className="size-4" />
              {downloading ? "Preparing…" : "PDF"}
            </button>
            <a
              href={`https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=${bareCik(
                padded
              )}&type=&dateb=&owner=include&count=40`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-lg bg-foreground px-3 py-2 text-sm font-medium text-background transition hover:bg-foreground/90"
            >
              <ExternalLink className="size-4" />
              EDGAR
            </a>
          </div>
        </div>

        {/* Info grid */}
        <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-5 sm:grid-cols-3 lg:grid-cols-4">
          <Info icon={<Hash className="size-4" />} label="CIK" value={padded} />
          <Info
            icon={<Landmark className="size-4" />}
            label="SIC"
            value={`${sic} · ${sub.sicDescription || sicLabel(sic)}`}
          />
          <Info
            icon={<MapPin className="size-4" />}
            label="Headquarters"
            value={
              biz
                ? `${titleCase(biz.city || "")}${biz.stateOrCountry ? `, ${biz.stateOrCountry}` : ""}`
                : "—"
            }
          />
          <Info
            icon={<CalendarDays className="size-4" />}
            label="Fiscal year end"
            value={formatFiscalYearEnd(sub.fiscalYearEnd)}
          />
          <Info
            icon={<Building2 className="size-4" />}
            label="Incorporated"
            value={sub.stateOfIncorporation || "—"}
          />
          {sub.website && (
            <Info
              icon={<Globe className="size-4" />}
              label="Website"
              value={
                <a
                  href={sub.website.startsWith("http") ? sub.website : `https://${sub.website}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#3d5570] hover:underline"
                >
                  {sub.website.replace(/^https?:\/\//, "")}
                </a>
              }
            />
          )}
        </div>
      </div>

      {/* Financial highlights */}
      {hasFinancials && (
        <section className="mt-6">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-foreground/45">
            Financial highlights{" "}
            <span className="font-normal normal-case text-foreground/40">· latest annual (XBRL)</span>
          </h2>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {kpis.map((k) => (
              <div
                key={k.label}
                className="rounded-xl border border-line bg-card p-4 transition hover:border-foreground/40"
              >
                <p className="text-sm text-foreground/55">{k.label}</p>
                <p className="mt-1.5 text-xl font-semibold tracking-tight">
                  {k.val != null ? formatUsdCompact(k.val) : "—"}
                </p>
                <p className="mt-0.5 text-xs text-foreground/40">
                  {k.val != null && financials?.fy ? `FY ${financials.fy}` : "Not reported"}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Filings */}
      <section className="mt-7">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-foreground/45">Filings</h2>
          <span className="text-xs text-foreground/45">
            {counts["10-K"] ?? 0} annual · {counts["10-Q"] ?? 0} quarterly · {counts["8-K"] ?? 0} current
          </span>
        </div>
        <FilingsTable filings={filings} />
      </section>
    </div>
  );
}

function Info({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-foreground/40">
        <span className="text-foreground/35">{icon}</span>
        {label}
      </div>
      <div className="mt-1 truncate text-sm font-medium text-foreground">{value}</div>
    </div>
  );
}
