"use client";

import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Link from "next/link";
import { toast } from "sonner";
import { Loader2, AlertCircle, CheckCircle2, Copy, Upload, FileText } from "lucide-react";
import {
  useInitiatePaymentMutation,
  useSubmitScreenshotMutation,
  useGetSinglePaymentQuery,
} from "@/app/redux/fetchers/payment/paymentApi";
import { useGetActivePaymentMethodsQuery } from "@/app/redux/fetchers/paymentMethod/paymentMethodApi";
import { useGetEventTypesQuery } from "@/app/redux/fetchers/eventType/eventTypeApi";
import { Button } from "@/components/ui/button";
import { downloadInvoicePdf } from "@/lib/downloadInvoice";
import CouponInput, { AppliedCoupon } from "./CouponInput";

type RootState = {
  auth?: {
    user: { id?: string; name?: string; email?: string } | null;
    token?: string;
  };
};

type Step = "form" | "pay" | "awaiting" | "done";

type PackageDay = {
  id: string;
  dayName: string;
  events?: { id: string; eventName: string }[];
};

interface Props {
  pkg: { id: string; title: string; amount?: number; days?: PackageDay[] };
}

type EventForm = {
  packageDayId: string | null;
  packageDayName: string;
  eventTypeId: string;
  date: string;
  venue: string;
  notes: string;
};

const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const fmt = (n?: number) =>
  typeof n === "number"
    ? `৳${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`
    : "—";

