"use client";

import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";

function Dashboard() {
  const router = useRouter();
  const user = useSelector((state: any) => state.auth.user);

  useEffect(() => {
    if (!user) {
      router.replace("/auth");
      return;
    }
    const role = user.role?.toLowerCase();
    if (role === "admin" || role === "manager") {
      router.replace("/dashboard/admin");
    } else {
      router.replace("/dashboard/user/bookings");
    }
  }, [user, router]);

  return (
    <div className="flex items-center justify-center min-h-[40vh]">
      <p className="text-muted-foreground text-sm">Loading dashboard...</p>
    </div>
  );
}

export default Dashboard;
