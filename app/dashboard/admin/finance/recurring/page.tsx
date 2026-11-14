"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2, Plus, Pencil, Trash2 } from "lucide-react";
import {
  useGetRecurringExpensesQuery,
  useCreateRecurringExpenseMutation,
  useUpdateRecurringExpenseMutation,
  useDeleteRecurringExpenseMutation,
  type RecurringExpense,
} from "@/app/redux/fetchers/recurringExpenses/recurringExpensesApi";
import { useGetFinanceCategoriesQuery } from "@/app/redux/fetchers/financeCategories/financeCategoriesApi";
import { useGetStaffQuery } from "@/app/redux/fetchers/staff/staffApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type FormState = {
  label: string;
  categoryId: string;
  defaultAmount: string;
  staffId: string;
  active: boolean;
};

const empty: FormState = {
  label: "",
  categoryId: "",
  defaultAmount: "0",
  staffId: "",
  active: true,
};

export default function AdminRecurringExpensesPage() {
  const { data, isLoading } = useGetRecurringExpensesQuery({ includeInactive: true });
  const { data: cats } = useGetFinanceCategoriesQuery({ type: "EXPENSE" });
  const { data: staffData } = useGetStaffQuery();
  const [create] = useCreateRecurringExpenseMutation();
  const [update] = useUpdateRecurringExpenseMutation();
  const [remove] = useDeleteRecurringExpenseMutation();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<RecurringExpense | null>(null);
  const [form, setForm] = useState<FormState>(empty);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...empty, categoryId: cats?.data?.[0]?.id ?? "" });
    setOpen(true);
  };

  const openEdit = (r: RecurringExpense) => {
    setEditing(r);
    setForm({
      label: r.label,
      categoryId: r.categoryId,
      defaultAmount: String(r.defaultAmount ?? 0),
      staffId: r.staffId ?? "",
      active: r.active,
    });
    setOpen(true);
  };

  const submit = async () => {
    if (!form.label.trim() || !form.categoryId) {
      toast.error("Label and category required");
      return;
    }
    const payload = {
      label: form.label,
      categoryId: form.categoryId,
      defaultAmount: Number(form.defaultAmount) || 0,
      staffId: form.staffId || null,
      active: form.active,
    };
    try {
      if (editing) {
        await update({ id: editing.id, body: payload }).unwrap();
        toast.success("Updated");
      } else {
        await create(payload).unwrap();
        toast.success("Created");
      }
      setOpen(false);
    } catch (e) {
      toast.error((e as { data?: { message?: string } })?.data?.message || "Failed");
    }
  };

  const del = async (r: RecurringExpense) => {
    if (!confirm(`Delete "${r.label}"?`)) return;
    try {
      await remove(r.id).unwrap();
      toast.success("Deleted");
    } catch (e) {
      toast.error((e as { data?: { message?: string } })?.data?.message || "Failed");
    }
  };

  const rows = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold">Recurring Expenses</h1>
          <p className="text-sm text-muted-foreground">
            Monthly templates: rent, utility, salary, internet, etc. Confirmed amounts each month.
          </p>
        </div>
        <Button onClick={openCreate} disabled={!cats?.data?.length}>
          <Plus className="size-4 mr-1" /> Add recurring
        </Button>
      </div>

      <div className="rounded-xl border bg-card">
        {isLoading ? (
          <div className="p-10 flex items-center justify-center text-muted-foreground">
            <Loader2 className="animate-spin size-5" />
          </div>
        ) : rows.length === 0 ? (
          <div className="p-10 text-center text-muted-foreground">No recurring templates.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-xs uppercase tracking-wide">
                <tr>
                  <th className="px-4 py-3 text-left">Label</th>
                  <th className="px-4 py-3 text-left">Category</th>
                  <th className="px-4 py-3 text-left">Staff</th>
                  <th className="px-4 py-3 text-right">Default Amount</th>
                  <th className="px-4 py-3 text-left">Active</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">{r.label}</td>
                    <td className="px-4 py-3">{r.category?.name ?? "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r.staff?.name ?? "—"}</td>
                    <td className="px-4 py-3 text-right">৳{r.defaultAmount.toLocaleString()}</td>
                    <td className="px-4 py-3">{r.active ? "Yes" : "No"}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button size="sm" variant="ghost" onClick={() => openEdit(r)}>
                          <Pencil className="size-4" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => del(r)}>
                          <Trash2 className="size-4 text-destructive" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit recurring" : "Add recurring"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Label *</Label>
              <Input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Category *</Label>
              <select
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              >
                <option value="">Select…</option>
                {cats?.data?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Default Amount (৳)</Label>
              <Input
                type="number"
                min={0}
                value={form.defaultAmount}
                onChange={(e) => setForm({ ...form, defaultAmount: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Staff (only for salary entries)</Label>
              <select
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                value={form.staffId}
                onChange={(e) => setForm({ ...form, staffId: e.target.value })}
              >
                <option value="">— none —</option>
                {staffData?.data?.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.role})
                  </option>
                ))}
              </select>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
              />
              Active (generate monthly drafts)
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button onClick={submit}>{editing ? "Save" : "Create"}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
