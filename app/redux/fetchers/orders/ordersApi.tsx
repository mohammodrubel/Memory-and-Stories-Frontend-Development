import { baseApi } from "../../api/baseApi";

export interface IOrderParams {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  status?: string;
  userId?: string;
}

const buildQuery = (params: IOrderParams) => {
  const qs = new URLSearchParams();
  if (params.search) qs.append("search", params.search);
  if (params.page) qs.append("page", String(params.page));
  if (params.limit) qs.append("limit", String(params.limit));
  if (params.sortBy) qs.append("sortBy", params.sortBy);
  if (params.sortOrder) qs.append("sortOrder", params.sortOrder);
  if (params.status) qs.append("status", params.status);
  if (params.userId) qs.append("userId", params.userId);
  return qs.toString();
};

export const ordersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createOrder: builder.mutation({
      query: (data) => ({
        url: `/order/create-order`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["order"],
    }),

    getAllOrders: builder.query({
      query: (params: IOrderParams = {}) => {
        const qs = buildQuery(params || {});
        return {
          url: `/order${qs ? `?${qs}` : ""}`,
          method: "GET",
        };
      },
      providesTags: ["order"],
    }),

    getMyOrders: builder.query({
      query: (params: IOrderParams = {}) => {
        const qs = buildQuery(params || {});
        return {
          url: `/order/me${qs ? `?${qs}` : ""}`,
          method: "GET",
        };
      },
      providesTags: ["order"],
    }),

    getSingleOrder: builder.query({
      query: (id: string) => ({
        url: `/order/${id}`,
        method: "GET",
      }),
      providesTags: ["order"],
    }),

    updateOrder: builder.mutation({
      query: ({ id, data }) => ({
        url: `/order/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["order"],
    }),

    deleteOrder: builder.mutation({
      query: (id: string) => ({
        url: `/order/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["order"],
    }),
  }),
});

export const {
  useCreateOrderMutation,
  useGetAllOrdersQuery,
  useGetMyOrdersQuery,
  useGetSingleOrderQuery,
  useUpdateOrderMutation,
  useDeleteOrderMutation,
} = ordersApi;
