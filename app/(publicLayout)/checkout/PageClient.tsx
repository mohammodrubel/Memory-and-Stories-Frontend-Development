"use client";

import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Link from "next/link";
import {
  Loader2,
  AlertCircle,
  CheckCircle2,
  ShoppingBag,
  ArrowRight,
  LogIn,
  Lock,
  Truck,
  ShieldCheck,
  Sparkles,
  User,
  Mail,
  Phone,
  MapPin,
  Building2,
  Hash,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CartItem, clearCart } from "@/app/redux/fetchers/cart/cartSlice";
import { useCreateOrderMutation } from "@/app/redux/fetchers/orders/ordersApi";
import PageHero from "@/components/PageHero";

type RootState = {
  cart?: { items: CartItem[] };
  auth?: { user: { name?: string; email?: string } | null };
};

type ContactForm = {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  zip: string;
};

const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

const fmt = (n: number) =>
  `৳${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const items = useSelector((s: RootState) => s.cart?.items || []);
  const user = useSelector((s: RootState) => s.auth?.user || null);
  const [createOrder, { isLoading }] = useCreateOrderMutation();

  const [form, setForm] = useState<ContactForm>({
    name: user?.name || "",
    email: user?.email || "",
    phone: "",
    address: "",
    city: "",
    zip: "",
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof ContactForm, string>> & { global?: string }
  >({});
  const [success, setSuccess] = useState<string | null>(null);

  const subtotal = items.reduce((sum, it) => sum + it.price * it.quantity, 0);
  const totalQty = items.reduce((sum, it) => sum + it.quantity, 0);

  const validate = () => {
    const next: typeof errors = {};
    if (!form.name.trim()) next.name = "Required";
    if (!isEmail(form.email)) next.email = "Valid email required";
    if (!form.address.trim()) next.address = "Required";
    if (!form.city.trim()) next.city = "Required";
    if (!form.zip.trim()) next.zip = "Required";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  // --- Signed-out state ---
  if (!user) {
    return (
      <div className="pt-28 pb-24">
        <PageHero
          eyebrow="Secure Checkout"
          title="Sign in to checkout"
          subtitle="You need an account to place an order and track delivery."
          bullets={["Encrypted checkout", "Order tracking", "Saved addresses", "Easy returns"]}
        />

        <section className="mx-auto max-w-md px-6">
          <div className="rounded-2xl border border-primary/40 bg-card ring-1 ring-primary/30 overflow-hidden">
            <div className="relative h-28 overflow-hidden bg-gradient-to-br from-primary/30 via-primary/10 to-transparent">
              <div
                className="absolute inset-0 opacity-[0.06]"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
                  backgroundSize: "20px 20px",
                }}
              />
              <Lock className="absolute -bottom-3 -right-2 h-24 w-24 text-primary/15" />
            </div>
            <div className="p-8 text-center">
              <h2 className="font-display text-2xl font-bold">Authentication required</h2>
              <p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground">
                Sign in or create an account to complete your purchase.
              </p>
              <Link
                href="/auth"
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
              >
                <LogIn className="h-4 w-4" />
                Sign in to continue
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <p className="mt-4 text-xs text-muted-foreground">
                New here?{" "}
                <Link href="/auth" className="text-primary hover:underline">
                  Create an account
                </Link>
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-2 text-xs">
            <TrustChip icon={ShieldCheck} label="Secure" />
            <TrustChip icon={Truck} label="Free shipping" />
            <TrustChip icon={Sparkles} label="Handcrafted" />
          </div>
        </section>
      </div>
    );
  }

  // --- Empty cart state ---
  if (items.length === 0 && !success) {
    return (
      <div className="pt-28 pb-24">
        <PageHero
          eyebrow="Checkout"
          title="Your cart is empty"
          subtitle="Browse the shop and add a few favorites before checking out."
        />
        <section className="mx-auto max-w-md px-6">
          <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 via-primary/5 to-transparent">
              <ShoppingBag className="h-7 w-7 text-primary" />
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
            >
              Browse shop <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </div>
    );
  }

  // --- Success state ---
  if (success) {
    return (
      <div className="pt-28 pb-24">
        <PageHero
          eyebrow="Confirmed"
          title="Order placed!"
          subtitle="Thanks for your purchase. We'll email you a receipt shortly."
        />
        <section className="mx-auto max-w-md px-6">
          <div className="rounded-2xl border border-primary/40 bg-card ring-1 ring-primary/30 overflow-hidden">
            <div className="relative h-28 overflow-hidden bg-gradient-to-br from-primary/30 via-primary/10 to-transparent">
              <div
                className="absolute inset-0 opacity-[0.06]"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
                  backgroundSize: "20px 20px",
                }}
              />
              <CheckCircle2 className="absolute -bottom-3 -right-2 h-24 w-24 text-primary/20" />
            </div>
            <div className="p-8 text-center">
              <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-primary" />
              <p className="text-sm text-muted-foreground">Order reference</p>
              <p className="mt-1 font-mono text-base font-semibold">
                #{success.slice(0, 8).toUpperCase()}
              </p>
              <Link
                href="/dashboard/user/orders"
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
              >
                View my orders <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    if (!validate()) return;
    try {
      const payload = {
        items: items.map((i) => ({ productId: i.id, quantity: i.quantity })),
      };
      const res = await createOrder(payload).unwrap();
      const orderId = res?.data?.id || res?.id || "";
      dispatch(clearCart());
      setSuccess(orderId || "ok");
    } catch (err: any) {
      setErrors({ global: err?.data?.message || "Could not place order." });
    }
  };

  const setField = (k: keyof ContactForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="pt-28 pb-24">
      <PageHero
        eyebrow="Secure Checkout"
        title="Checkout"
        subtitle={`${totalQty} item${totalQty !== 1 ? "s" : ""} · ${fmt(subtotal)} total`}
        bullets={["Encrypted", "Free shipping", "Order tracking", "Easy returns"]}
      />

      <section className="mx-auto max-w-6xl px-6">
        {errors.global && (
          <div
            role="alert"
            className="mb-6 flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            <AlertCircle className="h-4 w-4 shrink-0" /> {errors.global}
          </div>
        )}

        <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {/* Contact card */}
            <FormCard title="Contact Information" icon={User}>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field
                  label="Full Name *"
                  id="co-name"
                  icon={User}
                  value={form.name}
                  onChange={setField("name")}
                  error={errors.name}
                />
                <Field
                  label="Email *"
                  id="co-email"
                  type="email"
                  icon={Mail}
                  value={form.email}
                  onChange={setField("email")}
                  error={errors.email}
                />
                <Field
                  label="Phone"
                  id="co-phone"
                  icon={Phone}
                  value={form.phone}
                  onChange={setField("phone")}
                />
              </div>
            </FormCard>

            {/* Shipping card */}
            <FormCard title="Shipping Address" icon={Truck}>
              <Field
                label="Street Address *"
                id="co-addr"
                icon={MapPin}
                value={form.address}
                onChange={setField("address")}
                error={errors.address}
              />
              <div className="grid grid-cols-2 gap-4">
                <Field
                  label="City *"
                  id="co-city"
                  icon={Building2}
                  value={form.city}
                  onChange={setField("city")}
                  error={errors.city}
                />
                <Field
                  label="ZIP Code *"
                  id="co-zip"
                  icon={Hash}
                  value={form.zip}
                  onChange={setField("zip")}
                  error={errors.zip}
                />
              </div>
            </FormCard>
          </div>

          {/* Order summary */}
          <aside className="h-fit overflow-hidden rounded-2xl border border-primary/40 bg-card ring-1 ring-primary/30 lg:sticky lg:top-28">
            <div className="relative h-24 overflow-hidden bg-gradient-to-br from-primary/30 via-primary/10 to-transparent">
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
              <ul className="space-y-3 text-sm">
                {items.map((it) => (
                  <li key={it.id} className="flex items-start gap-3">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-primary/15 via-primary/5 to-transparent">
                      {it.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={it.image}
                          alt={it.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <ShoppingBag className="h-4 w-4 text-primary/40" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-foreground">{it.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {fmt(it.price)} × {it.quantity}
                      </p>
                    </div>
                    <span className="font-semibold">{fmt(it.price * it.quantity)}</span>
                  </li>
                ))}
              </ul>

              <div className="space-y-2 border-t border-border pt-4 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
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

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full gap-1.5 rounded-full bg-primary py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
              >
                {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                {isLoading ? "Placing order..." : "Place Order"}
                {!isLoading && <ArrowRight className="h-3.5 w-3.5" />}
              </Button>

              <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                <Lock className="h-3 w-3" />
                Secure encrypted checkout
              </div>
            </div>
          </aside>
        </form>
      </section>
    </div>
  );
}

function FormCard({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: any;
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex items-center gap-3 border-b border-border bg-gradient-to-br from-primary/10 via-primary/5 to-transparent px-6 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="h-4 w-4" />
        </div>
        <h3 className="font-display text-lg font-bold">{title}</h3>
      </div>
      <div className="space-y-4 p-6">{children}</div>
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

function Field({
  label,
  id,
  value,
  onChange,
  type = "text",
  error,
  icon: Icon,
}: {
  label: string;
  id: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  error?: string;
  icon?: any;
}) {
  return (
    <div>
      <Label htmlFor={id} className="mb-2 block text-sm font-medium text-muted-foreground">
        {label}
      </Label>
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        )}
        <Input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          aria-invalid={!!error}
          className={Icon ? "pl-9" : undefined}
        />
      </div>
      {error && (
        <p role="alert" className="mt-1 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
