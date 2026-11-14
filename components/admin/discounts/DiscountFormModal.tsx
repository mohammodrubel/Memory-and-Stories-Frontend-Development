"use client";

import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import {
  IDiscount,
  useCreateDiscountMutation,
  useUpdateDiscountMutation,
} from "@/app/redux/fetchers/discount/discountApi";
import { useGetAllServiceQuery } from "@/app/redux/fetchers/service/serviceApi";

// ─── Zod schema ──────────────────────────────────────────────────────────────

// Use string fields for all number inputs to avoid Zod v4 coerce input-type
// mismatch with react-hook-form. Numbers are parsed in onSubmit.
const discountSchema = z
  .object({
    kind: z.enum(["AUTO_SALE", "COUPON"]),
    code: z
      .string()
      .optional()
      .nullable()
      .refine(
        (v) => !v || /^[A-Z0-9_-]{3,20}$/i.test(v),
        'Code must be 3–20 chars: A–Z, 0–9, _, -',
      ),
    name: z.string().min(1, "Name is required").max(120, "Max 120 chars"),
    type: z.enum(["FLAT", "PERCENT"]),
    value: z.string().min(1, "Value is required"),
    maxDiscountAmount: z.string().optional().nullable(),
    validFrom: z.string().min(1, "Valid from is required"),
    validTo: z.string().min(1, "Valid to is required"),
    usageCap: z.string().optional().nullable(),
    perCustomerLimit: z.string().optional().nullable(),
    minBookingAmount: z.string().optional().nullable(),
    serviceIds: z.array(z.string()).optional(),
    active: z.boolean(),
  })
  .superRefine((data, ctx) => {
    // code required for COUPON
    if (data.kind === "COUPON" && (!data.code || data.code.trim() === "")) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Code is required for coupon discounts",
        path: ["code"],
      });
    }
    // AUTO_SALE must not have code
    if (data.kind === "AUTO_SALE" && data.code && data.code.trim() !== "") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Auto-sale discounts cannot have a code",
        path: ["code"],
      });
    }
    const numValue = parseFloat(data.value);
    if (isNaN(numValue) || numValue <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Value must be a positive number",
        path: ["value"],
      });
    } else if (data.type === "PERCENT" && numValue > 100) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Percent value cannot exceed 100",
        path: ["value"],
      });
    } else if (data.type === "FLAT" && numValue > 1_000_000) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Flat value cannot exceed 1,000,000",
        path: ["value"],
      });
    }
    // validTo > validFrom
    if (data.validFrom && data.validTo && data.validTo <= data.validFrom) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Valid to must be after valid from",
        path: ["validTo"],
      });
    }
  });

type DiscountFormValues = z.infer<typeof discountSchema>;

// ─── Helpers ─────────────────────────────────────────────────────────────────

function toDatetimeLocal(iso: string | null | undefined): string {
  if (!iso) return "";
  // "2025-01-01T00:00:00.000Z" → "2025-01-01T00:00"
  return iso.slice(0, 16);
}

function numStr(n: number | null | undefined): string {
  return n != null ? String(n) : "";
}

function buildDefaults(editing?: IDiscount): DiscountFormValues {
  if (editing) {
    return {
      kind: editing.kind,
      code: editing.code ?? "",
      name: editing.name,
      type: editing.type,
      value: numStr(editing.value),
      maxDiscountAmount: numStr(editing.maxDiscountAmount),
      validFrom: toDatetimeLocal(editing.validFrom),
      validTo: toDatetimeLocal(editing.validTo),
      usageCap: numStr(editing.usageCap),
      perCustomerLimit: numStr(editing.perCustomerLimit),
      minBookingAmount: numStr(editing.minBookingAmount),
      serviceIds: editing.services?.map((s) => s.serviceId) ?? [],
      active: editing.active,
    };
  }
  return {
    kind: "AUTO_SALE",
    code: "",
    name: "",
    type: "FLAT",
    value: "",
    maxDiscountAmount: "",
    validFrom: "",
    validTo: "",
    usageCap: "",
    perCustomerLimit: "",
    minBookingAmount: "",
    serviceIds: [],
    active: true,
  };
}

// ─── Component ───────────────────────────────────────────────────────────────

interface DiscountFormModalProps {
  open: boolean;
  onClose: () => void;
  editing?: IDiscount;
}

