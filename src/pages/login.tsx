import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  X,
  Plus,
  Bell,
  ExternalLink,
  Hash,
  MapPin,
  FileText,
  Building2,
  Link2,
  Loader2,
  Sparkles,
  MailCheck,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { QuillLogo, QuillMark } from "@/components/brand/logo";
import { GoogleIcon } from "@/components/brand/social-icons";
import { useAuth } from "@/lib/auth";
import { ApiError, resendVerification } from "@/lib/api";

const GOOGLE_ENABLED = import.meta.env.VITE_GOOGLE_AUTH === "1";
const DEMO = { email: "demo@quill.app", password: "quilldemo" };

export default function LoginPage() {
  const navigate = useNavigate();
  const { user, login, signup } = useAuth();
  const [tab, setTab] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [pendingVerify, setPendingVerify] = useState<string | null>(null);
  const [resendState, setResendState] = useState<"idle" | "sending" | "sent">("idle");

  // Already signed in → go straight to the app.
  useEffect(() => {
    if (user) navigate("/home", { replace: true });
  }, [user, navigate]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (tab === "signup") {
        await signup(name, email, password);
        setPendingVerify(email.trim()); // show "verify your email" screen
      } else {
        await login(email, password);
        navigate("/home");
      }
    } catch (err) {
      // 403 → email not verified yet: show the verification screen with a resend.
      if (err instanceof ApiError && err.status === 403) {
        setPendingVerify(email.trim());
      } else {
        setError(
          (err as Error)?.message ||
            (tab === "login"
              ? "Invalid email or password."
              : "Could not create your account.")
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const onResend = async () => {
    if (!pendingVerify) return;
    setResendState("sending");
    try {
      await resendVerification(pendingVerify);
    } finally {
      setResendState("sent");
      setTimeout(() => setResendState("idle"), 4000);
    }
  };

  const switchTab = (t: "login" | "signup") => {
    setTab(t);
    setError(null);
  };

  // One-click demo login for reviewers — no signup needed.
  const onDemo = async () => {
    setError(null);
    setLoading(true);
    try {
      await login(DEMO.email, DEMO.password);
      navigate("/home");
    } catch {
      setError("Demo sign-in failed — please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Real Google sign-in when configured; otherwise nudge to email/password.
  const onGoogle = () => {
    if (GOOGLE_ENABLED) {
      window.location.href = "/api/auth/google";
    } else {
      setError("Google sign-in isn't set up yet — use email & password below.");
    }
  };

  return (
    <div className="relative flex min-h-screen bg-background text-foreground">
      <div className="absolute left-7 top-6 z-20">
        <QuillLogo className="text-foreground" markClassName="size-5" />
      </div>

      {/* ---------------- Left: auth form ---------------- */}
      <div className="flex w-full flex-col justify-center px-6 lg:w-[46%]">
        <div className="mx-auto w-full max-w-[320px] pt-20 pb-8">
          {pendingVerify ? (
            <VerifyEmailNotice
              email={pendingVerify}
              resendState={resendState}
              onResend={onResend}
              onBack={() => {
                setPendingVerify(null);
                setTab("login");
                setError(null);
              }}
            />
          ) : (
          <>
          {/* Log In / Sign Up toggle */}
          <div className="flex h-[42px] gap-1 rounded-lg border border-line bg-canvas p-0.5">
            {(["login", "signup"] as const).map((t) => (
              <button
                key={t}
                onClick={() => switchTab(t)}
                className={cn(
                  "flex flex-1 items-center justify-center rounded-md text-sm font-semibold transition",
                  tab === t
                    ? "bg-foreground text-background"
                    : "text-foreground hover:text-foreground/70"
                )}
              >
                {t === "login" ? "Log In" : "Sign Up"}
              </button>
            ))}
          </div>

          {/* Social login — Google only */}
          <button
            type="button"
            onClick={onGoogle}
            className="mt-6 flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-line bg-card text-sm font-medium text-foreground transition hover:bg-canvas"
          >
            <GoogleIcon className="size-[18px]" />
            {tab === "login" ? "Log In with Google" : "Sign up with Google"}
          </button>

          {/* Divider */}
          <div className="my-5 flex items-center gap-4 text-sm text-foreground/55">
            <span className="h-px flex-1 bg-line" />
            Or
            <span className="h-px flex-1 bg-line" />
          </div>

          {/* Email + password */}
          <form onSubmit={onSubmit} className="space-y-4">
            {tab === "signup" && (
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold">Full name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                  className="h-8 w-full rounded-lg border border-line bg-card px-3 text-sm text-foreground outline-none transition placeholder:text-foreground/50 focus:border-foreground/30 focus:ring-2 focus:ring-foreground/10"
                />
              </div>
            )}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Work Email"
                autoComplete="email"
                className="h-8 w-full rounded-lg border border-line bg-card px-3 text-sm text-foreground outline-none transition placeholder:text-foreground/50 focus:border-foreground/30 focus:ring-2 focus:ring-foreground/10"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    tab === "signup" ? "Create a password" : "Enter your password"
                  }
                  autoComplete={tab === "signup" ? "new-password" : "current-password"}
                  className="h-8 w-full rounded-lg border border-line bg-card px-3 pr-10 text-sm text-foreground outline-none transition placeholder:text-foreground/50 focus:border-foreground/30 focus:ring-2 focus:ring-foreground/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground/70 transition hover:text-foreground"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <Eye className="size-[18px]" />
                  ) : (
                    <EyeOff className="size-[18px]" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-lg bg-destructive/10 px-3 py-2 text-[0.8rem] font-medium text-destructive">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex h-8 w-full items-center justify-center gap-2 rounded-lg bg-lime text-sm font-semibold text-ink transition hover:bg-lime-hover active:bg-lime-active disabled:opacity-70"
            >
              {loading && <Loader2 className="size-4 animate-spin" />}
              {tab === "login" ? "Log In" : "Create account"}
            </button>
          </form>

          {/* keep signed in / forgot */}
          <div className="mt-5 flex items-center justify-between">
            <button
              onClick={() => setKeepSignedIn((s) => !s)}
              className="flex items-center gap-2 text-sm font-medium"
            >
              <span
                className={cn(
                  "flex size-[18px] items-center justify-center rounded-[5px] border transition",
                  keepSignedIn
                    ? "border-foreground bg-foreground text-background"
                    : "border-foreground/30 bg-transparent"
                )}
              >
                {keepSignedIn && (
                  <svg viewBox="0 0 24 24" className="size-3" fill="none">
                    <path
                      d="M5 12l5 5L20 6"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </span>
              Keep me signed in
            </button>
            <Link
              to="/forgot"
              className="text-sm font-semibold underline underline-offset-2 hover:text-foreground/70"
            >
              Forgot password?
            </Link>
          </div>

          {/* Demo account — one click in for reviewers */}
          <button
            type="button"
            onClick={onDemo}
            disabled={loading}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-line bg-canvas py-2 text-sm font-medium text-foreground/70 transition hover:bg-card hover:text-foreground disabled:opacity-70"
          >
            <Sparkles className="size-4 text-lime-active" />
            Explore with the demo account
          </button>
          <p className="mt-1.5 text-center text-xs text-foreground/45">
            demo@quill.app · quilldemo
          </p>
          </>
          )}

          {/* footer */}
          <div className="mt-12 text-center text-[0.82rem] leading-relaxed">
            <p className="font-semibold">2026 All Rights Reserved.</p>
            <p className="font-medium">
              <a href="#" className="hover:text-foreground/70">
                Privacy
              </a>{" "}
              and{" "}
              <a href="#" className="hover:text-foreground/70">
                Terms
              </a>
              .
            </p>
          </div>
        </div>
      </div>

      {/* ---------------- Right: product showcase ---------------- */}
      <div className="relative hidden lg:block lg:w-[54%]">
        <div
          aria-hidden
          className="absolute inset-y-16 left-0 right-16 bg-[#e3e7f8] dark:bg-[#242b3d]"
          style={{
            clipPath: "polygon(100% 0, 8% 0, 0% 74%, 5% 80%, 20% 100%, 100% 100%)",
          }}
        />
        <div className="absolute inset-y-16 left-0 right-16 flex flex-col items-center justify-center px-10">
          <FilingShowcaseCard />

          <h2 className="mt-8 text-2xl font-medium text-[#1a1a1a] dark:text-[#e9eaee]">
            1,000,000+
          </h2>
          <p className="mt-2 max-w-sm text-center text-base font-medium leading-6 text-[#1a1a1a] dark:text-[#cfd2da]">
            Filings from insurance carriers, brokers, and reinsurers — tracked,
            parsed, and searchable in one workspace.
          </p>
          <button
            type="button"
            className="mt-4 rounded-lg border border-line bg-card px-4 py-2 text-xs font-normal text-foreground transition hover:bg-canvas"
          >
            Browse the filing index
          </button>
        </div>
      </div>
    </div>
  );
}

/** Floating product card — a constant-light "screenshot" in either theme. */
function FilingShowcaseCard() {
  return (
    <div className="w-[300px] rounded-2xl bg-white p-3.5 text-[#2b2926] shadow-[0_24px_60px_-12px_rgba(38,46,84,0.28)]">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
          <QuillMark className="size-3.5 text-[#2b2926]" />
          Quill
        </span>
        <X className="size-3.5 text-[#2b2926]/40" />
      </div>

      <div className="mt-3 flex gap-1 rounded-lg bg-[#f4f4f2] p-1 text-[0.8rem]">
        <span className="flex flex-1 items-center justify-center gap-1.5 rounded-md bg-white py-1.5 font-medium shadow-sm">
          <FileText className="size-3.5" /> Filing
        </span>
        <span className="flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 font-medium text-[#2b2926]/55">
          <Building2 className="size-3.5" /> Company
        </span>
      </div>

      <div className="mt-3">
        <p className="text-[0.92rem] font-semibold leading-tight">
          The Progressive Corporation
        </p>
        <p className="text-[0.8rem] text-[#2b2926]/55">
          10-K · Annual Report · FY2025
        </p>
        <span className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-[#e7f4e9] px-2 py-1 text-[0.72rem] font-medium text-[#2f7a44]">
          <span className="rounded bg-[#2f7a44] px-1 text-[0.64rem] font-semibold text-white">
            95
          </span>
          Active filer
        </span>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl border border-black/[0.08] p-1.5 text-center text-[0.68rem] text-[#2b2926]/70">
        <CardAction icon={<Plus className="size-4" />} label="Add to list" />
        <CardAction icon={<Bell className="size-4" />} label="Track" />
        <CardAction icon={<ExternalLink className="size-4" />} label="Open" />
      </div>

      <div className="mt-3 space-y-2 text-[0.8rem]">
        <div className="flex items-center gap-2.5">
          <Hash className="size-3.5 text-[#2b2926]/40" />
          <span>CIK 0000080661</span>
        </div>
        <div className="flex items-center gap-2.5">
          <MapPin className="size-3.5 text-[#2b2926]/40" />
          <span>Mayfield Village, OH · SIC 6331</span>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3 border-t border-black/[0.08] pt-2.5 text-[#2b2926]/40">
        <QuillMark className="size-3.5" />
        <FileText className="size-3.5" />
        <Link2 className="size-3.5" />
        <Building2 className="size-3.5" />
      </div>
    </div>
  );
}

function CardAction({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-lg py-1.5">
      <span className="text-[#2b2926]/70">{icon}</span>
      {label}
    </div>
  );
}

function VerifyEmailNotice({
  email,
  resendState,
  onResend,
  onBack,
}: {
  email: string;
  resendState: "idle" | "sending" | "sent";
  onResend: () => void;
  onBack: () => void;
}) {
  return (
    <div className="text-center">
      <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-canvas">
        <MailCheck className="size-6 text-lime-active" />
      </div>
      <h1 className="mt-4 text-xl font-semibold tracking-tight">Verify your email</h1>
      <p className="mt-2 text-sm leading-relaxed text-foreground/55">
        We sent a verification link to (please check spam box too.){" "}
        <span className="font-medium text-foreground">{email}</span>. Click it to
        activate your account, then log in.
      </p>
      <button
        type="button"
        onClick={onResend}
        disabled={resendState !== "idle"}
        className="mt-6 flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-lime text-sm font-semibold text-ink transition hover:bg-lime-hover disabled:opacity-70"
      >
        {resendState === "sending" && <Loader2 className="size-4 animate-spin" />}
        {resendState === "sent"
          ? "Sent — check your inbox ✓"
          : resendState === "sending"
            ? "Sending…"
            : "Resend email"}
      </button>
      <button
        type="button"
        onClick={onBack}
        className="mt-3 text-sm text-foreground/60 transition hover:text-foreground"
      >
        Back to login
      </button>
    </div>
  );
}
