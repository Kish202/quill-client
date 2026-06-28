import { Bookmark, BookmarkCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { useWatchlist } from "@/lib/use-watchlist";

export function WatchlistButton({ cik }: { cik: string }) {
  const { has, toggle, ready } = useWatchlist();
  const active = ready && has(cik);
  return (
    <button
      onClick={() => toggle(cik)}
      title={
        active
          ? "Remove this company from your watchlist"
          : "Save this company to your watchlist"
      }
      className={cn(
        "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition",
        active
          ? "border-foreground bg-foreground text-background hover:bg-foreground/90"
          : "border-line bg-card text-foreground hover:bg-canvas"
      )}
    >
      {active ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}
      {active ? "On watchlist" : "Add to watchlist"}
    </button>
  );
}
