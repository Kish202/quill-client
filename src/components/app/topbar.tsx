import { useState } from "react";
import { Search, LogOut, Menu, Sparkles } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "@/lib/auth";

export function Topbar({
  onOpenCommand,
  onOpenMobile,
}: {
  onOpenCommand: () => void;
  onOpenMobile: () => void;
}) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line bg-background pl-3 pr-3 sm:gap-3 sm:pl-4">
      <button
        onClick={onOpenMobile}
        aria-label="Open menu"
        className="flex size-9 shrink-0 items-center justify-center rounded-lg text-foreground/60 transition hover:bg-accent lg:hidden"
      >
        <Menu className="size-5" />
      </button>

      {/* Search fills the space (capped) so the controls push to the far right */}
      <div className="flex min-w-0 flex-1 items-center">
        <button
          onClick={onOpenCommand}
          className="group flex h-9 w-full max-w-2xl items-center gap-2.5 rounded-lg border border-line bg-canvas px-3 text-sm text-foreground/45 transition hover:border-foreground/40"
        >
          <Search className="size-4 shrink-0" />
          <span className="truncate">
            <span className="hidden sm:inline">
              Search for companies, filings, CIK numbers and more…
            </span>
            <span className="sm:hidden">Search…</span>
          </span>
          <span className="ml-auto hidden items-center gap-0.5 rounded-md border border-line bg-background px-1.5 py-0.5 text-[0.7rem] font-medium text-foreground/50 sm:flex">
            ⌘ K
          </span>
        </button>
      </div>

      <Link
        to="/plans"
        title="You're on the Free (Basic) plan"
        className="hidden items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm font-medium transition hover:bg-accent md:flex"
      >
        <span className="size-1.5 rounded-full bg-lime-active" />
        Free plan
      </Link>
      <Link
        to="/research"
        className="hidden items-center gap-1.5 rounded-lg bg-foreground px-3 py-1.5 text-sm font-medium text-background transition hover:bg-foreground/90 sm:flex"
      >
        <Sparkles className="size-4" />
        Research
      </Link>
      <AccountMenu />
    </header>
  );
}

function AccountMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const email = user?.email ?? "";
  const name = user?.name || email || "Account";
  const initial = (name || "U").trim().charAt(0).toUpperCase();
  const [imgOk, setImgOk] = useState(true);
  const avatarUrl = imgOk ? user?.image : null;

  async function onSignOut() {
    await logout();
    navigate("/login");
  }

  return (
    <div className="relative shrink-0">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Account menu"
        className="flex size-9 items-center justify-center overflow-hidden rounded-full bg-sage text-sm font-semibold text-ink transition hover:opacity-90"
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImgOk(false)}
            className="size-full object-cover"
          />
        ) : (
          initial
        )}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-2 w-56 rounded-xl border border-line bg-card p-1 shadow-lg">
            <div className="flex items-center gap-2.5 px-3 py-2">
              <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-sage text-xs font-semibold text-ink">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="size-full object-cover"
                  />
                ) : (
                  initial
                )}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{name}</p>
                {email && <p className="truncate text-xs text-foreground/55">{email}</p>}
              </div>
            </div>
            <div className="my-1 h-px bg-line" />
            <button
              onClick={onSignOut}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-foreground transition hover:bg-canvas"
            >
              <LogOut className="size-4" />
              Sign out
            </button>
          </div>
        </>
      )}
    </div>
  );
}
