import { FilingsFeed } from "@/components/filings/filings-feed";

export default function ActivityPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-6 sm:px-6">
      <h1 className="text-xl font-semibold tracking-tight">Recent Activity</h1>
      <p className="mt-1 text-sm text-foreground/55">
        Every recent SEC filing across the insurance universe, newest first —
        including insider transactions and ownership reports.
      </p>
      <div className="mt-5">
        <FilingsFeed mode="feed" defaultForms="" />
      </div>
    </div>
  );
}
