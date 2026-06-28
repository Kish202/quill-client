import {
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type Dispatch,
  type SetStateAction,
  type ReactNode,
} from "react";
import { Link } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  ChevronDown,
  Check,
  Star,
  Upload,
  Download,
  Sparkles,
  Building2,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useCompanies, SIC_LABELS, sicLabel } from "@/lib/companies";
import { titleCase, companyName } from "@/lib/format";
import { sicTone } from "@/lib/badges";
import { useWatchlist } from "@/lib/use-watchlist";

const STATE_NAMES: Record<string, string> = {
  AL: "Alabama", CA: "California", CT: "Connecticut", FL: "Florida", GA: "Georgia",
  IA: "Iowa", IL: "Illinois", IN: "Indiana", KY: "Kentucky", LA: "Louisiana",
  MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MO: "Missouri", NC: "North Carolina",
  ND: "North Dakota", NE: "Nebraska", NJ: "New Jersey", NV: "Nevada", NY: "New York",
  OH: "Ohio", PA: "Pennsylvania", TX: "Texas", VA: "Virginia", WA: "Washington", WI: "Wisconsin",
  D0: "Bermuda", V8: "Switzerland", L2: "Ireland", X0: "United Kingdom",
};
const stateName = (s: string) => STATE_NAMES[s] ?? (s || "Other");

type SortKey = "name" | "ticker" | "sic";

