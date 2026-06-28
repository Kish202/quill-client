import { useSearchParams } from "react-router-dom";
import { FilingsFeed } from "@/components/filings/filings-feed";

export default function SearchPage() {
  const [params] = useSearchParams();
  const q = params.get("q") ?? "";
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-6 sm:px-6">
      <h1 className="text-xl font-semibold tracking-tight">Full-text Search</h1>
      <p className="mt-1 text-sm text-foreground/55">
        Search the full text of insurance filings — risk factors, MD&amp;A, reserve
        notes and more — across EDGAR.
      </p>
      <div className="mt-5">
        <FilingsFeed mode="search" initialQuery={q} />
      </div>
    </div>
  );
}
