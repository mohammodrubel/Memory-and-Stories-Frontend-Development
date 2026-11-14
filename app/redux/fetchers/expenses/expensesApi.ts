import { baseApi } from "../../api/baseApi";
import type { FinanceCategory } from "../financeCategories/financeCategoriesApi";
import type { Staff } from "../staff/staffApi";

export interface Expense {
  id: string;
  date: string;
  categoryId: string;
  amount: number;
  note?: string | null;
  staffId?: string | null;
  recurringExpenseId?: string | null;
  createdAt: string;
  category?: FinanceCategory;
  staff?: Staff | null;
}

export interface ExpenseFilters {
  from?: string;
  to?: string;
  categoryId?: string;
  staffId?: string;
}

export const expensesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getExpenses: builder.query<{ data: Expense[] }, ExpenseFilters | void>({
      query: (arg) => {
        const params = new URLSearchParams();
        if (arg?.from) params.set("from", arg.from);
        if (arg?.to) params.set("to", arg.to);
        if (arg?.categoryId) params.set("categoryId", arg.categoryId);
        if (arg?.staffId) params.set("staffId", arg.staffId);
        const qs = params.toString();
        return { url: `/finance/expenses${qs ? `?${qs}` : ""}`, method: "GET" };
      },
      providesTags: ["expense"],
    }),
    createExpense: builder.mutation<{ data: Expense }, Partial<Expense>>({
      query: (body) => ({ url: "/finance/expenses", method: "POST", body }),
      invalidatesTags: ["expense", "financeSummary"],
    }),
    updateExpense: builder.mutation<{ data: Expense }, { id: string; body: Partial<Expense> }>({
      query: ({ id, body }) => ({ url: `/finance/expenses/${id}`, method: "PATCH", body }),
      invalidatesTags: ["expense", "financeSummary"],
    }),
    deleteExpense: builder.mutation<{ data: { id: string } }, string>({
      query: (id) => ({ url: `/finance/expenses/${id}`, method: "DELETE" }),
      invalidatesTags: ["expense", "financeSummary"],
    }),
  }),
});

export const {
  useGetExpensesQuery,
  useCreateExpenseMutation,
  useUpdateExpenseMutation,
  useDeleteExpenseMutation,
} = expensesApi;
