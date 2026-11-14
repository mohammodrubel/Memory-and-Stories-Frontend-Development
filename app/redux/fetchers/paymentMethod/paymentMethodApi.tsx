import { baseApi } from "../../api/baseApi";

export const paymentMethodApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getActivePaymentMethods: builder.query({
      query: () => ({ url: `/payment-method/active`, method: "GET" }),
      providesTags: ["paymentMethod"],
    }),
    getAllPaymentMethods: builder.query({
      query: (params: { includeInactive?: boolean } = {}) => ({
        url: `/payment-method${params.includeInactive ? "?includeInactive=true" : ""}`,
        method: "GET",
      }),
      providesTags: ["paymentMethod"],
    }),
    createPaymentMethod: builder.mutation({
      query: (data) => ({ url: `/payment-method`, method: "POST", body: data }),
      invalidatesTags: ["paymentMethod"],
    }),
    updatePaymentMethod: builder.mutation({
      query: ({ id, data }: { id: string; data: any }) => ({
        url: `/payment-method/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["paymentMethod"],
    }),
    deletePaymentMethod: builder.mutation({
      query: (id: string) => ({ url: `/payment-method/${id}`, method: "DELETE" }),
      invalidatesTags: ["paymentMethod"],
    }),
  }),
});

export const {
  useGetActivePaymentMethodsQuery,
  useGetAllPaymentMethodsQuery,
  useCreatePaymentMethodMutation,
  useUpdatePaymentMethodMutation,
  useDeletePaymentMethodMutation,
} = paymentMethodApi;
