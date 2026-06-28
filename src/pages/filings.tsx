import { FilingsFeed } from "@/components/filings/filings-feed";

export default function FilingsPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-6 sm:px-6">
      <h1 className="text-xl font-semibold tracking-tight">Filings</h1>
      <p className="mt-1 text-sm text-foreground/55">
        A live feed of recent SEC filings across the insurance universe, straight
        from EDGAR full-text search.
      </p>
      <div className="mt-5">
        <FilingsFeed mode="feed" />
      </div>
    </div>
  );
}
