"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2, FolderUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useLazyGetPickerTokenQuery,
  useDeliverBookingMutation,
} from "@/app/redux/fetchers/googleDrive/googleDriveApi";
import { openFolderPicker, type PickedFolder } from "@/lib/googlePicker";

export default function DeliverButton({
  bookingId,
  delivered,
  onDelivered,
}: {
  bookingId: string;
  delivered?: boolean;
  onDelivered?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [picking, setPicking] = useState(false);
  const [folder, setFolder] = useState<PickedFolder | null>(null);
  const [printLimit, setPrintLimit] = useState<string>("0");
  const [getToken] = useLazyGetPickerTokenQuery();
  const [deliver, { isLoading: saving }] = useDeliverBookingMutation();

  const openDialog = () => {
    setFolder(null);
    setPrintLimit("0");
    setOpen(true);
  };

  const pickFolder = async () => {
    setPicking(true);
    setOpen(false); // hide modal so Picker is unobstructed
    try {
      const tok = await getToken().unwrap();
      const f = await openFolderPicker({
        accessToken: tok.data.accessToken,
        apiKey: tok.data.apiKey,
        appId: tok.data.appId,
      });
      if (f) setFolder(f);
    } catch (e: any) {
      toast.error(e?.data?.message || e?.message || "Picker failed");
    } finally {
      setPicking(false);
      setOpen(true); // restore modal w/ preserved state
    }
  };

  const onSave = async () => {
    if (!folder) {
      toast.error("Pick a folder first");
      return;
    }
    const n = parseInt(printLimit, 10);
    const limit = Number.isFinite(n) && n >= 0 ? n : 0;
    try {
      await deliver({
        id: bookingId,
        folderId: folder.id,
        folderName: folder.name,
        printLimit: limit,
      } as any).unwrap();
      toast.success(`Delivered: ${folder.name}`);
      setOpen(false);
      onDelivered?.();
    } catch (e: any) {
      toast.error(e?.data?.message || e?.message || "Deliver failed");
    }
  };

  return (
    <>
      <Button
        size="sm"
        variant={delivered ? "outline" : "default"}
        onClick={openDialog}
      >
        <FolderUp className="w-4 h-4 mr-2" />
        {delivered ? "Re-deliver" : "Deliver"}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Deliver booking</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label className="text-xs uppercase tracking-wide text-muted-foreground">
                Drive folder
              </Label>
              <div className="mt-1 flex items-stretch gap-2">
                <div className="flex-1 min-w-0 h-10 flex items-center rounded-md border bg-muted/40 px-3 text-sm truncate">
                  {folder ? folder.name : "No folder picked"}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="h-10 shrink-0"
                  onClick={pickFolder}
                  disabled={picking}
                >
                  {picking ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : folder ? (
                    "Change"
                  ) : (
                    "Pick"
                  )}
                </Button>
              </div>
            </div>
            <div>
              <Label htmlFor="print-limit" className="text-xs uppercase tracking-wide text-muted-foreground">
                Photos customer can request for print
              </Label>
              <Input
                id="print-limit"
                type="number"
                min={0}
                value={printLimit}
                onChange={(e) => setPrintLimit(e.target.value)}
                placeholder="0"
                className="mt-1"
              />
              <p className="text-[10px] text-muted-foreground mt-1">
                0 = print not available. Customer selects up to this many.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={onSave} disabled={!folder || saving}>
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Save delivery
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
