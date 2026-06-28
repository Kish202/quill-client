import {
  Home,
  Building2,
  FileText,
  Bookmark,
  BarChart3,
  Search,
  CalendarDays,
  Activity,
  Bell,
  Download,
  Settings,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
};

export type NavGroup = {
  title?: string;
  items: NavItem[];
};

export const navGroups: NavGroup[] = [
  {
    items: [
      { label: "Home", href: "/home", icon: Home },
      { label: "Research", href: "/research", icon: Sparkles },
    ],
  },
  {
    title: "Discover",
    items: [
      { label: "Companies", href: "/companies", icon: Building2 },
      { label: "Filings", href: "/filings", icon: FileText },
      { label: "Watchlists", href: "/watchlists", icon: Bookmark },
      { label: "Financial Data", href: "/financials", icon: BarChart3 },
    ],
  },
  {
    title: "Research",
    items: [
      { label: "Full-text Search", href: "/search", icon: Search },
      { label: "Filing Calendar", href: "/calendar", icon: CalendarDays },
      { label: "Recent Activity", href: "/activity", icon: Activity },
    ],
  },
  {
    title: "Tools",
    items: [
      { label: "Alerts", href: "/alerts", icon: Bell },
      { label: "Exports", href: "/exports", icon: Download },
    ],
  },
];

export const settingsItem: NavItem = {
  label: "Settings",
  href: "/settings",
  icon: Settings,
};
