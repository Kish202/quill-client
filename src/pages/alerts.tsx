import { useEffect, useState } from "react";
import { Bell, Check, Loader2, Send } from "lucide-react";

import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { getAlerts, saveAlerts, testAlert } from "@/lib/api";

const FORM_OPTS = ["8-K", "10-K", "10-Q", "DEF 14A", "S-1", "SC 13D/G"];
const FREQS = [
  { v: "realtime", l: "Real-time", d: "As soon as a filing is detected" },
  { v: "daily", l: "Daily digest", d: "One summary email each day" },
  { v: "weekly", l: "Weekly digest", d: "A roundup once a week" },
] as const;

function Toggle({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      role="switch"
      aria-checked={on}
      className={cn(
        "relative h-5 w-9 shrink-0 rounded-full transition",
        on ? "bg-foreground" : "bg-line"
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 size-4 rounded-full bg-background transition-all",
          on ? "left-[18px]" : "left-0.5"
        )}
      />
    </button>
  );
}

export default function AlertsPage() {
  const { user } = useAuth();
  const [ready, setReady] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [watchlistOnly, setWatchlistOnly] = useState(true);
  const [forms, setForms] = useState<Set<string>>(new Set(["8-K", "10-K"]));
  const [frequency, setFrequency] = useState<"realtime" | "daily" | "weekly">("realtime");
  const [email, setEmail] = useState("");

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [testing, setTesting] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    getAlerts()
      .then((p) => {
        setEnabled(p.enabled);
        setWatchlistOnly(p.watchlistOnly);
        setForms(new Set(p.forms.split(",").map((s) => s.trim()).filter(Boolean)));
        setFrequency(p.frequency);
        setEmail(p.email || user?.email || "");
      })
      .catch(() => setEmail(user?.email || ""))
      .finally(() => setReady(true));
  }, [user?.email]);

  const toggleForm = (f: string) =>
    setForms((prev) => {
      const next = new Set(prev);
      if (next.has(f)) next.delete(f);
      else next.add(f);
      return next;
    });

  const payload = () => ({
    enabled,
    watchlistOnly,
    forms: [...forms].join(","),
    frequency,
    email: email.trim(),
  });

  const onSave = async () => {
    setSaving(true);
    setMsg(null);
    try {
      await saveAlerts(payload());
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      setMsg("Couldn't save — try again.");
    } finally {
      setSaving(false);
    }
  };

  const onTest = async () => {
    setTesting(true);
    setMsg(null);
    try {
      const { count } = await testAlert({
        watchlistOnly,
        forms: [...forms].join(","),
        email: email.trim(),
      });
      setMsg(`Test alert sent to ${email.trim()} (${count} filing${count === 1 ? "" : "s"}).`);
    } catch {
      setMsg("Couldn't send the test email.");
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[760px] px-4 py-6 sm:px-6">
      <h1 className="text-xl font-semibold tracking-tight">Alerts</h1>
      <p className="mt-1 text-sm text-foreground/55">
        Get emailed the moment tracked insurers file with the SEC.
      </p>

      {!ready ? (
        <div className="mt-10 flex items-center justify-center gap-2 text-sm text-foreground/55">
          <Loader2 className="size-4 animate-spin" /> Loading your alert settings…
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {/* Master enable */}
          <div className="flex items-center justify-between rounded-xl border border-line bg-card p-4">
            <div className="flex items-start gap-3">
              <span className="flex size-9 items-center justify-center rounded-lg bg-canvas">
                <Bell className="size-[18px] text-foreground/60" />
              </span>
              <div>
                <p className="font-medium">Email alerts</p>
                <p className="mt-0.5 text-sm text-foreground/55">
                  {enabled ? "Alerts are on." : "Turn on to start receiving filing alerts."}
                </p>
              </div>
            </div>
            <Toggle on={enabled} onClick={() => setEnabled((v) => !v)} />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-line bg-card p-4">
            <div className="flex items-start gap-3">
              <span className="flex size-9 items-center justify-center rounded-lg bg-canvas">
                <Bell className="size-[18px] text-foreground/60" />
              </span>
              <div>
                <p className="font-medium">Only my watchlist</p>
                <p className="mt-0.5 text-sm text-foreground/55">
                  Limit alerts to companies you track.
                </p>
              </div>
            </div>
            <Toggle on={watchlistOnly} onClick={() => setWatchlistOnly((v) => !v)} />
          </div>

          <div className="rounded-xl border border-line bg-card p-4">
            <p className="font-medium">Form types</p>
            <p className="mt-0.5 text-sm text-foreground/55">
              Choose which filings trigger an alert.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {FORM_OPTS.map((f) => (
                <button
                  key={f}
                  onClick={() => toggleForm(f)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition",
                    forms.has(f)
                      ? "border-foreground bg-foreground text-background"
                      : "border-line bg-card text-foreground/70 hover:bg-canvas"
                  )}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-line bg-card p-4">
            <p className="font-medium">Frequency</p>
            <div className="mt-3 flex flex-col gap-2">
              {FREQS.map((o) => (
                <button
                  key={o.v}
                  onClick={() => setFrequency(o.v)}
                  className="flex items-center gap-3 text-left"
                >
                  <span
                    className={cn(
                      "flex size-4 items-center justify-center rounded-full border transition",
                      frequency === o.v ? "border-foreground" : "border-foreground/30"
                    )}
                  >
                    {frequency === o.v && (
                      <span className="size-2 rounded-full bg-foreground" />
                    )}
                  </span>
                  <span>
                    <span className="text-sm font-medium">{o.l}</span>
                    <span className="ml-2 text-sm text-foreground/55">{o.d}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-line bg-card p-4">
            <label className="font-medium" htmlFor="alert-email">
              Delivery email
            </label>
            <input
              id="alert-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="mt-2 h-9 w-full rounded-lg border border-line bg-card px-3 text-sm outline-none transition placeholder:text-foreground/45 focus:border-foreground/30 focus:ring-2 focus:ring-foreground/5"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onSave}
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background transition hover:bg-foreground/90 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="size-4 animate-spin" />
              ) : saved ? (
                <Check className="size-4" />
              ) : null}
              {saved ? "Saved" : "Save preferences"}
            </button>
            <button
              onClick={onTest}
              disabled={testing || !email.trim()}
              className="flex items-center gap-2 rounded-lg border border-line bg-card px-4 py-2 text-sm font-medium transition hover:bg-canvas disabled:opacity-60"
            >
              {testing ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
              Send test email
            </button>
            {msg && <span className="text-xs text-foreground/55">{msg}</span>}
          </div>
        </div>
      )}
    </div>
  );
}
