"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import {
  Loader2,
  Check,
  X,
  FileText,
  Eye,
  ChevronDown,
  ChevronRight,
  Search,
  Download,
} from "lucide-react";
import {
  useGetAllBookingQuery,
  useUpdateBookingMutation,
} from "@/app/redux/fetchers/booking/bookingApi";
import {
  useApprovePaymentMutation,
  useRejectPaymentMutation,
} from "@/app/redux/fetchers/payment/paymentApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { downloadInvoicePdf } from "@/lib/downloadInvoice";
import BookingFinancePanel from "@/components/admin/BookingFinancePanel";
import DeliverButton from "@/components/admin/DeliverButton";
import { useRefreshSnapshotMutation } from "@/app/redux/fetchers/googleDrive/googleDriveApi";
import { RefreshCw } from "lucide-react";
import ContractView from "@/components/contract/ContractView";
import BookingDiscountSection from "@/components/admin/bookings/BookingDiscountSection";

function InvoiceCard({
  id,
  invoiceNo,
  amountPaid,
  isPartial,
  token,
}: {
  id: string;
  invoiceNo: string;
  amountPaid: number;
  isPartial: boolean;
  token: string | undefined;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<"pdf" | "view" | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  const onDownload = async () => {
    setBusy("pdf");
    try {
      await downloadInvoicePdf(id, invoiceNo, token);
      setOpen(false);
    } finally {
      setBusy(null);
    }
  };

  const onView = async () => {
    if (!token) return;
    setBusy("view");
    try {
      const res = await fetch(`${apiBase}/api/payment/invoice/${id}/pdf`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank");
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      setOpen(false);
    } catch {
      toast.error("Could not open invoice");
    } finally {
      setBusy(null);
    }
  };

  const onCopy = () => {
    navigator.clipboard?.writeText(invoiceNo).then(
      () => toast.success(`Copied ${invoiceNo}`),
      () => toast.error("Copy failed"),
    );
    setOpen(false);
  };

  return (
    <div
      ref={ref}
      className="relative rounded-lg border border-border bg-background p-3"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold">
            <FileText className="h-3.5 w-3.5 text-primary" />
            {invoiceNo}
          </div>
          <div className="mt-1 text-sm">
            <span className="font-bold">{fmt(amountPaid)}</span>
            {isPartial && (
              <span className="ml-2 rounded-full bg-yellow-500/15 text-yellow-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                partial
              </span>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-md bg-primary text-primary-foreground text-xs font-semibold px-3 py-1.5 hover:opacity-90 inline-flex items-center gap-1.5"
        >
          <Download className="h-3.5 w-3.5" />
          Download invoice
        </button>
      </div>

      {open && (
        <div className="absolute right-3 top-12 z-20 w-48 rounded-md border border-border bg-popover shadow-lg overflow-hidden">
          <button
            onClick={onDownload}
            disabled={busy === "pdf"}
            className="w-full text-left px-3 py-2 text-xs hover:bg-muted flex items-center gap-2"
          >
            {busy === "pdf" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            Download PDF
          </button>
          <button
            onClick={onView}
            disabled={busy === "view"}
            className="w-full text-left px-3 py-2 text-xs hover:bg-muted flex items-center gap-2 border-t border-border"
          >
            {busy === "view" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Eye className="h-3.5 w-3.5" />
            )}
            Open in new tab
          </button>
          <button
            onClick={onCopy}
            className="w-full text-left px-3 py-2 text-xs hover:bg-muted flex items-center gap-2 border-t border-border"
          >
            <FileText className="h-3.5 w-3.5" />
            Copy invoice no.
          </button>
        </div>
      )}
    </div>
  );
}

function RefreshSnapshotButton({ bookingId }: { bookingId: string }) {
  const [refresh, { isLoading }] = useRefreshSnapshotMutation();
  const onClick = async () => {
    try {
      const r: any = await refresh(bookingId).unwrap();
      toast.success(`Snapshot refreshed: ${r?.data?.count ?? 0} items`);
    } catch (e: any) {
      toast.error(e?.data?.message || "Refresh failed");
    }
  };
  return (
    <Button size="sm" variant="outline" onClick={onClick} disabled={isLoading}>
      {isLoading ? (
        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
      ) : (
        <RefreshCw className="w-4 h-4 mr-2" />
      )}
      Refresh
    </Button>
  );
}

type Invoice = {
  id: string;
  invoiceNo: string;
  amountPaid: number;
  isPartial: boolean;
};

type Payment = {
  id: string;
  totalAmount: number;
  paidAmount: number;
  refundDueAmount?: number;
  status:
    | "AWAITING_PAYMENT"
    | "SCREENSHOT_SUBMITTED"
    | "PARTIALLY_PAID"
    | "PAID"
    | "REJECTED";
  screenshotPath?: string;
  transactionRef?: string;
  adminNote?: string;
  paymentMethod?: { name?: string; type?: string; accountNumber?: string };
  invoices?: Invoice[];
};

type BookingDiscount = {
  source: "AUTO_SALE" | "COUPON" | "AD_HOC";
  type: "FLAT" | "PERCENT";
  value: number;
  amount: number;
  reason?: string | null;
  discount?: { code?: string | null; name?: string | null } | null;
};

type Booking = {
  id: string;
  date: string;
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "DELIVERED";
  deliveredAt?: string | null;
  deliveryFolderName?: string | null;
  subtotal?: number;
  discountAmount?: number;
  totalAmount?: number;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  createdAt: string;
  user?: { name?: string; email?: string };
  service?: { title?: string; amount?: number };
  payment?: Payment;
  bookingDiscount?: BookingDiscount | null;
  events?: {
    id: string;
    date: string;
    venue?: string | null;
    notes?: string | null;
    eventType?: { id: string; name: string } | null;
  }[];
};

import { API_BASE as apiBase } from "@/lib/apiBase";
const fmt = (n?: number) =>
  typeof n === "number"
    ? `৳${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`
    : "—";
const dt = (d?: string) =>
  d ? new Date(d).toLocaleDateString("en-GB") : "—";

const bookingStatusClass = (s: string) =>
  s === "DELIVERED"
    ? "bg-blue-500/15 text-blue-700"
    : s === "CONFIRMED"
    ? "bg-green-500/15 text-green-700"
    : s === "CANCELLED"
    ? "bg-destructive/15 text-destructive"
    : "bg-yellow-500/15 text-yellow-700";

const paymentStatusClass = (s?: string) =>
  s === "PAID"
    ? "bg-green-500/15 text-green-700"
    : s === "REJECTED"
    ? "bg-destructive/15 text-destructive"
    : s === "PARTIALLY_PAID"
    ? "bg-yellow-500/15 text-yellow-700"
    : s === "SCREENSHOT_SUBMITTED"
    ? "bg-primary/15 text-primary"
    : "bg-muted text-muted-foreground";

const FILTERS = [
  { key: "ALL", label: "All", match: (_b: Booking) => true },
  {
    key: "NEEDS_REVIEW",
    label: "Needs review",
    match: (b: Booking) => b.payment?.status === "SCREENSHOT_SUBMITTED",
  },
  {
    key: "AWAITING_PAY",
    label: "Awaiting payment",
    match: (b: Booking) => b.payment?.status === "AWAITING_PAYMENT",
  },
  {
    key: "PARTIAL",
    label: "Partial",
    match: (b: Booking) => b.payment?.status === "PARTIALLY_PAID",
  },
  {
    key: "PAID",
    label: "Paid",
    match: (b: Booking) => b.payment?.status === "PAID",
  },
  {
    key: "REJECTED",
    label: "Rejected",
    match: (b: Booking) => b.payment?.status === "REJECTED",
  },
] as const;

export default function AdminBookingsUnifiedPage() {
  const token = useSelector((s: any) => s.auth?.token);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("ALL");
  const [search, setSearch] = useState("");
  const { data, isLoading, refetch } = useGetAllBookingQuery({
    page: 1,
    limit: 100,
    search: search || undefined,
  });

  const [approve, { isLoading: approving }] = useApprovePaymentMutation();
  const [reject, { isLoading: rejecting }] = useRejectPaymentMutation();
  const [updateBooking] = useUpdateBookingMutation();

  const all: Booking[] = data?.data || [];
  const bookings = useMemo(() => {
    const matcher = FILTERS.find((f) => f.key === filter)!.match;
    return all.filter(matcher);
  }, [all, filter]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const f of FILTERS) c[f.key] = all.filter(f.match).length;
    return c;
  }, [all]);

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [paidAmount, setPaidAmount] = useState(0);
  const [adminNote, setAdminNote] = useState("");

  const openApprove = (p: Payment) => {
    setSelectedPayment(p);
    setPaidAmount(+(p.totalAmount - p.paidAmount).toFixed(2));
    setAdminNote("");
  };

  const doApprove = async () => {
    if (!selectedPayment) return;
    try {
      await approve({
        id: selectedPayment.id,
        paidAmount,
        adminNote: adminNote || undefined,
      }).unwrap();
      toast.success("Approved");
      setSelectedPayment(null);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Approval failed");
    }
  };

  const doReject = async (p: Payment) => {
    const reason = prompt("Reason for rejection:");
    if (!reason) return;
    try {
      await reject({ id: p.id, adminNote: reason }).unwrap();
      toast.success("Rejected");
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Reject failed");
    }
  };

  const doCancelBooking = async (b: Booking) => {
    if (!confirm("Cancel this booking?")) return;
    try {
      await updateBooking({ id: b.id, data: { status: "CANCELLED" } }).unwrap();
      toast.success("Booking cancelled");
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed");
    }
  };

  return (
    <div className="p-4 sm:p-6">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Bookings</h1>
          <p className="text-sm text-muted-foreground">
            Review screenshots, approve payments, manage invoices. Full booking lifecycle.
          </p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, package…"
            className="pl-9 w-64"
          />
        </div>
      </div>

      {/* Filter chips */}
      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                active
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card hover:bg-muted/40"
              }`}
            >
              {f.label}
              <span
                className={`ml-2 rounded-full px-1.5 py-0.5 text-[10px] ${
                  active
                    ? "bg-primary-foreground/20"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {counts[f.key] || 0}
              </span>
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading…
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-12 text-center text-muted-foreground">
          No bookings match this filter.
        </div>
      ) : (
        <div className="space-y-2">
          {bookings.map((b) => {
            const p = b.payment;
            const due = p ? +(p.totalAmount - p.paidAmount).toFixed(2) : 0;
            const expanded = expandedId === b.id;
            const paymentActionable =
              p && p.status !== "PAID" && p.status !== "REJECTED";
            return (
              <article
                key={b.id}
                className="overflow-hidden rounded-xl border border-border bg-card"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(expanded ? null : b.id)}
                  className="flex w-full items-center gap-3 p-3 sm:p-4 text-left transition hover:bg-muted/30"
                >
                  <div className="flex-shrink-0">
                    {expanded ? (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold truncate">
                        {b.user?.name || "—"}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-medium ${bookingStatusClass(b.status)}`}
                      >
                        {b.status}
                      </span>
                      {p && (
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-medium ${paymentStatusClass(p.status)}`}
                        >
                          {p.status.replace("_", " ")}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">
                      {b.service?.title || "—"} · {b.user?.email} · session{" "}
                      {dt(b.date)}
                    </div>
                  </div>
                  <div className="hidden md:flex items-center gap-4 text-sm">
                    <div className="text-right">
                      <div className="text-[10px] text-muted-foreground">
                        Total
                      </div>
                      <div className="font-semibold">
                        {fmt(p?.totalAmount ?? b.service?.amount)}
                      </div>
                    </div>
                    {p && (
                      <div className="text-right">
                        <div className="text-[10px] text-muted-foreground">
                          Due
                        </div>
                        <div className="font-semibold text-yellow-600">
                          {fmt(due)}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="text-right md:hidden">
                    <div className="font-semibold text-sm">
                      {fmt(p?.totalAmount ?? b.service?.amount)}
                    </div>
                    {p && (
                      <div className="text-[10px] text-yellow-600">
                        due {fmt(due)}
                      </div>
                    )}
                  </div>
                </button>

                {expanded && (
                  <div className="border-t border-border bg-muted/10 p-4 sm:p-5 space-y-5">
                    {p?.invoices && p.invoices.length > 0 && (
                      <div className="rounded-xl border border-border bg-card p-4 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center">
                              <FileText className="h-4 w-4 text-primary" />
                            </div>
                            <div>
                              <div className="font-semibold text-sm">Invoices</div>
                              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                                {p.invoices.length} document{p.invoices.length === 1 ? "" : "s"}
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {p.invoices.map((inv) => (
                            <InvoiceCard
                              key={inv.id}
                              id={inv.id}
                              invoiceNo={inv.invoiceNo}
                              amountPaid={inv.amountPaid}
                              isPartial={inv.isPartial}
                              token={token}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-background p-3">
                      <div className="text-xs">
                        <div className="font-medium">Photo / video delivery</div>
                        <div className="text-muted-foreground">
                          {b.deliveredAt
                            ? `Delivered ${dt(b.deliveredAt)} · ${b.deliveryFolderName || "Folder"}`
                            : "Not yet delivered"}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <DeliverButton
                          bookingId={b.id}
                          delivered={!!b.deliveredAt}
                        />
                        {b.deliveredAt && (
                          <RefreshSnapshotButton bookingId={b.id} />
                        )}
                      </div>
                    </div>
                    {p && (
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <Stat label="Total" value={fmt(p.totalAmount)} bg="bg-muted/50" />
                        <Stat
                          label="Paid"
                          value={fmt(p.paidAmount)}
                          bg="bg-green-500/10"
                          color="text-green-600"
                        />
                        <Stat
                          label="Due"
                          value={fmt(due)}
                          bg="bg-yellow-500/10"
                          color="text-yellow-600"
                        />
                      </div>
                    )}

                    <BookingDiscountSection
                      booking={{
                        id: b.id,
                        subtotal: b.subtotal,
                        discountAmount: b.discountAmount,
                        totalAmount: b.totalAmount,
                        bookingDiscount: b.bookingDiscount,
                        payment: p
                          ? {
                              paidAmount: p.paidAmount,
                              totalAmount: p.totalAmount,
                              refundDueAmount: p.refundDueAmount,
                            }
                          : undefined,
                      }}
                    />

                    {b.events && b.events.length > 0 && (
                      <div className="rounded-xl border border-border bg-card p-4 space-y-3">
                        <h4 className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Events ({b.events.length})
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {b.events.map((e, i) => (
                            <div
                              key={e.id}
                              className="rounded-lg border border-border bg-background p-3 space-y-1"
                            >
                              <div className="flex items-center gap-2">
                                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary/15 text-primary text-[10px] font-bold">
                                  {String(i + 1).padStart(2, "0")}
                                </span>
                                <span className="font-semibold text-sm">
                                  {e.eventType?.name || "Event"}
                                </span>
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {dt(e.date)}
                                {e.venue ? ` · ${e.venue}` : ""}
                              </div>
                              {e.notes && (
                                <div className="text-[11px] italic text-muted-foreground">
                                  {e.notes}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <ContractView bookingId={b.id} />

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <div className="space-y-3 text-sm">
                        <h4 className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Customer & method
                        </h4>
                        <Row label="Customer" value={b.customerName || b.user?.name} />
                        <Row label="Email" value={b.customerEmail || b.user?.email} />
                        <Row label="Phone" value={b.customerPhone} />
                        <Row
                          label="Booking ID"
                          value={<span className="font-mono">{b.id.slice(0, 8)}</span>}
                        />
                        <Row label="Created" value={dt(b.createdAt)} />
                        {p?.paymentMethod && (
                          <Row
                            label="Method"
                            value={
                              <div>
                                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                                  {p.paymentMethod.type?.replace("_", " ")}
                                </div>
                                <div className="font-medium">
                                  {p.paymentMethod.name}
                                </div>
                                <div className="font-mono text-xs text-muted-foreground">
                                  {p.paymentMethod.accountNumber}
                                </div>
                              </div>
                            }
                          />
                        )}
                        {p?.transactionRef && (
                          <Row
                            label="Txn ref"
                            value={
                              <span className="font-mono">{p.transactionRef}</span>
                            }
                          />
                        )}
                      </div>

                      <div className="space-y-3 text-sm">
                        <h4 className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Verification & invoices
                        </h4>
                        {p?.screenshotPath ? (
                          <a
                            href={`${apiBase}/uploads/${p.screenshotPath}`}
                            target="_blank"
                            rel="noreferrer"
                            className="block"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={`${apiBase}/uploads/${p.screenshotPath}`}
                              alt="payment screenshot"
                              className="max-h-48 w-auto rounded-lg border border-border hover:opacity-90"
                            />
                            <span className="mt-1 inline-flex items-center gap-1 text-xs text-primary hover:underline">
                              <Eye className="h-3 w-3" /> view full size
                            </span>
                          </a>
                        ) : (
                          <p className="text-muted-foreground">
                            No payment screenshot yet.
                          </p>
                        )}
                        {p?.adminNote && (
                          <div className="rounded bg-muted/40 p-2 text-xs">
                            <span className="font-semibold">Admin note:</span>{" "}
                            {p.adminNote}
                          </div>
                        )}
                      </div>
                    </div>

                    <BookingFinancePanel bookingId={b.id} />

                    <div className="flex flex-col gap-2 sm:flex-row sm:justify-end pt-2 border-t border-border">
                      {paymentActionable && (
                        <>
                          <Button
                            onClick={() => openApprove(p!)}
                            className="w-full sm:w-auto"
                          >
                            <Check className="mr-1 h-3 w-3" /> Approve payment
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => doReject(p!)}
                            disabled={rejecting}
                            className="w-full sm:w-auto"
                          >
                            <X className="mr-1 h-3 w-3 text-destructive" /> Reject
                          </Button>
                        </>
                      )}
                      {b.status !== "CANCELLED" && (
                        <Button
                          variant="ghost"
                          onClick={() => doCancelBooking(b)}
                          className="w-full sm:w-auto"
                        >
                          Cancel booking
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <Dialog open={!!selectedPayment} onOpenChange={(v) => !v && setSelectedPayment(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve payment</DialogTitle>
          </DialogHeader>
          {selectedPayment && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3 rounded-lg bg-muted/40 p-3 text-sm">
                <div>
                  <div className="text-xs text-muted-foreground">Total</div>
                  <div className="font-semibold">
                    {fmt(selectedPayment.totalAmount)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">
                    Already paid
                  </div>
                  <div className="font-semibold text-green-600">
                    {fmt(selectedPayment.paidAmount)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Remaining</div>
                  <div className="font-semibold text-yellow-600">
                    {fmt(
                      selectedPayment.totalAmount - selectedPayment.paidAmount,
                    )}
                  </div>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Amount to approve now (BDT) *
                </label>
                <Input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={selectedPayment.totalAmount - selectedPayment.paidAmount}
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(Number(e.target.value))}
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  Partial pay supported. Will mark as{" "}
                  {paidAmount >=
                  selectedPayment.totalAmount - selectedPayment.paidAmount - 0.0001
                    ? "PAID (booking confirmed)"
                    : "PARTIALLY_PAID"}
                  . An invoice will be generated.
                </p>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Note (optional)
                </label>
                <textarea
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  rows={2}
                  className="w-full rounded-md border border-border bg-secondary/30 px-3 py-2"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={doApprove}
                  disabled={approving || paidAmount <= 0}
                  className="flex-1"
                >
                  {approving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Confirm approve
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setSelectedPayment(null)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-24 flex-shrink-0 text-xs text-muted-foreground">
        {label}
      </div>
      <div className="min-w-0 flex-1 break-words">{value || "—"}</div>
    </div>
  );
}

function Stat({
  label,
  value,
  bg,
  color,
}: {
  label: string;
  value: string;
  bg: string;
  color?: string;
}) {
  return (
    <div className={`rounded p-2 text-center ${bg}`}>
      <div className="text-[10px] text-muted-foreground">{label}</div>
      <div className={`font-semibold ${color || ""}`}>{value}</div>
    </div>
  );
}
