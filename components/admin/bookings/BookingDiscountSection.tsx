"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Tag, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  useRemoveBookingDiscountMutation,
  type DiscountSource,
  type DiscountType,
} from "@/app/redux/fetchers/discount/discountApi";
import AdHocDiscountModal from "./AdHocDiscountModal";

interface BookingDiscount {
  source: DiscountSource;
  type: DiscountType;
  value: number;
  amount: number;
  reason?: string | null;
  discount?: { code?: string | null; name?: string | null } | null;
}

interface BookingPayment {
  paidAmount?: number;
  totalAmount?: number;
  refundDueAmount?: number;
}

interface BookingDiscountSectionProps {
  booking: {
    id: string;
    subtotal?: number;
    discountAmount?: number;
    totalAmount?: number;
    bookingDiscount?: BookingDiscount | null;
    payment?: BookingPayment | null;
  };
}

const fmt = (n?: number) =>
  typeof n === "number"
    ? `৳${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`
    : "—";

const sourceLabel: Record<DiscountSource, string> = {
  AUTO_SALE: "Auto sale",
  COUPON: "Coupon",
  AD_HOC: "Ad-hoc",
};

const sourceBadgeClass: Record<DiscountSource, string> = {
  AUTO_SALE: "bg-blue-500/15 text-blue-700",
  COUPON: "bg-purple-500/15 text-purple-700",
  AD_HOC: "bg-orange-500/15 text-orange-700",
};

export default function BookingDiscountSection({
  booking,
}: BookingDiscountSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [removeDiscount, { isLoading: removing }] =
    useRemoveBookingDiscountMutation();

  const { id, subtotal, discountAmount, totalAmount, bookingDiscount, payment } =
    booking;

  const refundDue =
    typeof payment?.refundDueAmount === "number" ? payment.refundDueAmount : 0;

  const handleRemove = async () => {
    if (
      !window.confirm(
        "Remove the discount from this booking? This cannot be undone."
      )
    )
      return;
    try {
      await removeDiscount(id).unwrap();
      toast.success("Discount removed");
    } catch (err: unknown) {
      const errObj = err as { data?: { message?: string } };
      toast.error(errObj?.data?.message || "Failed to remove discount");
    }
  };

  return (
    <>
      <div className="rounded-xl border border-border bg-card p-4 space-y-3">
        {/* Section header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center">
              <Tag className="h-4 w-4 text-primary" />
            </div>
            <div>
              <div className="font-semibold text-sm">Pricing &amp; Discount</div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                {bookingDiscount ? "discount applied" : "no discount"}
              </div>
            </div>
          </div>

          {bookingDiscount ? (
            <Button
              size="sm"
              variant="outline"
              onClick={handleRemove}
              disabled={removing}
              className="text-destructive border-destructive/40 hover:bg-destructive/10"
            >
              Remove
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setModalOpen(true)}
            >
              Add discount
            </Button>
          )}
        </div>

        {/* Refund due banner */}
        {refundDue > 0 && (
          <div className="flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            Refund owed: {fmt(refundDue)} BDT
          </div>
        )}

        {/* Price breakdown */}
        <div className="space-y-1.5 text-sm">
          {/* Subtotal row */}
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span>{fmt(subtotal)}</span>
          </div>

          {/* Discount row */}
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground flex items-center gap-1.5">
              Discount
              {bookingDiscount && (
                <>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${sourceBadgeClass[bookingDiscount.source]}`}
                  >
                    {sourceLabel[bookingDiscount.source]}
                  </span>
                  {bookingDiscount.discount?.code && (
                    <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                      {bookingDiscount.discount.code}
                    </span>
                  )}
                </>
              )}
            </span>
            <span className={discountAmount && discountAmount > 0 ? "text-green-600 font-medium" : "text-muted-foreground"}>
              {discountAmount && discountAmount > 0
                ? `− ${fmt(discountAmount)}`
                : "—"}
            </span>
          </div>

          {bookingDiscount?.reason && (
            <div className="rounded bg-muted/40 px-2 py-1 text-[11px] italic text-muted-foreground">
              &ldquo;{bookingDiscount.reason}&rdquo;
            </div>
          )}

          {/* Divider */}
          <div className="border-t border-border" />

          {/* Total row */}
          <div className="flex items-center justify-between font-semibold">
            <span>Total</span>
            <span>{fmt(totalAmount)}</span>
          </div>
        </div>
      </div>

      <AdHocDiscountModal
        bookingId={id}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}
