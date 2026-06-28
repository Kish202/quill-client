import { Link } from "react-router-dom";
import { Bookmark } from "lucide-react";
import { useWatchlist } from "@/lib/use-watchlist";

export function WatchlistStat() {
  const { ciks, ready } = useWatchlist();
  return (
    <Link
      to="/watchlists"
      className="group rounded-xl border border-line bg-card p-4 transition hover:border-foreground/40"
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-canvas">
        <Bookmark className="size-[18px] text-foreground/60" />
      </span>
      <p className="mt-3 text-2xl font-semibold tracking-tight">
        {ready ? ciks.length : "—"}
      </p>
      <p className="mt-0.5 text-sm text-foreground/55">On your watchlist</p>
    </Link>
  );
}
