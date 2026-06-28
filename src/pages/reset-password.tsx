import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Loader2, Eye, EyeOff, ArrowLeft, CheckCircle2, XCircle } from "lucide-react";

import { AuthLayout } from "@/components/auth/auth-layout";
import { resetPassword } from "@/lib/api";

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await resetPassword(token, password);
      setDone(true);
    } catch (err) {
      setError((err as Error)?.message || "Couldn't reset your password.");
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <AuthLayout>
        <div className="text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <XCircle className="size-6" />
          </div>
          <h1 className="mt-4 text-xl font-semibold tracking-tight">Invalid reset link</h1>
          <p className="mt-2 text-sm text-foreground/55">
            This link is missing its token. Request a new one from the login page.
          </p>
          <Link
            to="/forgot"
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
          >
            <ArrowLeft className="size-4" /> Request a new link
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      {done ? (
        <div className="text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[#e7f4e9] text-[#2f7a44] dark:bg-[#21392b] dark:text-[#8fd0a4]">
            <CheckCircle2 className="size-6" />
          </div>
          <h1 className="mt-4 text-xl font-semibold tracking-tight">Password updated</h1>
          <p className="mt-2 text-sm text-foreground/55">
            You can now log in with your new password.
          </p>
          <Link
            to="/login"
            className="mt-5 inline-flex items-center justify-center rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background transition hover:bg-foreground/90"
          >
            Go to login
          </Link>
        </div>
      ) : (
        <>
          <h1 className="text-xl font-semibold tracking-tight">Set a new password</h1>
          <p className="mt-1.5 text-sm text-foreground/55">
            Choose a new password for your account.
          </p>
          <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold">New password</label>
              <div className="relative">
                <input
                  type={show ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                  className="h-9 w-full rounded-lg border border-line bg-card px-3 pr-10 text-sm text-foreground outline-none transition placeholder:text-foreground/50 focus:border-foreground/30 focus:ring-2 focus:ring-foreground/10"
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground/70 transition hover:text-foreground"
                  aria-label={show ? "Hide password" : "Show password"}
                >
                  {show ? <Eye className="size-[18px]" /> : <EyeOff className="size-[18px]" />}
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
              className="flex h-9 items-center justify-center gap-2 rounded-lg bg-lime text-sm font-semibold text-ink transition hover:bg-lime-hover disabled:opacity-70"
            >
              {loading && <Loader2 className="size-4 animate-spin" />}
              Update password
            </button>
          </form>
          <Link
            to="/login"
            className="mt-5 inline-flex items-center gap-1.5 text-sm text-foreground/60 transition hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> Back to login
          </Link>
        </>
      )}
    </AuthLayout>
  );
}
