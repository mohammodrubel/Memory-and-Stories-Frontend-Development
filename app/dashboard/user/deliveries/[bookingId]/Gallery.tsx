"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Download,
  Play,
  X,
  ImageIcon,
  FileVideo,
  File,
  Folder,
  ChevronRight,
  Loader2,
  Printer,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  useGetDeliveryQuery,
  type DeliveryFile,
} from "@/app/redux/fetchers/delivery/deliveryApi";
import {
  useInitPrintRequestMutation,
  useUpdateSelectionsMutation,
} from "@/app/redux/fetchers/printRequest/printRequestApi";
import { useSelector } from "react-redux";
import type { RootState } from "@/app/redux/store";
import { API_URL } from "@/lib/apiBase";

const FOLDER_MIME = "application/vnd.google-apps.folder";

function isImage(mime: string) {
  return mime.startsWith("image/");
}
function isVideo(mime: string) {
  return mime.startsWith("video/");
}
function isFolder(mime: string) {
  return mime === FOLDER_MIME;
}
function fmtSize(n?: string | null) {
  if (!n) return "";
  const b = Number(n);
  if (!b) return "";
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  if (b < 1024 * 1024 * 1024) return `${(b / 1024 / 1024).toFixed(1)} MB`;
  return `${(b / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

type Crumb = { id?: string; name: string };

export default function Gallery({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const sp = useSearchParams();
  const printsParam = sp?.get("prints");

  const [path, setPath] = useState<Crumb[]>([]);
  const currentFolderId = path[path.length - 1]?.id;

  const { data, isLoading, error, isFetching, refetch } = useGetDeliveryQuery({
    bookingId,
    folderId: currentFolderId,
  });
  const token = useSelector((s: RootState) => s.auth?.token);
  const [preview, setPreview] = useState<DeliveryFile | null>(null);

  const [initPR] = useInitPrintRequestMutation();
  const [updateSel] = useUpdateSelectionsMutation();
  const [selectMode, setSelectMode] = useState(false);
  const [localSelected, setLocalSelected] = useState<Set<string>>(new Set());

  const active = data?.data?.activePrintRequest;
  const printLimit = data?.data?.booking?.printLimit || 0;

  // Sync local selected from server when entering select mode
  useEffect(() => {
    if (printsParam && active && active.id === printsParam) {
      setSelectMode(true);
      setLocalSelected(new Set(active.selectedFileIds));
    } else {
      setSelectMode(false);
    }
  }, [printsParam, active]);

  // Public Drive URLs — no token, no expiry, served from Drive CDN
  // lh3 returns raw image bytes; uc?export=view returns HTML viewer (won't render in <img>)
  const fileUrl = useMemo(
    () => (fid: string) => `https://lh3.googleusercontent.com/d/${fid}=w1920`,
    [],
  );
  const downloadUrl = useMemo(
    () => (fid: string) =>
      `https://drive.google.com/uc?export=download&id=${fid}`,
    [],
  );
  const thumbUrl = useMemo(
    () => (fid: string) =>
      `https://lh3.googleusercontent.com/d/${fid}=w400`,
    [],
  );

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }
  if (error) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-6 text-sm text-destructive">
        Could not load delivery.
      </div>
    );
  }

  const files = data?.data?.files || [];
  const booking = data?.data?.booking;
  const rootName = booking?.folderName || "Delivery";
  const maxPhotos = active?.maxPhotos || printLimit;
  const remaining = maxPhotos - localSelected.size;

  const openFolder = (f: DeliveryFile) => {
    setPath((p) => [...p, { id: f.id, name: f.name }]);
  };
  const goRoot = () => setPath([]);
  const goTo = (idx: number) => setPath((p) => p.slice(0, idx + 1));

  const startPrintRequest = async () => {
    try {
      const r: any = await initPR({ bookingId }).unwrap();
      const id = r?.data?.id;
      if (id) {
        router.push(`/dashboard/user/deliveries/${bookingId}?prints=${id}`);
        refetch();
      }
    } catch (e: any) {
      toast.error(e?.data?.message || e?.message || "Could not start");
    }
  };

  const toggleSelect = async (f: DeliveryFile) => {
    if (!active) return;
    const wasSelected = localSelected.has(f.id);
    if (wasSelected) {
      // optimistic remove
      const next = new Set(localSelected);
      next.delete(f.id);
      setLocalSelected(next);
      try {
        await updateSel({ id: active.id, remove: [f.id] }).unwrap();
      } catch (e: any) {
        setLocalSelected(localSelected);
        toast.error(e?.data?.message || "Could not remove");
      }
    } else {
      if (localSelected.size >= maxPhotos) {
        toast.error(`Limit ${maxPhotos} photos`);
        return;
      }
      const next = new Set(localSelected);
      next.add(f.id);
      setLocalSelected(next);
      try {
        await updateSel({
          id: active.id,
          add: [{ fileId: f.id, fileName: f.name }],
        }).unwrap();
      } catch (e: any) {
        setLocalSelected(localSelected);
        toast.error(e?.data?.message || "Could not add");
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">{rootName}</h1>
          <p className="text-sm text-muted-foreground">
            delivered{" "}
            {booking?.deliveredAt
              ? new Date(booking.deliveredAt).toLocaleString("en-GB")
              : ""}
          </p>
        </div>

        <div className="flex gap-2">
          {!selectMode && printLimit > 0 && !active && (
            <Button onClick={startPrintRequest}>
              <Printer className="w-4 h-4 mr-2" />
              Request prints ({printLimit} max)
            </Button>
          )}
          {!selectMode && active && (
            <Button
              onClick={() =>
                router.push(
                  `/dashboard/user/deliveries/${bookingId}?prints=${active.id}`,
                )
              }
            >
              <Printer className="w-4 h-4 mr-2" />
              Edit print selection
            </Button>
          )}
          {selectMode && (
            <Button
              onClick={() =>
                router.push(`/dashboard/user/prints/${active!.id}`)
              }
            >
              Review & confirm ({localSelected.size}/{maxPhotos})
            </Button>
          )}
        </div>
      </div>

      {selectMode && (
        <div className="rounded-md border bg-blue-50 dark:bg-blue-950/20 p-3 text-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <strong>Selection mode</strong> · pick up to {maxPhotos} photos ·{" "}
              {localSelected.size} selected · {remaining} remaining
            </div>
            <button
              onClick={() =>
                router.push(`/dashboard/user/deliveries/${bookingId}`)
              }
              className="text-xs text-muted-foreground hover:underline"
            >
              Exit
            </button>
          </div>
        </div>
      )}

      {/* Breadcrumbs */}
      <div className="flex items-center gap-1 text-sm flex-wrap">
        <button
          onClick={goRoot}
          className={`hover:underline ${path.length === 0 ? "font-semibold" : "text-blue-600"}`}
        >
          {rootName}
        </button>
        {path.map((c, i) => (
          <span key={`${i}-${c.id || ""}`} className="flex items-center gap-1">
            <ChevronRight className="w-3 h-3 text-muted-foreground" />
            <button
              onClick={() => goTo(i)}
              className={`hover:underline ${i === path.length - 1 ? "font-semibold" : "text-blue-600"}`}
            >
              {c.name}
            </button>
          </span>
        ))}
        {isFetching && (
          <Loader2 className="w-3 h-3 animate-spin text-muted-foreground ml-2" />
        )}
      </div>

      {files.length === 0 ? (
        <div className="rounded-lg border p-12 text-center text-muted-foreground">
          <ImageIcon className="w-10 h-10 mx-auto mb-2 opacity-50" />
          Folder is empty.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {files.map((f) => {
            const folder = isFolder(f.mimeType);
            const img = isImage(f.mimeType);
            const vid = isVideo(f.mimeType);
            const selected = localSelected.has(f.id);
            return (
              <div
                key={f.id}
                className={`group relative rounded-lg overflow-hidden border bg-muted aspect-square ${
                  selectMode && selected
                    ? "ring-2 ring-blue-500 ring-offset-2"
                    : ""
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (folder) return openFolder(f);
                    if (selectMode && img) return toggleSelect(f);
                    if (img || vid) return setPreview(f);
                  }}
                  className="absolute inset-0 w-full h-full"
                >
                  {folder ? (
                    <div className="flex flex-col items-center justify-center w-full h-full bg-gradient-to-br from-blue-500/10 to-blue-600/20 hover:from-blue-500/20 hover:to-blue-600/30 transition">
                      <Folder className="w-12 h-12 text-blue-600 fill-blue-500/30" />
                      <span className="mt-2 text-xs font-medium px-2 text-center truncate w-full">
                        {f.name}
                      </span>
                    </div>
                  ) : img || vid ? (
                    <img
                      src={thumbUrl(f.id)}
                      alt={f.name}
                      className={`w-full h-full object-cover ${
                        selectMode && !img ? "opacity-40" : ""
                      }`}
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center w-full h-full text-muted-foreground p-3">
                      <File className="w-8 h-8 mb-1" />
                      <span className="text-[10px] text-center truncate w-full">
                        {f.name}
                      </span>
                    </div>
                  )}
                  {vid && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                      <Play className="w-10 h-10 text-white drop-shadow" />
                    </div>
                  )}
                </button>

                {selectMode && img && (
                  <div
                    className={`absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center border-2 pointer-events-none ${
                      selected
                        ? "bg-blue-600 border-blue-600 text-white"
                        : "bg-white/70 border-white"
                    }`}
                  >
                    {selected && <Check className="w-3.5 h-3.5" />}
                  </div>
                )}

                {!selectMode && !folder && (
                  <div className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[10px] p-1.5 flex items-center justify-between gap-1 opacity-0 group-hover:opacity-100 transition">
                    <span className="truncate">{f.name}</span>
                    <a
                      href={downloadUrl(f.id)}
                      className="flex-shrink-0 hover:text-blue-300"
                      title="Download"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {preview && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setPreview(null)}
        >
          <button
            type="button"
            onClick={() => setPreview(null)}
            className="absolute top-4 right-4 text-white p-2 rounded-full bg-white/10 hover:bg-white/20"
          >
            <X className="w-5 h-5" />
          </button>
          <a
            href={downloadUrl(preview.id)}
            onClick={(e) => e.stopPropagation()}
            className="absolute top-4 left-4 text-white p-2 rounded-full bg-white/10 hover:bg-white/20"
            title="Download"
          >
            <Download className="w-5 h-5" />
          </a>
          <div
            className="max-w-6xl max-h-[90vh] w-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {isImage(preview.mimeType) ? (
              <img
                src={fileUrl(preview.id)}
                alt={preview.name}
                className="max-w-full max-h-[90vh] object-contain"
              />
            ) : isVideo(preview.mimeType) ? (
              <div className="flex flex-col items-center gap-4 text-white text-center">
                <FileVideo className="w-16 h-16" />
                <p className="text-lg font-semibold">{preview.name}</p>
                <p className="text-xs opacity-60">{fmtSize(preview.size)}</p>
                <div className="flex gap-2">
                  <a
                    href={`https://drive.google.com/file/d/${preview.id}/view`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-md bg-white text-black px-4 py-2 text-sm font-medium hover:bg-gray-200"
                  >
                    <Play className="w-4 h-4" /> Play in Drive
                  </a>
                  <a
                    href={downloadUrl(preview.id)}
                    className="inline-flex items-center gap-2 rounded-md border border-white px-4 py-2 text-sm font-medium hover:bg-white/10"
                  >
                    <Download className="w-4 h-4" /> Download
                  </a>
                </div>
              </div>
            ) : (
              <div className="text-white text-center">
                <FileVideo className="w-12 h-12 mx-auto mb-2" />
                <p>{preview.name}</p>
                <p className="text-xs opacity-60">{fmtSize(preview.size)}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
