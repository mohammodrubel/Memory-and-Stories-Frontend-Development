"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useGetAllUsersQuery,
  useDeleteUserMutation,
  IUserParams,
} from "@/app/redux/fetchers/user/userApi";
import {
  Loader2,
  Search,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Download,
} from "lucide-react";
import { toast } from "sonner";
import { useSelector } from "react-redux";
import { API_URL } from "@/lib/apiBase";

export default function AdminUsersPage() {
  const [params, setParams] = useState<IUserParams>({
    search: "",
    page: 1,
    limit: 10,
    role: "",
  });
  const { data, isLoading, refetch } = useGetAllUsersQuery(params);
  const [deleteUser, { isLoading: deleting }] = useDeleteUserMutation();

  const users = data?.data || [];
  const meta = data?.meta || {
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  };

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [settingRole, setSettingRole] = useState<string | null>(null);
  const [roleTarget, setRoleTarget] = useState<{
    id: string;
    name: string;
    role: "ADMIN" | "MANAGER" | "USER";
  } | null>(null);
  const [rolePassword, setRolePassword] = useState("");
  const token = useSelector((s: any) => s.auth?.token);
  const me = useSelector((s: any) => s.auth?.user);
  const meRole = String(me?.role || "").toUpperCase();

  const openRoleChange = (id: string, name: string, role: "ADMIN" | "MANAGER" | "USER") => {
    setRoleTarget({ id, name, role });
    setRolePassword("");
  };

  const confirmRoleChange = async () => {
    if (!roleTarget) return;
    if (!rolePassword) {
      toast.error("Enter your password");
      return;
    }
    setSettingRole(roleTarget.id);
    try {
      const res = await fetch(`${API_URL}/user/${roleTarget.id}/role`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ role: roleTarget.role, password: rolePassword }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => null);
        throw new Error(j?.message || `HTTP ${res.status}`);
      }
      toast.success(`Role updated to ${roleTarget.role}`);
      setRoleTarget(null);
      setRolePassword("");
      refetch();
    } catch (e: any) {
      toast.error(e?.message || "Could not update role");
    } finally {
      setSettingRole(null);
    }
  };

  const onExport = async () => {
    setExporting(true);
    try {
      const qs = params.role
        ? `?role=${encodeURIComponent(params.role)}`
        : "";
      const res = await fetch(`${API_URL}/user/export${qs}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `users-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success("Users exported");
    } catch (e: any) {
      toast.error(e?.message || "Export failed");
    } finally {
      setExporting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteUser(deleteId).unwrap();
      toast.success("User deleted");
      setDeleteId(null);
      refetch();
    } catch (e: any) {
      toast.error(e?.data?.message || "Failed to delete user");
    }
  };

  const onSearch = (value: string) =>
    setParams((p) => ({ ...p, search: value, page: 1 }));
  const onRoleChange = (value: string) =>
    setParams((p) => ({ ...p, role: value, page: 1 }));
  const onPage = (page: number) => setParams((p) => ({ ...p, page }));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold">Users</h1>
          <p className="text-muted-foreground">
            View and manage registered users
          </p>
        </div>
        <Button onClick={onExport} disabled={exporting} variant="outline">
          {exporting ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Download className="w-4 h-4 mr-2" />
          )}
          Export CSV
        </Button>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or email..."
            value={params.search ?? ""}
            onChange={(e) => onSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <select
          className="px-3 py-2 border rounded-md bg-background"
          value={params.role ?? ""}
          onChange={(e) => onRoleChange(e.target.value)}
        >
          <option value="">All Roles</option>
          <option value="ADMIN">Admin</option>
          <option value="USER">User</option>
        </select>
      </div>

      <div className="border rounded-lg overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-muted-foreground flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading…
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center py-8 text-muted-foreground"
                  >
                    No users found.
                  </TableCell>
                </TableRow>
              ) : (
                users.map((u: any) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.name}</TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>
                      {u.phone ? (
                        <span className="inline-flex items-center gap-1.5">
                          {u.phone}
                          {u.whatsapp && (
                            <span className="rounded-full bg-green-500/15 text-green-500 px-1.5 py-0.5 text-[9px] font-bold uppercase">
                              WA
                            </span>
                          )}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          u.role === "ADMIN"
                            ? "bg-purple-500/20 text-purple-400"
                            : u.role === "MANAGER"
                            ? "bg-amber-500/20 text-amber-500"
                            : "bg-blue-500/20 text-blue-400"
                        }`}
                      >
                        {u.role}
                      </span>
                    </TableCell>
                    <TableCell>
                      {u.createdAt
                        ? new Date(u.createdAt).toLocaleDateString()
                        : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        {meRole === "ADMIN" && u.id !== me?.id && (
                          <>
                            {u.role === "MANAGER" ? (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  openRoleChange(u.id, u.name, "USER")
                                }
                                disabled={settingRole === u.id}
                              >
                                Revoke manager
                              </Button>
                            ) : u.role === "USER" ? (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  openRoleChange(u.id, u.name, "MANAGER")
                                }
                                disabled={settingRole === u.id}
                              >
                                Make manager
                              </Button>
                            ) : null}
                          </>
                        )}
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-red-500 hover:text-red-700"
                          onClick={() => setDeleteId(u.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          Showing {(meta.page - 1) * meta.limit + 1} to{" "}
          {Math.min(meta.page * meta.limit, meta.total)} of {meta.total} users
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPage(meta.page - 1)}
            disabled={meta.page <= 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm">
            Page {meta.page} of {meta.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPage(meta.page + 1)}
            disabled={meta.page >= meta.totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete user?</DialogTitle>
            <DialogDescription>
              This permanently removes the user account. Bookings and orders
              that belong to this user will fail to load until reassigned.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 mt-4">
            <Button
              variant="outline"
              onClick={() => setDeleteId(null)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
              className="flex-1"
            >
              {deleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!roleTarget}
        onOpenChange={() => {
          setRoleTarget(null);
          setRolePassword("");
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {roleTarget?.role === "MANAGER"
                ? "Promote to Manager?"
                : "Revoke Manager role?"}
            </DialogTitle>
            <DialogDescription>
              {roleTarget?.role === "MANAGER" ? (
                <>
                  <strong>{roleTarget?.name}</strong> will gain admin-like
                  access to all admin pages. Enter your password to confirm.
                </>
              ) : (
                <>
                  <strong>{roleTarget?.name}</strong> will lose admin access
                  and become a regular user. Enter your password to confirm.
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 mt-2">
            <label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
              Your password
            </label>
            <Input
              type="password"
              autoFocus
              value={rolePassword}
              onChange={(e) => setRolePassword(e.target.value)}
              placeholder="••••••••"
              onKeyDown={(e) => {
                if (e.key === "Enter") confirmRoleChange();
              }}
            />
          </div>
          <div className="flex gap-3 mt-4">
            <Button
              variant="outline"
              onClick={() => {
                setRoleTarget(null);
                setRolePassword("");
              }}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={confirmRoleChange}
              disabled={!!settingRole || !rolePassword}
              className="flex-1"
            >
              {settingRole && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Confirm
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
