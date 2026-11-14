"use client";

import { Camera } from "lucide-react";
import { useGetBookingAssignmentsQuery } from "@/app/redux/fetchers/bookingFinance/bookingFinanceApi";

export default function BookingPhotographerLine({ bookingId }: { bookingId: string }) {
  const { data } = useGetBookingAssignmentsQuery(bookingId);
  const names = data?.data?.map((a) => a.photographer?.name).filter(Boolean) ?? [];
  if (names.length === 0) return null;
  return (
    <div className="mt-1 text-xs text-muted-foreground inline-flex items-center gap-1">
      <Camera className="size-3" />
      Photographer{names.length > 1 ? "s" : ""}: <span className="font-medium text-foreground">{names.join(", ")}</span>
    </div>
  );
}
