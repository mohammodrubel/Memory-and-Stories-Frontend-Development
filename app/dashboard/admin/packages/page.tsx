"use client";

import React, { useState } from "react";
import PackageForm from "@/components/form/packageForm";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Trash, Pencil } from "lucide-react";

import {
  useDeletePackageMutation,
  useGetAllPackageQuery,
} from "@/app/redux/fetchers/package/packageApi";
import { toast } from "sonner";

function Page() {
  const { data, isLoading } = useGetAllPackageQuery({ includeArchived: true });
  const [deletePackage] = useDeletePackageMutation();

  const [open, setOpen] = useState(false);
  const [editData, setEditData] = useState<any>(null);

  const packages = data?.data || [];

  const handleEdit = (item: any) => {
    setEditData(item);
    setOpen(true);
  };

  const handleCreate = () => {
    setEditData(null);
    setOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this package?")) return;
    try {
      const res: any = await deletePackage(id).unwrap();
      toast.success(res?.message || "Package deleted");
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to delete package");
    }
  };

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Packages</h1>

        <Button onClick={handleCreate}>
          Create New Package
        </Button>
      </div>

      {/* TABLE */}
      <div className="border rounded-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={3} className="text-center py-10">
                  Loading...
                </TableCell>
              </TableRow>
            ) : packages.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} className="text-center py-10">
                  No Package Found
                </TableCell>
              </TableRow>
            ) : (
              packages.map((item: any) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">
                    {item.title}
                    {item.archived && (
                      <span className="ml-2 rounded-full bg-muted text-muted-foreground px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider align-middle">
                        archived
                      </span>
                    )}
                  </TableCell>

                  <TableCell className="max-w-xs truncate">
                    {item.description}
                  </TableCell>

                  <TableCell className="flex gap-3">
                    <button
                      onClick={() => handleEdit(item)}
                      className="text-blue-500"
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      onClick={() => handleDelete(item.id)}
                      className="text-red-500"
                    >
                      <Trash size={18} />
                    </button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* FULL WIDTH MODAL */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent 
          className="w-[95vw] max-w-[95vw] h-[90vh] max-h-[90vh] p-0 overflow-hidden"
          style={{ width: '95vw', maxWidth: '95vw' }}
        >
          <div className="overflow-y-auto h-full p-6">
            <PackageForm
              editData={editData}
              onClose={() => setOpen(false)}
            />
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}

export default Page;