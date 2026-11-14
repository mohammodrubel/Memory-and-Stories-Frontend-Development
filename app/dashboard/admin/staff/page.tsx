"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2, Plus, Pencil, Trash2 } from "lucide-react";
import {
  useGetStaffQuery,
  useCreateStaffMutation,
  useUpdateStaffMutation,
  useDeleteStaffMutation,
  type Staff,
} from "@/app/redux/fetchers/staff/staffApi";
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

const ROLES = ["editor", "assistant", "manager", "other"] as const;

type FormState = {
  name: string;
  role: string;
  monthlySalary: string;
  phone: string;
  status: "active" | "inactive";
  notes: string;
};

const empty: FormState = {
  name: "",
  role: "editor",
  monthlySalary: "0",
  phone: "",
  status: "active",
  notes: "",
};

export default function AdminStaffPage() {
  const [showInactive, setShowInactive] = useState(false);
  const { data, isLoading } = useGetStaffQuery(showInactive ? { includeInactive: true } : undefined);
  const [create] = useCreateStaffMutation();
  const [update] = useUpdateStaffMutation();
  const [remove] = useDeleteStaffMutation();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Staff | null>(null);
  const [form, setForm] = useState<FormState>(empty);

  const openCreate = () => {
    setEditing(null);
    setForm(empty);
    setOpen(true);
  };

  const openEdit = (s: Staff) => {
    setEditing(s);
    setForm({
      name: s.name,
      role: s.role,
      monthlySalary: String(s.monthlySalary ?? 0),
      phone: s.phone ?? "",
      status: (s.status as "active" | "inactive") ?? "active",
      notes: s.notes ?? "",
    });
    setOpen(true);
  };

  const submit = async () => {
    if (!form.name.trim() || !form.role.trim()) {
      toast.error("Name and role required");
      return;
    }
    const payload = {
      name: form.name,
      role: form.role,
      monthlySalary: Number(form.monthlySalary) || 0,
      phone: form.phone || null,
      status: form.status,
      notes: form.notes || null,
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

  const del = async (s: Staff) => {
    if (!confirm(`Delete ${s.name}?`)) return;
    try {
      await remove(s.id).unwrap();
      toast.success("Deleted");
    } catch (e) {
      toast.error((e as { data?: { message?: string } })?.data?.message || "Cannot delete");
    }
  };

  const rows = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold">Staff</h1>
          <p className="text-sm text-muted-foreground">Editors, assistants, managers on monthly salary.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setShowInactive((v) => !v)}>
            {showInactive ? "Hide inactive" : "Show inactive"}
          </Button>
          <Button onClick={openCreate}>
            <Plus className="size-4 mr-1" /> Add staff
          </Button>
        </div>
      </div>

      <div className="rounded-xl border bg-card">
        {isLoading ? (
          <div className="p-10 flex items-center justify-center text-muted-foreground">
            <Loader2 className="animate-spin size-5" />
          </div>
        ) : rows.length === 0 ? (
          <div className="p-10 text-center text-muted-foreground">No staff yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-xs uppercase tracking-wide">
                <tr>
                  <th className="px-4 py-3 text-left">Name</th>
                  <th className="px-4 py-3 text-left">Role</th>
                  <th className="px-4 py-3 text-right">Monthly Salary</th>
                  <th className="px-4 py-3 text-left">Phone</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => (
                  <tr key={s.id} className="border-t hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">{s.name}</td>
                    <td className="px-4 py-3 capitalize">{s.role}</td>
                    <td className="px-4 py-3 text-right">৳{s.monthlySalary.toLocaleString()}</td>
                    <td className="px-4 py-3 text-muted-foreground">{s.phone || "—"}</td>
                    <td className="px-4 py-3 capitalize">{s.status}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button size="sm" variant="ghost" onClick={() => openEdit(s)}>
                          <Pencil className="size-4" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => del(s)}>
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
            <DialogTitle>{editing ? "Edit staff" : "Add staff"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Role *</Label>
              <select
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Monthly Salary (৳)</Label>
                <Input
                  type="number"
                  min={0}
                  value={form.monthlySalary}
                  onChange={(e) => setForm({ ...form, monthlySalary: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <select
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as "active" | "inactive" })}
                >
                  <option value="active">active</option>
                  <option value="inactive">inactive</option>
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                rows={3}
              />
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
