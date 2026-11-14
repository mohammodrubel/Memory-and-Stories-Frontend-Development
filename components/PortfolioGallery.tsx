"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X, AlertCircle, ImageOff, ChevronLeft, ChevronRight } from "lucide-react";
import {
  useGetAllPortfoliosQuery,
  useGetPortfolioCategoriesQuery,
} from "@/app/redux/fetchers/portfolio/portfolioApi";
import { Button } from "@/components/ui/button";
import { buildAlt } from "@/lib/seo";
import { cn } from "@/lib/utils";

type Cat = { id: string; name: string };
type Portfolio = {
  id: string;
  image: string;
  title?: string | null;
  sortOrder: number;
  categories: Cat[];
};

/** Column count follows viewport so masonry stays responsive. */
function useColumns() {
  const [cols, setCols] = useState(3);
  useEffect(() => {
    const calc = () => setCols(window.innerWidth >= 1024 ? 3 : window.innerWidth >= 640 ? 2 : 1);
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, []);
  return cols;
}

export default function PortfolioGallery({
  limit = 500,
  hideEmptyCategories = false,
}: {
  limit?: number;
  hideEmptyCategories?: boolean;
}) {
  const [active, setActive] = useState<string>("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [brokenIds, setBrokenIds] = useState<Set<string>>(new Set());
  const reduce = useReducedMotion();
  const cols = useColumns();

  const { data, isLoading, isError, refetch } = useGetAllPortfoliosQuery(
    { limit, sortBy: "sortOrder", sortOrder: "asc" },
    { refetchOnMountOrArgChange: true }
  );
  const { data: catData } = useGetPortfolioCategoriesQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const all: Portfolio[] = useMemo(
    () => ((data?.data || []) as Portfolio[]).filter((i) => i.image && !brokenIds.has(i.id)),
    [data, brokenIds]
  );
  const allCats: (Cat & { count: number })[] = catData?.data || [];
  const categories = useMemo(
    () =>
      hideEmptyCategories
        ? allCats.filter((c) => all.some((i) => i.categories?.some((x) => x.id === c.id)))
        : allCats,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [catData, all, hideEmptyCategories]
  );

  // Filtering preserves the server order (sortOrder asc), so sorting never breaks.
  const items = useMemo(
    () => (active === "all" ? all : all.filter((i) => i.categories?.some((c) => c.id === active))),
    [all, active]
  );

  // Round-robin keeps visual reading order (left→right, top→bottom) = sort order.
  const columns = useMemo(() => {
    const out: { item: Portfolio; index: number }[][] = Array.from({ length: cols }, () => []);
    items.forEach((item, index) => out[index % cols].push({ item, index }));
    return out;
  }, [items, cols]);

  const markBroken = (id: string) =>
    setBrokenIds((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));

  const [dir, setDir] = useState(1);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const close = useCallback(() => setLightboxIndex(null), []);
  const openAt = useCallback((i: number) => {
    setDir(1);
    setLightboxIndex(i);
  }, []);
  const step = useCallback(
    (d: number) => {
      setDir(d);
      setLightboxIndex((i) => (i === null || !items.length ? i : (i + d + items.length) % items.length));
    },
    [items.length]
  );

  // Preload neighbours for instant next/prev.
  useEffect(() => {
    if (lightboxIndex === null || items.length < 2) return;
    [1, -1].forEach((d) => {
      const n = items[(lightboxIndex + d + items.length) % items.length];
      if (n) new window.Image().src = n.image;
    });
  }, [lightboxIndex, items]);

  const isOpen = lightboxIndex !== null && lightboxIndex < items.length;
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen, close, step]);

  const current = isOpen ? items[lightboxIndex!] : null;
  const chip = (isActive: boolean) =>
    cn(
      "rounded-full border px-4 py-1.5 text-xs font-medium tracking-wide transition-colors",
      isActive
        ? "border-primary bg-primary text-primary-foreground"
        : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
    );

  return (
    <div>
      <section>
        {categories.length > 0 && (
          <div
            role="tablist"
            aria-label="Portfolio categories"
            className="mb-10 flex flex-wrap items-center justify-center gap-2"
          >
            <button
              role="tab"
              aria-selected={active === "all"}
              onClick={() => setActive("all")}
              className={chip(active === "all")}
            >
              All
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                role="tab"
                aria-selected={active === c.id}
                onClick={() => setActive(c.id)}
                className={chip(active === c.id)}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[4/5] animate-pulse rounded-2xl border border-border bg-muted/30"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="mx-auto max-w-md rounded-xl border border-destructive/40 bg-destructive/10 p-8 text-center">
            <AlertCircle className="mx-auto mb-3 h-8 w-8 text-destructive" />
            <p className="text-sm text-destructive">Could not load portfolio.</p>
            <Button onClick={() => refetch()} variant="outline" className="mt-4">
              Retry
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="mx-auto max-w-md rounded-2xl border border-dashed border-border py-20 text-center text-muted-foreground">
            <ImageOff className="mx-auto mb-3 h-8 w-8" />
            <p>{active === "all" ? "No portfolio items yet." : "No photos in this category yet."}</p>
          </div>
        ) : (
          <div className="flex items-start gap-4 sm:gap-6">
            {columns.map((col, ci) => (
              <div key={`${cols}-${ci}`} className="flex min-w-0 flex-1 flex-col gap-4 sm:gap-6">
                <AnimatePresence mode="popLayout" initial={false}>
                  {col.map(({ item, index }) => (
                    <motion.button
                      key={item.id}
                      layout={!reduce}
                      initial={{ opacity: 0, y: reduce ? 0 : 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      onClick={() => openAt(index)}
                      aria-label={item.title || "Open photo"}
                      className="group relative block w-full overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow duration-300 hover:shadow-xl"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt={buildAlt(item.title || "Portfolio")}
                        loading="lazy"
                        decoding="async"
                        onError={() => markBroken(item.id)}
                        className="block h-auto w-full min-h-[8rem] transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                      />
                    </motion.button>
                  ))}
                </AnimatePresence>
              </div>
            ))}
          </div>
        )}
      </section>

      <AnimatePresence>
        {current && (
          <motion.div
            key="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label="Photo viewer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.25 }}
            className="fixed inset-0 z-50 flex touch-pan-y items-center justify-center bg-black/90 p-3 backdrop-blur-md sm:p-8"
            onClick={close}
            onTouchStart={(e) => {
              touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
            }}
            onTouchEnd={(e) => {
              const st = touchStart.current;
              touchStart.current = null;
              if (!st) return;
              const dx = e.changedTouches[0].clientX - st.x;
              const dy = e.changedTouches[0].clientY - st.y;
              if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
            }}
          >
            <button
              aria-label="Close"
              onClick={(e) => {
                e.stopPropagation();
                close();
              }}
              className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white transition-colors hover:border-primary hover:text-primary sm:right-6 sm:top-6"
            >
              <X size={20} />
            </button>

            {items.length > 1 && (
              <>
                <button
                  aria-label="Previous image"
                  onClick={(e) => {
                    e.stopPropagation();
                    step(-1);
                  }}
                  className="absolute left-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white transition-colors hover:border-primary hover:text-primary sm:left-6"
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  aria-label="Next image"
                  onClick={(e) => {
                    e.stopPropagation();
                    step(1);
                  }}
                  className="absolute right-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white transition-colors hover:border-primary hover:text-primary sm:right-6"
                >
                  <ChevronRight size={22} />
                </button>
              </>
            )}

            <div
              className="flex max-h-full max-w-full flex-col items-center gap-3"
              onClick={(e) => e.stopPropagation()}
            >
              <AnimatePresence mode="wait" initial={false} custom={dir}>
                <motion.img
                  key={current.id}
                  src={current.image}
                  alt={buildAlt(current.title || "Portfolio")}
                  custom={dir}
                  initial={{ opacity: 0, x: reduce ? 0 : dir * 24, scale: reduce ? 1 : 0.98 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: reduce ? 0 : dir * -24 }}
                  transition={{ duration: reduce ? 0 : 0.2 }}
                  draggable={false}
                  className="max-h-[78vh] max-w-full select-none rounded-lg object-contain shadow-2xl"
                />
              </AnimatePresence>
              <p className="text-xs tracking-wide text-white/70" aria-live="polite">
                {(lightboxIndex ?? 0) + 1} / {items.length}
                {current.categories?.length ? ` · ${current.categories.map((c) => c.name).join(", ")}` : ""}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
