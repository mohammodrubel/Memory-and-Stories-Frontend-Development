"use client";

import { useState, useMemo, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Star,
  Camera,
  Video,
  CheckCircle2,
  Calendar,
  Clock,
  Sparkles,
  Image as ImageIcon,
  ShieldCheck,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import { useGetSinglePackageQuery } from "@/app/redux/fetchers/package/packageApi";
import BookingPaymentFlow from "@/components/booking/BookingPaymentFlow";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const fmt = (n?: number) =>
  typeof n === "number"
    ? `৳${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`
    : "—";

const TRUST_BADGES = [
  { icon: Sparkles, label: "Pro retouching", desc: "Color-graded delivery" },
  { icon: ImageIcon, label: "Online gallery", desc: "Share & download" },
  { icon: ShieldCheck, label: "Secure booking", desc: "Manual payment review" },
];

export default function PackageDetailsPage() {
  const params = useParams();
  const id = params?.id as string;
  const [bookOpen, setBookOpen] = useState(false);

  const { data, isLoading, isError, refetch } = useGetSinglePackageQuery(id, {
    skip: !id,
  });
  const pkg = data?.data;
  const [slowLoad, setSlowLoad] = useState(false);
  // Bail-out from infinite spinner on flaky networks (tablet hotspots, etc).
  // After 8s of still-loading, surface a retry button instead of spinning forever.
  useEffect(() => {
    if (!isLoading) {
      setSlowLoad(false);
      return;
    }
    const t = setTimeout(() => setSlowLoad(true), 8000);
    return () => clearTimeout(t);
  }, [isLoading]);

  const stats = useMemo(() => {
    const days = pkg?.days?.length || 0;
    const events =
      pkg?.days?.reduce(
        (acc: number, d: any) => acc + (d.events?.length || 0),
        0,
      ) || 0;
    const features =
      pkg?.days?.reduce(
        (acc: number, d: any) =>
          acc +
          (d.events?.reduce(
            (s: number, e: any) => s + (e.features?.length || 0),
            0,
          ) || 0),
        0,
      ) || 0;
    const photographers =
      pkg?.days?.reduce(
        (acc: number, d: any) =>
          acc +
          (d.events?.reduce(
            (s: number, e: any) => s + (e.photographers || 0),
            0,
          ) || 0),
        0,
      ) || 0;
    const cinematographers =
      pkg?.days?.reduce(
        (acc: number, d: any) =>
          acc +
          (d.events?.reduce(
            (s: number, e: any) => s + (e.cinematographers || 0),
            0,
          ) || 0),
        0,
      ) || 0;
    return { days, events, features, photographers, cinematographers };
  }, [pkg]);

  if (!id) {
    return (
      <div className="pt-24 text-center">
        <p className="text-muted-foreground">Invalid package URL</p>
        <Link href="/packages" className="mt-3 inline-flex items-center gap-1 text-sm text-primary hover:underline">
          <ArrowLeft className="h-3 w-3" /> Back to packages
        </Link>
      </div>
    );
  }
  if (isLoading && !slowLoad) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center pt-24">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }
  if (isLoading && slowLoad) {
    return (
      <div className="pt-24 text-center space-y-3">
        <p className="text-muted-foreground">Loading is taking longer than expected.</p>
        <Button onClick={() => refetch()} variant="outline">
          Retry
        </Button>
        <div>
          <Link href="/packages" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
            <ArrowLeft className="h-3 w-3" /> Back to packages
          </Link>
        </div>
      </div>
    );
  }
  if (isError || !pkg) {
    return (
      <div className="pt-24 text-center space-y-3">
        <p className="text-muted-foreground">
          {isError ? "Couldn't load this package. Check your connection." : "Package not found"}
        </p>
        {isError && (
          <Button onClick={() => refetch()} variant="outline">
            Retry
          </Button>
        )}
        <div>
          <Link href="/packages" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
            <ArrowLeft className="h-3 w-3" /> Back to packages
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 pb-32">
      {/* HERO */}
      <section
        className="relative overflow-hidden"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 30% 40%, hsl(var(--primary) / 0.18), transparent 70%)",
        }}
      >
        {/* dot grid overlay */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
            backgroundSize: "32px 32px",
          }}
        />
        <div className="relative mx-auto max-w-6xl px-6 py-16">
          <Link
            href="/packages"
            className="mb-6 inline-flex items-center gap-1 text-xs uppercase tracking-[0.3em] text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3 w-3" /> All packages
          </Link>

          <div className="max-w-3xl">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-primary">
              Photography Package
            </p>
            <h1 className="font-display text-4xl font-bold leading-tight text-foreground sm:text-5xl md:text-6xl">
              {pkg.title}
            </h1>
            {pkg.description && (
              <p className="mt-4 max-w-xl text-base text-muted-foreground">
                {pkg.description}
              </p>
            )}

            {/* Price chip + stats */}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
              <span className="inline-flex items-baseline gap-1 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 font-display text-xl font-bold text-primary">
                {fmt(pkg.amount)}
              </span>
              <Stat icon={Clock} label="Days" value={stats.days} />
              <Stat icon={Calendar} label="Events" value={stats.events} />
              <Stat icon={Camera} label="Photo" value={stats.photographers} />
              <Stat icon={Video} label="Video" value={stats.cinematographers} />
              <Stat icon={Star} label="Inclusions" value={stats.features} />
            </div>
          </div>
        </div>
      </section>

      {/* TRUST BADGES */}
      <section className="border-b border-border">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-6 py-6 sm:grid-cols-3">
          {TRUST_BADGES.map(({ icon: Icon, label, desc }) => (
            <div
              key={label}
              className="flex items-center gap-3 rounded-xl border border-border bg-card/50 p-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/15 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-semibold">{label}</div>
                <div className="text-xs text-muted-foreground">{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* MAIN GRID */}
      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_320px]">
          {/* LEFT — itinerary */}
          <div>
            <h2 className="mb-6 font-display text-2xl font-bold">What&apos;s included</h2>

            <div className="space-y-6">
              {pkg.days?.map((day: any, dayIndex: number) => {
                const dayEvents = day.events?.length || 0;
                const dayFeatures =
                  day.events?.reduce(
                    (s: number, e: any) => s + (e.features?.length || 0),
                    0,
                  ) || 0;

                return (
                  <article
                    key={day.id || dayIndex}
                    className="overflow-hidden rounded-2xl border border-border bg-card"
                  >
                    {/* Day header */}
                    <div className="flex items-center gap-4 border-b border-border bg-gradient-to-r from-primary/10 to-transparent px-5 py-4">
                      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full border-2 border-primary/40 bg-background font-display text-lg font-bold text-primary">
                        {String(dayIndex + 1).padStart(2, "0")}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display text-xl font-bold leading-tight">
                          {day.dayName}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          {dayEvents} event{dayEvents !== 1 ? "s" : ""} ·{" "}
                          {dayFeatures} inclusion{dayFeatures !== 1 ? "s" : ""}
                        </p>
                      </div>
                    </div>

                    {/* Events */}
                    <div className="divide-y divide-border">
                      {(day.events || []).map((event: any, eventIndex: number) => (
                        <div key={event.id || eventIndex} className="px-5 py-5">
                          <div className="mb-3 flex items-start justify-between gap-3 flex-wrap">
                            <h4 className="font-display text-lg font-semibold">
                              {event.eventName}
                            </h4>
                            <div className="flex flex-wrap gap-2 text-xs">
                              <CrewChip icon={Camera} count={event.photographers} label="Photo" />
                              <CrewChip icon={Video} count={event.cinematographers} label="Video" />
                            </div>
                          </div>

                          {event.features && event.features.length > 0 ? (
                            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                              {event.features.map((f: any, fi: number) => (
                                <li
                                  key={f.id || fi}
                                  className="flex items-start gap-2 rounded-lg bg-muted/30 px-3 py-2 text-sm"
                                >
                                  <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                                  <span>{f.name}</span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="mt-2 text-xs italic text-muted-foreground">
                              No inclusions specified
                            </p>
                          )}
                        </div>
                      ))}

                      {(!day.events || day.events.length === 0) && (
                        <p className="px-5 py-4 text-sm italic text-muted-foreground">
                          No events scheduled for this day.
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

          </div>

          {/* RIGHT — sticky purchase rail (desktop only) */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-4">
              <div className="rounded-2xl border border-border bg-card p-6">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">
                  Package total
                </div>
                <div className="mt-1 font-display text-3xl font-bold">
                  {fmt(pkg.amount)}
                </div>
                <div className="my-5 h-px bg-border" />
                <ul className="space-y-3 text-sm">
                  <SummaryRow label="Days" value={stats.days} />
                  <SummaryRow label="Events" value={stats.events} />
                  <SummaryRow label="Photographers" value={stats.photographers} />
                  <SummaryRow label="Videographers" value={stats.cinematographers} />
                  <SummaryRow label="Inclusions" value={stats.features} />
                </ul>
                <Button
                  size="lg"
                  onClick={() => setBookOpen(true)}
                  className="mt-6 w-full rounded-full"
                >
                  Book Now
                </Button>
                <p className="mt-3 text-[10px] leading-relaxed text-muted-foreground">
                  After booking, you&apos;ll see bank/mobile-wallet details. Upload payment
                  screenshot; admin verifies manually and issues invoice.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Mobile sticky CTA */}
      <div className="fixed bottom-4 left-1/2 z-30 -translate-x-1/2 lg:hidden">
        <Button
          size="lg"
          onClick={() => setBookOpen(true)}
          className="rounded-full px-8 shadow-2xl"
        >
          <Calendar className="mr-2 h-4 w-4" /> Book Now · {fmt(pkg.amount)}
        </Button>
      </div>

      {/* BOOKING MODAL */}
      <Dialog open={bookOpen} onOpenChange={setBookOpen}>
        <DialogContent className="sm:max-w-4xl max-w-[calc(100%-2rem)] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="sr-only">Book {pkg.title}</DialogTitle>
          </DialogHeader>
          <BookingPaymentFlow pkg={{ id: pkg.id, title: pkg.title, amount: pkg.amount, days: pkg.days }} />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: any;
  label: string;
  value: number;
}) {
  return (
    <div className="flex items-center gap-1.5 text-muted-foreground">
      <Icon className="h-4 w-4 text-primary" />
      <span className="font-semibold text-foreground">{value}</span>
      <span className="text-xs">{label}</span>
    </div>
  );
}

function CrewChip({
  icon: Icon,
  count,
  label,
}: {
  icon: any;
  count: number;
  label: string;
}) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium">
      <Icon className="h-3 w-3 text-primary" />
      {count} {label}
    </span>
  );
}

function SummaryRow({ label, value }: { label: string; value: number }) {
  return (
    <li className="flex items-center justify-between text-muted-foreground">
      <span>{label}</span>
      <span className="font-semibold text-foreground">{value}</span>
    </li>
  );
}
