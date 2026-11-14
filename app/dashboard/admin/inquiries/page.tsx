"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Trash2, Mail, Phone, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  useGetAllInquiriesQuery,
  useUpdateInquiryStatusMutation,
  useDeleteInquiryMutation,
} from "@/app/redux/fetchers/inquiry/inquiryApi";

const STATUSES = ["NEW", "READ", "REPLIED"] as const;

export default function InquiriesAdminPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const { data, isLoading } = useGetAllInquiriesQuery({ page, limit: 15, status: status || undefined });
  const [updateStatus] = useUpdateInquiryStatusMutation();
  const [del, { isLoading: deleting }] = useDeleteInquiryMutation();
  const rows: any[] = data?.data || [];
  const meta = data?.meta || { page: 1, totalPages: 1, total: 0 };

  const change = async (id: string, s: string) => {
    try {
      await updateStatus({ id, status: s }).unwrap();
    } catch (e: any) {
      toast.error(e?.data?.message || "Failed to update");
    }
  };
  const remove = async (id: string) => {
    if (!confirm("Delete this inquiry?")) return;
    try {
      await del(id).unwrap();
      toast.success("Inquiry deleted");
    } catch (e: any) {
      toast.error(e?.data?.message || "Failed to delete");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Inquiries</h1>
        <p className="text-muted-foreground">Messages sent from the public Contact page</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {["", ...STATUSES].map((s) => (
          <button
            key={s || "all"}
            onClick={() => {
              setStatus(s);
              setPage(1);
            }}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium",
              status === s ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground hover:border-primary/50"
            )}
          >
            {s || "All"}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-xl border border-dashed py-16 text-center text-muted-foreground">No inquiries yet.</div>
      ) : (
        <ul className="space-y-3">
          {rows.map((r) => (
            <li key={r.id} className="rounded-xl border bg-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{r.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(r.createdAt).toLocaleString()}
                    {r.service ? ` · ${r.service}` : ""}
                    {r.eventDate ? ` · Event: ${new Date(r.eventDate).toLocaleDateString()}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={r.status}
                    onChange={(e) => change(r.id, e.target.value)}
                    className="h-8 rounded-md border bg-background px-2 text-xs"
                    aria-label="Status"
                  >
                    {STATUSES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                  <Button size="icon" variant="ghost" disabled={deleting} onClick={() => remove(r.id)} aria-label="Delete">
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm">{r.message}</p>
              <div className="mt-3 flex flex-wrap gap-4 text-sm">
                <a href={`mailto:${r.email}`} className="inline-flex items-center gap-1.5 text-primary hover:underline">
                  <Mail className="h-3.5 w-3.5" /> {r.email}
                </a>
                <a href={`tel:${r.phone}`} className="inline-flex items-center gap-1.5 text-primary hover:underline">
                  <Phone className="h-3.5 w-3.5" /> {r.phone}
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-center justify-end gap-2">
        <Button variant="outline" size="sm" disabled={meta.page <= 1} onClick={() => setPage((p) => p - 1)}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="text-sm">
          Page {meta.page} of {meta.totalPages}
        </span>
        <Button variant="outline" size="sm" disabled={meta.page >= meta.totalPages} onClick={() => setPage((p) => p + 1)}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
