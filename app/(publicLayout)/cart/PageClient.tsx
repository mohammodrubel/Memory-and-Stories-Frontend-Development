"use client";

import { Minus, Plus, X, ArrowRight, ShoppingBag, Sparkles } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import {
  CartItem,
  removeItem,
  updateQty,
} from "@/app/redux/fetchers/cart/cartSlice";
import PageHero from "@/components/PageHero";
import { buildAlt } from "@/lib/seo";

type RootState = { cart?: { items: CartItem[] } };

const fmt = (n: number) =>
  `৳${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

export default function CartPage() {
  const items = useSelector((s: RootState) => s.cart?.items || []);
  const dispatch = useDispatch();
  const subtotal = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
  const totalQty = items.reduce((sum, it) => sum + it.quantity, 0);

  return (
    <div className="pt-28 pb-24">
      <PageHero
        eyebrow="Checkout"
        title="Your Cart"
        subtitle={
          items.length === 0
            ? "Your cart is empty. Browse the shop and find something you love."
            : `${totalQty} item${totalQty !== 1 ? "s" : ""} ready for checkout.`
        }
        bullets={["Free shipping", "Secure payment", "Lifetime warranty", "Easy returns"]}
      />

      <section className="mx-auto max-w-6xl px-6">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 via-primary/5 to-transparent">
              <ShoppingBag className="h-7 w-7 text-primary" />
            </div>
            <h2 className="mb-3 font-display text-2xl font-bold">Nothing here yet</h2>
            <p className="mx-auto mb-8 max-w-sm text-sm text-muted-foreground">
              Browse our collection of museum-quality photo frames and add a few
              favorites to your cart.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
            >
              Browse Shop <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              {items.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="group flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 transition hover:-translate-y-0.5 hover:shadow-2xl sm:flex-row sm:items-center"
                >
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-primary/15 via-primary/5 to-transparent">
                    {item.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.image}
                        alt={buildAlt(`Cart item — ${item.name}`)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <ShoppingBag className="h-6 w-6 text-primary/40" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-display text-lg font-bold leading-tight">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {fmt(item.price)} each
                    </p>
                  </div>

                  <div className="flex items-center gap-2 rounded-full border border-border bg-background p-1">
                    <button
                      onClick={() => dispatch(updateQty({ id: item.id, delta: -1 }))}
                      aria-label="Decrease quantity"
                      className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-muted"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-6 text-center text-sm font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => dispatch(updateQty({ id: item.id, delta: 1 }))}
                      aria-label="Increase quantity"
                      className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-muted"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <div className="flex items-center gap-3 sm:w-36 sm:justify-end">
                    <span className="font-display text-lg font-bold">
                      {fmt(item.price * item.quantity)}
                    </span>
                    <button
                      onClick={() => dispatch(removeItem(item.id))}
                      aria-label={`Remove ${item.name}`}
                      className="text-muted-foreground transition-colors hover:text-destructive"
                    >
                      <X size={18} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>

            <aside className="h-fit rounded-2xl border border-primary/40 bg-card ring-1 ring-primary/30">
              <div className="relative h-24 overflow-hidden rounded-t-2xl bg-gradient-to-br from-primary/30 via-primary/10 to-transparent">
                <div
                  className="absolute inset-0 opacity-[0.06]"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
                    backgroundSize: "20px 20px",
                  }}
                />
                <div className="absolute bottom-4 left-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-primary">
                  <Sparkles className="h-3.5 w-3.5" />
                  Order Summary
                </div>
              </div>

              <div className="space-y-4 p-6">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal ({totalQty} item{totalQty !== 1 ? "s" : ""})</span>
                    <span>{fmt(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Shipping</span>
                    <span className="text-primary">Free</span>
                  </div>
                  <div className="mt-3 flex items-baseline justify-between border-t border-border pt-3">
                    <span className="text-sm font-semibold">Total</span>
                    <span className="font-display text-2xl font-bold">{fmt(subtotal)}</span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
                >
                  Proceed to Checkout
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>

                <Link
                  href="/shop"
                  className="block text-center text-xs text-muted-foreground hover:text-primary transition"
                >
                  Continue shopping
                </Link>
              </div>
            </aside>
          </div>
        )}
      </section>
    </div>
  );
}
