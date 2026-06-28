import { Link, useLocation } from "react-router-dom";
import { ChevronsLeft, ChevronsRight, Sparkles, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { navGroups, settingsItem } from "@/lib/nav";
import { QuillMark } from "@/components/brand/logo";
import { ThemeToggle } from "./theme-toggle";

export function Sidebar({
  collapsed,
  onToggle,
  onNavigate,
  variant = "desktop",
}: {
  collapsed: boolean;
  onToggle: () => void;
  onNavigate?: () => void;
  variant?: "desktop" | "mobile";
}) {
  const { pathname } = useLocation();
  const isMobile = variant === "mobile";
  const showCollapsed = collapsed && !isMobile;

  return (
    <aside
      className={cn(
        "flex h-full shrink-0 flex-col border-r border-sidebar-border bg-sidebar",
        isMobile ? "w-[260px]" : "transition-[width] duration-200",
        !isMobile && (collapsed ? "w-[68px]" : "w-[244px]")
      )}
    >
      {/* Brand + collapse / close */}
      <div
        className={cn(
          "flex h-14 items-center gap-2 px-3",
          showCollapsed && "justify-center px-0"
        )}
      >
        <Link
          to="/home"
          onClick={onNavigate}
          className={cn("flex items-center gap-2 font-semibold", showCollapsed && "hidden")}
        >
          <QuillMark className="size-5 text-foreground" />
          <span className="text-[1.02rem] font-semibold tracking-tight">Quill</span>
        </Link>
        <div className={cn("ml-auto flex items-center gap-1", showCollapsed && "ml-0")}>
          {!showCollapsed && <ThemeToggle />}
          <button
            onClick={onToggle}
            className="flex size-8 items-center justify-center rounded-md text-foreground/60 transition hover:bg-accent"
            aria-label={isMobile ? "Close menu" : collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isMobile ? (
              <X className="size-4" />
            ) : collapsed ? (
              <ChevronsRight className="size-4" />
            ) : (
              <ChevronsLeft className="size-4" />
            )}
          </button>
        </div>
      </div>

      {/* Nav */}
      <nav className="scrollbar-thin flex-1 overflow-y-auto px-3 pb-4">
        {navGroups.map((group, gi) => (
          <div key={gi} className="mb-1">
            {group.title &&
              (showCollapsed ? (
                <div className="mx-2 my-2 h-px bg-sidebar-border" />
              ) : (
                <p className="px-2 pb-1 pt-3 text-[0.7rem] font-semibold uppercase tracking-wide text-foreground/40">
                  {group.title}
                </p>
              ))}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active =
                  pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <li key={item.href}>
                    <Link
                      to={item.href}
                      onClick={onNavigate}
                      title={showCollapsed ? item.label : undefined}
                      className={cn(
                        "flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[0.8125rem] font-medium transition",
                        active
                          ? "bg-foreground text-background"
                          : "text-foreground/75 hover:bg-accent hover:text-foreground",
                        showCollapsed && "justify-center px-0"
                      )}
                    >
                      <item.icon className="size-4 shrink-0" />
                      {!showCollapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom */}
      <div className="border-t border-sidebar-border p-3">
        <Link
          to="/settings"
          onClick={onNavigate}
          className={cn(
            "mb-2 flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[0.8125rem] font-medium text-foreground/70 transition hover:bg-accent",
            showCollapsed && "justify-center px-0"
          )}
        >
          <settingsItem.icon className="size-4" />
          {!showCollapsed && "Settings"}
        </Link>

        <Link
          to="/plans"
          onClick={onNavigate}
          className={cn(
            "flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-lime text-sm font-semibold text-ink transition hover:bg-lime-hover",
            showCollapsed ? "px-0" : "px-3"
          )}
        >
          <Sparkles className="size-4" />
          {!showCollapsed && "Upgrade"}
        </Link>
      </div>
    </aside>
  );
}
