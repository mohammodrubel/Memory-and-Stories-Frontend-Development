import { baseApi } from "../../api/baseApi";

export interface IInvoiceParams {
  page?: number;
  limit?: number;
  userId?: string;
  source?: "ORDER" | "BOOKING" | "ALL";
}

const buildQuery = (params: IInvoiceParams) => {
  const qs = new URLSearchParams();
  if (params.page) qs.append("page", String(params.page));
  if (params.limit) qs.append("limit", String(params.limit));
  if (params.userId) qs.append("userId", params.userId);
  if (params.source) qs.append("source", params.source);
  return qs.toString();
};

export const invoiceApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getInvoices: builder.query({
      query: (params: IInvoiceParams = {}) => {
        const qs = buildQuery(params);
        return {
          url: `/invoice${qs ? `?${qs}` : ""}`,
          method: "GET",
        };
      },
      providesTags: ["invoice"],
    }),

    getMyInvoices: builder.query({
      query: (params: IInvoiceParams = {}) => {
        const qs = buildQuery(params);
        return {
          url: `/invoice/me${qs ? `?${qs}` : ""}`,
          method: "GET",
        };
      },
      providesTags: ["invoice"],
    }),
  }),
});

export const { useGetInvoicesQuery, useGetMyInvoicesQuery } = invoiceApi;
