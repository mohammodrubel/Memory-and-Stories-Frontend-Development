"use client";

import Link from "next/link";
import { Loader2, FolderOpen, ImageIcon } from "lucide-react";
import { useGetMyDeliveriesQuery } from "@/app/redux/fetchers/delivery/deliveryApi";

const dt = (d?: string) =>
  d ? new Date(d).toLocaleString("en-GB") : "—";

export default function MyDeliveriesPage() {
  const { data, isLoading } = useGetMyDeliveriesQuery();
  const list = data?.data || [];

  return (
    <div className="mx-auto max-w-4xl p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My deliveries</h1>
        <p className="text-sm text-muted-foreground">
          Photos and videos handed over by the studio.
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : list.length === 0 ? (
        <div className="rounded-lg border p-12 text-center text-muted-foreground">
          <ImageIcon className="w-10 h-10 mx-auto mb-2 opacity-50" />
          No deliveries yet.
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((b) => (
            <Link
              key={b.id}
              href={`/dashboard/user/deliveries/${b.id}`}
              className="block rounded-lg border p-4 transition hover:bg-muted/30"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 font-semibold">
                    <FolderOpen className="w-4 h-4 text-blue-600" />
                    {b.service?.title || "Booking"}
                  </div>
                  <div className="text-xs text-muted-foreground truncate">
                    {b.deliveryFolderName || "Delivered folder"} · delivered{" "}
                    {dt(b.deliveredAt)}
                  </div>
                </div>
                <div className="text-xs text-blue-600 font-medium">View →</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