export default function BookingPaymentFlow({ pkg }: Props) {
  const user = useSelector((s: RootState) => s.auth?.user || null);
  const token = useSelector((s: RootState) => s.auth?.token);
  const [initiate, { isLoading: initiating }] = useInitiatePaymentMutation();
  const [submitSS, { isLoading: uploading }] = useSubmitScreenshotMutation();
  const { data: methodsResp, isLoading: loadingMethods } =
    useGetActivePaymentMethodsQuery(undefined);
  const methods = methodsResp?.data || [];

  const [step, setStep] = useState<Step>("form");
  const [paymentId, setPaymentId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: "",
    date: "",
    notes: "",
  });

  const { data: eventTypesResp } = useGetEventTypesQuery({ onlyActive: true });
  const eventTypes = eventTypesResp?.data || [];

  const [events, setEvents] = useState<EventForm[]>(() =>
    (pkg.days || []).map((d) => ({
      packageDayId: d.id,
      packageDayName: d.dayName,
      eventTypeId: "",
      date: "",
      venue: "",
      notes: "",
    })),
  );

  // Sync if pkg.days arrives async
  useEffect(() => {
    if ((pkg.days?.length || 0) > 0 && events.length === 0) {
      setEvents(
        (pkg.days || []).map((d) => ({
          packageDayId: d.id,
          packageDayName: d.dayName,
          eventTypeId: "",
          date: "",
          venue: "",
          notes: "",
        })),
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pkg.days?.length]);

  const updateEvent = (idx: number, patch: Partial<EventForm>) => {
    setEvents((prev) => prev.map((e, i) => (i === idx ? { ...e, ...patch } : e)));
  };
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);
  const [selectedMethodId, setSelectedMethodId] = useState<string>("");
  const [txnRef, setTxnRef] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);

  const { data: paymentResp } = useGetSinglePaymentQuery(paymentId as string, {
    skip: !paymentId || step !== "awaiting",
    pollingInterval: step === "awaiting" ? 8000 : 0,
  });
  const payment = paymentResp?.data;

  // auto-advance on status change
  useEffect(() => {
    if (
      payment &&
      step === "awaiting" &&
      (payment.status === "PAID" ||
        payment.status === "PARTIALLY_PAID" ||
        payment.status === "REJECTED")
    ) {
      setStep("done");
    }
  }, [payment, step]);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = "Required";
    if (!isEmail(form.email)) next.email = "Valid email required";

    if (events.length > 0) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      events.forEach((e, i) => {
        if (!e.eventTypeId) next[`ev-${i}-type`] = "Pick event type";
        if (!e.date) next[`ev-${i}-date`] = "Pick date";
        else if (new Date(e.date) < today)
          next[`ev-${i}-date`] = "Date must be today or later";
        if (!e.venue.trim()) next[`ev-${i}-venue`] = "Venue required";
      });
    } else {
      if (!form.date) {
        next.date = "Pick a date";
      } else {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const picked = new Date(form.date);
        if (picked < today) next.date = "Date must be today or later";
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleProceed = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setErrors({ global: "Please sign in to book." });
      return;
    }
    if (!validate()) return;
    try {
      const primaryDate = events.length > 0 ? events[0].date : form.date;
      const eventsPayload =
        events.length > 0
          ? events.map((e) => ({
              packageDayId: e.packageDayId,
              eventTypeId: e.eventTypeId,
              date: e.date,
              venue: e.venue,
              notes: e.notes || null,
            }))
          : undefined;
      const res: any = await initiate({
        serviceId: pkg.id,
        date: primaryDate,
        customerName: form.name,
        customerEmail: form.email,
        customerPhone: form.phone,
        notes: form.notes,
        events: eventsPayload,
        ...(coupon ? { couponCode: coupon.code } : {}),
      } as any).unwrap();
      const newPaymentId = res?.data?.payment?.id;
      if (!newPaymentId) throw new Error("Could not create payment");
      setPaymentId(newPaymentId);
      setStep("pay");
      toast.success("Booking created. Complete payment below.");
    } catch (err: any) {
      const msg = err?.data?.message || "Could not start payment.";
      setErrors({ global: msg });
      toast.error(msg);
    }
  };

  const onFile = (f: File | null) => {
    setFile(f);
    if (filePreview) URL.revokeObjectURL(filePreview);
    setFilePreview(f ? URL.createObjectURL(f) : null);
  };

  const handleSubmitScreenshot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentId) return;
    if (!file) {
      setErrors({ ss: "Please select a screenshot image" });
      return;
    }
    const fd = new FormData();
    fd.append("image", file);
    if (txnRef) fd.append("transactionRef", txnRef);
    if (selectedMethodId) fd.append("paymentMethodId", selectedMethodId);
    try {
      await submitSS({ id: paymentId, formData: fd }).unwrap();
      toast.success("Screenshot uploaded. Admin will review shortly.");
      setStep("awaiting");
    } catch (err: any) {
      const msg = err?.data?.message || "Upload failed.";
      setErrors({ ss: msg });
      toast.error(msg);
    }
  };

  const copy = (s: string) => {
    navigator.clipboard.writeText(s);
    toast.success("Copied");
  };

  // ---------- DONE STATE ----------
  if (step === "done" && payment) {
    if (payment.status === "REJECTED") {
      return (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-6 text-center">
          <AlertCircle className="mx-auto mb-2 h-8 w-8 text-destructive" />
          <p className="font-semibold text-destructive">Payment rejected</p>
          {payment.adminNote && (
            <p className="mt-1 text-sm text-muted-foreground">{payment.adminNote}</p>
          )}
          <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
            Try again
          </Button>
        </div>
      );
    }
    const fullyPaid = payment.status === "PAID";
    const dueAmount = +(payment.totalAmount - payment.paidAmount).toFixed(2);
    return (
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="text-center">
          <CheckCircle2 className="mx-auto mb-2 h-10 w-10 text-green-500" />
          <h3 className="font-display text-2xl font-bold">
            {fullyPaid ? "Payment confirmed!" : "Partial payment accepted"}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {fullyPaid
              ? "Your booking is fully confirmed."
              : `${fmt(dueAmount)} remaining — pay the balance to complete your booking.`}
          </p>
        </div>
        <div className="mt-6 grid grid-cols-3 gap-3 text-sm">
          <div className="rounded-lg bg-muted/50 p-3 text-center">
            <div className="text-xs text-muted-foreground">Total</div>
            <div className="font-bold">{fmt(payment.totalAmount)}</div>
          </div>
          <div className="rounded-lg bg-green-500/10 p-3 text-center">
            <div className="text-xs text-muted-foreground">Paid</div>
            <div className="font-bold text-green-600">{fmt(payment.paidAmount)}</div>
          </div>
          <div className="rounded-lg bg-yellow-500/10 p-3 text-center">
            <div className="text-xs text-muted-foreground">Due</div>
            <div className="font-bold text-yellow-600">{fmt(dueAmount)}</div>
          </div>
        </div>
        {payment.invoices?.[0] && (
          <div className="mt-4 flex items-center justify-between rounded-lg border border-border p-3">
            <div className="flex items-center gap-2 text-sm">
              <FileText className="h-4 w-4 text-primary" />
              <span className="font-mono">{payment.invoices[0].invoiceNo}</span>
            </div>
            <button
              type="button"
              onClick={() =>
                downloadInvoicePdf(
                  payment.invoices[0].id,
                  payment.invoices[0].invoiceNo,
                  token,
                )
              }
              className="text-sm font-semibold text-primary hover:underline"
            >
              Download PDF
            </button>
          </div>
        )}
        <div className="mt-4 flex gap-2">
          <Link
            href="/dashboard/user/bookings"
            className="flex-1 rounded-full bg-primary px-4 py-2 text-center text-sm font-semibold text-primary-foreground"
          >
            My bookings
          </Link>
          {!fullyPaid && (
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                setStep("pay");
                setFile(null);
                setFilePreview(null);
              }}
            >
              Pay balance
            </Button>
          )}
        </div>
      </div>
    );
  }

  // ---------- AWAITING STATE ----------
  if (step === "awaiting") {
    return (
      <div className="rounded-xl border border-border bg-card p-6 text-center">
        <Loader2 className="mx-auto mb-2 h-8 w-8 animate-spin text-primary" />
        <h3 className="font-semibold">Awaiting admin approval</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          We&apos;ve received your screenshot. An admin will verify your payment shortly.
        </p>
        <p className="mt-3 text-xs text-muted-foreground">
          This page will update automatically.
        </p>
        <Link
          href="/dashboard/user/bookings"
          className="mt-4 inline-flex rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
        >
          View status in dashboard
        </Link>
      </div>
    );
  }

  // ---------- PAY STATE ----------
  if (step === "pay") {
    return (
      <form onSubmit={handleSubmitScreenshot} className="space-y-6">
        <div>
          <h3 className="mb-1 font-display text-2xl font-bold">Complete payment</h3>
          <p className="text-sm text-muted-foreground">
            Send {fmt(pkg.amount)} to one of the accounts below, then upload your payment screenshot.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* LEFT — payment methods */}
          <div>
            <label className="mb-2 block text-sm font-semibold">Choose account</label>
        {loadingMethods ? (
          <div className="text-sm text-muted-foreground">Loading payment methods…</div>
        ) : methods.length === 0 ? (
          <div className="rounded-lg border border-yellow-500/40 bg-yellow-500/10 p-4 text-sm text-yellow-700">
            No payment methods configured yet. Please contact support.
          </div>
        ) : (
          <div className="space-y-3">
            {methods.map((m: any) => {
              const active = selectedMethodId === m.id;
              return (
                <div
                  key={m.id}
                  role="radio"
                  aria-checked={active}
                  tabIndex={0}
                  onClick={() => setSelectedMethodId(m.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedMethodId(m.id);
                    }
                  }}
                  className={`block w-full cursor-pointer rounded-xl border p-4 text-left transition outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                    active ? "border-primary bg-primary/10" : "border-border hover:bg-muted/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs uppercase tracking-wider text-muted-foreground">
                        {m.type.replace("_", " ")}
                      </div>
                      <div className="font-semibold">{m.name}</div>
                      {m.accountHolder && (
                        <div className="text-xs text-muted-foreground">A/c name: {m.accountHolder}</div>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-sm">{m.accountNumber}</div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          copy(m.accountNumber);
                        }}
                        className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                      >
                        <Copy className="h-3 w-3" /> copy
                      </button>
                    </div>
                  </div>
                  {m.instructions && (
                    <p className="mt-2 whitespace-pre-line text-xs text-muted-foreground">
                      {m.instructions}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
          </div>

          {/* RIGHT — txn ref + screenshot upload */}
          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold">Transaction reference (optional)</label>
              <input
                value={txnRef}
                onChange={(e) => setTxnRef(e.target.value)}
                placeholder="e.g. TXN1234567"
                className="w-full rounded-xl border border-border bg-secondary/30 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">Payment screenshot *</label>
              <label
                htmlFor="ss-file"
                className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-secondary/30 p-6 text-center hover:bg-secondary/40"
              >
                <Upload className="h-6 w-6 text-muted-foreground" />
                <span className="text-sm">{file ? file.name : "Click to upload image (jpg/png/webp, ≤5MB)"}</span>
                <input
                  id="ss-file"
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => onFile(e.target.files?.[0] || null)}
                />
              </label>
              {filePreview && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={filePreview} alt="screenshot preview" className="mt-3 max-h-60 rounded-lg border border-border" />
              )}
              {errors.ss && <p className="mt-1 text-xs text-destructive">{errors.ss}</p>}
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setStep("form")}
            className="flex-1 sm:flex-none"
          >
            ← Back
          </Button>
          <Button
            type="submit"
            disabled={uploading || !file || !selectedMethodId}
            className="flex-1"
          >
            {uploading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {!selectedMethodId
              ? "Choose a payment method first"
              : !file
              ? "Upload screenshot to submit"
              : "Submit screenshot"}
          </Button>
        </div>
      </form>
    );
  }

  // ---------- FORM STATE ----------
  return (
    <form onSubmit={handleProceed} className="space-y-5">
      <div className="text-center">
        <h3 className="font-display text-2xl font-bold">Book this package</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Fill in your details. We&apos;ll create your booking and show payment instructions.
        </p>
      </div>

      {!user && (
        <div role="alert" className="flex items-center gap-2 rounded-lg bg-yellow-500/15 px-4 py-2 text-sm text-yellow-700">
          <AlertCircle className="h-4 w-4" />
          <span>
            You&apos;ll need to{" "}
            <Link href="/auth" className="underline">
              sign in
            </Link>{" "}
            before confirming.
          </span>
        </div>
      )}

      {errors.global && (
        <div role="alert" className="flex items-center gap-2 rounded-lg bg-destructive/15 px-4 py-2 text-sm text-destructive">
          <AlertCircle className="h-4 w-4" /> {errors.global}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input id="b-name" label="Full Name *" value={form.name} onChange={(v) => setForm({ ...form, name: v })} error={errors.name} />
        <Input id="b-email" type="email" label="Email *" value={form.email} onChange={(v) => setForm({ ...form, email: v })} error={errors.email} />
        <Input id="b-phone" type="tel" label="Phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
        {events.length === 0 && (
          <Input id="b-date" type="date" label="Preferred Date *" value={form.date} onChange={(v) => setForm({ ...form, date: v })} error={errors.date} min={new Date().toISOString().slice(0, 10)} />
        )}
      </div>

      {events.length > 0 && (
        <div className="space-y-3">
          <div>
            <h4 className="text-sm font-bold">Event details per day *</h4>
            <p className="text-xs text-muted-foreground">
              Pick event type, date, and venue for each day in this package.
            </p>
          </div>
          {events.map((e, i) => (
            <div
              key={e.packageDayId || i}
              className="rounded-xl border border-border bg-secondary/20 p-4 space-y-3"
            >
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full border-2 border-primary/40 bg-background text-xs font-bold text-primary">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-semibold text-sm">{e.packageDayName}</span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    Event type *
                  </label>
                  <select
                    value={e.eventTypeId}
                    onChange={(ev) =>
                      updateEvent(i, { eventTypeId: ev.target.value })
                    }
                    className={`w-full rounded-lg border bg-secondary/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 ${
                      errors[`ev-${i}-type`]
                        ? "border-destructive"
                        : "border-border"
                    }`}
                  >
                    <option value="">— select —</option>
                    {eventTypes.map((et) => (
                      <option key={et.id} value={et.id}>
                        {et.name}
                      </option>
                    ))}
                  </select>
                  {errors[`ev-${i}-type`] && (
                    <p className="mt-1 text-xs text-destructive">
                      {errors[`ev-${i}-type`]}
                    </p>
                  )}
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    Date *
                  </label>
                  <input
                    type="date"
                    value={e.date}
                    min={new Date().toISOString().slice(0, 10)}
                    onChange={(ev) =>
                      updateEvent(i, { date: ev.target.value })
                    }
                    className={`w-full rounded-lg border bg-secondary/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 ${
                      errors[`ev-${i}-date`]
                        ? "border-destructive"
                        : "border-border"
                    }`}
                  />
                  {errors[`ev-${i}-date`] && (
                    <p className="mt-1 text-xs text-destructive">
                      {errors[`ev-${i}-date`]}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">Venue *</label>
                <input
                  type="text"
                  value={e.venue}
                  onChange={(ev) =>
                    updateEvent(i, { venue: ev.target.value })
                  }
                  placeholder="Community center, hotel hall, address…"
                  className={`w-full rounded-lg border bg-secondary/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 ${
                    errors[`ev-${i}-venue`]
                      ? "border-destructive"
                      : "border-border"
                  }`}
                />
                {errors[`ev-${i}-venue`] && (
                  <p className="mt-1 text-xs text-destructive">
                    {errors[`ev-${i}-venue`]}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">
                  Notes for this event (optional)
                </label>
                <input
                  type="text"
                  value={e.notes}
                  onChange={(ev) =>
                    updateEvent(i, { notes: ev.target.value })
                  }
                  placeholder="Start time, contact person, special requests…"
                  className="w-full rounded-lg border border-border bg-secondary/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <div>
        <label className="mb-2 block text-sm font-medium">Notes (optional)</label>
        <textarea
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          rows={3}
          className="w-full rounded-xl border border-border bg-secondary/30 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50"
        />
      </div>

      <CouponInput
        serviceId={pkg.id}
        subtotal={pkg.amount ?? 0}
        onApplied={setCoupon}
      />

      <div className="rounded-lg bg-muted/30 p-4 text-sm space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Package amount</span>
          <span className={coupon ? "line-through text-muted-foreground" : "text-lg font-bold"}>
            {fmt(pkg.amount)}
          </span>
        </div>
        {coupon && (
          <div className="flex items-center justify-between text-green-700">
            <span className="text-xs">Coupon discount ({coupon.code})</span>
            <span className="text-xs font-semibold">− {fmt(coupon.amount)}</span>
          </div>
        )}
        {coupon && (
          <div className="flex items-center justify-between border-t border-border pt-2">
            <span className="font-semibold">Total</span>
            <span className="text-lg font-bold">{fmt((pkg.amount ?? 0) - coupon.amount)}</span>
          </div>
        )}
      </div>

      <Button type="submit" disabled={initiating} className="w-full">
        {initiating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Proceed to Pay
      </Button>
    </form>
  );
}

function Input({
  id,
  label,
  type = "text",
  value,
  onChange,
  error,
  min,
}: {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  min?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        min={min}
        className="w-full rounded-xl border border-border bg-secondary/30 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50"
      />
      {error && (
        <p role="alert" className="mt-1 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
