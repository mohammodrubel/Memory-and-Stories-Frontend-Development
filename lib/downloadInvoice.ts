import { toast } from "sonner";
import { API_BASE } from "@/lib/apiBase";

export async function downloadInvoicePdf(
  invoiceId: string,
  invoiceNo: string,
  token: string | undefined,
) {
  if (!token) {
    toast.error("Not signed in.");
    return;
  }
  try {
    const res = await fetch(`${API_BASE}/api/payment/invoice/${invoiceId}/pdf`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || `HTTP ${res.status}`);
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `${invoiceNo}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();

    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  } catch (e: any) {
    toast.error(e?.message?.slice(0, 120) || "Download failed");
  }
}
