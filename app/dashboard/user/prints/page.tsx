"use client";

import Link from "next/link";
import { Loader2, Printer } from "lucide-react";
import {
  useGetMyPrintRequestsQuery,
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
  }[s]);

const dt = (d?: string | null) =>
  d ? new Date(d).toLocaleString("en-GB") : "—";

export default function MyPrintsPage() {
  const { data, isLoading } = useGetMyPrintRequestsQuery();
  const list = data?.data || [];
  return (
    <div className="mx-auto max-w-4xl p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My print requests</h1>
        <p className="text-sm text-muted-foreground">
          Track the status of photos you sent for print.
        </p>
      </div>
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      ) : list.length === 0 ? (
        <div className="rounded-lg border p-12 text-center text-muted-foreground">
          <Printer className="w-10 h-10 mx-auto mb-2 opacity-50" />
          No print requests yet.
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((r) => (
            <Link
              key={r.id}
              href={`/dashboard/user/prints/${r.id}`}
              className="block rounded-lg border p-4 hover:bg-muted/30"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">
                      {r.booking?.deliveryFolderName || "Print request"}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-medium ${statusClass(r.status)}`}
                    >
                      {r.status.replace("_", " ")}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {r.selections.length} / {r.maxPhotos} photos · updated{" "}
                    {dt(r.updatedAt)}
                  </div>
                </div>
                <div className="text-blue-600 text-xs">View →</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
