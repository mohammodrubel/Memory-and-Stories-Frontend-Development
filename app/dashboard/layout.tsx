"use client";

import { ChevronLeft, ChevronDown, Menu, LogOut } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/logo.png";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, useMemo } from "react";
import { adminNav, adminNavGroups, userNav, type NavItem } from "./navigation";
import NotificationBell from "@/components/dashboard/NotificationBell";
import DeliveryNotifier from "@/components/user/DeliveryNotifier";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../redux/fetchers/auth/authSlice";

function Dashboard({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch();

  const user = useSelector((state: any) => state.auth.user);

  const role = String(user?.role || "").toLowerCase();
  const isAdmin = role === "admin" || role === "manager";
  const navigation: NavItem[] = isAdmin ? adminNav : userNav;

  // Auto-open the group containing the current route. Others remember user toggle.
  const initialOpenGroups = useMemo(() => {
    if (!isAdmin) return new Set<string>();
    const open = new Set<string>();
    adminNavGroups.forEach((g) => {
      const match = g.items.some(
        (it) => pathname === it.to || pathname?.startsWith(it.to + "/"),
      );
      if (match) open.add(g.section);
    });
    // Default: open Overview + the matched section
    if (open.size === 0) open.add("Overview");
    return open;
  }, [isAdmin, pathname]);
  const [openGroups, setOpenGroups] = useState<Set<string>>(initialOpenGroups);
  useEffect(() => {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      initialOpenGroups.forEach((s) => next.add(s));
      return next;
    });
  }, [initialOpenGroups]);

  const toggleGroup = (section: string) => {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(section)) next.delete(section);
      else next.add(section);
      return next;
    });
  };

  const allPaths = useMemo(() => navigation.map((i) => i.to), [navigation]);
  const isItemActive = (to: string) => {
    if (pathname === to) return true;
    const hasChildPath = allPaths.some((p) => p !== to && p.startsWith(to + "/"));
    if (hasChildPath) return false;
    return pathname?.startsWith(to + "/") ?? false;
  };

  // ✅ Redirect (fixed)
  useEffect(() => {
    if (!user) {
      router.push("/auth");
      return;
    }
    if (!isAdmin && pathname?.startsWith("/dashboard/admin")) {
      router.replace("/dashboard/user/bookings");
    }
  }, [user, isAdmin, pathname, router]);

  if (!user) return null;
  if (!isAdmin && pathname?.startsWith("/dashboard/admin")) return null;

  // ✅ Logout handler
  const handleLogout = () => {
    dispatch(logout());
    router.push("/auth");
  };

  // ✅ Generate initials safely
  const getInitials = (name: string) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside
        className={`hidden md:flex flex-col glass border-r border-border transition-all duration-300 ${
          collapsed ? "w-16" : "w-64"
        }`}
      >
        {/* Logo */}
        <div className="h-24 flex items-center px-4 border-b border-border justify-between">
          {!collapsed && (
            <Link
              href={isAdmin ? "/dashboard/admin" : "/dashboard"}
              className="flex items-center"
            >
              <Image
                src={logo}
                alt="Memory and Story Photography"
                width={80}
                height={80}
                className="h-20 w-auto"
                priority
              />
            </Link>
          )}

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-8 h-8 rounded-lg glass flex items-center justify-center"
          >
            <ChevronLeft
              size={16}
              className={`transition-transform ${
                collapsed ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-3 overflow-y-auto">
          {isAdmin
            ? adminNavGroups.map((group) => {
                const isOpen = openGroups.has(group.section);
                const groupHasActive = group.items.some((it) => isItemActive(it.to));
                return (
                  <div key={group.section} className="space-y-1">
                    {!collapsed ? (
                      <button
                        type="button"
                        onClick={() => toggleGroup(group.section)}
                        className={`w-full flex items-center justify-between px-3 py-1.5 text-[10px] uppercase tracking-wider font-semibold transition ${
                          groupHasActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <span>{group.section}</span>
                        <ChevronDown
                          size={12}
                          className={`transition-transform ${isOpen ? "" : "-rotate-90"}`}
                        />
                      </button>
                    ) : (
                      <div className="h-px bg-border/40 mx-2" />
                    )}
                    {(isOpen || collapsed) &&
                      group.items.map((item) => {
                        const active = isItemActive(item.to);
                        return (
                          <Link
                            key={item.to}
                            href={item.to}
                            title={collapsed ? item.label : undefined}
                            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition ${
                              active
                                ? "glass-strong text-primary"
                                : "text-muted-foreground hover:text-foreground hover:bg-secondary/30"
                            } ${collapsed ? "justify-center" : ""}`}
                          >
                            <item.icon size={18} />
                            {!collapsed && <span className="truncate">{item.label}</span>}
                          </Link>
                        );
                      })}
                  </div>
                );
              })
            : navigation.map((item) => {
                const active = isItemActive(item.to);
                return (
                  <Link
                    key={item.to}
                    href={item.to}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                      active
                        ? "glass-strong text-primary"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary/30"
                    }`}
                  >
                    <item.icon size={18} />
                    {!collapsed && <span>{item.label}</span>}
                  </Link>
                );
              })}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-border">
          <button
            onClick={handleLogout}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm w-full hover:text-destructive ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <LogOut size={18} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-4 border-b">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden"
          >
            <Menu size={20} />
          </button>

          <div className="text-sm">
            Welcome,{" "}
            <strong>
              {user?.name?.split(" ")[0] || "User"}
            </strong>
          </div>

          <div className="flex items-center gap-2">
            <NotificationBell />
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold">
              {getInitials(user?.name)}
            </div>
          </div>
        </header>
        <DeliveryNotifier />

        {/* Mobile Sidebar */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <div
              className="flex-1 bg-black/50"
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside className="w-64 bg-background border-r p-4 overflow-y-auto">
              {isAdmin
                ? adminNavGroups.map((group) => (
                    <div key={group.section} className="mb-4">
                      <div className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground mb-1">
                        {group.section}
                      </div>
                      {group.items.map((item) => (
                        <Link
                          key={item.to}
                          href={item.to}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-2 py-2 text-sm"
                        >
                          <item.icon size={16} /> {item.label}
                        </Link>
                      ))}
                    </div>
                  ))
                : navigation.map((item) => (
                    <Link
                      key={item.to}
                      href={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block py-2"
                    >
                      {item.label}
                    </Link>
                  ))}

              <button
                onClick={() => {
                  dispatch(logout());
                  router.push("/auth");
                }}
                className="mt-4 flex items-center gap-2"
              >
                <LogOut size={18} /> Logout
              </button>
            </aside>
          </div>
        )}

        {/* Content */}
        <main className="p-4">{children}</main>
      </div>
    </div>
  );
}

export default Dashboard;