import { baseApi } from "../../api/baseApi";

export interface IBookingParams {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  status?: string;
  userId?: string;
}

const buildQuery = (params: IBookingParams) => {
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

export const bookingApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createBooking: builder.mutation<
      { data: unknown },
      { couponCode?: string; [key: string]: unknown }
    >({
      query: (data) => ({
        url: `/booking/create-booking`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["booking", "bookingDiscount"],
    }),

    getAllBooking: builder.query({
      query: (params: IBookingParams = {}) => {
        const qs = buildQuery(params);
        return {
          url: `/booking${qs ? `?${qs}` : ""}`,
          method: "GET",
        };
      },
      providesTags: ["booking"],
    }),

    getMyBookings: builder.query({
      query: (params: IBookingParams = {}) => {
        const qs = buildQuery(params);
        return {
          url: `/booking/me${qs ? `?${qs}` : ""}`,
          method: "GET",
        };
      },
      providesTags: ["booking"],
    }),

    getSingleBooking: builder.query({
      query: (id: string) => ({
        url: `/booking/${id}`,
        method: "GET",
      }),
      providesTags: ["booking"],
    }),

    updateBooking: builder.mutation({
      query: ({ id, data }) => ({
        url: `/booking/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["booking"],
    }),

    deleteBooking: builder.mutation({
      query: (id: string) => ({
        url: `/booking/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["booking"],
    }),
  }),
});

export const {
  useCreateBookingMutation,
  useGetAllBookingQuery,
  useGetMyBookingsQuery,
  useGetSingleBookingQuery,
  useUpdateBookingMutation,
  useDeleteBookingMutation,
} = bookingApi;
