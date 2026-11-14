"use client";

import Link from "next/link";
import { useSelector } from "react-redux";
import {
  useGetMyBookingsQuery,
  useDeleteBookingMutation,
} from "@/app/redux/fetchers/booking/bookingApi";
import { downloadInvoicePdf } from "@/lib/downloadInvoice";
import ContractView from "@/components/contract/ContractView";
import {
  Calendar,
  Loader2,
  AlertCircle,
  Trash2,
  Eye,
  FileText,
  CreditCard,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import BookingPhotographerLine from "@/components/user/BookingPhotographerLine";

type Invoice = {
  id: string;
  invoiceNo: string;
  totalAmount: number;
  amountPaid: number;
  amountDue: number;
  isPartial: boolean;
};

type Payment = {
  id: string;
  totalAmount: number;
  paidAmount: number;
  status:
    | "AWAITING_PAYMENT"
    | "SCREENSHOT_SUBMITTED"
    | "PARTIALLY_PAID"
    | "PAID"
    | "REJECTED";
  screenshotPath?: string;
  transactionRef?: string;
  adminNote?: string;
  paymentMethod?: {
    name?: string;
    type?: string;
    accountNumber?: string;
  };
  invoices?: Invoice[];
};

type Booking = {
  id: string;
  date: string;
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "DELIVERED";
  totalAmount?: number;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  user?: { name?: string; email?: string };
  service?: { title?: string; amount?: number };
  payment?: Payment;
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

const bookingStatusClass = (s: string) => {
  switch (s) {
    case "CONFIRMED":
      return "bg-green-500/15 text-green-600";
    case "PENDING":
      return "bg-yellow-500/15 text-yellow-600";
    case "CANCELLED":
      return "bg-destructive/15 text-destructive";
    default:
      return "bg-muted text-muted-foreground";
  }
};

const paymentStatusClass = (s?: string) => {
  switch (s) {
    case "PAID":
      return "bg-green-500/15 text-green-600";
    case "PARTIALLY_PAID":
      return "bg-yellow-500/15 text-yellow-600";
    case "REJECTED":
      return "bg-destructive/15 text-destructive";
    case "SCREENSHOT_SUBMITTED":
      return "bg-primary/15 text-primary";
    case "AWAITING_PAYMENT":
      return "bg-muted text-muted-foreground";
    default:
      return "bg-muted text-muted-foreground";
  }
};

export default function DashboardBookings() {
  const token = useSelector((s: any) => s.auth?.token);
  const { data, isLoading, isError, refetch } = useGetMyBookingsQuery(undefined);
  const [deleteBooking, { isLoading: deleting }] = useDeleteBookingMutation();
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const bookings: Booking[] = data?.data || [];

  const onCancel = async () => {
    if (!cancelId) return;
    try {
      await deleteBooking(cancelId).unwrap();
      toast.success("Booking cancelled");
      setCancelId(null);
      refetch();
    } catch (e: any) {
      toast.error(e?.data?.message || "Failed to cancel booking");
      setCancelId(null);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">My Bookings</h1>
        <p className="text-sm text-muted-foreground">
          Track booking status, payments, and download invoices.
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading bookings…
        </div>
      ) : isError ? (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-6 text-center">
          <AlertCircle className="mx-auto mb-2 h-8 w-8 text-destructive" />
          <p className="text-sm text-destructive">Could not load your bookings.</p>
          <Button onClick={() => refetch()} variant="outline" className="mt-3">
            Retry
          </Button>
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-12 text-center">
          <Calendar size={40} className="mx-auto mb-3 text-muted-foreground" />
          <p className="text-muted-foreground">No bookings yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Book a session from <Link href="/packages" className="text-primary underline">/packages</Link>.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => {
            const p = b.payment;
            const due = p ? +(p.totalAmount - p.paidAmount).toFixed(2) : 0;
            const expanded = expandedId === b.id;
            return (
              <article
                key={b.id}
                className="rounded-xl border border-border bg-card"
              >
                {/* HEADER ROW */}
                <div className="flex flex-wrap items-center gap-3 border-b border-border p-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold">{b.service?.title || "Booking"}</span>
                      <span className={`rounded px-2 py-0.5 text-[10px] font-medium ${bookingStatusClass(b.status)}`}>
                        {b.status}
                      </span>
                      {p && (
                        <span className={`rounded px-2 py-0.5 text-[10px] font-medium ${paymentStatusClass(p.status)}`}>
                          {p.status.replace("_", " ")}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      Session: {dt(b.date)} · ID:{" "}
                      <span className="font-mono">{b.id.slice(0, 8)}</span>
                    </div>
                    <BookingPhotographerLine bookingId={b.id} />
                  </div>

                  {/* Totals chip row */}
                  {p && (
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="rounded bg-muted/50 px-2 py-1 text-center">
                        <div className="text-[10px] text-muted-foreground">Total</div>
                        <div className="font-semibold">{fmt(p.totalAmount)}</div>
                      </div>
                      <div className="rounded bg-green-500/10 px-2 py-1 text-center">
                        <div className="text-[10px] text-muted-foreground">Paid</div>
                        <div className="font-semibold text-green-600">{fmt(p.paidAmount)}</div>
                      </div>
                      <div className="rounded bg-yellow-500/10 px-2 py-1 text-center">
                        <div className="text-[10px] text-muted-foreground">Due</div>
                        <div className="font-semibold text-yellow-600">{fmt(due)}</div>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setExpandedId(expanded ? null : b.id)}
                    >
                      <Eye className="mr-1 h-3 w-3" /> {expanded ? "Hide" : "Details"}
                    </Button>
                    {b.status === "PENDING" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setCancelId(b.id)}
                      >
                        <Trash2 className="h-3 w-3 text-destructive" />
                      </Button>
                    )}
                  </div>
                </div>

                {/* EXPANDED DETAILS */}
                {expanded && (
                  <div className="space-y-4 p-4">
                  {p?.invoices && p.invoices.length > 0 && (
                    <div className="rounded-xl border border-border bg-card p-4 space-y-3">
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center">
                          <FileText className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <div className="font-semibold text-sm">Invoices</div>
                          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                            {p.invoices.length} document
                            {p.invoices.length === 1 ? "" : "s"}
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {p.invoices.map((inv) => (
                          <button
                            key={inv.id}
                            type="button"
                            onClick={() =>
                              downloadInvoicePdf(inv.id, inv.invoiceNo, token)
                            }
                            className="flex items-center justify-between rounded-lg border border-border bg-background p-3 text-left hover:bg-muted/40"
                          >
                            <span>
                              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold">
                                <FileText className="h-3 w-3 text-primary" />
                                {inv.invoiceNo}
                              </span>
                              <div className="mt-1 text-sm font-bold">
                                {fmt(inv.amountPaid)}
                                {inv.isPartial && (
                                  <span className="ml-2 rounded-full bg-yellow-500/15 text-yellow-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                                    partial
                                  </span>
                                )}
                              </div>
                            </span>
                            <span className="text-xs text-primary">
                              Download
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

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

                  <ContractView
                    bookingId={b.id}
                    defaultName={b.customerName || b.user?.name}
                  />

                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    {/* booking + customer */}
                    <div className="space-y-3 text-sm">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Booking details
                      </h3>
                      <DetailRow label="Customer" value={b.customerName} />
                      <DetailRow label="Email" value={b.customerEmail} />
                      <DetailRow label="Phone" value={b.customerPhone} />
                      <DetailRow label="Booking ID" value={<span className="font-mono">{b.id}</span>} />
                      <DetailRow label="Date" value={dt(b.date)} />
                    </div>

                    {/* payment */}
                    <div className="space-y-3 text-sm">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Payment details
                      </h3>
                      {!p ? (
                        <p className="text-muted-foreground">No payment record.</p>
                      ) : (
                        <>
                          <DetailRow
                            label="Method"
                            value={
                              p.paymentMethod ? (
                                <div>
                                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                                    {p.paymentMethod.type?.replace("_", " ")}
                                  </div>
                                  <div>{p.paymentMethod.name}</div>
                                  <div className="font-mono text-xs text-muted-foreground">
                                    {p.paymentMethod.accountNumber}
                                  </div>
                                </div>
                              ) : (
                                "—"
                              )
                            }
                          />
                          <DetailRow
                            label="Txn ref"
                            value={
                              p.transactionRef ? (
                                <span className="font-mono">{p.transactionRef}</span>
                              ) : (
                                "—"
                              )
                            }
                          />
                          <DetailRow
                            label="Screenshot"
                            value={
                              p.screenshotPath ? (
                                <a
                                  href={`${apiBase}/uploads/${p.screenshotPath}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-primary hover:underline"
                                >
                                  <Eye className="h-3 w-3" /> view
                                </a>
                              ) : (
                                "—"
                              )
                            }
                          />
                          {p.screenshotPath && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={`${apiBase}/uploads/${p.screenshotPath}`}
                              alt="payment screenshot"
                              className="max-h-48 rounded-lg border border-border"
                            />
                          )}
                          {p.adminNote && (
                            <div className="rounded bg-muted/40 p-2 text-xs">
                              <span className="font-semibold">Admin note:</span> {p.adminNote}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <Dialog open={!!cancelId} onOpenChange={() => setCancelId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel this booking?</DialogTitle>
            <DialogDescription>This action cannot be undone.</DialogDescription>
          </DialogHeader>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Button variant="outline" className="flex-1" onClick={() => setCancelId(null)}>
              Keep
            </Button>
            <Button
              variant="destructive"
              className="flex-1"
              onClick={onCancel}
              disabled={deleting}
            >
              {deleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Cancel booking
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-24 flex-shrink-0 text-xs text-muted-foreground">{label}</div>
      <div className="min-w-0 flex-1 break-words">{value || "—"}</div>
    </div>
  );
}
