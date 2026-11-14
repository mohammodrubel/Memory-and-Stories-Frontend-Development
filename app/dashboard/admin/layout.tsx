"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { Loader2, ShieldAlert } from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const user = useSelector((s: any) => s.auth?.user);

  useEffect(() => {
    if (!user) {
      router.push("/auth");
      return;
    }
    const r = user.role?.toLowerCase();
    if (r !== "admin" && r !== "manager") {
      router.replace("/dashboard");
    }
  }, [user, router]);

  if (!user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Checking session…
      </div>
    );
  }

  const r2 = user.role?.toLowerCase();
  if (r2 !== "admin" && r2 !== "manager") {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-2 text-center">
        <ShieldAlert className="h-8 w-8 text-destructive" />
        <h2 className="text-lg font-semibold">Admin only</h2>
        <p className="text-sm text-muted-foreground">
          You don&apos;t have permission to view this page. Redirecting…
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
