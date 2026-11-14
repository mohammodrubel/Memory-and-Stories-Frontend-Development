import { baseApi } from "../../api/baseApi";

export const paymentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    initiatePayment: builder.mutation({
      query: (data) => ({
        url: `/payment/initiate`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["payment", "booking"],
    }),

    submitScreenshot: builder.mutation({
      query: ({ id, formData }: { id: string; formData: FormData }) => ({
        url: `/payment/${id}/screenshot`,
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["payment"],
    }),

    getMyPayments: builder.query({
      query: () => ({ url: `/payment/me`, method: "GET" }),
      providesTags: ["payment"],
    }),

    getAllPayments: builder.query({
      query: (params: { page?: number; limit?: number; status?: string } = {}) => {
        const qs = new URLSearchParams();
        if (params.page) qs.append("page", String(params.page));
        if (params.limit) qs.append("limit", String(params.limit));
        if (params.status) qs.append("status", params.status);
        const s = qs.toString();
        return { url: `/payment${s ? `?${s}` : ""}`, method: "GET" };
      },
      providesTags: ["payment"],
    }),

    getSinglePayment: builder.query({
      query: (id: string) => ({ url: `/payment/${id}`, method: "GET" }),
      providesTags: ["payment"],
    }),

    approvePayment: builder.mutation({
      query: ({ id, paidAmount, adminNote }: { id: string; paidAmount: number; adminNote?: string }) => ({
        url: `/payment/${id}/approve`,
        method: "PATCH",
        body: { paidAmount, adminNote },
      }),
      invalidatesTags: ["payment", "invoice", "booking"],
    }),

    rejectPayment: builder.mutation({
      query: ({ id, adminNote }: { id: string; adminNote: string }) => ({
        url: `/payment/${id}/reject`,
        method: "PATCH",
        body: { adminNote },
      }),
      invalidatesTags: ["payment"],
    }),

    getMyInvoices: builder.query({
      query: () => ({ url: `/payment/invoice/me`, method: "GET" }),
      providesTags: ["invoice"],
    }),

    getAllInvoices: builder.query({
      query: (params: { page?: number; limit?: number; userId?: string } = {}) => {
        const qs = new URLSearchParams();
        if (params.page) qs.append("page", String(params.page));
        if (params.limit) qs.append("limit", String(params.limit));
        if (params.userId) qs.append("userId", params.userId);
        const s = qs.toString();
        return { url: `/payment/invoice/all${s ? `?${s}` : ""}`, method: "GET" };
      },
      providesTags: ["invoice"],
    }),

    getSingleInvoice: builder.query({
      query: (id: string) => ({ url: `/payment/invoice/${id}`, method: "GET" }),
      providesTags: ["invoice"],
    }),
  }),
});

export const {
  useInitiatePaymentMutation,
  useSubmitScreenshotMutation,
  useGetMyPaymentsQuery,
  useGetAllPaymentsQuery,
  useGetSinglePaymentQuery,
  useApprovePaymentMutation,
  useRejectPaymentMutation,
  useGetMyInvoicesQuery,
  useGetAllInvoicesQuery,
  useGetSingleInvoiceQuery,
} = paymentApi;
