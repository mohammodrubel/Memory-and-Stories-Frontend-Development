"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2, Plus, Trash2, Pencil, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  useGetEventTypesQuery,
  useCreateEventTypeMutation,
  useUpdateEventTypeMutation,
  useDeleteEventTypeMutation,
  type EventType,
} from "@/app/redux/fetchers/eventType/eventTypeApi";

export default function EventTypesPage() {
  const { data, isLoading } = useGetEventTypesQuery();
  const [createET, { isLoading: creating }] = useCreateEventTypeMutation();
  const [updateET, { isLoading: updating }] = useUpdateEventTypeMutation();
  const [deleteET] = useDeleteEventTypeMutation();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<EventType | null>(null);
  const [form, setForm] = useState({
    name: "",
    icon: "",
    sortOrder: 0,
    active: true,
  });

  const items = data?.data || [];

  const startCreate = () => {
    setEditing(null);
    setForm({ name: "", icon: "", sortOrder: items.length, active: true });
    setOpen(true);
  };

  const startEdit = (t: EventType) => {
    setEditing(t);
    setForm({
      name: t.name,
      icon: t.icon || "",
      sortOrder: t.sortOrder,
      active: t.active,
    });
    setOpen(true);
  };

  const submit = async () => {
    if (!form.name.trim()) {
      toast.error("Name required");
      return;
    }
    try {
      if (editing) {
        await updateET({ id: editing.id, ...form }).unwrap();
        toast.success("Updated");
      } else {
        await createET(form).unwrap();
        toast.success("Created");
      }
      setOpen(false);
    } catch (e: any) {
      toast.error(e?.data?.message || "Failed");
    }
  };

  const onDelete = async (id: string) => {
    if (!confirm("Delete this event type?")) return;
    try {
      const res: any = await deleteET(id).unwrap();
      toast.success(res?.message || "Deleted");
    } catch (e: any) {
      toast.error(e?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="mx-auto max-w-4xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Event types</h1>
          <p className="text-sm text-muted-foreground">
            Define event categories customers pick during booking (Wedding,
            Reception, Holud, etc.)
          </p>
        </div>
        <Button onClick={startCreate}>
          <Plus className="w-4 h-4 mr-2" /> New event type
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-lg border p-12 text-center text-muted-foreground">
          No event types yet. Click "New event type" to add Wedding, Reception,
          Holud etc.
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((t) => (
            <div
              key={t.id}
              className="flex items-center gap-3 rounded-lg border p-3 bg-card"
            >
              <GripVertical className="w-4 h-4 text-muted-foreground" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold">{t.name}</span>
                  {!t.active && (
                    <span className="rounded-full bg-muted text-muted-foreground px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider">
                      inactive
                    </span>
                  )}
                </div>
                <div className="text-xs text-muted-foreground">
                  order: {t.sortOrder}
                  {t.icon ? ` · icon: ${t.icon}` : ""}
                </div>
              </div>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => startEdit(t)}
              >
                <Pencil className="w-4 h-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="text-red-500"
                onClick={() => onDelete(t.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit event type" : "New event type"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div>
              <Label htmlFor="et-name">Name</Label>
              <Input
                id="et-name"
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="Wedding, Reception, Holud…"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="et-sort">Sort order</Label>
                <Input
                  id="et-sort"
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      sortOrder: parseInt(e.target.value || "0", 10),
                    })
                  }
                />
              </div>
              <div>
                <Label htmlFor="et-icon">Icon (optional)</Label>
                <Input
                  id="et-icon"
                  value={form.icon}
                  onChange={(e) =>
                    setForm({ ...form, icon: e.target.value })
                  }
                  placeholder="heart, camera…"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) =>
                  setForm({ ...form, active: e.target.checked })
                }
                className="accent-orange-500 w-4 h-4"
              />
              Active (shown to customers)
            </label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submit} disabled={creating || updating}>
              {(creating || updating) && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              {editing ? "Save" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
