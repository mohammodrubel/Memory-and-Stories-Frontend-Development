"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calendar, ArrowRight } from "lucide-react";

export default function StickyBookCta() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const SHOW_AT = 600;
    const onScroll = () => setVisible(window.scrollY > SHOW_AT);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Hide on routes where booking CTA is redundant.
  const HIDE_ON = ["/cart", "/checkout", "/auth", "/dashboard", "/packages"];
  const hideHere = HIDE_ON.some((p) => pathname?.startsWith(p));
  if (hideHere) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
          className="fixed bottom-5 right-5 z-40"
        >
          <Link
            href="/packages"
            aria-label="Book a session — view packages"
            className="group inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-2xl shadow-primary/30 ring-1 ring-primary/40 transition hover:bg-primary/90 hover:shadow-primary/50"
          >
            <Calendar className="h-4 w-4" />
            <span className="hidden sm:inline">Book a session</span>
            <span className="sm:hidden">Book</span>
            <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
