"use client";

import { useParams } from "next/navigation";
import Gallery from "./Gallery";

export default function DeliveryPage() {
  const params = useParams<{ bookingId: string }>();
  const bookingId = params?.bookingId as string;
  if (!bookingId) return null;
  return (
    <div className="mx-auto max-w-6xl p-6">
      <Gallery bookingId={bookingId} />
    </div>
  );
}
