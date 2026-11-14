import { baseApi } from "../../api/baseApi";
import type { FinanceCategory } from "../financeCategories/financeCategoriesApi";

export interface Income {
  id: string;
  date: string;
  categoryId: string;
  amount: number;
  note?: string | null;
  bookingId?: string | null;
  createdAt: string;
  category?: FinanceCategory;
}

export interface IncomeFilters {
  from?: string;
  to?: string;
  categoryId?: string;
}

export const incomesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getIncomes: builder.query<{ data: Income[] }, IncomeFilters | void>({
      query: (arg) => {
        const params = new URLSearchParams();
        if (arg?.from) params.set("from", arg.from);
        if (arg?.to) params.set("to", arg.to);
        if (arg?.categoryId) params.set("categoryId", arg.categoryId);
        const qs = params.toString();
        return { url: `/finance/incomes${qs ? `?${qs}` : ""}`, method: "GET" };
      },
      providesTags: ["income"],
    }),
    createIncome: builder.mutation<{ data: Income }, Partial<Income>>({
      query: (body) => ({ url: "/finance/incomes", method: "POST", body }),
      invalidatesTags: ["income", "financeSummary"],
    }),
    updateIncome: builder.mutation<{ data: Income }, { id: string; body: Partial<Income> }>({
      query: ({ id, body }) => ({ url: `/finance/incomes/${id}`, method: "PATCH", body }),
      invalidatesTags: ["income", "financeSummary"],
    }),
    deleteIncome: builder.mutation<{ data: { id: string } }, string>({
      query: (id) => ({ url: `/finance/incomes/${id}`, method: "DELETE" }),
      invalidatesTags: ["income", "financeSummary"],
    }),
  }),
});

export const {
  useGetIncomesQuery,
  useCreateIncomeMutation,
  useUpdateIncomeMutation,
  useDeleteIncomeMutation,
} = incomesApi;
