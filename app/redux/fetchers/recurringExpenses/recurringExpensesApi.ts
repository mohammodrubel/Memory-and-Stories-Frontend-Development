import { baseApi } from "../../api/baseApi";
import type { FinanceCategory } from "../financeCategories/financeCategoriesApi";
import type { Staff } from "../staff/staffApi";

export interface RecurringExpense {
  id: string;
  label: string;
  categoryId: string;
  defaultAmount: number;
  staffId?: string | null;
  active: boolean;
  createdAt: string;
  category?: FinanceCategory;
  staff?: Staff | null;
}

export const recurringExpensesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getRecurringExpenses: builder.query<{ data: RecurringExpense[] }, { includeInactive?: boolean } | void>({
      query: (arg) => ({
        url: `/finance/recurring${arg && arg.includeInactive ? "?includeInactive=true" : ""}`,
        method: "GET",
      }),
      providesTags: ["recurringExpense"],
    }),
    createRecurringExpense: builder.mutation<{ data: RecurringExpense }, Partial<RecurringExpense>>({
      query: (body) => ({ url: "/finance/recurring", method: "POST", body }),
      invalidatesTags: ["recurringExpense"],
    }),
    updateRecurringExpense: builder.mutation<
      { data: RecurringExpense },
      { id: string; body: Partial<RecurringExpense> }
    >({
      query: ({ id, body }) => ({ url: `/finance/recurring/${id}`, method: "PATCH", body }),
      invalidatesTags: ["recurringExpense"],
    }),
    deleteRecurringExpense: builder.mutation<{ data: { id: string } }, string>({
      query: (id) => ({ url: `/finance/recurring/${id}`, method: "DELETE" }),
      invalidatesTags: ["recurringExpense"],
    }),
  }),
});

export const {
  useGetRecurringExpensesQuery,
  useCreateRecurringExpenseMutation,
  useUpdateRecurringExpenseMutation,
  useDeleteRecurringExpenseMutation,
} = recurringExpensesApi;
