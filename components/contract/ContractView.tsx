"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { Loader2, FileSignature, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import SignaturePad, {
  type SignaturePadHandle,
} from "./SignaturePad";
import {
  useGetContractTemplateQuery,
  useGetBookingContractQuery,
  useSignBookingContractMutation,
  type Clause,
} from "@/app/redux/fetchers/contract/contractApi";

export default function ContractView({
  bookingId,
  defaultName,
}: {
  bookingId: string;
  defaultName?: string;
}) {
  const { data: signedResp, isLoading: loadingSigned } =
    useGetBookingContractQuery(bookingId);
  const { data: tplResp, isLoading: loadingTpl } =
    useGetContractTemplateQuery();
  const [sign, { isLoading: signing }] = useSignBookingContractMutation();
  const padRef = useRef<SignaturePadHandle | null>(null);
  const [name, setName] = useState(defaultName || "");
  const [agreed, setAgreed] = useState(false);

  if (loadingSigned || loadingTpl) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const signed = signedResp?.data;
  const tpl = tplResp?.data;

  if (signed) {
    return (
      <div className="rounded-xl border bg-card p-5 space-y-4">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              <h3 className="text-lg font-bold">{signed.snapshotTitle}</h3>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Signed by{" "}
              <strong className="text-foreground">{signed.signatoryName}</strong>{" "}
              on {new Date(signed.signedAt).toLocaleString("en-GB")}
            </p>
          </div>
        </div>

        {signed.snapshotIntro && (
          <p className="text-sm whitespace-pre-line">{signed.snapshotIntro}</p>
        )}
        <div className="space-y-3">
          {signed.snapshotClauses.map((c: Clause, i: number) => (
            <div key={i}>
              <h4 className="text-sm font-bold">
                {i + 1}. {c.title}
              </h4>
              <p className="text-sm whitespace-pre-line text-muted-foreground">
                {c.body}
              </p>
            </div>
          ))}
        </div>

        <div className="border-t pt-4">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1">
            Signature
          </div>
          <div className="inline-block rounded-lg border bg-black/30 p-2">
            <img
              src={signed.signatureDataUrl}
              alt="signature"
              className="max-h-32"
            />
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            — {signed.signatoryName}
          </div>
        </div>
      </div>
    );
  }

  // Not signed yet
  if (!tpl) return null;

  const onClear = () => padRef.current?.clear();
  const onSubmit = async () => {
    if (!name.trim()) {
      toast.error("Type your full name");
      return;
    }
    if (!agreed) {
      toast.error("Tick the agreement box");
      return;
    }
    if (padRef.current?.isEmpty()) {
      toast.error("Draw your signature");
      return;
    }
    const dataUrl = padRef.current?.toDataURL() || "";
    try {
      await sign({
        bookingId,
        signatoryName: name.trim(),
        signatureDataUrl: dataUrl,
      }).unwrap();
      toast.success("Contract signed");
    } catch (e: any) {
      toast.error(e?.data?.message || "Failed to sign");
    }
  };

  return (
    <div className="rounded-xl border bg-card p-5 space-y-4">
      <div className="flex items-center gap-2">
        <FileSignature className="w-5 h-5 text-primary" />
        <h3 className="text-lg font-bold">{tpl.title}</h3>
      </div>
      {tpl.intro && (
        <p className="text-sm whitespace-pre-line">{tpl.intro}</p>
      )}
      <div className="space-y-3">
        {tpl.clauses.map((c, i) => (
          <div key={i}>
            <h4 className="text-sm font-bold">
              {i + 1}. {c.title}
            </h4>
            <p className="text-sm whitespace-pre-line text-muted-foreground">
              {c.body}
            </p>
          </div>
        ))}
      </div>

      <div className="border-t pt-4 space-y-3">
        <div>
          <Label htmlFor="sig-name">Full name *</Label>
          <Input
            id="sig-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your legal name"
          />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1">
            <Label>Signature *</Label>
            <button
              type="button"
              onClick={onClear}
              className="text-xs text-blue-600 hover:underline"
            >
              Clear
            </button>
          </div>
          <SignaturePad ref={padRef} height={180} />
          <p className="text-[10px] text-muted-foreground mt-1">
            Use mouse or touch. Draw in the box above.
          </p>
        </div>
        <label className="flex items-start gap-2 text-sm cursor-pointer select-none">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-1 accent-orange-500 w-4 h-4"
          />
          <span>
            I have read and agree to the terms above. My electronic signature
            has the same legal effect as a hand-written one.
          </span>
        </label>
        <Button onClick={onSubmit} disabled={signing} className="w-full">
          {signing && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Sign contract
        </Button>
      </div>
    </div>
  );
}
