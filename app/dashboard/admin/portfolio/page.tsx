"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  useGetPortfolioCategoriesQuery,
  useCreatePortfolioCategoryMutation,
  useUpdatePortfolioCategoryMutation,
  useDeletePortfolioCategoryMutation,
  useCreatePortfolioMutation,
  useGetAllPortfoliosQuery,
  useUpdatePortfolioMutation,
  useDeletePortfolioMutation,
} from "@/app/redux/fetchers/portfolio/portfolioApi";
import { Pencil, Trash2, Loader2, ChevronLeft, ChevronRight, ImageIcon, Plus, X, Check } from "lucide-react";
import { ImageUpload } from "@/components/form/ImageUpload";
import { toast } from "sonner";

export default function PortfolioAdminPage() {
  const [page, setPage] = useState(1);
  const limit = 12;
  const [filterCat, setFilterCat] = useState("all");
  const [sortKey, setSortKey] = useState("sortOrder:asc");
  const [sortBy, sortDir] = sortKey.split(":") as [string, "asc" | "desc"];
  const { data, isLoading, refetch } = useGetAllPortfoliosQuery({
    page,
    limit,
    sortBy,
    sortOrder: sortDir,
    categoryId: filterCat === "all" ? undefined : filterCat,
  });
  const { data: lastData } = useGetAllPortfoliosQuery({ limit: 1, sortBy: "sortOrder", sortOrder: "desc" });
  const nextSort = (lastData?.data?.[0]?.sortOrder ?? 0) + 1;
  const { data: catData } = useGetPortfolioCategoriesQuery(undefined);
  const categories: { id: string; name: string; count: number }[] = catData?.data || [];
  const [createCat, { isLoading: creatingCat }] = useCreatePortfolioCategoryMutation();
  const [updateCat] = useUpdatePortfolioCategoryMutation();
  const [deleteCat, { isLoading: deletingCat }] = useDeletePortfolioCategoryMutation();
  const [newCat, setNewCat] = useState("");
  const [editCatId, setEditCatId] = useState<string | null>(null);
  const [editCatName, setEditCatName] = useState("");
  const [deleteCatId, setDeleteCatId] = useState<string | null>(null);
  const [catIds, setCatIds] = useState<string[]>([]);
  const [sortNum, setSortNum] = useState("");
  const [createPortfolio, { isLoading: creating }] = useCreatePortfolioMutation();
  const [updatePortfolio, { isLoading: updating }] = useUpdatePortfolioMutation();
  const [deletePortfolio, { isLoading: deleting }] = useDeletePortfolioMutation();

  const portfolios = data?.data || [];
  const meta = data?.meta || { total: 0, page: 1, limit, totalPages: 1 };

  const [image, setImage] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const reset = () => {
    setCatIds([]);
    setSortNum("");
    setImage("");
    setEditId(null);
    setOpen(false);
  };

  const submit = async () => {
    if (!image) {
      toast.error("Select an image first");
      return;
    }
    if (!catIds.length) {
      toast.error("Select at least one category");
      return;
    }
    const n = Number(sortNum);
    if (sortNum.trim() === "" || !Number.isInteger(n) || n < 0) {
      toast.error("Sort number must be a whole number (0 or more)");
      return;
    }
    try {
      if (editId) {
        await updatePortfolio({ id: editId, data: { image, categoryIds: catIds, sortOrder: n } }).unwrap();
        toast.success("Portfolio updated");
      } else {
        await createPortfolio({ image, categoryIds: catIds, sortOrder: n }).unwrap();
        toast.success("Portfolio created");
      }
      reset();
      refetch();
    } catch (e: any) {
      toast.error(e?.data?.message || "Failed to save portfolio");
    }
  };

  const onEdit = (p: any) => {
    setImage(p.image ?? "");
    setCatIds((p.categories || []).map((c: any) => c.id));
    setSortNum(String(p.sortOrder ?? ""));
    setEditId(p.id);
    setOpen(true);
  };

  const openCreate = () => {
    setSortNum(String(nextSort));
    setOpen(true);
  };

  const toggleCat = (id: string) =>
    setCatIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const addCategory = async () => {
    const name = newCat.trim();
    if (!name) return;
    try {
      await createCat({ name }).unwrap();
      setNewCat("");
      toast.success("Category added");
    } catch (e: any) {
      toast.error(e?.data?.message || "Failed to add category");
    }
  };

  const saveCategory = async () => {
    const name = editCatName.trim();
    if (!editCatId || !name) return;
    try {
      await updateCat({ id: editCatId, data: { name } }).unwrap();
      setEditCatId(null);
      toast.success("Category updated");
    } catch (e: any) {
      toast.error(e?.data?.message || "Failed to update category");
    }
  };

  const removeCategory = async () => {
    if (!deleteCatId) return;
    try {
      await deleteCat(deleteCatId).unwrap();
      if (filterCat === deleteCatId) setFilterCat("all");
      setCatIds((prev) => prev.filter((x) => x !== deleteCatId));
      setDeleteCatId(null);
      toast.success("Category deleted");
    } catch (e: any) {
      toast.error(e?.data?.message || "Failed to delete category");
    }
  };

  const onDelete = async () => {
    if (!deleteId) return;
    try {
      await deletePortfolio(deleteId).unwrap();
      toast.success("Portfolio deleted");
      setDeleteId(null);
      refetch();
    } catch (e: any) {
      toast.error(e?.data?.message || "Failed to delete portfolio");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold">Portfolio</h1>
          <p className="text-muted-foreground">Manage categories, images and their display order</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" /> Add Portfolio
        </Button>
      </div>

      <section className="space-y-3 rounded-xl border bg-card p-4">
        <div>
          <h2 className="text-base font-semibold">Categories</h2>
          <p className="text-xs text-muted-foreground">
            Deleting a category never deletes images; they simply lose that label.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            value={newCat}
            maxLength={60}
            placeholder="New category, e.g. Wedding"
            onChange={(e) => setNewCat(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addCategory()}
          />
          <Button onClick={addCategory} disabled={!newCat.trim() || creatingCat} className="sm:w-auto">
            {creatingCat ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
            Add
          </Button>
        </div>
        {categories.length === 0 ? (
          <p className="text-sm text-muted-foreground">No categories yet. Add one to start uploading.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <li key={c.id} className="flex items-center gap-1 rounded-full border bg-background py-1 pl-3 pr-1 text-sm">
                {editCatId === c.id ? (
                  <>
                    <Input
                      autoFocus
                      value={editCatName}
                      maxLength={60}
                      onChange={(e) => setEditCatName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveCategory();
                        if (e.key === "Escape") setEditCatId(null);
                      }}
                      className="h-7 w-36"
                    />
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={saveCategory} aria-label="Save">
                      <Check className="h-3.5 w-3.5" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setEditCatId(null)} aria-label="Cancel">
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </>
                ) : (
                  <>
                    <span>{c.name}</span>
                    <span className="text-xs text-muted-foreground">({c.count})</span>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7"
                      aria-label={`Rename ${c.name}`}
                      onClick={() => {
                        setEditCatId(c.id);
                        setEditCatName(c.name);
                      }}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 text-destructive"
                      aria-label={`Delete ${c.name}`}
                      onClick={() => setDeleteCatId(c.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {[{ id: "all", name: "All" }, ...categories].map((c) => (
            <button
              key={c.id}
              onClick={() => {
                setFilterCat(c.id);
                setPage(1);
              }}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                filterCat === c.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:border-primary/50 hover:text-foreground"
              )}
            >
              {c.name}
            </button>
          ))}
        </div>
        <select
          aria-label="Sort images"
          value={sortKey}
          onChange={(e) => {
            setSortKey(e.target.value);
            setPage(1);
          }}
          className="h-9 rounded-md border bg-background px-3 text-sm"
        >
          <option value="sortOrder:asc">Sort number: low → high</option>
          <option value="sortOrder:desc">Sort number: high → low</option>
          <option value="createdAt:desc">Newest uploaded</option>
        </select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: limit }).map((_, i) => (
            <div key={i} className="aspect-square animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : portfolios.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed py-16 text-center text-muted-foreground">
          <ImageIcon className="h-8 w-8" />
          {filterCat === "all" ? "No portfolio items yet." : "No images in this category."}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {portfolios.map((p: any) => (
            <div
              key={p.id}
              className="group relative aspect-square overflow-hidden rounded-xl border bg-muted"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image} alt="" className="h-full w-full object-cover" />
              <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-xs font-semibold text-white">
                #{p.sortOrder}
              </span>
              <div className="absolute inset-x-0 bottom-0 flex flex-wrap gap-1 bg-gradient-to-t from-black/70 to-transparent p-2 pt-6">
                {(p.categories || []).map((c: any) => (
                  <span key={c.id} className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] text-white backdrop-blur">
                    {c.name}
                  </span>
                ))}
              </div>
              <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/0 opacity-0 transition group-hover:bg-black/50 group-hover:opacity-100">
                <Button size="icon" variant="secondary" onClick={() => onEdit(p)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="destructive"
                  onClick={() => setDeleteId(p.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          Showing {meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1} to{" "}
          {Math.min(meta.page * meta.limit, meta.total)} of {meta.total}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => p - 1)}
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
            onClick={() => setPage((p) => p + 1)}
            disabled={meta.page >= meta.totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Dialog open={open} onOpenChange={(o) => (o ? setOpen(true) : reset())}>
        <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editId ? "Edit Portfolio Image" : "Add Portfolio"}</DialogTitle>
            <DialogDescription>
              Choose categories and where this image appears
            </DialogDescription>
          </DialogHeader>
          <div className="min-w-0 space-y-4 mt-4">
            <ImageUpload label="" value={image} onChange={setImage} />

            <div className="space-y-2">
              <Label>Categories *</Label>
              {catIds.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {catIds.map((id) => {
                    const c = categories.find((x) => x.id === id);
                    return (
                      <span key={id} className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2.5 py-0.5 text-xs text-primary">
                        {c?.name ?? "Unknown"}
                        <button type="button" aria-label={`Remove ${c?.name}`} onClick={() => toggleCat(id)}>
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    );
                  })}
                </div>
              )}
              {categories.length === 0 ? (
                <p className="text-xs text-muted-foreground">Create a category first.</p>
              ) : (
                <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto rounded-md border p-2">
                  {categories.map((c) => (
                    <button
                      type="button"
                      key={c.id}
                      aria-pressed={catIds.includes(c.id)}
                      onClick={() => toggleCat(c.id)}
                      className={cn(
                        "rounded-full border px-3 py-1 text-xs transition-colors",
                        catIds.includes(c.id)
                          ? "border-primary bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:border-primary/50"
                      )}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="sortNum">Sort number *</Label>
              <Input
                id="sortNum"
                type="number"
                min={0}
                step={1}
                value={sortNum}
                onChange={(e) => setSortNum(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Lower numbers appear first on the public portfolio.</p>
            </div>
            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <Button variant="outline" onClick={reset} className="w-full sm:flex-1">
                Cancel
              </Button>
              <Button
                onClick={submit}
                disabled={!image || !catIds.length || creating || updating}
                className="w-full sm:flex-1"
              >
                {(creating || updating) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {editId ? "Update" : "Create Portfolio"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteCatId} onOpenChange={() => setDeleteCatId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete category?</DialogTitle>
            <DialogDescription>
              Images keep existing but lose this category. Images with no remaining category
              will only show under “All” until you re-assign them.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => setDeleteCatId(null)}>
              Cancel
            </Button>
            <Button variant="destructive" className="flex-1" onClick={removeCategory} disabled={deletingCat}>
              {deletingCat && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete portfolio?</DialogTitle>
            <DialogDescription>This permanently removes this portfolio item.</DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 mt-4">
            <Button variant="outline" className="flex-1" onClick={() => setDeleteId(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="flex-1"
              onClick={onDelete}
              disabled={deleting}
            >
              {deleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
