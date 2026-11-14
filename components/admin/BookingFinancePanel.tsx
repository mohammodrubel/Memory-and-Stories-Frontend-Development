"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Loader2, Users, Receipt, TrendingUp } from "lucide-react";
import {
  useGetBookingAssignmentsQuery,
  useCreateBookingAssignmentMutation,
  useUpdateBookingAssignmentMutation,
  useDeleteBookingAssignmentMutation,
  useGetBookingExpensesQuery,
  useCreateBookingExpenseMutation,
  useUpdateBookingExpenseMutation,
  useDeleteBookingExpenseMutation,
  useGetBookingProfitQuery,
  type BookingAssignment,
  type BookingLineExpense,
} from "@/app/redux/fetchers/bookingFinance/bookingFinanceApi";
import { useGetPhotographersQuery } from "@/app/redux/fetchers/photographers/photographersApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const money = (n: number) => `৳${Math.round(n).toLocaleString()}`;

export default function BookingFinancePanel({ bookingId }: { bookingId: string }) {
  const { data: assignments, isLoading: aLoading } = useGetBookingAssignmentsQuery(bookingId);
  const { data: expenses, isLoading: eLoading } = useGetBookingExpensesQuery(bookingId);
  const { data: profit } = useGetBookingProfitQuery(bookingId);
  const { data: photographersData } = useGetPhotographersQuery();
  const photographers = photographersData?.data ?? [];

  const [createAssign] = useCreateBookingAssignmentMutation();
  const [updateAssign] = useUpdateBookingAssignmentMutation();
  const [deleteAssign] = useDeleteBookingAssignmentMutation();
  const [createExp] = useCreateBookingExpenseMutation();
  const [updateExp] = useUpdateBookingExpenseMutation();
  const [deleteExp] = useDeleteBookingExpenseMutation();

  const [assignOpen, setAssignOpen] = useState(false);
  const [editingAssign, setEditingAssign] = useState<BookingAssignment | null>(null);
  const [assignForm, setAssignForm] = useState({ photographerId: "", fee: "0" });

  const [expOpen, setExpOpen] = useState(false);
  const [editingExp, setEditingExp] = useState<BookingLineExpense | null>(null);
  const [expForm, setExpForm] = useState({ label: "", amount: "0" });

  const openCreateAssign = () => {
    setEditingAssign(null);
    setAssignForm({ photographerId: photographers[0]?.id ?? "", fee: "0" });
    setAssignOpen(true);
  };

  const openEditAssign = (a: BookingAssignment) => {
    setEditingAssign(a);
    setAssignForm({ photographerId: a.photographerId, fee: String(a.fee ?? 0) });
    setAssignOpen(true);
  };

  const submitAssign = async () => {
    if (!assignForm.photographerId) {
      toast.error("Pick photographer");
      return;
    }
    try {
      if (editingAssign) {
        await updateAssign({
          bookingId,
          id: editingAssign.id,
          body: { photographerId: assignForm.photographerId, fee: Number(assignForm.fee) || 0 },
        }).unwrap();
      } else {
        await createAssign({
          bookingId,
          body: { photographerId: assignForm.photographerId, fee: Number(assignForm.fee) || 0 },
        }).unwrap();
      }
      toast.success("Saved");
      setAssignOpen(false);
    } catch (e) {
      toast.error((e as { data?: { message?: string } })?.data?.message || "Failed");
    }
  };

  const removeAssign = async (a: BookingAssignment) => {
    if (!confirm(`Remove ${a.photographer.name}?`)) return;
    try {
      await deleteAssign({ bookingId, id: a.id }).unwrap();
      toast.success("Removed");
    } catch (e) {
      toast.error((e as { data?: { message?: string } })?.data?.message || "Failed");
    }
  };

  const openCreateExp = () => {
    setEditingExp(null);
    setExpForm({ label: "", amount: "0" });
    setExpOpen(true);
  };

  const openEditExp = (e: BookingLineExpense) => {
    setEditingExp(e);
    setExpForm({ label: e.label, amount: String(e.amount ?? 0) });
    setExpOpen(true);
  };

  const submitExp = async () => {
    if (!expForm.label.trim()) {
      toast.error("Label required");
      return;
    }
    try {
      if (editingExp) {
        await updateExp({
          bookingId,
          id: editingExp.id,
          body: { label: expForm.label, amount: Number(expForm.amount) || 0 },
        }).unwrap();
      } else {
        await createExp({
          bookingId,
          body: { label: expForm.label, amount: Number(expForm.amount) || 0 },
        }).unwrap();
      }
      toast.success("Saved");
      setExpOpen(false);
    } catch (e) {
      toast.error((e as { data?: { message?: string } })?.data?.message || "Failed");
    }
  };

  const removeExp = async (e: BookingLineExpense) => {
    if (!confirm("Delete this expense?")) return;
    try {
      await deleteExp({ bookingId, id: e.id }).unwrap();
      toast.success("Removed");
    } catch (err) {
      toast.error((err as { data?: { message?: string } })?.data?.message || "Failed");
    }
  };

  const p = profit?.data;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Photographers */}
      <div className="rounded-lg border bg-background p-3">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground inline-flex items-center gap-1">
            <Users className="size-3" /> Photographers
          </h4>
          <Button size="sm" variant="ghost" onClick={openCreateAssign}>
            <Plus className="size-3" />
          </Button>
        </div>
        {aLoading ? (
          <Loader2 className="size-4 animate-spin text-muted-foreground" />
        ) : !assignments?.data?.length ? (
          <p className="text-xs text-muted-foreground">No photographers assigned.</p>
        ) : (
          <ul className="space-y-1.5">
            {assignments.data.map((a) => (
              <li key={a.id} className="flex items-center justify-between text-sm">
                <div>
                  <div className="font-medium">{a.photographer.name}</div>
                  {a.fee !== undefined ? (
                    <div className="text-xs text-muted-foreground">{money(a.fee)}</div>
                  ) : null}
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" onClick={() => openEditAssign(a)}>
                    <Pencil className="size-3" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => removeAssign(a)}>
                    <Trash2 className="size-3 text-destructive" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Booking expenses */}
      <div className="rounded-lg border bg-background p-3">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground inline-flex items-center gap-1">
            <Receipt className="size-3" /> Booking Expenses
          </h4>
          <Button size="sm" variant="ghost" onClick={openCreateExp}>
            <Plus className="size-3" />
          </Button>
        </div>
        {eLoading ? (
          <Loader2 className="size-4 animate-spin text-muted-foreground" />
        ) : !expenses?.data?.length ? (
          <p className="text-xs text-muted-foreground">No extra expenses.</p>
        ) : (
          <ul className="space-y-1.5">
            {expenses.data.map((e) => (
              <li key={e.id} className="flex items-center justify-between text-sm">
                <div>
                  <div className="font-medium">{e.label}</div>
                  <div className="text-xs text-muted-foreground">{money(e.amount)}</div>
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" onClick={() => openEditExp(e)}>
                    <Pencil className="size-3" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => removeExp(e)}>
                    <Trash2 className="size-3 text-destructive" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Profit */}
      <div className="rounded-lg border bg-background p-3">
        <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground inline-flex items-center gap-1 mb-2">
          <TrendingUp className="size-3" /> Profit
        </h4>
        {!p ? (
          <Loader2 className="size-4 animate-spin text-muted-foreground" />
        ) : (
          <dl className="space-y-1 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Booked</dt>
              <dd>{money(p.booked)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Collected</dt>
              <dd>{money(p.collected)}</dd>
            </div>
            <div className="border-t my-1" />
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Photographer fees</dt>
              <dd>{money(p.assignmentFees)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Other expenses</dt>
              <dd>{money(p.bookingExpenses)}</dd>
            </div>
            <div className="flex justify-between font-medium">
              <dt>Total cost</dt>
              <dd>{money(p.totalCost)}</dd>
            </div>
            <div className="border-t my-1" />
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Profit if fully paid</dt>
              <dd className={p.profitIfFullyPaid >= 0 ? "text-emerald-600 font-medium" : "text-rose-600 font-medium"}>
                {money(p.profitIfFullyPaid)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Profit so far (cash)</dt>
              <dd className={p.profitCash >= 0 ? "text-emerald-600 font-medium" : "text-rose-600 font-medium"}>
                {money(p.profitCash)}
              </dd>
            </div>
          </dl>
        )}
      </div>

      {/* Assign modal */}
      <Dialog open={assignOpen} onOpenChange={setAssignOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingAssign ? "Edit assignment" : "Assign photographer"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Photographer</Label>
              <select
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                value={assignForm.photographerId}
                onChange={(e) => setAssignForm({ ...assignForm, photographerId: e.target.value })}
              >
                <option value="">Select…</option>
                {photographers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Fee (৳)</Label>
              <Input
                type="number"
                min={0}
                value={assignForm.fee}
                onChange={(e) => setAssignForm({ ...assignForm, fee: e.target.value })}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setAssignOpen(false)}>
                Cancel
              </Button>
              <Button onClick={submitAssign}>Save</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Expense modal */}
      <Dialog open={expOpen} onOpenChange={setExpOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingExp ? "Edit expense" : "Add booking expense"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Label (e.g. Transport, Equipment rental)</Label>
              <Input value={expForm.label} onChange={(e) => setExpForm({ ...expForm, label: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Amount (৳)</Label>
              <Input
                type="number"
                min={0}
                value={expForm.amount}
                onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setExpOpen(false)}>
                Cancel
              </Button>
              <Button onClick={submitExp}>Save</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
