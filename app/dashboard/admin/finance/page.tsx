"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Loader2,
  TrendingUp,
  TrendingDown,
  Wallet,
  Percent,
  Bell,
  X,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  Line,
  ComposedChart,
} from "recharts";
import {
  useGetFinanceSummaryQuery,
  useGetFinanceTimeseriesQuery,
  useGetFinanceDraftsQuery,
  useConfirmFinanceDraftsMutation,
} from "@/app/redux/fetchers/finance/financeApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Preset = "thisMonth" | "lastMonth" | "thisYear" | "lastYear" | "custom";

const fmt = (d: Date) => d.toISOString().slice(0, 10);

const presetRange = (p: Preset): { from: string; to: string } => {
  const now = new Date();
  switch (p) {
    case "thisMonth":
      return {
        from: fmt(new Date(now.getFullYear(), now.getMonth(), 1)),
        to: fmt(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
      };
    case "lastMonth":
      return {
        from: fmt(new Date(now.getFullYear(), now.getMonth() - 1, 1)),
        to: fmt(new Date(now.getFullYear(), now.getMonth(), 0)),
      };
    case "thisYear":
      return {
        from: fmt(new Date(now.getFullYear(), 0, 1)),
        to: fmt(new Date(now.getFullYear(), 11, 31)),
      };
    case "lastYear":
      return {
        from: fmt(new Date(now.getFullYear() - 1, 0, 1)),
        to: fmt(new Date(now.getFullYear() - 1, 11, 31)),
      };
    default:
      return { from: "", to: "" };
  }
};

const moneyFmt = (n: number) => `৳${Math.round(n).toLocaleString()}`;

export default function AdminFinanceDashboard() {
  const [preset, setPreset] = useState<Preset>("thisMonth");
  const [from, setFrom] = useState(presetRange("thisMonth").from);
  const [to, setTo] = useState(presetRange("thisMonth").to);
  const [groupBy, setGroupBy] = useState<"day" | "month" | "year">("month");
  const [tab, setTab] = useState<"expense" | "income">("expense");

  const applyPreset = (p: Preset) => {
    setPreset(p);
    if (p !== "custom") {
      const r = presetRange(p);
      setFrom(r.from);
      setTo(r.to);
    }
  };

  const { data: summary, isLoading: sLoad } = useGetFinanceSummaryQuery({ from, to });
  const { data: series } = useGetFinanceTimeseriesQuery({ from, to, groupBy });

  const currentMonth = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`;
  const { data: drafts } = useGetFinanceDraftsQuery({ month: currentMonth });
  const [confirmDrafts, { isLoading: confirming }] = useConfirmFinanceDraftsMutation();

  const [draftOpen, setDraftOpen] = useState(false);
  const [draftItems, setDraftItems] = useState<
    Array<{ recurringExpenseId: string; label: string; amount: string; date: string }>
  >([]);

  const openDrafts = () => {
    const items =
      drafts?.data?.map((d) => ({
        recurringExpenseId: d.recurringExpenseId,
        label: d.label,
        amount: String(d.defaultAmount),
        date: d.suggestedDate.slice(0, 10),
      })) ?? [];
    setDraftItems(items);
    setDraftOpen(true);
  };

  const submitDrafts = async () => {
    try {
      await confirmDrafts({
        month: currentMonth,
        items: draftItems.map((i) => ({
          recurringExpenseId: i.recurringExpenseId,
          amount: Number(i.amount) || 0,
          date: i.date,
        })),
      }).unwrap();
      toast.success("Recurring expenses recorded");
      setDraftOpen(false);
    } catch (e) {
      toast.error((e as { data?: { message?: string } })?.data?.message || "Failed");
    }
  };

  const s = summary?.data;
  const chartData = useMemo(() => series?.data ?? [], [series]);
  const breakdown = useMemo(
    () => (tab === "expense" ? s?.byExpenseCategory ?? [] : s?.byIncomeCategory ?? []),
    [s, tab],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Finance</h1>
        <p className="text-sm text-muted-foreground">Studio P&amp;L — revenue, costs, profit, trends.</p>
      </div>

      {/* Filter bar */}
      <div className="rounded-xl border bg-card p-4 flex flex-wrap gap-3 items-end">
        <div>
          <Label>Range</Label>
          <select
            className="w-full md:w-44 rounded-md border bg-background px-3 py-2 text-sm"
            value={preset}
            onChange={(e) => applyPreset(e.target.value as Preset)}
          >
            <option value="thisMonth">This month</option>
            <option value="lastMonth">Last month</option>
            <option value="thisYear">This year</option>
            <option value="lastYear">Last year</option>
            <option value="custom">Custom</option>
          </select>
        </div>
        <div>
          <Label>From</Label>
          <Input
            type="date"
            value={from}
            onChange={(e) => {
              setFrom(e.target.value);
              setPreset("custom");
            }}
          />
        </div>
        <div>
          <Label>To</Label>
          <Input
            type="date"
            value={to}
            onChange={(e) => {
              setTo(e.target.value);
              setPreset("custom");
            }}
          />
        </div>
        <div>
          <Label>Group by</Label>
          <select
            className="w-full md:w-32 rounded-md border bg-background px-3 py-2 text-sm"
            value={groupBy}
            onChange={(e) => setGroupBy(e.target.value as "day" | "month" | "year")}
          >
            <option value="day">Day</option>
            <option value="month">Month</option>
            <option value="year">Year</option>
          </select>
        </div>
      </div>

      {/* Drafts banner */}
      {drafts?.data && drafts.data.length > 0 ? (
        <div className="rounded-xl border bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Bell className="size-5 text-amber-700 dark:text-amber-400" />
            <div>
              <div className="font-medium">{drafts.data.length} recurring expenses pending for {currentMonth}</div>
              <div className="text-xs text-muted-foreground">
                Review and confirm amounts to record them.
              </div>
            </div>
          </div>
          <Button onClick={openDrafts}>Review →</Button>
        </div>
      ) : null}

      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard
          icon={<TrendingUp className="size-5" />}
          label="Revenue"
          value={s ? moneyFmt(s.revenue.total) : "—"}
          tone="emerald"
        />
        <KpiCard
          icon={<TrendingDown className="size-5" />}
          label="Costs"
          value={s ? moneyFmt(s.costs.total) : "—"}
          tone="rose"
        />
        <KpiCard
          icon={<Wallet className="size-5" />}
          label="Profit"
          value={s ? moneyFmt(s.profit) : "—"}
          tone={s && s.profit >= 0 ? "emerald" : "rose"}
        />
        <KpiCard
          icon={<Percent className="size-5" />}
          label="Margin"
          value={s ? `${s.marginPct}%` : "—"}
          tone="indigo"
        />
      </div>

      {/* Chart */}
      <div className="rounded-xl border bg-card p-4">
        <div className="mb-3 text-sm font-medium text-muted-foreground">Revenue vs Costs (Profit line)</div>
        {sLoad ? (
          <div className="h-72 flex items-center justify-center text-muted-foreground">
            <Loader2 className="animate-spin size-5" />
          </div>
        ) : chartData.length === 0 ? (
          <div className="h-72 flex items-center justify-center text-muted-foreground">
            No data in range
          </div>
        ) : (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.08)" />
                <XAxis dataKey="period" />
                <YAxis />
                <Tooltip formatter={(v) => moneyFmt(Number(v))} />
                <Legend />
                <Bar dataKey="revenue" stackId="a" fill="#10b981" name="Revenue" />
                <Bar dataKey="costs" stackId="b" fill="#f43f5e" name="Costs" />
                <Line type="monotone" dataKey="profit" stroke="#6366f1" strokeWidth={2} name="Profit" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Breakdown */}
      <div className="rounded-xl border bg-card">
        <div className="flex gap-2 p-4 border-b">
          <Button size="sm" variant={tab === "expense" ? "default" : "outline"} onClick={() => setTab("expense")}>
            Expenses by category
          </Button>
          <Button size="sm" variant={tab === "income" ? "default" : "outline"} onClick={() => setTab("income")}>
            Income by category
          </Button>
        </div>
        {breakdown.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground text-sm">No data.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-xs uppercase tracking-wide">
                <tr>
                  <th className="px-4 py-3 text-left">Category</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3 text-right">%</th>
                  <th className="px-4 py-3 w-1/3">Share</th>
                </tr>
              </thead>
              <tbody>
                {breakdown.map((b) => (
                  <tr key={b.categoryId} className="border-t">
                    <td className="px-4 py-3 font-medium">{b.name}</td>
                    <td className="px-4 py-3 text-right">{moneyFmt(b.total)}</td>
                    <td className="px-4 py-3 text-right">{b.pct.toFixed(1)}%</td>
                    <td className="px-4 py-3">
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div
                          className={tab === "expense" ? "h-full bg-rose-500" : "h-full bg-emerald-500"}
                          style={{ width: `${Math.min(100, b.pct)}%` }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Drafts modal */}
      <Dialog open={draftOpen} onOpenChange={setDraftOpen}>
        <DialogContent className="sm:!max-w-4xl">
          <DialogHeader>
            <DialogTitle>Confirm recurring expenses — {currentMonth}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 max-h-[60vh] overflow-y-auto">
            {draftItems.length === 0 ? (
              <div className="text-center text-muted-foreground py-6">No drafts.</div>
            ) : (
              draftItems.map((item, idx) => (
                <div key={item.recurringExpenseId} className="grid grid-cols-12 gap-2 items-end">
                  <div className="col-span-5">
                    <Label className="text-xs">Label</Label>
                    <div className="px-3 py-2 rounded-md border bg-muted/40 text-sm truncate">
                      {item.label}
                    </div>
                  </div>
                  <div className="col-span-3">
                    <Label className="text-xs">Amount</Label>
                    <Input
                      type="number"
                      value={item.amount}
                      onChange={(e) =>
                        setDraftItems((items) =>
                          items.map((it, i) => (i === idx ? { ...it, amount: e.target.value } : it)),
                        )
                      }
                    />
                  </div>
                  <div className="col-span-3">
                    <Label className="text-xs">Date</Label>
                    <Input
                      type="date"
                      value={item.date}
                      onChange={(e) =>
                        setDraftItems((items) =>
                          items.map((it, i) => (i === idx ? { ...it, date: e.target.value } : it)),
                        )
                      }
                    />
                  </div>
                  <div className="col-span-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        setDraftItems((items) => items.filter((_, i) => i !== idx))
                      }
                    >
                      <X className="size-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <Button variant="outline" onClick={() => setDraftOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submitDrafts} disabled={confirming || draftItems.length === 0}>
              {confirming ? <Loader2 className="animate-spin size-4 mr-2" /> : null}
              Confirm all
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function KpiCard({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone: "emerald" | "rose" | "indigo";
}) {
  const toneClasses = {
    emerald: "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300",
    rose: "bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300",
    indigo: "bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300",
  }[tone];
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-muted-foreground">{label}</span>
        <div className={`p-2 rounded-lg ${toneClasses}`}>{icon}</div>
      </div>
      <div className="text-2xl font-semibold">{value}</div>
    </div>
  );
}