export default function CompaniesPage() {
  const [query, setQuery] = useState("");
  const [sics, setSics] = useState<Set<string>>(new Set());
  const [states, setStates] = useState<Set<string>>(new Set());
  const [exchanges, setExchanges] = useState<Set<string>>(new Set());
  const [sort, setSort] = useState<SortKey>("name");
  const [showFilters, setShowFilters] = useState(true);
  const [tab, setTab] = useState<"total" | "saved">("total");
  const [downloading, setDownloading] = useState(false);

  const { data: companies = [], isLoading } = useCompanies();
  const { has, toggle, ciks: saved } = useWatchlist();

  const facets = useMemo(() => {
    const sic = new Map<string, number>();
    const st = new Map<string, number>();
    const ex = new Map<string, number>();
    for (const c of companies) {
      sic.set(c.sic, (sic.get(c.sic) ?? 0) + 1);
      st.set(c.state, (st.get(c.state) ?? 0) + 1);
      ex.set(c.exchange, (ex.get(c.exchange) ?? 0) + 1);
    }
    return {
      sic: [...sic.entries()].sort((a, b) => b[1] - a[1]),
      st: [...st.entries()].sort((a, b) => b[1] - a[1]),
      ex: [...ex.entries()].sort((a, b) => b[1] - a[1]),
    };
  }, [companies]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = companies.filter((c) => {
      if (tab === "saved" && !saved.includes(c.cik)) return false;
      if (sics.size && !sics.has(c.sic)) return false;
      if (states.size && !states.has(c.state)) return false;
      if (exchanges.size && !exchanges.has(c.exchange)) return false;
      if (q && !c.name.toLowerCase().includes(q) && !c.ticker.toLowerCase().includes(q))
        return false;
      return true;
    });
    list = [...list].sort((a, b) => {
      if (sort === "ticker") return a.ticker.localeCompare(b.ticker);
      if (sort === "sic") return a.sicDescription.localeCompare(b.sicDescription);
      return companyName(a.name).localeCompare(companyName(b.name));
    });
    return list;
  }, [query, sics, states, exchanges, sort, tab, saved, companies]);

  const activeFilters = sics.size + states.size + exchanges.size;
  const clearAll = () => {
    setSics(new Set());
    setStates(new Set());
    setExchanges(new Set());
  };

  const toggleSet =
    (setter: Dispatch<SetStateAction<Set<string>>>) => (key: string) =>
      setter((prev) => {
        const next = new Set(prev);
        if (next.has(key)) next.delete(key);
        else next.add(key);
        return next;
      });

  const onDownloadPdf = async () => {
    setDownloading(true);
    try {
      const { downloadCompaniesPdf } = await import("@/lib/pdf");
      await downloadCompaniesPdf(results, {
        title: "Insurance Companies",
        subtitle: `${tab === "saved" ? "Saved companies" : "Company index"} — ${results.length} carriers`,
        filename: "quill-companies.pdf",
      });
    } finally {
      setDownloading(false);
    }
  };

  // Import a CSV/text of tickers or CIKs → add matching insurers to the watchlist.
  const fileRef = useRef<HTMLInputElement>(null);
  const [importMsg, setImportMsg] = useState<string | null>(null);

  const onImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const text = await file.text();
    const tokens = text.split(/[\s,;]+/).map((t) => t.trim()).filter(Boolean);
    const seen = new Set<string>();
    let added = 0;
    for (const tok of tokens) {
      const digits = tok.replace(/\D/g, "");
      const match = companies.find(
        (c) =>
          c.ticker.toLowerCase() === tok.toLowerCase() ||
          (digits && c.cik === digits.padStart(10, "0"))
      );
      if (match && !seen.has(match.cik) && !has(match.cik)) {
        seen.add(match.cik);
        toggle(match.cik);
        added += 1;
      }
    }
    setImportMsg(
      added > 0
        ? `Added ${added} ${added === 1 ? "company" : "companies"} to your watchlist.`
        : "No new matching insurers found in that file."
    );
    setTimeout(() => setImportMsg(null), 4000);
  };

  return (
    <div className="flex h-full flex-col">
      {importMsg && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg border border-line bg-card px-4 py-2 text-sm font-medium shadow-lg">
          {importMsg}
        </div>
      )}
      {/* Header */}
      <div className="flex items-center justify-between border-b border-line px-4 py-4 sm:px-6">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Find companies</h1>
          <p className="text-sm text-foreground/55">
            {companies.length} insurance carriers, brokers &amp; reinsurers on EDGAR
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onDownloadPdf}
            disabled={downloading || results.length === 0}
            className="flex items-center gap-2 rounded-lg border border-line bg-card px-3 py-2 text-sm font-medium transition hover:bg-canvas disabled:opacity-60"
          >
            <Download className="size-4" />
            <span className="hidden sm:inline">{downloading ? "Preparing…" : "PDF"}</span>
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            title="Import a CSV or text file of tickers or CIKs onto your watchlist"
            className="flex items-center gap-2 rounded-lg border border-line bg-card px-3 py-2 text-sm font-medium transition hover:bg-canvas"
          >
            <Upload className="size-4" />
            <span className="hidden sm:inline">Import</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.txt,text/csv,text/plain"
            onChange={onImportFile}
            className="hidden"
          />
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2.5 sm:px-6">
        <button
          onClick={() => setShowFilters((s) => !s)}
          className={cn(
            "flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium transition",
            showFilters ? "border-line bg-canvas" : "border-line bg-card hover:bg-canvas"
          )}
        >
          <SlidersHorizontal className="size-4" />
          {showFilters ? "Hide" : "Show"} Filters
          {activeFilters > 0 && (
            <span className="rounded-full bg-ink px-1.5 text-xs font-semibold text-white">
              {activeFilters}
            </span>
          )}
        </button>

        <div className="relative min-w-[180px] max-w-md flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-foreground/40" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search companies or tickers…"
            className="h-9 w-full rounded-lg border border-line bg-card pl-9 pr-3 text-sm text-foreground outline-none transition placeholder:text-foreground/45 focus:border-ink/30 focus:ring-2 focus:ring-ink/5"
          />
        </div>

        <Link
          to="/research"
          className="hidden items-center gap-2 rounded-lg border border-[#cdbcef] bg-[#f6f1ff] px-3 py-1.5 text-sm font-medium text-[#6b3fa0] transition hover:bg-[#efe7ff] sm:flex"
        >
          <Sparkles className="size-4" />
          Research with AI
        </Link>

        <div className="ml-auto flex items-center gap-2">
          <SortMenu sort={sort} setSort={setSort} />
        </div>
      </div>

      {/* Body */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Filter rail */}
        {showFilters && (
          <aside className="scrollbar-thin w-full shrink-0 overflow-y-auto border-b border-line lg:max-h-none lg:w-64 lg:border-b-0 lg:border-r">
            {/* tabs */}
            <div className="flex gap-1 border-b border-line p-2">
              <TabButton active={tab === "total"} onClick={() => setTab("total")} label="Total" count={companies.length} />
              <TabButton active={tab === "saved"} onClick={() => setTab("saved")} label="Saved" count={saved.length} />
            </div>

            {activeFilters > 0 && (
              <button
                onClick={clearAll}
                className="px-4 pt-3 text-xs font-medium text-[#6b3fa0] hover:underline"
              >
                Clear all filters
              </button>
            )}

            <FilterSection title="Line of business" defaultOpen>
              {facets.sic.map(([sic, n]) => (
                <CheckRow
                  key={sic}
                  label={SIC_LABELS[sic] ?? sicLabel(sic)}
                  count={n}
                  checked={sics.has(sic)}
                  onToggle={() => toggleSet(setSics)(sic)}
                />
              ))}
            </FilterSection>

            <FilterSection title="Exchange" defaultOpen>
              {facets.ex.map(([ex, n]) => (
                <CheckRow
                  key={ex}
                  label={ex || "Other"}
                  count={n}
                  checked={exchanges.has(ex)}
                  onToggle={() => toggleSet(setExchanges)(ex)}
                />
              ))}
            </FilterSection>

            <FilterSection title="Headquarters">
              <div className="scrollbar-thin max-h-64 overflow-y-auto">
                {facets.st.map(([st, n]) => (
                  <CheckRow
                    key={st}
                    label={stateName(st)}
                    count={n}
                    checked={states.has(st)}
                    onToggle={() => toggleSet(setStates)(st)}
                  />
                ))}
              </div>
            </FilterSection>
          </aside>
        )}

        {/* Results table */}
        <div className="scrollbar-thin min-w-0 flex-1 overflow-auto">
          <div className="flex items-center justify-between px-4 py-2.5 text-sm text-foreground/55 sm:px-6">
            <span>
              <span className="font-semibold text-foreground">{results.length}</span>{" "}
              {results.length === 1 ? "company" : "companies"}
            </span>
          </div>

          {results.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="flex size-14 items-center justify-center rounded-2xl border border-line bg-canvas">
                <Building2 className="size-6 text-foreground/40" />
              </div>
              <p className="mt-4 font-medium">{isLoading ? "Loading companies…" : "No companies match"}</p>
              {!isLoading && (
                <p className="mt-1 text-sm text-foreground/55">
                  Try clearing filters or a different search.
                </p>
              )}
            </div>
          ) : (
            <table className="w-full min-w-[520px] text-sm">
              <thead className="sticky top-0 bg-card">
                <tr className="border-y border-line text-left text-xs font-medium uppercase tracking-wide text-foreground/45">
                  <th className="py-2.5 pl-4 pr-3 font-medium sm:pl-6">Company</th>
                  <th className="px-3 py-2.5 font-medium">Line of business</th>
                  <th className="hidden px-3 py-2.5 font-medium md:table-cell">Headquarters</th>
                  <th className="hidden px-3 py-2.5 font-medium lg:table-cell">Exchange</th>
                  <th className="w-10 px-3 py-2.5"></th>
                </tr>
              </thead>
              <tbody>
                {results.map((c) => (
                  <tr key={c.cik} className="group border-b border-line transition hover:bg-canvas">
                    <td className="py-2.5 pl-4 pr-3 sm:pl-6">
                      <Link to={`/companies/${c.cik}`} className="flex items-center gap-3">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-canvas text-[0.7rem] font-semibold text-foreground/70 ring-1 ring-line">
                          {c.ticker.slice(0, 3)}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-medium text-foreground group-hover:text-foreground">
                            {companyName(c.name)}
                          </span>
                          <span className="block text-xs text-foreground/50">
                            {c.ticker} · CIK {c.cik}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className={cn("inline-flex rounded-md px-2 py-0.5 text-xs font-medium", sicTone(c.sic))}>
                        {sicLabel(c.sic)}
                      </span>
                    </td>
                    <td className="hidden px-3 py-2.5 text-foreground/65 md:table-cell">
                      {titleCase(c.city)}
                      {c.state ? `, ${c.state}` : ""}
                    </td>
                    <td className="hidden px-3 py-2.5 text-foreground/65 lg:table-cell">
                      {c.exchange || "—"}
                    </td>
                    <td className="px-3 py-2.5">
                      <button
                        onClick={() => toggle(c.cik)}
                        title={has(c.cik) ? "Remove from watchlist" : "Add to watchlist"}
                        aria-label={has(c.cik) ? "Remove from watchlist" : "Add to watchlist"}
                        className="flex size-7 items-center justify-center rounded-md text-foreground/35 transition hover:bg-line/60 hover:text-foreground"
                      >
                        <Star className={cn("size-4", has(c.cik) && "fill-lime text-lime-active")} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count: number;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-1 flex-col items-start rounded-lg px-3 py-1.5 text-left transition",
        active
          ? "bg-[#e9f0fb] ring-1 ring-inset ring-[#cbdbf2] dark:bg-[#27384c] dark:ring-[#3c5b7d]"
          : "hover:bg-canvas/60"
      )}
    >
      <span className="text-xs text-foreground/55">{label}</span>
      <span className="text-sm font-semibold text-foreground">{count}</span>
    </button>
  );
}

