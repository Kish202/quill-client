import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { QuillMark } from "@/components/brand/logo";

export function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <QuillMark className="size-7 animate-pulse text-foreground/40" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
}
