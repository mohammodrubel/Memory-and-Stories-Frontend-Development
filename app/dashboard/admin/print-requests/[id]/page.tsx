"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { useSelector } from "react-redux";
import Link from "next/link";
import {
  ArrowLeft,
  Loader2,
  Copy,
  FolderOpen,
  FileText,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { RootState } from "@/app/redux/store";
import { API_URL } from "@/lib/apiBase";
import {
  useGetPrintRequestQuery,
  type PrintSelection,
} from "@/app/redux/fetchers/printRequest/printRequestApi";

const BATCH_SIZE = 50;

const driveFileUrl = (id: string) =>
  `https://drive.google.com/file/d/${id}/view`;
const driveFolderUrl = (id: string) =>
  `https://drive.google.com/drive/folders/${id}`;

function copyToClipboard(text: string, label: string) {
  if (typeof navigator === "undefined" || !navigator.clipboard) {
    toast.error("Clipboard unavailable");
    return;
  }
  navigator.clipboard.writeText(text).then(
    () => toast.success(`Copied: ${label}`),
    () => toast.error("Copy failed"),
  );
}

function batchList(items: PrintSelection[]): PrintSelection[][] {
  const out: PrintSelection[][] = [];
  for (let i = 0; i < items.length; i += BATCH_SIZE) {
    out.push(items.slice(i, i + BATCH_SIZE));
  }
  return out;
}

export default function AdminPrintRequestDetail() {
  const params = useParams<{ id: string }>();
  const id = params?.id as string;
  const { data, isLoading } = useGetPrintRequestQuery(id, { skip: !id });
  const token = useSelector((s: RootState) => s.auth?.token);
  const [listOpen, setListOpen] = useState(false);

  const r = data?.data;

  const grouped = useMemo(() => {
    if (!r) return [] as { folder: string; items: PrintSelection[] }[];
    const map = new Map<string, PrintSelection[]>();
    for (const s of r.selections) {
      const key = s.parentFolderName || "Root";
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(s);
    }
    return Array.from(map.entries()).map(([folder, items]) => ({
      folder,
      items,
    }));
  }, [r]);

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }
  if (!r) return <div className="p-6 text-muted-foreground">Not found</div>;

  const thumb = (fileId: string) =>
    `https://lh3.googleusercontent.com/d/${fileId}=w400`;
  const full = (fileId: string) =>
    `https://drive.google.com/uc?export=view&id=${fileId}`;

  const allNames = r.selections.map((s) => s.fileName).join("\n");

  return (
    <div className="mx-auto max-w-5xl p-6 space-y-6">
      <Link
        href="/dashboard/admin/print-requests"
        className="inline-flex items-center gap-1 text-sm text-blue-600"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </Link>

      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">
            {r.user?.name}'s print request
          </h1>
          <p className="text-sm text-muted-foreground">
            {r.booking?.service?.title || "Booking"} ·{" "}
            {r.selections.length} / {r.maxPhotos} photos · {r.status}
          </p>
        </div>
        <Button onClick={() => setListOpen(true)} variant="outline">
          <FileText className="w-4 h-4 mr-2" />
          File names ({r.selections.length})
        </Button>
      </div>

      {r.selections.length === 0 ? (
        <div className="rounded-lg border p-12 text-center text-muted-foreground">
          No selections yet.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {r.selections.map((s) => (
            <div
              key={s.id}
              className="group relative rounded-lg overflow-hidden border bg-muted aspect-square"
              title={s.fileName}
            >
              <a
                href={full(s.fileId)}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full h-full"
              >
                <img
                  src={thumb(s.fileId)}
                  alt={s.fileName}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </a>
              <a
                href={driveFileUrl(s.fileId)}
                target="_blank"
                rel="noopener noreferrer"
                title="Open in Google Drive"
                className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-md bg-black/70 px-2 py-1 text-[10px] text-white opacity-0 group-hover:opacity-100 transition hover:bg-black"
              >
                <ExternalLink className="w-3 h-3" />
                Drive
              </a>
              <div className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[10px] px-2 py-1 truncate opacity-0 group-hover:opacity-100 transition">
                {s.fileName}
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={listOpen} onOpenChange={setListOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-hidden flex flex-col !bg-neutral-900 border-2 border-neutral-700 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="pr-10">
              Selected photos ({r.selections.length})
            </DialogTitle>
            <div className="pt-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(allNames, "All filenames")}
              >
                <Copy className="w-3.5 h-3.5 mr-1.5" /> Copy all
              </Button>
            </div>
          </DialogHeader>
          <div className="overflow-y-auto -mx-6 px-6 space-y-4 pb-2">
            {grouped.map(({ folder, items }) => {
              const batches = batchList(items);
              const folderText = items.map((i) => i.fileName).join("\n");
              const parentId = items[0]?.parentFolderId;
              return (
                <div key={folder} className="space-y-2">
                  <div className="flex items-center justify-between gap-2 sticky top-0 bg-neutral-900 py-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <FolderOpen className="w-4 h-4 text-blue-600 flex-shrink-0" />
                      <span className="font-semibold text-sm truncate">
                        {folder} ({items.length} photos)
                      </span>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      {parentId && (
                        <a
                          href={driveFolderUrl(parentId)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs hover:bg-muted"
                          title="Open folder in Google Drive"
                        >
                          <ExternalLink className="w-3 h-3" /> Drive
                        </a>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(folderText, folder)}
                      >
                        <Copy className="w-3.5 h-3.5 mr-1.5" /> Copy folder
                      </Button>
                    </div>
                  </div>
                  {batches.map((batch, bIdx) => {
                    const start = bIdx * BATCH_SIZE + 1;
                    const end = start + batch.length - 1;
                    const batchText = batch
                      .map((i) => i.fileName)
                      .join("\n");
                    return (
                      <div
                        key={bIdx}
                        className="rounded-md border bg-muted/30"
                      >
                        <div className="flex items-center justify-between gap-2 border-b bg-blue-50 dark:bg-blue-950/30 px-3 py-1.5">
                          <span className="text-xs font-medium text-blue-700 dark:text-blue-300">
                            Batch {bIdx + 1} — Photos {start} to {end}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              copyToClipboard(batchText, `Batch ${bIdx + 1}`)
                            }
                            className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs hover:bg-blue-100 dark:hover:bg-blue-900/50"
                          >
                            <Copy className="w-3 h-3" /> Copy batch
                          </button>
                        </div>
                        <ul className="px-3 py-2 text-xs font-mono space-y-0.5 max-h-60 overflow-y-auto">
                          {batch.map((s) => (
                            <li
                              key={s.id}
                              className="flex items-center justify-between gap-2 group/file"
                              title={s.fileName}
                            >
                              <span className="truncate">{s.fileName}</span>
                              <a
                                href={driveFileUrl(s.fileId)}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Open in Google Drive"
                                className="opacity-0 group-hover/file:opacity-100 transition flex-shrink-0 text-blue-600 hover:text-blue-800"
                              >
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
