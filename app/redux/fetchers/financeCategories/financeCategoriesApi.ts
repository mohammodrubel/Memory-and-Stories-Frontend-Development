import { baseApi } from "../../api/baseApi";

export interface FinanceCategory {
  id: string;
  name: string;
  type: "EXPENSE" | "INCOME";
  color?: string | null;
  archived: boolean;
  createdAt: string;
}

export const financeCategoriesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getFinanceCategories: builder.query<
      { data: FinanceCategory[] },
      { type?: "EXPENSE" | "INCOME"; includeArchived?: boolean } | void
    >({
      query: (arg) => {
        const params = new URLSearchParams();
        if (arg?.type) params.set("type", arg.type);
        if (arg?.includeArchived) params.set("includeArchived", "true");
        const qs = params.toString();
        return { url: `/finance/categories${qs ? `?${qs}` : ""}`, method: "GET" };
      },
      providesTags: ["financeCategory"],
    }),
    createFinanceCategory: builder.mutation<
      { data: FinanceCategory },
      { name: string; type: "EXPENSE" | "INCOME"; color?: string | null }
    >({
      query: (body) => ({ url: "/finance/categories", method: "POST", body }),
      invalidatesTags: ["financeCategory"],
    }),
    updateFinanceCategory: builder.mutation<
      { data: FinanceCategory },
      { id: string; body: Partial<FinanceCategory> }
    >({
      query: ({ id, body }) => ({ url: `/finance/categories/${id}`, method: "PATCH", body }),
      invalidatesTags: ["financeCategory"],
    }),
    deleteFinanceCategory: builder.mutation<{ data: { id: string } }, string>({
      query: (id) => ({ url: `/finance/categories/${id}`, method: "DELETE" }),
      invalidatesTags: ["financeCategory"],
    }),
  }),
});

export const {
  useGetFinanceCategoriesQuery,
  useCreateFinanceCategoryMutation,
  useUpdateFinanceCategoryMutation,
  useDeleteFinanceCategoryMutation,
} = financeCategoriesApi;
