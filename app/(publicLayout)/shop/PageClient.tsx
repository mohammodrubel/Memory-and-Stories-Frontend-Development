"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ShoppingBag, AlertCircle, ArrowRight, Search } from "lucide-react";
import { useGetAllProductsQuery } from "@/app/redux/fetchers/product/productApi";
import { useDispatch } from "react-redux";
import { addItem } from "@/app/redux/fetchers/cart/cartSlice";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import PageHero from "@/components/PageHero";
import { buildAlt } from "@/lib/seo";

type Product = {
  id: string;
  name: string;
  price: number;
  image: string;
  description?: string;
};

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.05, duration: 0.4 },
  }),
};

const fmt = (n?: number) =>
  typeof n === "number"
    ? `৳${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`
    : "—";

export default function ShopPage() {
  const [search, setSearch] = useState("");
  const { data, isLoading, isError, refetch } = useGetAllProductsQuery({
    search: search.trim() || undefined,
    page: 1,
    limit: 50,
  });
  const dispatch = useDispatch();

  const products: Product[] = data?.data || [];

  const onAdd = (p: Product) => {
    dispatch(addItem({ id: p.id, name: p.name, price: Number(p.price), image: p.image }));
    toast.success(`${p.name} added to cart`);
  };

  return (
    <div className="pt-28 pb-24">
      <PageHero
        eyebrow="Collection"
        title="Photo Frames"
        subtitle="Museum-quality frames handcrafted to showcase your most treasured memories."
        bullets={["Handcrafted", "Free shipping", "Archival materials", "Lifetime warranty"]}
      />

      <section className="mx-auto max-w-6xl px-6">
        <div className="mb-8 flex justify-center">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search frames..."
              className="w-full rounded-full border border-border bg-secondary/30 py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-[440px] rounded-2xl border border-border bg-muted/30 animate-pulse"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="mx-auto max-w-md rounded-xl border border-destructive/40 bg-destructive/10 p-6 text-center">
            <AlertCircle className="mx-auto mb-2 h-8 w-8 text-destructive" />
            <p className="text-sm text-destructive">Could not load products.</p>
            <Button onClick={() => refetch()} variant="outline" className="mt-3">
              Retry
            </Button>
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border py-16 text-center text-muted-foreground">
            No products found{search ? ` for "${search}"` : ""}.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {products.map((p, i) => (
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
                  <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-primary/15 via-primary/5 to-transparent">
                    {p.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.image}
                        alt={buildAlt(`Shop — ${p.name}`)}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground">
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

                  <div className="mt-5 flex items-baseline gap-2">
                    <span className="font-display text-3xl font-bold text-foreground">
                      {fmt(Number(p.price))}
                    </span>
                  </div>

                  <button
                    onClick={() => onAdd(p)}
                    aria-label={`Add ${p.name} to cart`}
                    className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
                    style={{ marginTop: "1.5rem" }}
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Add to cart
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
