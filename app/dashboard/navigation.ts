import {
  Archive,
  Aperture,
  Calendar,
  Mail,
  Camera,
  Download,
  Image as ImageIcon,
  LayoutDashboard,
  Package,
  Receipt,
  RefreshCw,
  ShoppingBag,
  Tag,
  TrendingUp,
  User,
  UserCog,
  Users,
  Wallet,
  FolderOpen,
  Printer,
  Settings,
  Percent,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  label: string;
  to: string;
  icon: LucideIcon;
};

export type NavGroup = {
  section: string;
  items: NavItem[];
};

export const userNav: NavItem[] = [
  { label: "Overview", to: "/dashboard", icon: LayoutDashboard },
  { label: "Bookings", to: "/dashboard/user/bookings", icon: Calendar },
  { label: "Orders", to: "/dashboard/user/orders", icon: ShoppingBag },
  { label: "Deliveries", to: "/dashboard/user/deliveries", icon: FolderOpen },
  { label: "Prints", to: "/dashboard/user/prints", icon: Printer },
  { label: "Downloads", to: "/dashboard/user/downloads", icon: Download },
  { label: "Profile", to: "/dashboard/user/profile", icon: User },
];

export const adminNavGroups: NavGroup[] = [
  {
    section: "Overview",
    items: [
      { label: "Overview", to: "/dashboard/admin", icon: LayoutDashboard },
      { label: "Calendar", to: "/dashboard/admin/calendar", icon: Calendar },
    ],
  },
  {
    section: "Bookings & Orders",
    items: [
      { label: "Bookings", to: "/dashboard/admin/bookings", icon: Calendar },
      { label: "Orders", to: "/dashboard/admin/orders", icon: Archive },
      { label: "Print requests", to: "/dashboard/admin/print-requests", icon: Printer },
    ],
  },
  {
    section: "Team",
    items: [
      { label: "Photographers", to: "/dashboard/admin/photographers", icon: Aperture },
      { label: "Staff", to: "/dashboard/admin/staff", icon: UserCog },
    ],
  },
  {
    section: "Finance",
    items: [
      { label: "Dashboard", to: "/dashboard/admin/finance", icon: TrendingUp },
      { label: "Expenses", to: "/dashboard/admin/finance/expenses", icon: Receipt },
      { label: "Incomes", to: "/dashboard/admin/finance/incomes", icon: Wallet },
      { label: "Categories", to: "/dashboard/admin/finance/categories", icon: Tag },
      { label: "Recurring", to: "/dashboard/admin/finance/recurring", icon: RefreshCw },
    ],
  },
  {
    section: "Catalog",
    items: [
      { label: "Services", to: "/dashboard/admin/services", icon: Camera },
      { label: "Event Types", to: "/dashboard/admin/event-types", icon: Tag },
      { label: "Packages", to: "/dashboard/admin/packages", icon: Package },
      { label: "Discounts", to: "/dashboard/admin/discounts", icon: Percent },
      { label: "Products", to: "/dashboard/admin/products", icon: ShoppingBag },
      { label: "Product Categories", to: "/dashboard/admin/category", icon: Tag },
      { label: "Portfolio", to: "/dashboard/admin/portfolio", icon: ImageIcon },
      { label: "Banner", to: "/dashboard/admin/banner", icon: Tag },
      { label: "Inquiries", to: "/dashboard/admin/inquiries", icon: Mail },
    ],
  },
  {
    section: "Payments",
    items: [{ label: "Payment Methods", to: "/dashboard/admin/payment-methods", icon: Wallet }],
  },
  {
    section: "System",
    items: [
      { label: "Users", to: "/dashboard/admin/users", icon: Users },
      { label: "Site Settings", to: "/dashboard/admin/site-settings", icon: Settings },
      { label: "Integrations", to: "/dashboard/admin/settings/integrations", icon: FolderOpen },
      { label: "Contract", to: "/dashboard/admin/contract", icon: Settings },
    ],
  },
];

// Flat list — used by mobile drawer + legacy consumers.
export const adminNav: NavItem[] = adminNavGroups.flatMap((g) => g.items);
