"use client";

import { useGetDashboardStatsQuery } from "@/app/redux/fetchers/overview/overviewApi";
import {
  Users,
  ShoppingCart,
  DollarSign,
  Calendar,
  Package,
  Camera,
  Tag,
  Image as ImageIcon,
} from "lucide-react";

const statCards = [
  { label: "Total Users", key: "totalUsers", icon: Users, color: "bg-blue-500" },
  { label: "Total Orders", key: "totalOrders", icon: ShoppingCart, color: "bg-purple-500" },
  { label: "Total Sales", key: "totalSales", icon: DollarSign, color: "bg-green-500", isCurrency: true },
  { label: "Bookings", key: "totalBookings", icon: Calendar, color: "bg-orange-500" },
  { label: "Services", key: "totalServices", icon: Camera, color: "bg-pink-500" },
  { label: "Packages", key: "totalPackages", icon: Package, color: "bg-cyan-500" },
  { label: "Products", key: "totalProducts", icon: Tag, color: "bg-yellow-500" },
  { label: "Portfolios", key: "totalPortfolios", icon: ImageIcon, color: "bg-indigo-500" },
];

export default function AdminOverviewPage() {
  const { data, isLoading } = useGetDashboardStatsQuery(undefined);

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(value || 0);

  const statusClass = (status: string) => {
    if (["PAID", "CONFIRMED"].includes(status))
      return "bg-green-500/20 text-green-400";
    if (status === "PENDING") return "bg-yellow-500/20 text-yellow-400";
    return "bg-red-500/20 text-red-400";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Admin Overview</h1>
        <p className="text-muted-foreground">
          High-level snapshot of the studio
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="glass-card p-6 animate-pulse">
              <div className="h-4 w-24 bg-muted rounded mb-4"></div>
              <div className="h-8 w-16 bg-muted rounded"></div>
            </div>
          ))}
        </div>
      ) : data ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map((stat) => (
              <div key={stat.key} className="glass-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm text-muted-foreground">
                    {stat.label}
                  </span>
                  <div
                    className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center`}
                  >
                    <stat.icon size={18} className="text-white" />
                  </div>
                </div>
                <div className="text-2xl font-bold">
                  {stat.isCurrency
                    ? formatCurrency(data[stat.key] as number)
                    : (data[stat.key] ?? 0).toLocaleString()}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold mb-4">Recent Orders</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider pb-3">
                        Order
                      </th>
                      <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider pb-3">
                        Customer
                      </th>
                      <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider pb-3">
                        Amount
                      </th>
                      <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider pb-3">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentOrders?.length > 0 ? (
                      data.recentOrders.map((order: any) => (
                        <tr key={order.id} className="border-b border-border/50">
                          <td className="py-3 text-sm font-mono">
                            {order.id.slice(0, 8)}
                          </td>
                          <td className="py-3 text-sm">
                            {order.user?.name ?? "—"}
                          </td>
                          <td className="py-3 text-sm font-medium">
                            {formatCurrency(order.total)}
                          </td>
                          <td className="py-3">
                            <span
                              className={`text-xs px-2 py-1 rounded-full ${statusClass(
                                order.status,
                              )}`}
                            >
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={4}
                          className="py-8 text-center text-muted-foreground"
                        >
                          No orders yet
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold mb-4">Recent Bookings</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider pb-3">
                        Customer
                      </th>
                      <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider pb-3">
                        Service
                      </th>
                      <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider pb-3">
                        Status
                      </th>
                      <th className="text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider pb-3">
                        Date
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentBookings?.length > 0 ? (
                      data.recentBookings.map((booking: any) => (
                        <tr
                          key={booking.id}
                          className="border-b border-border/50"
                        >
                          <td className="py-3 text-sm">
                            {booking.user?.name ?? "—"}
                          </td>
                          <td className="py-3 text-sm">
                            {booking.service?.title ?? "—"}
                          </td>
                          <td className="py-3">
                            <span
                              className={`text-xs px-2 py-1 rounded-full ${statusClass(
                                booking.status,
                              )}`}
                            >
                              {booking.status}
                            </span>
                          </td>
                          <td className="py-3 text-sm text-muted-foreground">
                            {booking.date
                              ? new Date(booking.date).toLocaleDateString()
                              : "—"}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={4}
                          className="py-8 text-center text-muted-foreground"
                        >
                          No bookings yet
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="glass-card p-12 text-center">
          <p className="text-muted-foreground">Failed to load overview data</p>
        </div>
      )}
    </div>
  );
}
