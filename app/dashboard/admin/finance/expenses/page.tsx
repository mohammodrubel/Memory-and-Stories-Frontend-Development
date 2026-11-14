"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Loader2, Plus, Pencil, Trash2 } from "lucide-react";
import {
  useGetExpensesQuery,
  useCreateExpenseMutation,
  useUpdateExpenseMutation,
  useDeleteExpenseMutation,
  type Expense,
} from "@/app/redux/fetchers/expenses/expensesApi";
import { useGetFinanceCategoriesQuery } from "@/app/redux/fetchers/financeCategories/financeCategoriesApi";
import { useGetStaffQuery } from "@/app/redux/fetchers/staff/staffApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const today = () => new Date().toISOString().slice(0, 10);
const startOfMonth = () => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().slice(0, 10);
};

type FormState = {
  date: string;
  categoryId: string;
  amount: string;
  staffId: string;
  note: string;
};

export default function AdminExpensesPage() {
  const [from, setFrom] = useState(startOfMonth());
  const [to, setTo] = useState(today());
  const [categoryId, setCategoryId] = useState<string>("");
  const [staffId, setStaffId] = useState<string>("");

  const { data, isLoading } = useGetExpensesQuery({
    from,
    to,
    categoryId: categoryId || undefined,
    staffId: staffId || undefined,
  });
  const { data: cats } = useGetFinanceCategoriesQuery({ type: "EXPENSE" });
  const { data: staffData } = useGetStaffQuery();
  const [create] = useCreateExpenseMutation();
  const [update] = useUpdateExpenseMutation();
  const [remove] = useDeleteExpenseMutation();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [form, setForm] = useState<FormState>({
    date: today(),
    categoryId: "",
    amount: "0",
    staffId: "",
    note: "",
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      date: today(),
      categoryId: cats?.data?.[0]?.id ?? "",
      amount: "0",
      staffId: "",
      note: "",
    });
    setOpen(true);
  };

  const openEdit = (e: Expense) => {
    setEditing(e);
    setForm({
      date: e.date.slice(0, 10),
      categoryId: e.categoryId,
      amount: String(e.amount ?? 0),
      staffId: e.staffId ?? "",
      note: e.note ?? "",
    });
    setOpen(true);
  };

  const submit = async () => {
    if (!form.categoryId) {
      toast.error("Category required");
      return;
    }
    const payload = {
      date: form.date,
      categoryId: form.categoryId,
      amount: Number(form.amount) || 0,
      staffId: form.staffId || null,
      note: form.note || null,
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

  const del = async (e: Expense) => {
    if (!confirm("Delete this expense?")) return;
    try {
      await remove(e.id).unwrap();
      toast.success("Deleted");
    } catch (err) {
      toast.error((err as { data?: { message?: string } })?.data?.message || "Failed");
    }
  };

  const rows = data?.data ?? [];
  const total = useMemo(() => rows.reduce((s, r) => s + (r.amount || 0), 0), [rows]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold">Expenses</h1>
          <p className="text-sm text-muted-foreground">Studio operating costs and one-off expenses.</p>
        </div>
        <Button onClick={openCreate} disabled={!cats?.data?.length}>
          <Plus className="size-4 mr-1" /> Add expense
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 rounded-xl border bg-card p-4">
        <div>
          <Label>From</Label>
          <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div>
          <Label>To</Label>
          <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
        <div>
          <Label>Category</Label>
          <select
            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">All</option>
            {cats?.data?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label>Staff</Label>
          <select
            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            value={staffId}
            onChange={(e) => setStaffId(e.target.value)}
          >
            <option value="">All</option>
            {staffData?.data?.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="rounded-xl border bg-card">
        {isLoading ? (
          <div className="p-10 flex items-center justify-center text-muted-foreground">
            <Loader2 className="animate-spin size-5" />
          </div>
        ) : rows.length === 0 ? (
          <div className="p-10 text-center text-muted-foreground">No expenses in range.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-xs uppercase tracking-wide">
                <tr>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-left">Category</th>
                  <th className="px-4 py-3 text-left">Staff</th>
                  <th className="px-4 py-3 text-left">Note</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t hover:bg-muted/30">
                    <td className="px-4 py-3">{r.date.slice(0, 10)}</td>
                    <td className="px-4 py-3">{r.category?.name ?? "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r.staff?.name ?? "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r.note ?? "—"}</td>
                    <td className="px-4 py-3 text-right">৳{r.amount.toLocaleString()}</td>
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
              <tfoot className="bg-muted/30">
                <tr>
                  <td className="px-4 py-3 font-semibold" colSpan={4}>
                    Total ({rows.length})
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">৳{total.toLocaleString()}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit expense" : "Add expense"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Date *</Label>
                <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Amount (৳) *</Label>
                <Input
                  type="number"
                  min={0}
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                />
              </div>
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
              <Label>Staff (optional)</Label>
              <select
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                value={form.staffId}
                onChange={(e) => setForm({ ...form, staffId: e.target.value })}
              >
                <option value="">— none —</option>
                {staffData?.data?.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Note</Label>
              <Textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} rows={2} />
            </div>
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
