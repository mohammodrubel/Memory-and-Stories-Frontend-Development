"use client";

import { motion, Variants } from "framer-motion";
import Link from "next/link";
import { useMemo } from "react";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  Crown,
  Sparkles,
  Video,
} from "lucide-react";
import { useGetAllPackageQuery } from "@/app/redux/fetchers/package/packageApi";

type Pkg = {
  id: string;
  title?: string;
  name?: string;
  amount?: number;
  price?: number;
  description?: string;
  days?: Array<{
    dayName?: string;
    events?: Array<{
      photographers?: number;
      cinematographers?: number;
      features?: { name?: string }[];
    }>;
  }>;
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: (custom: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: custom * 0.1,
      duration: 0.5,
      ease: [0.43, 0.13, 0.23, 0.96],
    },
  }),
};

const fmt = (n?: number) =>
  typeof n === "number"
    ? `৳${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`
    : "—";

function computeStats(pkg: Pkg) {
  const days = pkg.days?.length || 0;
  const events =
    pkg.days?.reduce(
      (a: number, d) => a + (d.events?.length || 0),
      0,
    ) || 0;
  const photo =
    pkg.days?.reduce(
      (a, d) =>
        a +
        (d.events?.reduce((s, e) => s + (e.photographers || 0), 0) || 0),
      0,
    ) || 0;
  const video =
    pkg.days?.reduce(
      (a, d) =>
        a +
        (d.events?.reduce(
          (s, e) => s + (e.cinematographers || 0),
          0,
        ) || 0),
      0,
    ) || 0;
  const features =
    pkg.days?.reduce(
      (a, d) =>
        a +
        (d.events?.reduce(
          (s, e) => s + (e.features?.length || 0),
          0,
        ) || 0),
      0,
    ) || 0;
  return { days, events, photo, video, features };
}

function PackagesSection() {
  const { data, isLoading, isError } = useGetAllPackageQuery({ limit: 3 });
  const packages: Pkg[] = data?.data || [];

  const popularId = useMemo(() => {
    if (packages.length < 2) return null;
    const sorted = [...packages].sort(
      (a, b) => (a.amount ?? a.price ?? 0) - (b.amount ?? b.price ?? 0),
    );
    return sorted[Math.floor(sorted.length / 2)]?.id ?? null;
  }, [packages]);

  return (
    <section className="relative section-padding overflow-hidden">
      {/* radial accent — same vibe as /packages */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 55% 50% at 50% 30%, hsl(var(--primary) / 0.08), transparent 70%)",
        }}
      />

      <div className="mx-auto max-w-7xl">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="text-center mb-12"
        >
          <motion.p
            variants={fadeUp}
            custom={0}
            className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-primary"
          >
            Investment
          </motion.p>
          <motion.h2
            variants={fadeUp}
            custom={1}
            className="font-display text-4xl md:text-6xl font-bold gradient-text"
          >
            Packages
          </motion.h2>
          <motion.p
            variants={fadeUp}
            custom={2}
            className="mx-auto mt-4 max-w-xl text-base text-muted-foreground"
          >
            Choose the perfect package for your vision. Every package includes
            professional retouching and a private online gallery.
          </motion.p>
          <motion.div
            variants={fadeUp}
            custom={3}
            className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground"
          >
            <Bullet>Color-graded delivery</Bullet>
            <Bullet>Private online gallery</Bullet>
            <Bullet>Manual payment review</Bullet>
            <Bullet>Half-pay supported</Bullet>
          </motion.div>
        </motion.div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-[460px] rounded-2xl border border-border bg-muted/30 animate-pulse"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="mx-auto max-w-md rounded-lg border border-destructive/40 bg-destructive/10 p-6 text-center">
            <AlertCircle className="mx-auto mb-2 h-8 w-8 text-destructive" />
            <p className="text-sm text-destructive">Could not load packages.</p>
          </div>
        ) : packages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border py-16 text-center text-muted-foreground">
            No packages yet.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {packages.map((pkg, i) => {
                const s = computeStats(pkg);
                const amount = pkg.amount ?? pkg.price ?? 0;
                const title = pkg.title ?? pkg.name ?? "Package";
                const isPopular = pkg.id === popularId;
                return (
                  <motion.article
                    key={pkg.id}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.1 }}
                    variants={fadeUp}
                    custom={i + 3}
                    className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-card transition hover:-translate-y-1 hover:shadow-2xl ${
                      isPopular
                        ? "border-primary/50 ring-1 ring-primary/30"
                        : "border-border"
                    }`}
                  >
                    {/* visual top strip */}
                    <div
                      className={`relative h-28 overflow-hidden ${
                        isPopular
                          ? "bg-gradient-to-br from-primary/30 via-primary/10 to-transparent"
                          : "bg-gradient-to-br from-primary/15 via-primary/5 to-transparent"
                      }`}
                    >
                      <div
                        className="absolute inset-0 opacity-[0.06]"
                        style={{
                          backgroundImage:
                            "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
                          backgroundSize: "20px 20px",
                        }}
                      />
                      {isPopular && (
                        <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground shadow-md">
                          <Crown className="h-3 w-3" /> Popular
                        </span>
                      )}
                      <Camera className="absolute -bottom-4 -right-2 h-24 w-24 text-primary/15" />
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="font-display text-2xl font-bold leading-tight">
                        {title}
                      </h3>
                      {pkg.description && (
                        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                          {pkg.description}
                        </p>
                      )}

                      <div className="mt-4 flex items-baseline gap-2">
                        <span className="font-display text-4xl font-bold text-foreground">
                          {fmt(amount)}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          total
                        </span>
                      </div>

                      <div className="mt-5 grid grid-cols-2 gap-2 text-xs">
                        <StatRow
                          icon={Clock}
                          label={`${s.days} day${s.days !== 1 ? "s" : ""}`}
                        />
                        <StatRow
                          icon={Calendar}
                          label={`${s.events} event${s.events !== 1 ? "s" : ""}`}
                        />
                        <StatRow icon={Camera} label={`${s.photo} photo`} />
                        <StatRow icon={Video} label={`${s.video} video`} />
                      </div>

                      <div className="mt-4 flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs">
                        <Sparkles className="h-3.5 w-3.5 text-primary" />
                        <span className="text-muted-foreground">
                          <span className="font-semibold text-foreground">
                            {s.features}
                          </span>{" "}
                          inclusion{s.features !== 1 ? "s" : ""}
                          {" · "}retouching + gallery
                        </span>
                      </div>

                      <Link
                        href={`/packages/${pkg.id}`}
                        className={`mt-6 inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-3 text-sm font-semibold transition ${
                          isPopular
                            ? "bg-primary text-primary-foreground hover:bg-primary/90"
                            : "border border-border bg-background hover:border-primary/60 hover:bg-primary/10"
                        }`}
                      >
                        View details
                        <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  </motion.article>
                );
              })}
            </div>

            <div className="mt-10 text-center">
              <Link
                href="/packages"
                className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
              >
                View all packages
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function StatRow({
  icon: Icon,
  label,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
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

export default PackagesSection;
