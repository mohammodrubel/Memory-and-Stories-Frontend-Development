"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2, Plus, Pencil, Archive, ArchiveRestore, Trash2 } from "lucide-react";
import {
  useGetPhotographersQuery,
  useCreatePhotographerMutation,
  useUpdatePhotographerMutation,
  useDeletePhotographerMutation,
  type Photographer,
} from "@/app/redux/fetchers/photographers/photographersApi";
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

type FormState = {
  name: string;
  phone: string;
  email: string;
  notes: string;
};

const empty: FormState = { name: "", phone: "", email: "", notes: "" };

export default function AdminPhotographersPage() {
  const [showArchived, setShowArchived] = useState(false);
  const { data, isLoading } = useGetPhotographersQuery(showArchived ? { archived: true } : undefined);
  const [create] = useCreatePhotographerMutation();
  const [update] = useUpdatePhotographerMutation();
  const [remove] = useDeletePhotographerMutation();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Photographer | null>(null);
  const [form, setForm] = useState<FormState>(empty);

  const openCreate = () => {
    setEditing(null);
    setForm(empty);
    setOpen(true);
  };

  const openEdit = (p: Photographer) => {
    setEditing(p);
    setForm({ name: p.name, phone: p.phone, email: p.email ?? "", notes: p.notes ?? "" });
    setOpen(true);
  };

  const submit = async () => {
    if (!form.name.trim() || !form.phone.trim()) {
      toast.error("Name and phone required");
      return;
    }
    try {
      if (editing) {
        await update({ id: editing.id, body: form }).unwrap();
        toast.success("Updated");
      } else {
        await create(form).unwrap();
        toast.success("Created");
      }
      setOpen(false);
    } catch (e) {
      toast.error((e as { data?: { message?: string } })?.data?.message || "Failed");
    }
  };

  const toggleArchive = async (p: Photographer) => {
    try {
      await update({ id: p.id, body: { archived: !p.archived } }).unwrap();
      toast.success(p.archived ? "Restored" : "Archived");
    } catch (e) {
      toast.error((e as { data?: { message?: string } })?.data?.message || "Failed");
    }
  };

  const del = async (p: Photographer) => {
    if (!confirm(`Delete ${p.name}? (Only allowed if no assignments)`)) return;
    try {
      await remove(p.id).unwrap();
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
          <h1 className="text-2xl font-semibold">Photographers</h1>
          <p className="text-sm text-muted-foreground">Roster used for booking assignments.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setShowArchived((v) => !v)}>
            {showArchived ? "Hide archived" : "Show archived"}
          </Button>
          <Button onClick={openCreate}>
            <Plus className="size-4 mr-1" /> Add photographer
          </Button>
        </div>
      </div>

      <div className="rounded-xl border bg-card">
        {isLoading ? (
          <div className="p-10 flex items-center justify-center text-muted-foreground">
            <Loader2 className="animate-spin size-5" />
          </div>
        ) : rows.length === 0 ? (
          <div className="p-10 text-center text-muted-foreground">No photographers yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-xs uppercase tracking-wide">
                <tr>
                  <th className="px-4 py-3 text-left">Name</th>
                  <th className="px-4 py-3 text-left">Phone</th>
                  <th className="px-4 py-3 text-left">Email</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.id} className="border-t hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">{p.name}</td>
                    <td className="px-4 py-3">{p.phone}</td>
                    <td className="px-4 py-3 text-muted-foreground">{p.email || "—"}</td>
                    <td className="px-4 py-3">
                      {p.archived ? (
                        <span className="text-xs px-2 py-1 rounded-full bg-muted">Archived</span>
                      ) : (
                        <span className="text-xs px-2 py-1 rounded-full bg-emerald-100 text-emerald-800">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button size="sm" variant="ghost" onClick={() => openEdit(p)}>
                          <Pencil className="size-4" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => toggleArchive(p)}>
                          {p.archived ? (
                            <ArchiveRestore className="size-4" />
                          ) : (
                            <Archive className="size-4" />
                          )}
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => del(p)}>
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
            <DialogTitle>{editing ? "Edit photographer" : "Add photographer"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Phone *</Label>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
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
