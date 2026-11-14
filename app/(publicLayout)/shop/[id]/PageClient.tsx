"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ShoppingBag,
  Loader2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Minus,
  Plus,
  Sparkles,
  ShieldCheck,
  Truck,
  Award,
} from "lucide-react";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import {
  useGetSingleProductQuery,
  useGetAllProductsQuery,
} from "@/app/redux/fetchers/product/productApi";
import { addItem } from "@/app/redux/fetchers/cart/cartSlice";
import { Button } from "@/components/ui/button";
import { buildAlt } from "@/lib/seo";

type Product = {
  id: string;
  name: string;
  price: number;
  image: string;
  description?: string;
};

const fmt = (n?: number) =>
  typeof n === "number"
    ? `৳${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`
    : "—";

export default function ProductDetailPage() {
  const params = useParams();
  const id = String(params?.id ?? "");
  const dispatch = useDispatch();
  const [qty, setQty] = useState(1);

  const { data, isLoading, isError, refetch } = useGetSingleProductQuery(id, {
    skip: !id,
  });
  const { data: allData } = useGetAllProductsQuery({ limit: 6 });

  const product: Product | undefined = data?.data;
  const related: Product[] = (allData?.data || [])
    .filter((p: Product) => p.id !== id)
    .slice(0, 3);

  const onAdd = () => {
    if (!product) return;
    for (let i = 0; i < qty; i++) {
      dispatch(
        addItem({
          id: product.id,
          name: product.name,
          price: Number(product.price),
          image: product.image,
        }),
      );
    }
    toast.success(
      `${product.name} ${qty > 1 ? `× ${qty} ` : ""}added to cart`,
    );
  };

  if (isLoading) {
    return (
      <div className="pt-28 pb-24 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="pt-28 pb-24 mx-auto max-w-md px-6 text-center">
        <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-8">
          <AlertCircle className="mx-auto mb-3 h-10 w-10 text-destructive" />
          <p className="mb-4 text-sm text-destructive">Product not found.</p>
          <div className="flex justify-center gap-2">
            <Button onClick={() => refetch()} variant="outline">
              Retry
            </Button>
            <Link
              href="/shop"
              className="inline-flex items-center rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition"
            >
              Back to shop
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-6xl px-6">
        <nav className="mb-8 flex items-center gap-2 text-xs text-muted-foreground">
          <Link href="/" className="hover:text-primary transition">
            Home
          </Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-primary transition">
            Shop
          </Link>
          <span>/</span>
          <span className="text-foreground">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="overflow-hidden rounded-2xl border border-border bg-card"
          >
            <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-primary/15 via-primary/5 to-transparent">
              {product.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={product.image}
                  alt={buildAlt(`Shop — ${product.name}`)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <ShoppingBag className="h-16 w-16 text-primary/30" />
                </div>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex flex-col"
          >
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-primary">
              Photo Frame
            </p>
            <h1 className="font-display text-4xl font-bold leading-tight md:text-5xl">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-2">
              <span className="font-display text-4xl font-bold text-foreground">
                {fmt(Number(product.price))}
              </span>
              <span className="text-xs text-muted-foreground">/ frame</span>
            </div>

            {product.description && (
              <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
                {product.description}
              </p>
            )}

            <div className="mt-6 grid grid-cols-3 gap-2 text-xs">
              <TrustChip icon={Truck} label="Free shipping" />
              <TrustChip icon={ShieldCheck} label="Lifetime warranty" />
              <TrustChip icon={Award} label="Handcrafted" />
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2 rounded-full border border-border bg-card p-1">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted"
                >
                  <Minus size={16} />
                </button>
                <span className="w-8 text-center text-sm font-semibold">{qty}</span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted"
                >
                  <Plus size={16} />
                </button>
              </div>

              <button
                onClick={onAdd}
                aria-label={`Add ${product.name} to cart`}
                className="group flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
              >
                <ShoppingBag className="h-4 w-4" />
                Add to cart — {fmt(Number(product.price) * qty)}
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </button>
            </div>

            <Link
              href="/cart"
              className="mt-3 inline-flex items-center justify-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition"
            >
              View cart
              <ArrowRight className="h-3 w-3" />
            </Link>

            <div className="mt-8 flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-4 py-3 text-xs">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span className="text-muted-foreground">
                Museum-quality print + archival mounting included.
              </span>
            </div>
          </motion.div>
        </div>

        {related.length > 0 && (
          <section className="mt-20">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-primary">
                  More from the collection
                </p>
                <h2 className="font-display text-2xl font-bold md:text-3xl">
                  You may also like
                </h2>
              </div>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition"
              >
                <ArrowLeft className="h-3 w-3" />
                Back to shop
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              {related.map((p, i) => (
                <motion.article
                  key={p.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ delay: i * 0.06 }}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-1 hover:shadow-2xl"
                >
                  <Link href={`/shop/${p.id}`} className="block">
                    <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-primary/15 via-primary/5 to-transparent">
                      {p.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={p.image}
                          alt={buildAlt(`Related — ${p.name}`)}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <ShoppingBag className="h-10 w-10 text-primary/30" />
                        </div>
                      )}
                    </div>
                  </Link>
                  <div className="flex flex-1 flex-col p-5">
                    <h4 className="font-display text-base font-bold leading-tight">
                      <Link href={`/shop/${p.id}`} className="hover:text-primary transition">
                        {p.name}
                      </Link>
                    </h4>
                    <div className="mt-1 font-display text-xl font-bold text-foreground">
                      {fmt(Number(p.price))}
                    </div>
                    <Link
                      href={`/shop/${p.id}`}
                      className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-full border border-border bg-background px-3 py-2.5 text-xs font-semibold transition hover:border-primary/60 hover:bg-primary/10"
                      style={{ marginTop: "1rem" }}
                    >
                      View details
                      <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </motion.article>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function TrustChip({ icon: Icon, label }: { icon: any; label: string }) {
  return (
    <div className="flex items-center gap-1.5 rounded-md border border-border bg-muted/30 px-2 py-2 text-muted-foreground">
      <Icon className="h-3.5 w-3.5 text-primary shrink-0" />
      <span className="truncate">{label}</span>
    </div>
  );
}
