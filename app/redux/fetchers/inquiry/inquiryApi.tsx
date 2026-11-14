import { baseApi } from "../../api/baseApi";

export interface IInquiryPayload {
  name: string;
  email: string;
  phone: string;
  service?: string;
  eventDate?: string;
  message: string;
  website?: string; // honeypot
}

export const inquiryApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createInquiry: builder.mutation({
      query: (data: IInquiryPayload) => ({ url: "/inquiry", method: "POST", body: data }),
      invalidatesTags: ["inquiry"],
    }),
    getAllInquiries: builder.query({
      query: (params: { page?: number; limit?: number; status?: string } = {}) => {
        const qs = new URLSearchParams();
        if (params.page) qs.append("page", String(params.page));
        if (params.limit) qs.append("limit", String(params.limit));
        if (params.status) qs.append("status", params.status);
        return { url: `/inquiry${qs.toString() ? `?${qs}` : ""}`, method: "GET" };
      },
      providesTags: ["inquiry"],
    }),
    updateInquiryStatus: builder.mutation({
      query: ({ id, status }: { id: string; status: string }) => ({
        url: `/inquiry/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["inquiry"],
    }),
    deleteInquiry: builder.mutation({
      query: (id: string) => ({ url: `/inquiry/${id}`, method: "DELETE" }),
      invalidatesTags: ["inquiry"],
    }),
  }),
});

export const {
  useCreateInquiryMutation,
  useGetAllInquiriesQuery,
  useUpdateInquiryStatusMutation,
  useDeleteInquiryMutation,
} = inquiryApi;
