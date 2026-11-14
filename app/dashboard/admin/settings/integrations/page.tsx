"use client";

import { useEffect } from "react";
import { Loader2, CheckCircle2, XCircle, LogOut } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  useGetDriveStatusQuery,
  useLazyGetConnectUrlQuery,
  useDisconnectDriveMutation,
} from "@/app/redux/fetchers/googleDrive/googleDriveApi";

export default function IntegrationsPage() {
  const { data, isLoading, refetch } = useGetDriveStatusQuery();
  const [getConnectUrl, { isFetching: connecting }] =
    useLazyGetConnectUrlQuery();
  const [disconnect, { isLoading: disconnecting }] =
    useDisconnectDriveMutation();

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    if (sp.get("google") === "connected") {
      toast.success("Google Drive connected");
      refetch();
      window.history.replaceState({}, "", window.location.pathname);
    } else if (sp.get("google") === "error") {
      toast.error(sp.get("message") || "Drive connect failed");
    }
  }, [refetch]);

  const status = data?.data;

  const onConnect = async () => {
    try {
      const res = await getConnectUrl().unwrap();
      window.location.href = res.data.url;
    } catch {
      toast.error("Failed to start OAuth");
    }
  };

  const onDisconnect = async () => {
    if (!confirm("Disconnect Google Drive?")) return;
    try {
      await disconnect().unwrap();
      toast.success("Disconnected");
      refetch();
    } catch {
      toast.error("Failed to disconnect");
    }
  };

  return (
    <div className="mx-auto max-w-3xl p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Integrations</h1>
        <p className="text-sm text-muted-foreground">
          Connect Google Drive so you can deliver photos & videos to customers.
        </p>
      </div>

      <div className="rounded-lg border p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-semibold flex items-center gap-2">
              Google Drive
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : status?.connected ? (
                <CheckCircle2 className="w-4 h-4 text-green-600" />
              ) : (
                <XCircle className="w-4 h-4 text-red-500" />
              )}
            </div>
            <div className="text-sm text-muted-foreground">
              {status?.connected
                ? `Connected as ${status.email}`
                : "Not connected"}
            </div>
          </div>
          <div className="flex gap-2">
            {status?.connected ? (
              <Button
                variant="outline"
                onClick={onDisconnect}
                disabled={disconnecting}
              >
                {disconnecting ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <LogOut className="w-4 h-4 mr-2" />
                )}
                Disconnect
              </Button>
            ) : (
              <Button onClick={onConnect} disabled={connecting}>
                {connecting ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : null}
                Connect Google Drive
              </Button>
            )}
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          You will be redirected to Google to authorize read-only access to your
          Drive. Tokens are stored encrypted.
        </p>
      </div>
    </div>
  );
}
