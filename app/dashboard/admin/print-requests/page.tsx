"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Loader2,
  Printer,
  CheckCircle2,
  XCircle,
  Truck,
  RefreshCcw,
} from "lucide-react";
import { toast } from "sonner";
import {
  useGetAllPrintRequestsQuery,
  useAdminActionMutation,
  type PrintStatus,
} from "@/app/redux/fetchers/printRequest/printRequestApi";

const statusClass = (s: PrintStatus) =>
  ({
    SUBMITTED: "bg-blue-500/15 text-blue-700",
    CHANGES_REQUESTED: "bg-yellow-500/15 text-yellow-700",
    APPROVED: "bg-green-500/15 text-green-700",
    PRINTING: "bg-purple-500/15 text-purple-700",
    DELIVERED: "bg-emerald-500/15 text-emerald-700",
    REJECTED: "bg-red-500/15 text-red-700",
    DRAFT: "bg-muted text-muted-foreground",
  }[s] || "bg-muted text-muted-foreground");

const dt = (d?: string | null) =>
  d ? new Date(d).toLocaleString("en-GB") : "—";

export default function AdminPrintRequestsPage() {
  const { data, isLoading } = useGetAllPrintRequestsQuery();
  const [act, { isLoading: acting }] = useAdminActionMutation();
  const [noteFor, setNoteFor] = useState<string | null>(null);
  const [note, setNote] = useState("");

  const list = data?.data || [];

  const run = async (
    id: string,
    action: string,
    extra?: { note?: string; reason?: string },
  ) => {
    try {
      await act({ id, action, ...extra }).unwrap();
      toast.success(`Done: ${action}`);
      setNoteFor(null);
      setNote("");
    } catch (e: any) {
      toast.error(e?.data?.message || e?.message || "Action failed");
    }
  };

  return (
    <div className="mx-auto max-w-5xl p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Print requests</h1>
        <p className="text-sm text-muted-foreground">
          Review customer print selections and progress the workflow.
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : list.length === 0 ? (
        <div className="rounded-lg border p-12 text-center text-muted-foreground">
          <Printer className="w-10 h-10 mx-auto mb-2 opacity-50" />
          No print requests.
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((r) => (
            <div key={r.id} className="rounded-lg border p-4 space-y-3">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold">
                      {r.user?.name || "Customer"}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-medium ${statusClass(r.status)}`}
                    >
                      {r.status.replace("_", " ")}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {r.user?.email} ·{" "}
                    {r.booking?.service?.title || "Booking"} ·{" "}
                    {r.selections.length} / {r.maxPhotos} photos · updated{" "}
                    {dt(r.updatedAt)}
                  </div>
                  {r.adminNote && (
                    <div className="mt-1 text-xs text-yellow-700">
                      Last admin note: {r.adminNote}
                    </div>
                  )}
                  {r.rejectionReason && (
                    <div className="mt-1 text-xs text-red-700">
                      Rejected: {r.rejectionReason}
                    </div>
                  )}
                </div>
                <Link
                  href={`/dashboard/admin/print-requests/${r.id}`}
                  className="text-xs text-blue-600 hover:underline"
                >
                  View photos →
                </Link>
              </div>

              <div className="flex flex-wrap gap-2">
                {r.status === "SUBMITTED" && (
                  <>
                    <button
                      onClick={() => run(r.id, "approve")}
                      disabled={acting}
                      className="text-xs inline-flex items-center gap-1 rounded-md bg-green-600 px-3 py-1.5 text-white hover:bg-green-700 disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3 h-3" /> Approve
                    </button>
                    <button
                      onClick={() => setNoteFor(`changes-${r.id}`)}
                      className="text-xs inline-flex items-center gap-1 rounded-md border px-3 py-1.5 hover:bg-muted"
                    >
                      <RefreshCcw className="w-3 h-3" /> Request changes
                    </button>
                    <button
                      onClick={() => setNoteFor(`reject-${r.id}`)}
                      className="text-xs inline-flex items-center gap-1 rounded-md border border-red-300 text-red-700 px-3 py-1.5 hover:bg-red-50"
                    >
                      <XCircle className="w-3 h-3" /> Reject
                    </button>
                  </>
                )}
                {r.status === "APPROVED" && (
                  <button
                    onClick={() => run(r.id, "start-printing")}
                    disabled={acting}
                    className="text-xs inline-flex items-center gap-1 rounded-md bg-purple-600 px-3 py-1.5 text-white hover:bg-purple-700 disabled:opacity-50"
                  >
                    <Printer className="w-3 h-3" /> Mark printing
                  </button>
                )}
                {r.status === "PRINTING" && (
                  <button
                    onClick={() => run(r.id, "deliver")}
                    disabled={acting}
                    className="text-xs inline-flex items-center gap-1 rounded-md bg-emerald-600 px-3 py-1.5 text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <Truck className="w-3 h-3" /> Mark delivered
                  </button>
                )}
              </div>

              {noteFor === `changes-${r.id}` && (
                <div className="space-y-2 rounded-md border bg-muted/30 p-3">
                  <input
                    autoFocus
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="What should the customer change?"
                    className="w-full rounded-md border bg-background px-3 py-1.5 text-sm"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => run(r.id, "request-changes", { note })}
                      disabled={!note.trim() || acting}
                      className="text-xs rounded-md bg-blue-600 px-3 py-1.5 text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      Send back
                    </button>
                    <button
                      onClick={() => {
                        setNoteFor(null);
                        setNote("");
                      }}
                      className="text-xs rounded-md border px-3 py-1.5"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
              {noteFor === `reject-${r.id}` && (
                <div className="space-y-2 rounded-md border bg-muted/30 p-3">
                  <input
                    autoFocus
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Reason for rejection"
                    className="w-full rounded-md border bg-background px-3 py-1.5 text-sm"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => run(r.id, "reject", { reason: note })}
                      disabled={!note.trim() || acting}
                      className="text-xs rounded-md bg-red-600 px-3 py-1.5 text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => {
                        setNoteFor(null);
                        setNote("");
                      }}
                      className="text-xs rounded-md border px-3 py-1.5"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
