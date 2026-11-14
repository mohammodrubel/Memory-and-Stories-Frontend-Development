"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus, Edit2, Trash2, Loader2 } from "lucide-react";
import {
  useGetAllPaymentMethodsQuery,
  useCreatePaymentMethodMutation,
  useUpdatePaymentMethodMutation,
  useDeletePaymentMethodMutation,
} from "@/app/redux/fetchers/paymentMethod/paymentMethodApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Method = {
  id: string;
  name: string;
  type: "MOBILE_WALLET" | "BANK" | "OTHER";
  accountNumber: string;
  accountHolder?: string;
  instructions?: string;
  active: boolean;
  sortOrder: number;
};

const emptyForm = {
  name: "",
  type: "MOBILE_WALLET" as Method["type"],
  accountNumber: "",
  accountHolder: "",
  instructions: "",
  active: true,
  sortOrder: 0,
};

export default function AdminPaymentMethodsPage() {
  const { data, isLoading, refetch } = useGetAllPaymentMethodsQuery({ includeInactive: true });
  const [createMethod, { isLoading: creating }] = useCreatePaymentMethodMutation();
  const [updateMethod, { isLoading: updating }] = useUpdatePaymentMethodMutation();
  const [deleteMethod] = useDeletePaymentMethodMutation();
  const methods: Method[] = data?.data || [];

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Method | null>(null);
  const [form, setForm] = useState(emptyForm);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  };
  const openEdit = (m: Method) => {
    setEditing(m);
    setForm({
      name: m.name,
      type: m.type,
      accountNumber: m.accountNumber,
      accountHolder: m.accountHolder || "",
      instructions: m.instructions || "",
      active: m.active,
      sortOrder: m.sortOrder,
    });
    setOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await updateMethod({ id: editing.id, data: form }).unwrap();
        toast.success("Updated");
      } else {
        await createMethod(form).unwrap();
        toast.success("Created");
      }
      setOpen(false);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Save failed");
    }
  };

  const remove = async (m: Method) => {
    if (!confirm(`Delete "${m.name}"?`)) return;
    try {
      await deleteMethod(m.id).unwrap();
      toast.success("Deleted");
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Payment Methods</h1>
          <p className="text-sm text-muted-foreground">
            Bank accounts + mobile wallets shown to customers at payment step.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" /> New method
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading…
        </div>
      ) : methods.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-12 text-center text-muted-foreground">
          No payment methods yet. Add one to enable customer payments.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {methods.map((m) => (
            <div
              key={m.id}
              className={`rounded-xl border p-4 ${
                m.active ? "border-border bg-card" : "border-dashed border-border bg-muted/30 opacity-70"
              }`}
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="rounded bg-primary/15 px-2 py-0.5 text-xs uppercase tracking-wider text-primary">
                  {m.type.replace("_", " ")}
                </span>
                {!m.active && (
                  <span className="text-xs text-muted-foreground">inactive</span>
                )}
              </div>
              <div className="font-semibold">{m.name}</div>
              {m.accountHolder && (
                <div className="text-xs text-muted-foreground">
                  A/c name: {m.accountHolder}
                </div>
              )}
              <div className="mt-1 font-mono text-sm">{m.accountNumber}</div>
              {m.instructions && (
                <p className="mt-2 line-clamp-3 whitespace-pre-line text-xs text-muted-foreground">
                  {m.instructions}
                </p>
              )}
              <div className="mt-4 flex gap-2">
                <Button size="sm" variant="outline" onClick={() => openEdit(m)}>
                  <Edit2 className="mr-1 h-3 w-3" /> Edit
                </Button>
                <Button size="sm" variant="ghost" onClick={() => remove(m)}>
                  <Trash2 className="h-3 w-3 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit method" : "New payment method"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Name *</label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. bKash Personal"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Type *</label>
              <select
                value={form.type}
                onChange={(e) =>
                  setForm({ ...form, type: e.target.value as Method["type"] })
                }
                className="w-full rounded-md border border-border bg-secondary/30 px-3 py-2"
              >
                <option value="MOBILE_WALLET">Mobile Wallet</option>
                <option value="BANK">Bank</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Account # *</label>
              <Input
                value={form.accountNumber}
                onChange={(e) =>
                  setForm({ ...form, accountNumber: e.target.value })
                }
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Account holder</label>
              <Input
                value={form.accountHolder}
                onChange={(e) =>
                  setForm({ ...form, accountHolder: e.target.value })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">
                Instructions
              </label>
              <textarea
                value={form.instructions}
                onChange={(e) =>
                  setForm({ ...form, instructions: e.target.value })
                }
                rows={3}
                className="w-full rounded-md border border-border bg-secondary/30 px-3 py-2"
                placeholder="e.g. Send Money only, use ref XXX"
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) =>
                    setForm({ ...form, active: e.target.checked })
                  }
                />
                Active (visible to customers)
              </label>
              <div>
                <label className="mr-2 text-sm">Sort</label>
                <input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) =>
                    setForm({ ...form, sortOrder: Number(e.target.value) })
                  }
                  className="w-20 rounded-md border border-border bg-secondary/30 px-2 py-1"
                />
              </div>
            </div>
            <Button type="submit" disabled={creating || updating} className="w-full">
              {(creating || updating) && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {editing ? "Save" : "Create"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
