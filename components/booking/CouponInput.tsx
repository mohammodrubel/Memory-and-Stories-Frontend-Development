"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, CheckCircle2, XCircle, X, Tag } from "lucide-react";
import { useValidateCouponMutation } from "@/app/redux/fetchers/discount/discountApi";

export interface AppliedCoupon {
  code: string;
  amount: number;
  discountId?: string;
}

interface CouponInputProps {
  serviceId: string;
  subtotal: number;
  onApplied: (applied: AppliedCoupon | null) => void;
}

export default function CouponInput({ serviceId, subtotal, onApplied }: CouponInputProps) {
  const [expanded, setExpanded] = useState(false);
  const [code, setCode] = useState("");
  const [lockedCode, setLockedCode] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    kind: "ok" | "err";
    msg: string;
    amount?: number;
  } | null>(null);

  const [validateCoupon, { isLoading: applying }] = useValidateCouponMutation();

  const handleApply = async () => {
    const trimmed = code.toUpperCase().trim();
    if (!trimmed) return;
    setFeedback(null);
    try {
      const res = await validateCoupon({ code: trimmed, serviceId }).unwrap();
      const result = res.data;
      if (result.valid && result.amount != null) {
        const savingsAmt = result.amount;
        setLockedCode(trimmed);
        setFeedback({
          kind: "ok",
          msg: `Coupon applied! Savings: ৳${savingsAmt.toLocaleString("en-US", { maximumFractionDigits: 2 })}`,
          amount: savingsAmt,
        });
        onApplied({ code: trimmed, amount: savingsAmt, discountId: result.discountId });
      } else {
        setFeedback({
          kind: "err",
          msg: result.reason || "Invalid coupon code.",
        });
        onApplied(null);
      }
    } catch (err: any) {
      const msg = err?.data?.message || "Could not validate coupon.";
      setFeedback({ kind: "err", msg });
      onApplied(null);
    }
  };

  const handleClear = () => {
    setCode("");
    setLockedCode(null);
    setFeedback(null);
    onApplied(null);
  };

  const savingsPct =
    feedback?.kind === "ok" && feedback.amount && subtotal > 0
      ? ((feedback.amount / subtotal) * 100).toFixed(0)
      : null;

  return (
    <div className="rounded-xl border border-border bg-secondary/20">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium"
      >
        <span className="flex items-center gap-2">
          <Tag className="h-4 w-4 text-primary" />
          Have a coupon?
          {lockedCode && (
            <span className="ml-1 rounded-full bg-green-500/15 px-2 py-0.5 text-xs font-semibold text-green-700">
              {lockedCode}
            </span>
          )}
        </span>
        {expanded ? (
          <ChevronUp className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        )}
      </button>

      {expanded && (
        <div className="border-t border-border px-4 py-3 space-y-3">
          {lockedCode ? (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                <span className="font-mono font-semibold text-green-700">{lockedCode}</span>
                {savingsPct && (
                  <span className="text-xs text-muted-foreground">({savingsPct}% off)</span>
                )}
              </div>
              <button
                type="button"
                onClick={handleClear}
                className="flex items-center gap-1 rounded-full border border-border px-3 py-1 text-xs text-muted-foreground hover:bg-muted/50"
              >
                <X className="h-3 w-3" />
                Clear
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleApply();
                  }
                }}
                placeholder="Enter coupon code"
                disabled={applying}
                className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm uppercase tracking-wider placeholder:normal-case placeholder:tracking-normal focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50"
              />
              <button
                type="button"
                onClick={handleApply}
                disabled={applying || !code.trim()}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
              >
                {applying ? "..." : "Apply"}
              </button>
            </div>
          )}

          {feedback && (
            <div
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                feedback.kind === "ok"
                  ? "bg-green-500/10 text-green-700"
                  : "bg-destructive/10 text-destructive"
              }`}
            >
              {feedback.kind === "ok" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <XCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{feedback.msg}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
