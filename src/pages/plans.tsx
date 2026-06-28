import { Check, Sparkles } from "lucide-react";

const BASIC = [
  "Track all 83 insurance carriers",
  "Live SEC EDGAR filings feed",
  "Full-text filing search",
  "Company financials (XBRL)",
  "Watchlists synced across sessions",
  "Filing calendar & activity feed",
];

const PRO = [
  "Everything in Basic",
  "Real-time filing alerts (email)",
  "CSV & data exports",
  "Quill Research — ask filings in plain English",
  "API access",
  "Priority support",
];

export default function PlansPage() {
  return (
    <div className="mx-auto max-w-[960px] px-4 py-8 sm:px-6">
      <div className="text-center">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Plans</h1>
        <p className="mt-2 text-sm text-foreground/55">
          You&apos;re on the{" "}
          <span className="font-medium text-foreground">Basic</span> plan — free
          while Quill is in early access.
        </p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {/* Basic — current plan */}
        <div className="relative rounded-2xl border-2 border-foreground bg-card p-6">
          <span className="absolute right-4 top-4 rounded-full bg-foreground px-2.5 py-0.5 text-xs font-semibold text-background">
            Current plan
          </span>
          <h2 className="text-lg font-semibold">Basic</h2>
          <p className="mt-1 text-sm text-foreground/55">
            For tracking insurance filings.
          </p>
          <div className="mt-4 flex items-baseline gap-1">
            <span className="text-3xl font-semibold tracking-tight">$0</span>
            <span className="text-sm text-foreground/55">/ free for now</span>
          </div>
          <ul className="mt-5 flex flex-col gap-2.5">
            {BASIC.map((f) => (
              <li key={f} className="flex items-start gap-2.5 text-sm">
                <Check className="mt-0.5 size-4 shrink-0 text-lime-active" />
                <span className="text-foreground/80">{f}</span>
              </li>
            ))}
          </ul>
          <button
            disabled
            className="mt-6 w-full cursor-default rounded-lg border border-line bg-canvas py-2.5 text-sm font-semibold text-foreground/60"
          >
            You&apos;re on this plan
          </button>
        </div>

        {/* Pro — coming soon */}
        <div className="relative rounded-2xl border border-line bg-card p-6 transition hover:border-foreground/40">
          <span className="absolute right-4 top-4 rounded-full border border-line px-2.5 py-0.5 text-xs font-medium text-foreground/55">
            Coming soon
          </span>
          <h2 className="flex items-center gap-1.5 text-lg font-semibold">
            <Sparkles className="size-4 text-lime-active" /> Pro
          </h2>
          <p className="mt-1 text-sm text-foreground/55">
            For teams that act on filings.
          </p>
          <div className="mt-4 flex items-baseline gap-1">
            <span className="text-3xl font-semibold tracking-tight">$—</span>
            <span className="text-sm text-foreground/55">/ month</span>
          </div>
          <ul className="mt-5 flex flex-col gap-2.5">
            {PRO.map((f) => (
              <li key={f} className="flex items-start gap-2.5 text-sm">
                <Check className="mt-0.5 size-4 shrink-0 text-foreground/40" />
                <span className="text-foreground/80">{f}</span>
              </li>
            ))}
          </ul>
          <button
            disabled
            className="mt-6 w-full cursor-default rounded-lg bg-lime py-2.5 text-sm font-semibold text-ink opacity-60"
          >
            Coming soon
          </button>
        </div>
      </div>

      <p className="mt-6 text-center text-xs text-foreground/45">
        Quill is in early access — Basic is free for everyone right now.
      </p>
    </div>
  );
}
