"use client";

import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { API_URL } from "@/lib/apiBase";
import { baseApi } from "@/app/redux/api/baseApi";

export default function DeliveryNotifier() {
  const token = useSelector((s: any) => s.auth?.token);
  const router = useRouter();
  const dispatch = useDispatch();

  useEffect(() => {
    if (!token) return;
    const url = `${API_URL}/deliveries/stream?token=${encodeURIComponent(token)}`;
    const es = new EventSource(url);

    const handle = (e: MessageEvent) => {
      try {
        const n = JSON.parse(e.data);
        toast.success(n.title || "New notification", {
          description: n.body || undefined,
          action: n.data?.link
            ? {
                label: "View",
                onClick: () => router.push(n.data.link),
              }
            : undefined,
        });
        dispatch(baseApi.util.invalidateTags(["notification", "delivery", "booking"]));
      } catch {
        /* ignore */
      }
    };

    es.addEventListener("notification", handle);
    // Backward-compat — old event name
    es.addEventListener("delivery.ready", handle);

    es.onerror = () => {
      // EventSource auto-retries
    };

    return () => es.close();
  }, [token, router, dispatch]);

  return null;
}
