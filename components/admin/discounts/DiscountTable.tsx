"use client";

import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Pencil, Archive } from "lucide-react";
import { toast } from "sonner";
import {
  IDiscount,
  useSoftDeleteDiscountMutation,
} from "@/app/redux/fetchers/discount/discountApi";

interface DiscountTableProps {
  items: IDiscount[];
  loading: boolean;
  onEdit?: (item: IDiscount) => void;
}

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function KindBadge({ kind }: { kind: string }) {
  const styles: Record<string, string> = {
    COUPON: "bg-purple-100 text-purple-700",
    AUTO_SALE: "bg-blue-100 text-blue-700",
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
        styles[kind] ?? "bg-gray-100 text-gray-700"
      }`}
    >
      {kind === "AUTO_SALE" ? "Auto Sale" : "Coupon"}
    </span>
  );
}

function StatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
        active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
      }`}
    >
      {active ? "Active" : "Archived"}
    </span>
  );
}

export default function DiscountTable({ items, loading, onEdit }: DiscountTableProps) {
  const [softDelete] = useSoftDeleteDiscountMutation();

  const handleArchive = async (item: IDiscount) => {
    if (!item.active) return;
    if (!window.confirm("Archive this discount?")) return;
    try {
      await softDelete(item.id).unwrap();
      toast.success("Discount archived");
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to archive discount");
    }
  };

  return (
    <div className="border rounded-xl overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Code</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Kind</TableHead>
            <TableHead>Type / Value</TableHead>
            <TableHead>Window</TableHead>
            <TableHead>Usage</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={8} className="text-center py-10 text-muted-foreground">
                Loading…
              </TableCell>
            </TableRow>
          ) : items.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} className="text-center py-10 text-muted-foreground">
                No discounts found.
              </TableCell>
            </TableRow>
          ) : (
            items.map((item) => (
              <TableRow key={item.id}>
                {/* Code */}
                <TableCell className="font-mono text-sm">
                  {item.code ?? "—"}
                </TableCell>

                {/* Name */}
                <TableCell className="font-medium max-w-[160px] truncate">
                  {item.name}
                </TableCell>

                {/* Kind */}
                <TableCell>
                  <KindBadge kind={item.kind} />
                </TableCell>

                {/* Type + Value */}
                <TableCell className="text-sm whitespace-nowrap">
                  {item.type === "PERCENT"
                    ? `PERCENT ${item.value}%`
                    : `FLAT ${item.value} BDT`}
                </TableCell>

                {/* Window */}
                <TableCell className="text-sm whitespace-nowrap">
                  {`${formatDate(item.validFrom)} – ${formatDate(item.validTo)}`}
                </TableCell>

                {/* Usage */}
                <TableCell className="text-sm">
                  {item.usageCap != null
                    ? `${item.usageCount} / ${item.usageCap}`
                    : item.usageCount}
                </TableCell>

                {/* Status */}
                <TableCell>
                  <StatusBadge active={item.active} />
                </TableCell>

                {/* Actions */}
                <TableCell>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onEdit?.(item)}
                      className="text-blue-500 hover:text-blue-700"
                      title="Edit"
                    >
                      <Pencil size={16} />
                    </button>
                    {item.active && (
                      <button
                        onClick={() => handleArchive(item)}
                        className="text-orange-500 hover:text-orange-700"
                        title="Archive"
                      >
                        <Archive size={16} />
                      </button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
