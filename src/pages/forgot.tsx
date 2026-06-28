import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Loader2, ArrowLeft, MailCheck } from "lucide-react";

import { AuthLayout } from "@/components/auth/auth-layout";
import { forgotPassword } from "@/lib/api";

export default function ForgotPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await forgotPassword(email.trim());
      setSent(true);
    } catch {
      // forgot always returns ok; still show the confirmation
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      {sent ? (
        <div className="text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-canvas">
            <MailCheck className="size-6 text-lime-active" />
          </div>
          <h1 className="mt-4 text-xl font-semibold tracking-tight">Check your email</h1>
          <p className="mt-2 text-sm leading-relaxed text-foreground/55">
            If an account exists for{" "}
            <span className="font-medium text-foreground">{email}</span>, we&apos;ve
            sent a link to reset your password.
          </p>
          <Link
            to="/login"
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
          >
            <ArrowLeft className="size-4" /> Back to login
          </Link>
        </div>
      ) : (
        <>
          <h1 className="text-xl font-semibold tracking-tight">Forgot password?</h1>
          <p className="mt-1.5 text-sm text-foreground/55">
            Enter your email and we&apos;ll send you a reset link.
          </p>
          <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Work Email"
                autoComplete="email"
                className="h-9 w-full rounded-lg border border-line bg-card px-3 text-sm text-foreground outline-none transition placeholder:text-foreground/50 focus:border-foreground/30 focus:ring-2 focus:ring-foreground/10"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="flex h-9 items-center justify-center gap-2 rounded-lg bg-lime text-sm font-semibold text-ink transition hover:bg-lime-hover disabled:opacity-70"
            >
              {loading && <Loader2 className="size-4 animate-spin" />}
              Send reset link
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
