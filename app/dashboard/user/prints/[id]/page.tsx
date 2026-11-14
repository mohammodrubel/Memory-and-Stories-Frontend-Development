"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useSelector } from "react-redux";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  Loader2,
  CheckCheck,
  Printer,
  Truck,
  Send,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { RootState } from "@/app/redux/store";
import { API_URL } from "@/lib/apiBase";
import {
  useGetPrintRequestQuery,
  useSubmitPrintRequestMutation,
  type PrintStatus,
} from "@/app/redux/fetchers/printRequest/printRequestApi";

const STEPS: { key: PrintStatus; label: string; icon: any }[] = [
  { key: "SUBMITTED", label: "Submitted", icon: Send },
  { key: "APPROVED", label: "Approved", icon: CheckCheck },
  { key: "PRINTING", label: "Printing", icon: Printer },
  { key: "DELIVERED", label: "Delivered", icon: Truck },
];

const stepIndex = (s: PrintStatus) =>
  ({
    DRAFT: -1,
    CHANGES_REQUESTED: -1,
    SUBMITTED: 0,
    APPROVED: 1,
    PRINTING: 2,
    DELIVERED: 3,
    REJECTED: -2,
  }[s]);

export default function PrintRequestDetail() {
  const params = useParams<{ id: string }>();
  const id = params?.id as string;
  const { data, isLoading } = useGetPrintRequestQuery(id, { skip: !id });
  const [submit, { isLoading: submitting }] = useSubmitPrintRequestMutation();
  const token = useSelector((s: RootState) => s.auth?.token);
  const [pwOpen, setPwOpen] = useState(false);
  const [password, setPassword] = useState("");

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }
  const r = data?.data;
  if (!r) return <div className="p-6">Not found</div>;

  const thumb = (fileId: string) =>
    `https://lh3.googleusercontent.com/d/${fileId}=w400`;

  const editable = r.status === "DRAFT" || r.status === "CHANGES_REQUESTED";
  const idx = stepIndex(r.status);

  const onSubmit = async () => {
    if (!password) {
      toast.error("Password required");
      return;
    }
    try {
      await submit({ id, password }).unwrap();
      toast.success("Submitted — admin notified");
      setPwOpen(false);
      setPassword("");
    } catch (e: any) {
      toast.error(e?.data?.message || e?.message || "Submit failed");
    }
  };

  return (
    <div className="mx-auto max-w-4xl p-6 space-y-6">
      <Link
        href={`/dashboard/user/deliveries/${r.bookingId}`}
        className="inline-flex items-center gap-1 text-sm text-blue-600"
      >
        <ArrowLeft className="w-4 h-4" /> Back to gallery
      </Link>

      <div>
        <h1 className="text-2xl font-bold">Print request</h1>
        <p className="text-sm text-muted-foreground">
          {r.selections.length} / {r.maxPhotos} photos selected
        </p>
      </div>

      {/* Status banner */}
      {r.status === "CHANGES_REQUESTED" && (
        <div className="rounded-md border border-yellow-300 bg-yellow-50 p-4 text-sm">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 text-yellow-700" />
            <div>
              <div className="font-semibold text-yellow-800">
                Admin requested changes
              </div>
              {r.adminNote && (
                <div className="text-yellow-700 mt-1">{r.adminNote}</div>
              )}
              <Link
                href={`/dashboard/user/deliveries/${r.bookingId}?prints=${r.id}`}
                className="inline-block mt-2 text-yellow-800 font-medium underline"
              >
                Edit selection →
              </Link>
            </div>
          </div>
        </div>
      )}

      {r.status === "REJECTED" && (
        <div className="rounded-md border border-red-300 bg-red-50 p-4 text-sm">
          <div className="font-semibold text-red-800">Rejected</div>
          <div className="text-red-700 mt-1">{r.rejectionReason}</div>
        </div>
      )}

      {/* Step bar */}
      {idx >= 0 && (
        <div className="flex items-center gap-2">
          {STEPS.map((s, i) => {
            const done = i <= idx;
            const Icon = s.icon;
            return (
              <div key={s.key} className="flex-1 flex items-center gap-2">
                <div
                  className={`flex items-center gap-1.5 ${done ? "text-emerald-600" : "text-muted-foreground"}`}
                >
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold ${done ? "bg-emerald-600 text-white" : "bg-muted"}`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-xs font-medium hidden sm:inline">
                    {s.label}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 ${i < idx ? "bg-emerald-600" : "bg-muted"}`}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Selections grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {r.selections.map((s) => (
          <div
            key={s.id}
            className="rounded-lg overflow-hidden border bg-muted aspect-square"
          >
            <img
              src={thumb(s.fileId)}
              alt={s.fileName}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </div>
        ))}
        {r.selections.length === 0 && (
          <div className="col-span-full rounded-lg border p-12 text-center text-muted-foreground">
            No photos selected yet.
          </div>
        )}
      </div>

      {editable && (
        <div className="flex gap-2 justify-end">
          <Link
            href={`/dashboard/user/deliveries/${r.bookingId}?prints=${r.id}`}
          >
            <Button variant="outline">Edit selection</Button>
          </Link>
          <Button
            onClick={() => setPwOpen(true)}
            disabled={r.selections.length === 0}
          >
            Confirm & submit
          </Button>
        </div>
      )}

      <Dialog open={pwOpen} onOpenChange={setPwOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm print request</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <p className="text-sm text-muted-foreground">
              Once submitted you cannot edit unless admin sends it back.
            </p>
            <div>
              <Label htmlFor="pw">Enter your password</Label>
              <Input
                id="pw"
                type="password"
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPwOpen(false)}>
              Cancel
            </Button>
            <Button onClick={onSubmit} disabled={submitting}>
              {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Submit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