export default function DiscountFormModal({
  open,
  onClose,
  editing,
}: DiscountFormModalProps) {
  const isEdit = Boolean(editing);

  const [createDiscount, { isLoading: creating }] = useCreateDiscountMutation();
  const [updateDiscount, { isLoading: updating }] = useUpdateDiscountMutation();
  const isSaving = creating || updating;

  // services list for multi-select
  const { data: servicesData } = useGetAllServiceQuery({ limit: 200 });
  const services: Array<{ id: string; title: string }> =
    (servicesData as any)?.data ?? [];

  const {
    register,
    handleSubmit,
    watch,
    control,
    reset,
    setValue,
    formState: { errors },
  } = useForm<DiscountFormValues>({
    resolver: zodResolver(discountSchema),
    defaultValues: buildDefaults(editing),
  });

  // Reset form whenever modal opens / editing changes
  useEffect(() => {
    if (open) {
      reset(buildDefaults(editing));
    }
  }, [open, editing, reset]);

  const kind = watch("kind");
  const type = watch("type");
  const selectedServiceIds = watch("serviceIds") ?? [];

  // ── Submit ────────────────────────────────────────────────────────────────

  const toNum = (s: string | null | undefined): number | null => {
    if (!s || s.trim() === "") return null;
    const n = parseFloat(s);
    return isNaN(n) ? null : n;
  };

  const onSubmit = async (values: DiscountFormValues) => {
    const payload = {
      name: values.name,
      kind: values.kind,
      type: values.type,
      value: parseFloat(values.value),
      validFrom: new Date(values.validFrom).toISOString(),
      validTo: new Date(values.validTo).toISOString(),
      code: values.kind === "COUPON" ? (values.code ?? null) : null,
      usageCap: toNum(values.usageCap),
      perCustomerLimit: toNum(values.perCustomerLimit),
      minBookingAmount: toNum(values.minBookingAmount),
      maxDiscountAmount:
        values.type === "PERCENT" ? toNum(values.maxDiscountAmount) : null,
      active: values.active,
      serviceIds: values.serviceIds ?? [],
    };

    try {
      if (isEdit && editing) {
        await updateDiscount({ id: editing.id, ...payload }).unwrap();
        toast.success("Discount updated");
      } else {
        await createDiscount(payload).unwrap();
        toast.success("Discount created");
      }
      onClose();
    } catch (err: any) {
      toast.error(err?.data?.message ?? "Something went wrong");
    }
  };

  // ── Multi-select toggle ───────────────────────────────────────────────────

  const toggleService = (id: string) => {
    const current = selectedServiceIds.includes(id)
      ? selectedServiceIds.filter((s) => s !== id)
      : [...selectedServiceIds, id];
    setValue("serviceIds", current);
  };

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Discount" : "Create Discount"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 py-2">

          {/* Kind toggle */}
          <div>
            <Label className="text-xs uppercase tracking-wide text-muted-foreground mb-1 block">
              Kind
            </Label>
            <Controller
              name="kind"
              control={control}
              render={({ field }) => (
                <div className="flex gap-2">
                  {(["AUTO_SALE", "COUPON"] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => field.onChange(k)}
                      className={`px-4 py-1.5 rounded-md text-sm font-medium border transition-colors ${
                        field.value === k
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-background border-input text-foreground hover:bg-muted"
                      }`}
                    >
                      {k === "AUTO_SALE" ? "Auto Sale" : "Coupon"}
                    </button>
                  ))}
                </div>
              )}
            />
          </div>

          {/* Code — only for COUPON */}
          {kind === "COUPON" && (
            <div>
              <Label htmlFor="code" className="text-xs uppercase tracking-wide text-muted-foreground mb-1 block">
                Coupon Code <span className="text-destructive">*</span>
              </Label>
              <Input
                id="code"
                {...register("code")}
                placeholder="e.g. SAVE20"
                onBlur={(e) => {
                  const upper = e.target.value.toUpperCase();
                  setValue("code", upper);
                }}
              />
              {errors.code && (
                <p className="text-destructive text-xs mt-1">{errors.code.message}</p>
              )}
            </div>
          )}

          {/* Name */}
          <div>
            <Label htmlFor="name" className="text-xs uppercase tracking-wide text-muted-foreground mb-1 block">
              Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              {...register("name")}
              placeholder="e.g. Summer Sale 2025"
            />
            {errors.name && (
              <p className="text-destructive text-xs mt-1">{errors.name.message}</p>
            )}
          </div>

          {/* Type toggle */}
          <div>
            <Label className="text-xs uppercase tracking-wide text-muted-foreground mb-1 block">
              Discount Type
            </Label>
            <Controller
              name="type"
              control={control}
              render={({ field }) => (
                <div className="flex gap-2">
                  {(["FLAT", "PERCENT"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => field.onChange(t)}
                      className={`px-4 py-1.5 rounded-md text-sm font-medium border transition-colors ${
                        field.value === t
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-background border-input text-foreground hover:bg-muted"
                      }`}
                    >
                      {t === "FLAT" ? "Flat (BDT)" : "Percent (%)"}
                    </button>
                  ))}
                </div>
              )}
            />
          </div>

          {/* Value + maxDiscountAmount (when PERCENT) */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="value" className="text-xs uppercase tracking-wide text-muted-foreground mb-1 block">
                Value <span className="text-destructive">*</span>
              </Label>
              <Input
                id="value"
                type="number"
                min={0}
                step="any"
                {...register("value")}
                placeholder={type === "PERCENT" ? "e.g. 15 (max 100)" : "e.g. 500"}
              />
              {errors.value && (
                <p className="text-destructive text-xs mt-1">{errors.value.message}</p>
              )}
            </div>

            {type === "PERCENT" && (
              <div>
                <Label htmlFor="maxDiscountAmount" className="text-xs uppercase tracking-wide text-muted-foreground mb-1 block">
                  Max Discount Amount (BDT)
                </Label>
                <Input
                  id="maxDiscountAmount"
                  type="number"
                  min={0}
                  step="any"
                  {...register("maxDiscountAmount")}
                  placeholder="e.g. 2000"
                />
                {errors.maxDiscountAmount && (
                  <p className="text-destructive text-xs mt-1">{errors.maxDiscountAmount.message}</p>
                )}
              </div>
            )}
          </div>

          {/* validFrom / validTo */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="validFrom" className="text-xs uppercase tracking-wide text-muted-foreground mb-1 block">
                Valid From <span className="text-destructive">*</span>
              </Label>
              <Input
                id="validFrom"
                type="datetime-local"
                {...register("validFrom")}
              />
              {errors.validFrom && (
                <p className="text-destructive text-xs mt-1">{errors.validFrom.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="validTo" className="text-xs uppercase tracking-wide text-muted-foreground mb-1 block">
                Valid To <span className="text-destructive">*</span>
              </Label>
              <Input
                id="validTo"
                type="datetime-local"
                {...register("validTo")}
              />
              {errors.validTo && (
                <p className="text-destructive text-xs mt-1">{errors.validTo.message}</p>
              )}
            </div>
          </div>

          {/* Optional numeric fields */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="usageCap" className="text-xs uppercase tracking-wide text-muted-foreground mb-1 block">
                Usage Cap
              </Label>
              <Input
                id="usageCap"
                type="number"
                min={1}
                {...register("usageCap")}
                placeholder="Unlimited"
              />
              {errors.usageCap && (
                <p className="text-destructive text-xs mt-1">{errors.usageCap.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="perCustomerLimit" className="text-xs uppercase tracking-wide text-muted-foreground mb-1 block">
                Per-Customer Limit
              </Label>
              <Input
                id="perCustomerLimit"
                type="number"
                min={1}
                {...register("perCustomerLimit")}
                placeholder="Unlimited"
              />
              {errors.perCustomerLimit && (
                <p className="text-destructive text-xs mt-1">{errors.perCustomerLimit.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="minBookingAmount" className="text-xs uppercase tracking-wide text-muted-foreground mb-1 block">
                Min Booking Amount
              </Label>
              <Input
                id="minBookingAmount"
                type="number"
                min={0}
                step="any"
                {...register("minBookingAmount")}
                placeholder="None"
              />
              {errors.minBookingAmount && (
                <p className="text-destructive text-xs mt-1">{errors.minBookingAmount.message}</p>
              )}
            </div>
          </div>

          {/* Services multi-select */}
          <div>
            <Label className="text-xs uppercase tracking-wide text-muted-foreground mb-1 block">
              Applicable Services{" "}
              <span className="text-muted-foreground font-normal normal-case">(empty = all services)</span>
            </Label>
            <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto p-2 border rounded-md">
              {services.length === 0 ? (
                <p className="text-sm text-muted-foreground">Loading services…</p>
              ) : (
                services.map((svc) => (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => toggleService(svc.id)}
                    className={`px-3 py-1 rounded-full text-xs border transition-colors ${
                      selectedServiceIds.includes(svc.id)
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-background border-input hover:bg-muted"
                    }`}
                  >
                    {svc.title}
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Active toggle */}
          <div className="flex items-center gap-3">
            <Controller
              name="active"
              control={control}
              render={({ field }) => (
                <button
                  type="button"
                  role="switch"
                  aria-checked={field.value}
                  onClick={() => field.onChange(!field.value)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    field.value ? "bg-primary" : "bg-input"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                      field.value ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              )}
            />
            <Label className="text-sm cursor-pointer">Active</Label>
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {isEdit ? "Save Changes" : "Create Discount"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
