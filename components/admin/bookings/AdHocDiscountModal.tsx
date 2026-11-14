"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useApplyAdHocDiscountMutation,
  type DiscountType,
} from "@/app/redux/fetchers/discount/discountApi";

interface AdHocDiscountModalProps {
  bookingId: string;
  open: boolean;
  onClose: () => void;
}

export default function AdHocDiscountModal({
  bookingId,
  open,
  onClose,
}: AdHocDiscountModalProps) {
  const [type, setType] = useState<DiscountType>("FLAT");
  const [value, setValue] = useState<string>("");
  const [reason, setReason] = useState<string>("");

  const [applyAdHocDiscount, { isLoading }] = useApplyAdHocDiscountMutation();

  const valueNum = Number(value);

  const valueError = (() => {
    if (value === "" || isNaN(valueNum)) return null;
    if (valueNum <= 0) return "Value must be positive";
    if (type === "PERCENT" && valueNum > 100) return "Percent cannot exceed 100";
    if (type === "FLAT" && valueNum > 1_000_000) return "Amount cannot exceed 1,000,000";
    return null;
  })();

  const reasonError = (() => {
    if (reason.length === 0) return null;
    if (reason.length > 500) return "Reason cannot exceed 500 characters";
    return null;
  })();

  const canSubmit =
    value !== "" &&
    !isNaN(valueNum) &&
    valueNum > 0 &&
    !valueError &&
    reason.trim().length >= 1 &&
    !reasonError &&
    !isLoading;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    try {
      await applyAdHocDiscount({
        bookingId,
        type,
        value: valueNum,
        reason: reason.trim(),
      }).unwrap();
      toast.success("Discount applied successfully");
      handleClose();
    } catch (err: unknown) {
      const errObj = err as { data?: { message?: string } };
      toast.error(errObj?.data?.message || "Failed to apply discount");
    }
  };

  const handleClose = () => {
    setType("FLAT");
    setValue("");
    setReason("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Ad-hoc Discount</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type toggle */}
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Discount type
            </label>
            <div className="flex rounded-md border border-border overflow-hidden">
              {(["FLAT", "PERCENT"] as DiscountType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setType(t);
                    setValue("");
                  }}
                  className={`flex-1 py-2 text-sm font-medium transition ${
                    type === t
                      ? "bg-primary text-primary-foreground"
                      : "bg-background hover:bg-muted/40"
                  }`}
                >
                  {t === "FLAT" ? "Flat (BDT)" : "Percent (%)"}
                </button>
              ))}
            </div>
          </div>

          {/* Value */}
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              {type === "FLAT" ? "Amount (BDT)" : "Percentage"}{" "}
              <span className="text-destructive">*</span>
            </label>
            <Input
              type="number"
              step={type === "FLAT" ? "1" : "0.01"}
              min="0.01"
              max={type === "PERCENT" ? "100" : "1000000"}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={type === "FLAT" ? "e.g. 500" : "e.g. 10"}
            />
            {valueError && (
              <p className="mt-1 text-xs text-destructive">{valueError}</p>
            )}
          </div>

          {/* Reason */}
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Reason <span className="text-destructive">*</span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              maxLength={500}
              placeholder="Reason for this discount…"
              className="w-full rounded-md border border-border bg-secondary/30 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <div className="mt-1 flex justify-between">
              {reasonError ? (
                <p className="text-xs text-destructive">{reasonError}</p>
              ) : (
                <span />
              )}
              <p className="text-xs text-muted-foreground">
                {reason.length}/500
              </p>
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <Button
              type="submit"
              disabled={!canSubmit}
              className="flex-1"
            >
              {isLoading && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Apply discount
            </Button>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
