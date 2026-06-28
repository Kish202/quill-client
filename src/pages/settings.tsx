import {
  User,
  Building2,
  Database,
  Palette,
  ShieldCheck,
} from "lucide-react";
import type { ReactNode } from "react";
import { useAuth } from "@/lib/auth";

function Row({
  label,
  value,
  mono,
}: {
  label: string;
  value: ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-t border-line px-4 py-3 first:border-t-0">
      <span className="text-sm text-foreground/55">{label}</span>
      <span
        className={`text-sm font-medium ${mono ? "font-mono text-[0.8rem]" : ""}`}
      >
        {value}
      </span>
    </div>
  );
}

function Card({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof User;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-line bg-card">
      <div className="flex items-center gap-2 border-b border-line bg-canvas px-4 py-3">
        <Icon className="size-4 text-foreground/50" />
        <h2 className="text-sm font-semibold">{title}</h2>
      </div>
      <div>{children}</div>
    </section>
  );
}

export default function SettingsPage() {
  const { user } = useAuth();
  const email = user?.email ?? "";
  const name = user?.name || email || "Account";
  const initial = (user?.name || user?.email || "U")
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <div className="mx-auto max-w-[820px] px-4 py-6 sm:px-6">
      <h1 className="text-xl font-semibold tracking-tight">Settings</h1>
      <p className="mt-1 text-sm text-foreground/55">
        Your account, data source, and workspace preferences.
      </p>

      <div className="mt-6 space-y-5">
        <Card icon={User} title="Account">
          <div className="flex items-center gap-3 px-4 py-4">
            <span className="flex size-11 items-center justify-center overflow-hidden rounded-full bg-sage text-base font-semibold text-ink">
              {user?.image ? (
                <img
                  src={user.image}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="size-full object-cover"
                />
              ) : (
                initial
              )}
            </span>
            <div className="min-w-0">
              <p className="truncate font-medium">{name}</p>
              <p className="truncate text-sm text-foreground/55">
                {email || "Signed in"}
              </p>
            </div>
          </div>
          <Row label="Plan" value="Free" />
        </Card>

        <Card icon={Database} title="Data source">
          <Row label="Provider" value="SEC EDGAR (data.sec.gov)" />
          <Row label="Companies indexed" value="83 insurers" />
          <Row label="Rate limit" value="10 requests / sec" />
          <Row label="Caching" value="Server-side, 10–60 min revalidate" />
        </Card>

        <Card icon={ShieldCheck} title="SEC API identity">
          <div className="px-4 py-3 text-sm text-foreground/60">
            EDGAR requires a declared <span className="font-medium text-foreground">User-Agent</span> on
            every request. Quill sends a generic research identity server-side —
            configurable via the <span className="font-mono text-[0.8rem]">SEC_USER_AGENT</span> environment
            variable.
          </div>
          <Row
            label="User-Agent"
            mono
            value="Quill Research · tania.quill@gmail.com"
          />
        </Card>

        <Card icon={Palette} title="Appearance">
          <Row
            label="Theme"
            value="Toggle with the sun / moon button in the top bar"
          />
          <Row label="Accent" value="Apollo lime" />
        </Card>

        <Card icon={Building2} title="About">
          <Row label="Product" value="Quill — Insurance SEC Filings" />
          <Row label="Version" value="0.1.0" />
          <Row
            label="Filings & financials"
            value="Live from SEC EDGAR full-text search & XBRL"
          />
        </Card>
      </div>
    </div>
  );
}
