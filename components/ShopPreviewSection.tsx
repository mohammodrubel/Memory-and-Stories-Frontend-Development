"use client";

import Link from "next/link";
import { motion, Variants } from "framer-motion";
import { ArrowRight, AlertCircle, ShoppingBag, Sparkles } from "lucide-react";
import { useGetAllProductsQuery } from "@/app/redux/fetchers/product/productApi";
import { buildAlt } from "@/lib/seo";

type Product = {
  id: string;
  name: string;
  price: number;
  image?: string;
  description?: string;
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: (custom: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: custom * 0.1, duration: 0.6, ease: [0.43, 0.13, 0.23, 0.96] },
  }),
};

const fmt = (n?: number) =>
  typeof n === "number"
    ? `৳${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`
    : "—";

function ShopPreviewSection() {
  const { data, isLoading, isError } = useGetAllProductsQuery({ limit: 3 });
  const items: Product[] = data?.data || [];

  // Hide entirely when loaded + empty.
  if (!isLoading && !isError && items.length === 0) return null;

  return (
    <section className="section-padding">
      <div className="max-w-7xl mx-auto">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.1 }} className="text-center mb-16">
          <motion.p variants={fadeUp} custom={0} className="text-xs font-semibold tracking-[0.3em] uppercase text-primary mb-3">
            Curated Collection
          </motion.p>
          <motion.h2 variants={fadeUp} custom={1} className="font-display text-4xl md:text-6xl font-bold gradient-text">
            Photo Frames
          </motion.h2>
        </motion.div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-[440px] rounded-2xl border border-border bg-muted/30 animate-pulse" />
            ))}
          </div>
        ) : isError ? (
          <div className="mx-auto max-w-md rounded-lg border border-destructive/40 bg-destructive/10 p-6 text-center">
            <AlertCircle className="mx-auto mb-2 h-8 w-8 text-destructive" />
            <p className="text-sm text-destructive">Could not load products.</p>
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center text-muted-foreground">No products yet.</div>
        ) : (
          <div className={`grid gap-6 mx-auto ${items.length === 1 ? "max-w-sm grid-cols-1" : items.length === 2 ? "max-w-3xl grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-3"}`}>
            {items.map((p, i) => (
              <motion.article
                key={p.id}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
                variants={fadeUp}
                custom={i}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-1 hover:shadow-2xl"
              >
                <Link href={`/shop/${p.id}`} className="block">
                  <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-primary/25 via-primary/10 to-transparent">
                    <div
                      className="pointer-events-none absolute inset-0 z-10 opacity-[0.06] mix-blend-overlay"
                      style={{
                        backgroundImage:
                          "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
                        backgroundSize: "20px 20px",
                      }}
                    />
                    {p.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.image}
                        alt={buildAlt(`Shop — ${p.name}`)}
                        loading="lazy"
                        decoding="async"
                        width={600}
                        height={600}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <ShoppingBag className="h-12 w-12 text-primary/30" />
                      </div>
                    )}
                  </div>
                </Link>

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-xl font-bold leading-tight">
                    <Link href={`/shop/${p.id}`} className="hover:text-primary transition">
                      {p.name}
                    </Link>
                  </h3>
                  {p.description && (
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                      {p.description}
                    </p>
                  )}

                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="font-display text-3xl font-bold text-foreground">
                      {fmt(Number(p.price))}
                    </span>
                    <span className="text-xs text-muted-foreground">/ frame</span>
                  </div>

                  <div className="mt-4 flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs">
                    <Sparkles className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="text-muted-foreground">
                      Handcrafted · free shipping
                    </span>
                  </div>

                  <Link
                    href={`/shop/${p.id}`}
                    className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
                    style={{ marginTop: "1.25rem" }}
                  >
                    View Details
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        <div className="text-center mt-12">
          <Link href="/shop" className="inline-flex items-center gap-2 text-sm text-primary hover:underline underline-offset-4 transition-all">
            View all frames <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default ShopPreviewSection;
