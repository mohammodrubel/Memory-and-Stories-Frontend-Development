"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2, Plus, Pencil, Trash2, Archive, ArchiveRestore } from "lucide-react";
import {
  useGetFinanceCategoriesQuery,
  useCreateFinanceCategoryMutation,
  useUpdateFinanceCategoryMutation,
  useDeleteFinanceCategoryMutation,
  type FinanceCategory,
} from "@/app/redux/fetchers/financeCategories/financeCategoriesApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function AdminFinanceCategoriesPage() {
  const [tab, setTab] = useState<"EXPENSE" | "INCOME">("EXPENSE");
  const { data, isLoading } = useGetFinanceCategoriesQuery({ type: tab, includeArchived: true });
  const [create] = useCreateFinanceCategoryMutation();
  const [update] = useUpdateFinanceCategoryMutation();
  const [remove] = useDeleteFinanceCategoryMutation();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<FinanceCategory | null>(null);
  const [name, setName] = useState("");

  const openCreate = () => {
    setEditing(null);
    setName("");
    setOpen(true);
  };
  const openEdit = (c: FinanceCategory) => {
    setEditing(c);
    setName(c.name);
    setOpen(true);
  };

  const submit = async () => {
    if (!name.trim()) {
      toast.error("Name required");
      return;
    }
    try {
      if (editing) {
        await update({ id: editing.id, body: { name } }).unwrap();
        toast.success("Updated");
      } else {
        await create({ name, type: tab }).unwrap();
        toast.success("Created");
      }
      setOpen(false);
    } catch (e) {
      toast.error((e as { data?: { message?: string } })?.data?.message || "Failed");
    }
  };

  const toggleArchive = async (c: FinanceCategory) => {
    try {
      await update({ id: c.id, body: { archived: !c.archived } }).unwrap();
      toast.success(c.archived ? "Restored" : "Archived");
    } catch (e) {
      toast.error((e as { data?: { message?: string } })?.data?.message || "Failed");
    }
  };

  const del = async (c: FinanceCategory) => {
    if (!confirm(`Delete "${c.name}"? (Only if not in use)`)) return;
    try {
      await remove(c.id).unwrap();
      toast.success("Deleted");
    } catch (e) {
      toast.error((e as { data?: { message?: string } })?.data?.message || "Cannot delete; archive instead");
    }
  };

  const rows = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold">Finance Categories</h1>
          <p className="text-sm text-muted-foreground">Categorize expenses and incomes for reports.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="size-4 mr-1" /> Add category
        </Button>
      </div>

      <div className="flex gap-2">
        <Button variant={tab === "EXPENSE" ? "default" : "outline"} onClick={() => setTab("EXPENSE")}>
          Expense
        </Button>
        <Button variant={tab === "INCOME" ? "default" : "outline"} onClick={() => setTab("INCOME")}>
          Income
        </Button>
      </div>

      <div className="rounded-xl border bg-card">
        {isLoading ? (
          <div className="p-10 flex items-center justify-center text-muted-foreground">
            <Loader2 className="animate-spin size-5" />
          </div>
        ) : rows.length === 0 ? (
          <div className="p-10 text-center text-muted-foreground">No categories.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-xs uppercase tracking-wide">
                <tr>
                  <th className="px-4 py-3 text-left">Name</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((c) => (
                  <tr key={c.id} className="border-t hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">{c.name}</td>
                    <td className="px-4 py-3">
                      {c.archived ? (
                        <span className="text-xs px-2 py-1 rounded-full bg-muted">Archived</span>
                      ) : (
                        <span className="text-xs px-2 py-1 rounded-full bg-emerald-100 text-emerald-800">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button size="sm" variant="ghost" onClick={() => openEdit(c)}>
                          <Pencil className="size-4" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => toggleArchive(c)}>
                          {c.archived ? (
                            <ArchiveRestore className="size-4" />
                          ) : (
                            <Archive className="size-4" />
                          )}
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => del(c)}>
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
            <DialogTitle>
              {editing ? "Edit category" : `Add ${tab.toLowerCase()} category`}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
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
