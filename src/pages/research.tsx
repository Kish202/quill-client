import { Link } from "react-router-dom";
import { Check, Clock, ArrowRight } from "lucide-react";

import { QuillMark } from "@/components/brand/logo";

// What Quill does right now.
const TODAY = [
  "Full-text search across every insurance filing",
  "Live SEC EDGAR filings feed",
  "Company financials from XBRL data",
  "Watchlists across all 83 carriers",
];

// What we're building next, powered by LLMs.
const SOON = [
  "Ask anything in plain English",
  "Instant 10-K & 10-Q summaries",
  "Compare carriers side by side",
  "Answers cited back to the source filing",
];

export default function ResearchPage() {
  return (
    <div className="mx-auto max-w-[820px] px-4 py-10 sm:px-6">
      <div className="flex flex-col items-center text-center">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-foreground text-background">
          <QuillMark className="size-6" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight sm:text-3xl">Research</h1>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-foreground/55">
          What Quill does today, and what we&apos;re building next.
        </p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {/* Today */}
        <div className="rounded-2xl border border-line bg-card p-6">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-[#e7f4e9] text-[#2f7a44] dark:bg-[#21392b] dark:text-[#8fd0a4]">
              <Check className="size-4" />
            </span>
            <h2 className="font-semibold">Available today</h2>
          </div>
          <ul className="mt-4 flex flex-col gap-2.5">
            {TODAY.map((f) => (
              <li key={f} className="flex items-start gap-2.5 text-sm">
                <Check className="mt-0.5 size-4 shrink-0 text-lime-active" />
                <span className="text-foreground/80">{f}</span>
              </li>
            ))}
          </ul>
          <Link
            to="/search"
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-foreground hover:underline"
          >
            Open full-text search
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {/* Coming soon */}
        <div className="rounded-2xl border border-dashed border-line bg-canvas p-6">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-foreground/10 text-foreground/55">
              <Clock className="size-4" />
            </span>
            <h2 className="font-semibold">Coming soon</h2>
            <span className="ml-auto rounded-full border border-line px-2 py-0.5 text-[0.7rem] font-medium text-foreground/50">
              AI
            </span>
          </div>
          <ul className="mt-4 flex flex-col gap-2.5">
            {SOON.map((f) => (
              <li key={f} className="flex items-start gap-2.5 text-sm">
                <Clock className="mt-0.5 size-4 shrink-0 text-foreground/35" />
                <span className="text-foreground/70">{f}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-xs leading-relaxed text-foreground/45">
            Powered by OpenAI&apos;s APIs — ask questions in plain English and get
            answers grounded in the actual filings, instead of reading 200-page PDFs.
          </p>
        </div>
      </div>
    </div>
  );
}
