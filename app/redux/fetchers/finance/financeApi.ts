import { baseApi } from "../../api/baseApi";

export interface FinanceSummary {
  range: { from: string; to: string };
  revenue: { bookingPayments: number; otherIncome: number; total: number };
  costs: {
    expenses: number;
    bookingAssignments: number;
    bookingExpenses: number;
    total: number;
  };
  profit: number;
  marginPct: number;
  byExpenseCategory: Array<{ categoryId: string; name: string; total: number; pct: number }>;
  byIncomeCategory: Array<{ categoryId: string; name: string; total: number; pct: number }>;
}

export interface FinanceTimeseriesPoint {
  period: string;
  revenue: number;
  costs: number;
  profit: number;
}

export interface FinanceDraft {
  recurringExpenseId: string;
  label: string;
  categoryId: string;
  categoryName: string;
  defaultAmount: number;
  staffId?: string | null;
  staffName?: string | null;
  suggestedDate: string;
}

export const financeApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getFinanceSummary: builder.query<{ data: FinanceSummary }, { from?: string; to?: string }>({
      query: ({ from, to }) => {
        const params = new URLSearchParams();
        if (from) params.set("from", from);
        if (to) params.set("to", to);
        const qs = params.toString();
        return { url: `/finance/summary${qs ? `?${qs}` : ""}`, method: "GET" };
      },
      providesTags: ["financeSummary"],
    }),
    getFinanceTimeseries: builder.query<
      { data: FinanceTimeseriesPoint[] },
      { from?: string; to?: string; groupBy?: "day" | "month" | "year" }
    >({
      query: ({ from, to, groupBy }) => {
        const params = new URLSearchParams();
        if (from) params.set("from", from);
        if (to) params.set("to", to);
        if (groupBy) params.set("groupBy", groupBy);
        const qs = params.toString();
        return { url: `/finance/timeseries${qs ? `?${qs}` : ""}`, method: "GET" };
      },
      providesTags: ["financeSummary"],
    }),
    getFinanceDrafts: builder.query<{ data: FinanceDraft[] }, { month?: string }>({
      query: ({ month }) => {
        const params = new URLSearchParams();
        if (month) params.set("month", month);
        const qs = params.toString();
        return { url: `/finance/drafts${qs ? `?${qs}` : ""}`, method: "GET" };
      },
      providesTags: ["financeSummary", "expense"],
    }),
    confirmFinanceDrafts: builder.mutation<
      { data: { created: number } },
      {
        month: string;
        items: Array<{ recurringExpenseId: string; amount: number; date: string; note?: string | null }>;
      }
    >({
      query: (body) => ({ url: "/finance/drafts/confirm", method: "POST", body }),
      invalidatesTags: ["financeSummary", "expense"],
    }),
  }),
});

export const {
  useGetFinanceSummaryQuery,
  useGetFinanceTimeseriesQuery,
  useGetFinanceDraftsQuery,
  useConfirmFinanceDraftsMutation,
} = financeApi;