function FilterSection({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-line">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium"
      >
        {title}
        <ChevronDown className={cn("size-4 text-foreground/40 transition", open && "rotate-180")} />
      </button>
      {open && <div className="pb-2">{children}</div>}
    </div>
  );
}

function CheckRow({
  label,
  count,
  checked,
  onToggle,
}: {
  label: string;
  count: number;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      onClick={onToggle}
      className="flex w-full items-center gap-2.5 px-4 py-1.5 text-sm transition hover:bg-canvas"
    >
      <span
        className={cn(
          "flex size-4 shrink-0 items-center justify-center rounded-[4px] border transition",
          checked ? "border-ink bg-foreground text-background" : "border-ink/25 bg-card"
        )}
      >
        {checked && <Check className="size-3" strokeWidth={3} />}
      </span>
      <span className="flex-1 truncate text-left text-foreground/80">{label}</span>
      <span className="text-xs text-foreground/40">{count}</span>
    </button>
  );
}

function SortMenu({ sort, setSort }: { sort: SortKey; setSort: (s: SortKey) => void }) {
  const [open, setOpen] = useState(false);
  const labels: Record<SortKey, string> = {
    name: "Name (A–Z)",
    ticker: "Ticker",
    sic: "Line of business",
  };
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-lg border border-line bg-card px-3 py-1.5 text-sm font-medium transition hover:bg-canvas"
      >
        <span className="hidden sm:inline">Sort: </span>
        {labels[sort]}
        <ChevronDown className="size-4 text-foreground/40" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-1 w-44 rounded-lg border border-line bg-card p-1 shadow-lg">
            {(Object.keys(labels) as SortKey[]).map((k) => (
              <button
                key={k}
                onClick={() => {
                  setSort(k);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-sm transition hover:bg-canvas",
                  sort === k && "font-medium"
                )}
              >
                {labels[k]}
                {sort === k && <Check className="size-4" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
