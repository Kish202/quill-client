import { useEffect } from "react";
import { Command } from "cmdk";
import { Search } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { navGroups, settingsItem } from "@/lib/nav";
import { useCompanies } from "@/lib/companies";
import { companyName } from "@/lib/format";

export function CommandMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const { data: companies = [] } = useCompanies();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const go = (path: string) => {
    navigate(path);
    onClose();
  };
  const allNav = [...navGroups.flatMap((g) => g.items), settingsItem];

  const itemClass =
    "flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground/80 data-[selected=true]:bg-accent data-[selected=true]:text-foreground";

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-[12vh]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-xl border border-line bg-popover shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <Command className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:text-[0.7rem] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wide [&_[cmdk-group-heading]]:text-foreground/40">
          <div className="flex items-center gap-2 border-b border-line px-3">
            <Search className="size-4 shrink-0 text-foreground/40" />
            <Command.Input
              autoFocus
              placeholder="Search companies, filings, pages…"
              className="h-12 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-foreground/40"
            />
          </div>
          <Command.List className="scrollbar-thin max-h-[60vh] overflow-y-auto p-2">
            <Command.Empty className="py-8 text-center text-sm text-foreground/50">
              No results found.
            </Command.Empty>

            <Command.Group heading="Pages">
              {allNav.map((item) => (
                <Command.Item
                  key={item.href}
                  value={`page ${item.label}`}
                  onSelect={() => go(item.href)}
                  className={itemClass}
                >
                  <item.icon className="size-4 shrink-0 text-foreground/50" />
                  {item.label}
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group heading="Companies">
              {companies.map((c) => (
                <Command.Item
                  key={c.cik}
                  value={`${c.name} ${c.ticker}`}
                  onSelect={() => go(`/companies/${c.cik}`)}
                  className={itemClass}
                >
                  <span className="truncate">{companyName(c.name)}</span>
                  {c.ticker && (
                    <span className="ml-auto shrink-0 font-mono text-xs text-foreground/45">
                      {c.ticker}
                    </span>
                  )}
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
