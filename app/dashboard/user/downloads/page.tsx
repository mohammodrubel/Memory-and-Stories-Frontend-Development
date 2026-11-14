"use client";

import { useGetMyBookingsQuery } from "@/app/redux/fetchers/booking/bookingApi";
import { Download as DownloadIcon, ImageIcon, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

type Booking = {
  id: string;
  date: string;
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
  service?: { title?: string };
};

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

export default function DashboardDownloads() {
  const { data, isLoading, isError, refetch } = useGetMyBookingsQuery(undefined);
  const bookings: Booking[] = data?.data || [];
  const confirmed = bookings.filter((b) => b.status === "CONFIRMED");

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl sm:text-3xl font-bold">Photo Downloads</h1>

      {isLoading ? (
        <div className="glass-card flex items-center justify-center gap-2 p-8 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading galleries…
        </div>
      ) : isError ? (
        <div className="glass-card p-8 text-center">
          <AlertCircle className="mx-auto mb-2 h-8 w-8 text-destructive" />
          <p className="text-sm text-destructive">Could not load your galleries.</p>
          <Button onClick={() => refetch()} variant="outline" className="mt-3">Retry</Button>
        </div>
      ) : confirmed.length === 0 ? (
        <div className="glass-card p-8 text-center">
          <ImageIcon size={48} className="mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">No photo galleries yet</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Your photo galleries from confirmed bookings will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {confirmed.map((b) => (
            <div
              key={b.id}
              className="glass-card flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <h3 className="font-semibold">{b.service?.title || "Photo Session"}</h3>
                <p className="text-sm text-muted-foreground">
                  {b.date ? formatDate(b.date) : "Recent"} • Completed
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  // Placeholder: real backend asset endpoint should expose a signed-URL download.
                  alert("Download will be available once your gallery is published.");
                }}
              >
                <DownloadIcon className="mr-1 h-4 w-4" /> Download All
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
