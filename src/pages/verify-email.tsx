import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, XCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import { AuthLayout } from "@/components/auth/auth-layout";

export default function VerifyEmailPage() {
  const [params] = useSearchParams();
  const ok = params.get("status") === "success";

  return (
    <AuthLayout>
      <div className="text-center">
        <div
          className={cn(
            "mx-auto flex size-12 items-center justify-center rounded-2xl",
            ok
              ? "bg-[#e7f4e9] text-[#2f7a44] dark:bg-[#21392b] dark:text-[#8fd0a4]"
              : "bg-destructive/10 text-destructive"
          )}
        >
          {ok ? <CheckCircle2 className="size-6" /> : <XCircle className="size-6" />}
        </div>
        <h1 className="mt-4 text-xl font-semibold tracking-tight">
          {ok ? "Email verified" : "Link invalid or expired"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-foreground/55">
          {ok
            ? "Your email address has been confirmed — you're all set."
            : "This verification link is no longer valid. Try logging in again to get a fresh one."}
        </p>
        <Link
          to={ok ? "/home" : "/login"}
          className="mt-5 inline-flex items-center justify-center rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background transition hover:bg-foreground/90"
        >
          {ok ? "Continue to Quill" : "Go to login"}
        </Link>
      </div>
    </AuthLayout>
  );
}
