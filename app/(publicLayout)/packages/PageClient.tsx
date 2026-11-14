"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  AlertCircle,
  Clock,
  Calendar,
  Camera,
  Video,
  Sparkles,
  CheckCircle2,
  Crown,
  Tag,
} from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { useGetAllPackageQuery } from "@/app/redux/fetchers/package/packageApi";
import { Button } from "@/components/ui/button";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5 },
  }),
};

const fmt = (n?: number) =>
  typeof n === "number"
    ? `৳${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`
    : "—";

type Pkg = {
  id: string;
  title: string;
  description?: string;
  amount: number;
  onSale?: boolean;
  effectivePrice?: number;
  saleDiscount?: { type: string; value: number; amount: number } | null;
  days?: any[];
};

function computeStats(pkg: Pkg) {
  const days = pkg.days?.length || 0;
  const events =
    pkg.days?.reduce((a: number, d: any) => a + (d.events?.length || 0), 0) || 0;
  const photo =
    pkg.days?.reduce(
      (a: number, d: any) =>
        a + (d.events?.reduce((s: number, e: any) => s + (e.photographers || 0), 0) || 0),
      0,
    ) || 0;
  const video =
    pkg.days?.reduce(
      (a: number, d: any) =>
        a +
        (d.events?.reduce((s: number, e: any) => s + (e.cinematographers || 0), 0) || 0),
      0,
    ) || 0;
  const features =
    pkg.days?.reduce(
      (a: number, d: any) =>
        a +
        (d.events?.reduce(
          (s: number, e: any) => s + (e.features?.length || 0),
          0,
        ) || 0),
      0,
    ) || 0;
  return { days, events, photo, video, features };
}

export default function PackagesPage() {
  const { data, isLoading, isError, refetch } = useGetAllPackageQuery(undefined);
  const packages: Pkg[] = data?.data || [];

  // popular = mid-priced (middle by amount sorted asc) when 3+; or highest when 2
  const popularId = useMemo(() => {
    if (packages.length < 2) return null;
    const sorted = [...packages].sort((a, b) => (a.amount || 0) - (b.amount || 0));
    return sorted[Math.floor(sorted.length / 2)]?.id ?? null;
  }, [packages]);

  return (
    <div className="pt-28 pb-24">
      {/* HEADER */}
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(ellipse 55% 50% at 50% 30%, hsl(var(--primary) / 0.08), transparent 70%)",
          }}
        />
        <div className="mx-auto max-w-6xl px-6 py-14 text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-primary">
            Investment
          </p>
          <h1 className="font-display text-5xl font-bold leading-tight md:text-6xl">
            Packages
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-muted-foreground">
            Choose the perfect package for your vision. Every package includes professional
            retouching and a private online gallery.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
            <Bullet>Color-graded delivery</Bullet>
            <Bullet>Private online gallery</Bullet>
            <Bullet>Manual payment review</Bullet>
            <Bullet>Half-pay supported</Bullet>
          </div>
        </div>
      </section>

      {/* GRID */}
      <section className="mx-auto max-w-6xl px-6">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-[480px] rounded-2xl border border-border bg-muted/30 animate-pulse" />
            ))}
          </div>
        ) : isError ? (
          <div className="mx-auto max-w-md rounded-xl border border-destructive/40 bg-destructive/10 p-6 text-center">
            <AlertCircle className="mx-auto mb-2 h-8 w-8 text-destructive" />
            <p className="text-sm text-destructive">Could not load packages.</p>
            <Button onClick={() => refetch()} variant="outline" className="mt-3">
              Retry
            </Button>
          </div>
        ) : packages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border py-16 text-center text-muted-foreground">
            No packages yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg, i) => {
              const s = computeStats(pkg);
              const isPopular = pkg.id === popularId;
              return (
                <motion.article
                  key={pkg.id}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUp}
                  custom={i}
                  className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-card transition hover:-translate-y-1 hover:shadow-2xl ${
                    isPopular
                      ? "border-primary/50 ring-1 ring-primary/30"
                      : "border-border"
                  }`}
                >
                  {/* visual top strip */}
                  <div
                    className={`relative h-32 overflow-hidden ${
                      isPopular
                        ? "bg-gradient-to-br from-primary/30 via-primary/10 to-transparent"
                        : "bg-gradient-to-br from-primary/15 via-primary/5 to-transparent"
                    }`}
                  >
                    {/* dot grid pattern */}
                    <div
                      className="absolute inset-0 opacity-[0.06]"
                      style={{
                        backgroundImage:
                          "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
                        backgroundSize: "20px 20px",
                      }}
                    />
                    <div className="absolute right-4 top-4 flex flex-col items-end gap-1.5">
                      {isPopular && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground shadow-md">
                          <Crown className="h-3 w-3" /> Popular
                        </span>
                      )}
                      {pkg.onSale && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white shadow-md">
                          <Tag className="h-3 w-3" /> On sale
                        </span>
                      )}
                    </div>
                    <Camera className="absolute -bottom-4 -right-2 h-28 w-28 text-primary/15" />
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    {/* TITLE + PRICE */}
                    <h3 className="font-display text-2xl font-bold leading-tight">
                      {pkg.title}
                    </h3>
                    {pkg.description && (
                      <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                        {pkg.description}
                      </p>
                    )}

                    <div className="mt-5 flex items-baseline gap-2 flex-wrap">
                      {pkg.onSale ? (
                        <>
                          <span className="font-display text-4xl font-bold text-foreground">
                            {fmt(pkg.effectivePrice)}
                          </span>
                          <span className="font-display text-lg font-medium text-muted-foreground line-through">
                            {fmt(pkg.amount)}
                          </span>
                        </>
                      ) : (
                        <span className="font-display text-4xl font-bold text-foreground">
                          {fmt(pkg.amount)}
                        </span>
                      )}
                      <span className="text-xs text-muted-foreground">total</span>
                    </div>

                    {/* STAT ROW */}
                    <div className="mt-5 grid grid-cols-2 gap-2 text-xs">
                      <StatRow icon={Clock} label={`${s.days} day${s.days !== 1 ? "s" : ""}`} />
                      <StatRow
                        icon={Calendar}
                        label={`${s.events} event${s.events !== 1 ? "s" : ""}`}
                      />
                      <StatRow icon={Camera} label={`${s.photo} photo`} />
                      <StatRow icon={Video} label={`${s.video} video`} />
                    </div>

                    {/* INCLUSIONS */}
                    <div className="mt-5 flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs">
                      <Sparkles className="h-3.5 w-3.5 text-primary" />
                      <span className="text-muted-foreground">
                        <span className="font-semibold text-foreground">{s.features}</span> inclusion{s.features !== 1 ? "s" : ""}
                        {" · "}retouching + gallery
                      </span>
                    </div>

                    {/* CTA */}
                    <Link
                      href={`/packages/${pkg.id}`}
                      className={`mt-auto inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-3 text-sm font-semibold transition ${
                        isPopular
                          ? "bg-primary text-primary-foreground hover:bg-primary/90"
                          : "border border-border bg-background hover:border-primary/60 hover:bg-primary/10"
                      }`}
                      style={{ marginTop: "1.5rem" }}
                    >
                      View details
                      <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function StatRow({ icon: Icon, label }: { icon: any; label: string }) {
  return (
    <div className="flex items-center gap-1.5 rounded-md bg-muted/30 px-2 py-1.5 text-muted-foreground">
      <Icon className="h-3 w-3 text-primary" />
      <span>{label}</span>
    </div>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1">
      <CheckCircle2 className="h-3 w-3 text-primary" />
      {children}
    </span>
  );
}
