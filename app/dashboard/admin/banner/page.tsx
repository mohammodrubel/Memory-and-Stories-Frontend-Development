"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

import {
  useCreateBannerMutation,
  useDeleteBannerMutation,
  useUpdateBannerMutation,
  useGetAllBannerQuery,
  IBannerParams,
} from "@/app/redux/fetchers/banner/bannerApi";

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

import { Pencil, Trash2, Loader2, Search, ChevronLeft, ChevronRight, Upload } from "lucide-react";
import { API_BASE } from "@/lib/apiBase";
import { toast } from "sonner";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/redux/store";
import { ImageUpload } from "@/components/form/ImageUpload";

type Banner = {
  id?: string;
  short_title: string;
  title: string;
  youtube: string;
  video: string;
  description: string;
  image: string;
  project: string;
  award: string;
  experience: string;
};

type ApiBanner = {
  id: string;
  short_title: string;
  title: string;
  youtube?: string | null;
  video?: string | null;
  description: string;
  image?: string | null;
  project: number;
  award: number;
  experience: number;
  createdAt?: string;
  updatedAt?: string;
};

export default function BannerForm() {
  const [params, setParams] = useState<IBannerParams>({
    search: "",
    page: 1,
    limit: 10,
  });
  const [createBanner, { isLoading: creating }] = useCreateBannerMutation();
  const [updateBanner, { isLoading: updating }] = useUpdateBannerMutation();
  const [deleteBanner, { isLoading: deleting }] = useDeleteBannerMutation();
  const { data: bannersData, isLoading: fetching, refetch } =
    useGetAllBannerQuery(params);

  const banners = bannersData?.data || [];
  const meta = bannersData?.meta || { total: 0, page: 1, limit: 10, totalPages: 1 };

  const [banner, setBanner] = useState<Banner>({
    short_title: "",
    title: "",
    youtube: "",
    video: "",
    description: "",
    image: "",
    project: "",
    award: "",
    experience: "",
  });

  const [editId, setEditId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);
  const [uploadLoaded, setUploadLoaded] = useState(0);
  const [uploadTotal, setUploadTotal] = useState(0);
  const authToken = useSelector((s: RootState) => s.auth?.token);

  const formatMB = (bytes: number) => (bytes / (1024 * 1024)).toFixed(1);

  const MAX_VIDEO_BYTES = 100 * 1024 * 1024; // Cloudinary free plan cap

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_VIDEO_BYTES) {
      toast.error(
        `File is ${formatMB(file.size)} MB. Max 100 MB (Cloudinary free plan). Compress with ffmpeg or HandBrake.`,
      );
      e.target.value = "";
      return;
    }

    setUploading(true);
    setUploadPct(0);
    setUploadLoaded(0);
    setUploadTotal(file.size);

    const fd = new FormData();
    fd.append("video", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_BASE}/api/banner/upload-video`);
    if (authToken) {
      xhr.setRequestHeader("Authorization", `Bearer ${authToken}`);
    }

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        setUploadLoaded(ev.loaded);
        setUploadTotal(ev.total);
        setUploadPct(Math.round((ev.loaded / ev.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && json?.success) {
          setBanner((prev) => ({ ...prev, video: json?.data?.url }));
          toast.success("Video uploaded to Cloudinary");
        } else {
          toast.error(json?.message || `Upload failed (${xhr.status})`);
        }
      } catch {
        toast.error(`Upload failed (${xhr.status})`);
      } finally {
        setUploading(false);
        setUploadPct(0);
        e.target.value = "";
      }
    };

    xhr.onerror = () => {
      toast.error("Upload network error");
      setUploading(false);
      setUploadPct(0);
      e.target.value = "";
    };

    xhr.send(fd);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setBanner((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const reset = () => {
    setBanner({
      short_title: "",
      title: "",
      youtube: "",
      video: "",
      description: "",
      image: "",
      project: "",
      award: "",
      experience: "",
    });
    setEditId(null);
    setOpen(false);
  };

  const handleSubmit = async () => {
    if (creating || updating) return;

    if (!banner.short_title.trim() || !banner.title.trim()) {
      toast.error("Short title and title are required");
      return;
    }
    if (!banner.image) {
      toast.error("Banner image is required");
      return;
    }
    if (banner.project === "" || banner.award === "" || banner.experience === "") {
      toast.error("Projects, awards, and experience are required");
      return;
    }

    const payload = {
      ...banner,
      project: Number(banner.project),
      award: Number(banner.award),
      experience: Number(banner.experience),
    };

    try {
      if (editId) {
        await updateBanner({ id: editId, data: payload }).unwrap();
        toast.success("Banner updated");
      } else {
        await createBanner(payload).unwrap();
        toast.success("Banner created");
      }
      reset();
      refetch();
    } catch (e: any) {
      toast.error(e?.data?.message || "Failed to save banner");
    }
  };

  const handleEdit = (item: ApiBanner) => {
    setBanner({
      short_title: item.short_title,
      title: item.title,
      youtube: item.youtube || "",
      video: item.video || "",
      description: item.description,
      image: item.image || "",
      project: String(item.project),
      award: String(item.award),
      experience: String(item.experience),
    });

    setEditId(item.id);
    setOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteBanner(id).unwrap();
      toast.success("Banner deleted");
      setDeleteId(null);
      refetch();
    } catch (e: any) {
      toast.error(e?.data?.message || "Failed to delete banner");
    }
  };

  const handleSearch = (value: string) => {
    setParams((prev) => ({ ...prev, search: value, page: 1 }));
  };

  const handlePageChange = (newPage: number) => {
    setParams((prev) => ({ ...prev, page: newPage }));
  };

  if (fetching) {
    return (
      <div className="pt-24 pb-20 max-w-7xl mx-auto px-6 flex justify-center items-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="pt-24 pb-20 max-w-7xl mx-auto px-6 space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Banner Management</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your banner content and statistics
          </p>
        </div>

        <Button onClick={() => setOpen(true)}>
          Create Banner
        </Button>
      </div>

      {/* SEARCH */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search banners..."
            value={params.search}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* TABLE */}
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Short Title</TableHead>
              <TableHead>Projects</TableHead>
              <TableHead>Awards</TableHead>
              <TableHead>Experience</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {banners.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No banners found. Create your first banner.
                </TableCell>
              </TableRow>
            ) : (
              (banners as ApiBanner[]).map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.title}</TableCell>
                  <TableCell>{item.short_title}</TableCell>
                  <TableCell>{item.project}</TableCell>
                  <TableCell>{item.award}</TableCell>
                  <TableCell>{item.experience}</TableCell>

                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleEdit(item)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>

                      <Button
                        size="icon"
                        variant="ghost"
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                        onClick={() => setDeleteId(item.id)}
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
      </div>

      {/* PAGINATION */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          Showing {((meta.page - 1) * meta.limit) + 1} to {Math.min(meta.page * meta.limit, meta.total)} of {meta.total} results
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(meta.page - 1)}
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
            onClick={() => handlePageChange(meta.page + 1)}
            disabled={meta.page >= meta.totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* FORM MODAL */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-2xl w-[95vw] max-h-[90vh] overflow-y-auto overflow-x-hidden scrollbar-thin">
          <DialogHeader>
            <DialogTitle className="text-2xl">
              {editId ? "Edit Banner" : "Create New Banner"}
            </DialogTitle>
            <DialogDescription>
              {editId
                ? "Update your banner information below"
                : "Fill in the details to create a new banner"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4 min-w-0 w-full">
            {/* Short Title */}
            <div className="space-y-2">
              <Label htmlFor="short_title" className="text-sm font-medium">
                Short Title <span className="text-destructive">*</span>
              </Label>
              <Input
                id="short_title"
                name="short_title"
                value={banner.short_title}
                onChange={handleChange}
                placeholder="Enter short title"
              />
            </div>

            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title" className="text-sm font-medium">
                Title <span className="text-destructive">*</span>
              </Label>
              <Input
                id="title"
                name="title"
                value={banner.title}
                onChange={handleChange}
                placeholder="Enter title"
              />
            </div>

            {/* Banner Image */}
            <ImageUpload
              label="Banner Image"
              required
              value={banner.image}
              onChange={(url) => setBanner((prev) => ({ ...prev, image: url }))}
            />

            {/* MP4 Video URL (preferred over YouTube) */}
            <div className="space-y-2 min-w-0">
              <Label htmlFor="video" className="text-sm font-medium block">
                <span className="block">Video URL (MP4)</span>
                <span className="text-xs text-muted-foreground font-normal">
                  Preferred. Max 100 MB (Cloudinary free plan).
                </span>
              </Label>
              <Input
                id="video"
                name="video"
                value={banner.video}
                onChange={handleChange}
                placeholder="https://res.cloudinary.com/.../hero.mp4"
                className="w-full"
              />
              <div>
                <Label
                  htmlFor="video-upload"
                  className={`inline-flex items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm hover:bg-accent whitespace-nowrap ${uploading ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
                >
                  <Upload size={14} />
                  {uploading ? `Uploading ${uploadPct}%` : "Upload MP4"}
                </Label>
                <input
                  id="video-upload"
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  className="hidden"
                  disabled={uploading}
                  onChange={handleVideoUpload}
                />
              </div>
              {!uploading && banner.video && (
                <div className="text-xs text-muted-foreground break-all">
                  {banner.video}
                </div>
              )}

              {uploading && (
                <div className="space-y-1">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full bg-primary transition-all duration-150"
                      style={{ width: `${uploadPct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>
                      {formatMB(uploadLoaded)} MB / {formatMB(uploadTotal)} MB
                    </span>
                    <span>{uploadPct}%</span>
                  </div>
                  {uploadPct === 100 && (
                    <div className="text-xs text-muted-foreground">
                      Uploaded to server. Waiting for Cloudinary transcode…
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* YouTube fallback */}
            <div className="space-y-2">
              <Label htmlFor="youtube" className="text-sm font-medium block">
                <span className="block">YouTube Link</span>
                <span className="text-xs text-muted-foreground font-normal">
                  Fallback if no MP4.
                </span>
              </Label>
              <Input
                id="youtube"
                name="youtube"
                value={banner.youtube}
                onChange={handleChange}
                placeholder="https://youtube.com/..."
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description" className="text-sm font-medium">
                Description
              </Label>
              <Textarea
                id="description"
                name="description"
                value={banner.description}
                onChange={handleChange}
                placeholder="Enter description"
                rows={4}
              />
            </div>

            {/* Projects */}
            <div className="space-y-2">
              <Label htmlFor="project" className="text-sm font-medium">
                Projects <span className="text-destructive">*</span>
              </Label>
              <Input
                id="project"
                name="project"
                type="number"
                value={banner.project}
                onChange={handleChange}
                placeholder="Number of projects"
              />
            </div>

            {/* Awards */}
            <div className="space-y-2">
              <Label htmlFor="award" className="text-sm font-medium">
                Awards <span className="text-destructive">*</span>
              </Label>
              <Input
                id="award"
                name="award"
                type="number"
                value={banner.award}
                onChange={handleChange}
                placeholder="Number of awards"
              />
            </div>

            {/* Experience */}
            <div className="space-y-2">
              <Label htmlFor="experience" className="text-sm font-medium">
                Experience (Years) <span className="text-destructive">*</span>
              </Label>
              <Input
                id="experience"
                name="experience"
                type="number"
                value={banner.experience}
                onChange={handleChange}
                placeholder="Years of experience"
              />
            </div>

            {/* Form Actions */}
            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={reset}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleSubmit}
                className="flex-1"
                disabled={creating || updating}
              >
                {(creating || updating) && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {editId ? (updating ? "Updating..." : "Update Banner") : creating ? "Creating..." : "Create Banner"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* DELETE CONFIRMATION MODAL */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this banner? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <div className="flex gap-3 mt-4">
            <Button variant="outline" onClick={() => setDeleteId(null)} className="flex-1">
              Cancel
            </Button>

            <Button
              variant="destructive"
              onClick={() => deleteId && handleDelete(deleteId)}
              disabled={deleting}
              className="flex-1"
            >
              {deleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}