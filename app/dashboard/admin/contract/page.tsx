"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Loader2,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Save,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useGetContractTemplateQuery,
  useUpdateContractTemplateMutation,
  type Clause,
} from "@/app/redux/fetchers/contract/contractApi";

export default function ContractTemplatePage() {
  const { data, isLoading } = useGetContractTemplateQuery();
  const [save, { isLoading: saving }] = useUpdateContractTemplateMutation();

  const [title, setTitle] = useState("");
  const [intro, setIntro] = useState("");
  const [clauses, setClauses] = useState<Clause[]>([]);

  useEffect(() => {
    if (data?.data) {
      setTitle(data.data.title || "");
      setIntro(data.data.intro || "");
      setClauses(data.data.clauses || []);
    }
  }, [data]);

  const addClause = () =>
    setClauses((c) => [...c, { title: "", body: "" }]);
  const removeClause = (i: number) =>
    setClauses((c) => c.filter((_, idx) => idx !== i));
  const updateClause = (i: number, patch: Partial<Clause>) =>
    setClauses((c) => c.map((cl, idx) => (idx === i ? { ...cl, ...patch } : cl)));
  const move = (i: number, dir: -1 | 1) => {
    setClauses((c) => {
      const next = [...c];
      const j = i + dir;
      if (j < 0 || j >= next.length) return c;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };

  const onSave = async () => {
    if (!title.trim()) {
      toast.error("Title required");
      return;
    }
    const cleanClauses = clauses
      .filter((c) => c.title.trim() || c.body.trim())
      .map((c) => ({ title: c.title.trim(), body: c.body.trim() }));
    try {
      await save({ title, intro, clauses: cleanClauses }).unwrap();
      toast.success("Contract template saved");
    } catch (e: any) {
      toast.error(e?.data?.message || "Save failed");
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Contract template</h1>
        <p className="text-sm text-muted-foreground">
          Edit the agreement shown to every customer before they sign. Saved
          changes apply to all new signatures. Existing signed contracts keep
          their original snapshot.
        </p>
      </div>

      <div className="rounded-lg border bg-card p-4 space-y-4">
        <div>
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Service Agreement"
          />
        </div>
        <div>
          <Label htmlFor="intro">Intro paragraph (optional)</Label>
          <textarea
            id="intro"
            rows={3}
            value={intro}
            onChange={(e) => setIntro(e.target.value)}
            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            placeholder="This Service Agreement is made between..."
          />
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Clauses</h2>
          <Button size="sm" onClick={addClause}>
            <Plus className="w-4 h-4 mr-1" /> Add clause
          </Button>
        </div>

        {clauses.length === 0 ? (
          <div className="rounded-lg border p-8 text-center text-muted-foreground text-sm">
            No clauses yet. Add the first one.
          </div>
        ) : (
          clauses.map((c, i) => (
            <div
              key={i}
              className="rounded-lg border bg-card p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Clause {i + 1}
                </span>
                <div className="flex gap-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => move(i, -1)}
                    disabled={i === 0}
                  >
                    <ChevronUp className="w-4 h-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => move(i, 1)}
                    disabled={i === clauses.length - 1}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="text-red-500"
                    onClick={() => removeClause(i)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <Input
                value={c.title}
                onChange={(e) =>
                  updateClause(i, { title: e.target.value })
                }
                placeholder="Clause title (e.g. Cancellation policy)"
              />
              <textarea
                rows={4}
                value={c.body}
                onChange={(e) =>
                  updateClause(i, { body: e.target.value })
                }
                placeholder="Clause body text…"
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              />
            </div>
          ))
        )}
      </div>

      <div className="sticky bottom-2 z-10">
        <Button onClick={onSave} disabled={saving} className="w-full">
          {saving ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          Save template
        </Button>
      </div>
    </div>
  );
}
