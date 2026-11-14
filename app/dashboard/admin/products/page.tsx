"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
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
  useCreateProductMutation,
  useGetAllProductsQuery,
  useUpdateProductMutation,
  useDeleteProductMutation,
  IProductParams,
} from "@/app/redux/fetchers/product/productApi";
import {
  Pencil,
  Trash2,
  Loader2,
  Search,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import { ImageUpload } from "@/components/form/ImageUpload";
import { toast } from "sonner";

type ProductForm = {
  name: string;
  price: string;
  image: string;
  description: string;
};

const empty: ProductForm = { name: "", price: "", image: "", description: "" };

export default function ProductsAdminPage() {
  const [showArchived, setShowArchived] = useState(false);
  const [params, setParams] = useState<Omit<IProductParams, "includeArchived">>({
    search: "",
    page: 1,
    limit: 10,
  });
  const { data, isLoading, refetch } = useGetAllProductsQuery({
    ...params,
    includeArchived: showArchived,
  });
  const [createProduct, { isLoading: creating }] = useCreateProductMutation();
  const [updateProduct, { isLoading: updating }] = useUpdateProductMutation();
  const [deleteProduct, { isLoading: deleting }] = useDeleteProductMutation();
  const [restoringId, setRestoringId] = useState<string | null>(null);

  const products = data?.data || [];
  const meta = data?.meta || {
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  };

  const [form, setForm] = useState<ProductForm>(empty);
  const [editId, setEditId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [imageUploading, setImageUploading] = useState(false);

  const reset = () => {
    setForm(empty);
    setEditId(null);
    setOpen(false);
    setImageUploading(false);
  };

  const onChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async () => {
    if (imageUploading) {
      toast.error("Please wait for the image to finish uploading");
      return;
    }
    const payload = {
      name: form.name.trim(),
      price: Number(form.price),
      image: form.image.trim(),
      description: form.description.trim(),
    };
    if (!payload.name) {
      toast.error("Product name is required");
      return;
    }
    if (!payload.image) {
      toast.error("Product image is required");
      return;
    }
    if (Number.isNaN(payload.price) || payload.price < 0) {
      toast.error("A valid price is required");
      return;
    }
    try {
      if (editId) {
        await updateProduct({ id: editId, data: payload }).unwrap();
        toast.success("Product updated");
      } else {
        await createProduct(payload).unwrap();
        toast.success("Product created");
      }
      reset();
      refetch();
    } catch (e: any) {
      toast.error(e?.data?.message || "Failed to save product");
    }
  };

  const onEdit = (p: any) => {
    setForm({
      name: p.name ?? "",
      price: String(p.price ?? ""),
      image: p.image ?? "",
      description: p.description ?? "",
    });
    setEditId(p.id);
    setOpen(true);
  };

  const onDelete = async () => {
    if (!deleteId) return;
    try {
      const res: any = await deleteProduct(deleteId).unwrap();
      toast.success(res?.message || "Product deleted");
      setDeleteId(null);
      refetch();
    } catch (e: any) {
      toast.error(e?.data?.message || "Failed to delete product");
    }
  };

  const onRestore = async (id: string) => {
    setRestoringId(id);
    try {
      await updateProduct({ id, data: { archived: false } }).unwrap();
      toast.success("Product restored");
      refetch();
    } catch (e: any) {
      toast.error(e?.data?.message || "Failed to restore product");
    } finally {
      setRestoringId(null);
    }
  };

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(n);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold">Products</h1>
          <p className="text-muted-foreground">Manage your product catalogue</p>
        </div>
        <Button onClick={() => setOpen(true)}>Add Product</Button>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search products..."
            value={params.search ?? ""}
            onChange={(e) =>
              setParams((p) => ({ ...p, search: e.target.value, page: 1 }))
            }
            className="pl-10"
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => setShowArchived(e.target.checked)}
            className="accent-orange-500 w-4 h-4"
          />
          Show archived
        </label>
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
                <TableHead>Image</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-8 text-muted-foreground"
                  >
                    No products yet. Add your first one.
                  </TableCell>
                </TableRow>
              ) : (
                products.map((p: any) => (
                  <TableRow key={p.id}>
                    <TableCell>
                      {p.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={p.image}
                          alt={p.name}
                          className="h-10 w-10 rounded object-cover"
                        />
                      ) : (
                        <div className="h-10 w-10 rounded bg-muted" />
                      )}
                    </TableCell>
                    <TableCell className="font-medium">
                      {p.name}
                      {p.archived && (
                        <span className="ml-2 rounded-full bg-muted text-muted-foreground px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider align-middle">
                          archived
                        </span>
                      )}
                    </TableCell>
                    <TableCell>{formatCurrency(Number(p.price))}</TableCell>
                    <TableCell className="max-w-xs truncate">
                      {p.description ?? "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => onEdit(p)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        {p.archived ? (
                          <Button
                            size="icon"
                            variant="ghost"
                            className="text-green-600 hover:text-green-700"
                            onClick={() => onRestore(p.id)}
                            disabled={restoringId === p.id}
                            title="Restore"
                          >
                            {restoringId === p.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <RotateCcw className="h-4 w-4" />
                            )}
                          </Button>
                        ) : (
                          <Button
                            size="icon"
                            variant="ghost"
                            className="text-red-500 hover:text-red-700"
                            onClick={() => setDeleteId(p.id)}
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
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
          {Math.min(meta.page * meta.limit, meta.total)} of {meta.total}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setParams((p) => ({ ...p, page: meta.page - 1 }))}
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
            onClick={() => setParams((p) => ({ ...p, page: meta.page + 1 }))}
            disabled={meta.page >= meta.totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Dialog open={open} onOpenChange={(o) => (o ? setOpen(true) : reset())}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editId ? "Edit Product" : "Add Product"}
            </DialogTitle>
            <DialogDescription>
              {editId
                ? "Update the product details"
                : "Add a new product to the catalogue"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4 min-w-0">
            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                name="name"
                value={form.name}
                onChange={onChange}
                placeholder="Classic Wooden Frame"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="price">Price (USD) *</Label>
              <Input
                id="price"
                name="price"
                type="number"
                step="0.01"
                value={form.price}
                onChange={onChange}
                placeholder="49.99"
              />
            </div>
            <ImageUpload
              label="Product Image"
              required
              value={form.image}
              onChange={(url) => setForm((f) => ({ ...f, image: url }))}
              onUploadStateChange={setImageUploading}
            />
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                rows={3}
                value={form.description}
                onChange={onChange}
                placeholder="A short description"
              />
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              {/* Button's own base classes always carry `shrink-0 whitespace-nowrap`,
                  which beats a plain `flex-1` in the generated stylesheet regardless of
                  className order — `!shrink` + `overflow-hidden` is what actually lets
                  these buttons give up width instead of forcing this row (and the modal)
                  wider on narrow viewports. */}
              <Button
                variant="outline"
                onClick={reset}
                className="flex-1 min-w-0 !shrink overflow-hidden"
              >
                Cancel
              </Button>
              <Button
                onClick={submit}
                disabled={creating || updating || imageUploading}
                className="flex-1 min-w-0 !shrink overflow-hidden"
              >
                {(creating || updating || imageUploading) && (
                  <Loader2 className="mr-2 h-4 w-4 shrink-0 animate-spin" />
                )}
                {imageUploading ? "Uploading…" : editId ? "Update" : "Create"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete product?</DialogTitle>
            <DialogDescription>
              This permanently removes the product from the catalogue.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-wrap gap-3 mt-4">
            <Button
              variant="outline"
              className="flex-1 min-w-0 !shrink overflow-hidden"
              onClick={() => setDeleteId(null)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="flex-1 min-w-0 !shrink overflow-hidden"
              onClick={onDelete}
              disabled={deleting}
            >
              {deleting && <Loader2 className="mr-2 h-4 w-4 shrink-0 animate-spin" />}
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
