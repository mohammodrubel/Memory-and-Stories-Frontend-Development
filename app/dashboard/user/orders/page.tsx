"use client";

import { useGetMyOrdersQuery } from "@/app/redux/fetchers/orders/ordersApi";
import { ShoppingBag, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

type Order = {
  id: string;
  total: number;
  status: "PENDING" | "PAID" | "CANCELLED";
  createdAt: string;
  items?: unknown[];
};

const statusClass = (status: string) => {
  switch (status) {
    case "PAID":
      return "bg-green-500/20 text-green-500";
    case "PENDING":
      return "bg-yellow-500/20 text-yellow-500";
    case "CANCELLED":
      return "bg-destructive/20 text-destructive";
    default:
      return "bg-muted text-muted-foreground";
  }
};

const formatCurrency = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

export default function DashboardOrders() {
  const { data, isLoading, isError, refetch } = useGetMyOrdersQuery(undefined);
  const orders: Order[] = data?.data || [];

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl sm:text-3xl font-bold">My Orders</h1>

      {isLoading ? (
        <div className="glass-card flex items-center justify-center gap-2 p-8 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading orders…
        </div>
      ) : isError ? (
        <div className="glass-card p-8 text-center">
          <AlertCircle className="mx-auto mb-2 h-8 w-8 text-destructive" />
          <p className="text-sm text-destructive">Could not load your orders.</p>
          <Button onClick={() => refetch()} variant="outline" className="mt-3">Retry</Button>
        </div>
      ) : orders.length === 0 ? (
        <div className="glass-card p-8 text-center">
          <ShoppingBag size={48} className="mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">No orders yet</p>
          <p className="mt-2 text-sm text-muted-foreground">Browse our products to place an order.</p>
        </div>
      ) : (
        <>
          {/* Mobile cards */}
          <div className="grid gap-3 md:hidden">
            {orders.map((order) => (
              <div key={order.id} className="glass-card space-y-2 p-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-primary">{order.id.slice(0, 8)}</span>
                  <span className={`rounded-full px-3 py-0.5 text-xs font-medium ${statusClass(order.status)}`}>
                    {order.status}
                  </span>
                </div>
                <div className="text-sm text-muted-foreground">
                  {new Date(order.createdAt).toLocaleDateString()} • {order.items?.length || 0} items
                </div>
                <div className="text-base font-semibold">{formatCurrency(order.total)}</div>
              </div>
            ))}
          </div>

          {/* Desktop table */}
          <div className="glass-card hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    {["Order ID", "Date", "Items", "Status", "Total"].map((h) => (
                      <th key={h} className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id} className="border-b border-border/50 transition-colors hover:bg-secondary/20">
                      <td className="px-6 py-4 font-mono text-sm text-primary">{order.id.slice(0, 8)}</td>
                      <td className="px-6 py-4 text-sm">{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td className="px-6 py-4 text-sm">{order.items?.length || 0} items</td>
                      <td className="px-6 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusClass(order.status)}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold">{formatCurrency(order.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
