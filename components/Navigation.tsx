"use client";

import { useEffect, useRef, useState } from "react";
import {
  Menu,
  X,
  ShoppingBag,
  Home,
  Image as ImageIcon,
  Sparkles,
  Package,
  Store,
  LayoutDashboard,
  LogIn,
  Info,
  Mail,
  type LucideIcon,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import logo from "@/assets/logo.png";
import Image from "next/image";
import { useSelector } from "react-redux";

type NavLink = { label: string; to: string; icon: LucideIcon };

const navLinks: NavLink[] = [
  { label: "Home", to: "/", icon: Home },
  { label: "Portfolio", to: "/portfolio", icon: ImageIcon },
  { label: "Services", to: "/services", icon: Sparkles },
  { label: "Packages", to: "/packages", icon: Package },
  { label: "Shop", to: "/shop", icon: Store },
  { label: "About", to: "/about-us", icon: Info },
  { label: "Contact", to: "/contact", icon: Mail },
];

const isActive = (pathname: string | null, to: string) => {
  if (!pathname) return false;
  if (to === "/") return pathname === "/";
  return pathname === to || pathname.startsWith(`${to}/`);
};

export default function Header() {
  const user = useSelector((state: any) => state.auth.user);
  const cartItems = useSelector((state: any) => state.cart?.items || []);
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    const SCROLL_TOP_THRESHOLD = 80;
    const DELTA = 8;
    lastY.current = window.scrollY;

    const onScroll = () => {
      if (open) return;
      const y = window.scrollY;
      const dy = y - lastY.current;
      if (Math.abs(dy) < DELTA) return;
      if (y < SCROLL_TOP_THRESHOLD) {
        setHidden(false);
      } else if (dy > 0) {
        setHidden(true);
      } else {
        setHidden(false);
      }
      lastY.current = y;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);

  return (
    <motion.header
      initial={false}
      animate={{ y: hidden ? "-100%" : "0%" }}
      transition={{ type: "tween", duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
      className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/85 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70"
    >
      <div className="max-w-7xl mx-auto px-6 h-24 flex items-center justify-between">
        
        {/* Logo */}
        <Link href="/" aria-label="Memory and Story — home">
          <Image
            width={120}
            height={120}
            priority
            sizes="120px"
            className="h-auto w-[120px] rounded-b-full"
            src={logo}
            alt="Memory and Story — Photography & Cinematic Photography"
          />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((l) => {
            const active = isActive(pathname, l.to);
            const Icon = l.icon;
            return (
              <Link
                key={l.to}
                href={l.to}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium tracking-wide transition ${
                  active
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                }`}
              >
                <Icon size={16} className={active ? "text-primary" : ""} />
                {l.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Side */}
        <div className="flex items-center gap-4">
          
          {/* Cart */}
          <Link
            href="/cart"
            aria-label={`Cart${cartItems.length > 0 ? ` (${cartItems.length} items)` : ""}`}
            className="relative p-2 text-muted-foreground hover:text-foreground transition"
          >
            <ShoppingBag size={20} aria-hidden="true" />
            {cartItems.length > 0 && (
              <span
                aria-hidden="true"
                className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] leading-none flex items-center justify-center font-bold ring-2 ring-background"
              >
                {cartItems.length > 99 ? "99+" : cartItems.length}
              </span>
            )}
          </Link>

          {/* Auth Button (Desktop) */}
          {user ? (
            <Link
              href="/dashboard"
              className="hidden md:inline-flex items-center gap-2 text-sm px-4 py-2 rounded-full border border-border bg-card hover:border-primary/60 hover:bg-primary/10 transition"
            >
              <LayoutDashboard size={16} className="text-primary" />
              Dashboard
            </Link>
          ) : (
            <Link
              href="/auth"
              className="hidden md:inline-flex items-center gap-2 text-sm px-4 py-2 rounded-full border border-border bg-card hover:border-primary/60 hover:bg-primary/10 transition"
            >
              <LogIn size={16} className="text-primary" />
              Login
            </Link>
          )}

          {/* Mobile Toggle */}
          <button
            className="md:hidden"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass-strong border-t border-border"
          >
            <nav className="flex flex-col p-6 gap-2">
              {navLinks.map((l) => {
                const active = isActive(pathname, l.to);
                const Icon = l.icon;
                return (
                  <Link
                    key={l.to}
                    href={l.to}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex items-center gap-3 rounded-xl px-3 py-3 text-base font-medium transition ${
                      active
                        ? "bg-primary/15 text-primary"
                        : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                    }`}
                  >
                    <Icon size={18} className={active ? "text-primary" : ""} />
                    {l.label}
                  </Link>
                );
              })}

              {/* Auth (Mobile) */}
              {user ? (
                <Link
                  href="/dashboard"
                  onClick={() => setOpen(false)}
                  className="mt-2 inline-flex items-center gap-3 rounded-xl border border-border bg-card px-3 py-3 text-base font-semibold text-foreground hover:bg-primary/10 transition"
                >
                  <LayoutDashboard size={18} className="text-primary" />
                  Dashboard
                </Link>
              ) : (
                <Link
                  href="/auth"
                  onClick={() => setOpen(false)}
                  className="mt-2 inline-flex items-center gap-3 rounded-xl border border-border bg-card px-3 py-3 text-base font-semibold text-foreground hover:bg-primary/10 transition"
                >
                  <LogIn size={18} className="text-primary" />
                  Login
                </Link>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}