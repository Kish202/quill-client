import { Link } from "react-router-dom";
import type { ReactNode } from "react";

import { QuillLogo } from "@/components/brand/logo";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col bg-background text-foreground">
      <div className="absolute left-7 top-6">
        <Link to="/login">
          <QuillLogo className="text-foreground" markClassName="size-5" />
        </Link>
      </div>
      <div className="flex flex-1 items-center justify-center px-6 py-20">
        <div className="w-full max-w-[360px]">{children}</div>
      </div>
    </div>
  );
}
