"use client";

import { motion, Variants } from "framer-motion";
import { Award, ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { useGetAllServiceQuery } from "@/app/redux/fetchers/service/serviceApi";

const fmt = (n?: number) =>
  typeof n === "number"
    ? `৳${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`
    : "—";

type Service = {
  id: string;
  title: string;
  description?: string;
  amount?: number;
};

function ServicesSection() {
  const { data, isLoading } = useGetAllServiceQuery(undefined);
  const services: Service[] = data?.data || [];

  const fadeUp: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: (custom: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: custom * 0.1,
        duration: 0.6,
        ease: [0.43, 0.13, 0.23, 0.96],
      },
    }),
  };

  return (
    <section className="section-padding bg-secondary/20">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="text-center mb-16"
        >
          <motion.p
            variants={fadeUp}
            custom={0}
            className="text-xs font-semibold tracking-[0.3em] uppercase text-primary mb-3"
          >
            What We Offer
          </motion.p>

          <motion.h2
            variants={fadeUp}
            custom={1}
            className="font-display text-4xl md:text-6xl font-bold gradient-text"
          >
            Services
          </motion.h2>
        </motion.div>

        {/* Loading */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-[360px] rounded-2xl border border-border bg-muted/30 animate-pulse"
              />
            ))}
          </div>
        ) : services.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border py-16 text-center text-muted-foreground">
            No services yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((s, i) => (
              <motion.article
                key={s.id}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
                variants={fadeUp}
                custom={i}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-1 hover:shadow-2xl"
              >
                {/* Top gradient strip */}
                <div className="relative h-28 overflow-hidden bg-gradient-to-br from-primary/25 via-primary/10 to-transparent">
                  <div
                    className="absolute inset-0 opacity-[0.06]"
                    style={{
                      backgroundImage:
                        "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
                      backgroundSize: "20px 20px",
                    }}
                  />
                  <Award className="absolute -bottom-3 -right-2 h-24 w-24 text-primary/15" />
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-xl font-bold leading-tight">
                    {s.title}
                  </h3>
                  {s.description && (
                    <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">
                      {s.description}
                    </p>
                  )}

                  {typeof s.amount === "number" && (
                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="font-display text-2xl font-bold text-foreground">
                        {fmt(s.amount)}
                      </span>
                      <span className="text-xs text-muted-foreground">starting</span>
                    </div>
                  )}

                  <div className="mt-4 flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs">
                    <Sparkles className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="text-muted-foreground">
                      Retouching + gallery
                    </span>
                  </div>

                  <Link
                    href="/packages"
                    className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-full border border-border bg-background px-4 py-2.5 text-sm font-semibold transition hover:border-primary/60 hover:bg-primary/10"
                    style={{ marginTop: "1.25rem" }}
                  >
                    View packages
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        <div className="text-center mt-12">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 text-sm text-primary hover:underline underline-offset-4 transition-all"
          >
            View all services <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default ServicesSection;
