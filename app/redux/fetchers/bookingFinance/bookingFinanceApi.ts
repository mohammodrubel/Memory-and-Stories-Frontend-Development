import { baseApi } from "../../api/baseApi";

export interface BookingAssignment {
  id: string;
  photographerId: string;
  fee?: number;
  photographer: { id: string; name: string };
}

export interface BookingLineExpense {
  id: string;
  bookingId: string;
  label: string;
  amount: number;
  createdAt: string;
}

export interface BookingProfit {
  booked: number;
  collected: number;
  assignmentFees: number;
  bookingExpenses: number;
  totalCost: number;
  profitIfFullyPaid: number;
  profitCash: number;
}

export const bookingFinanceApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getBookingAssignments: builder.query<{ data: BookingAssignment[] }, string>({
      query: (bookingId) => ({
        url: `/booking/${bookingId}/assignments`,
        method: "GET",
      }),
      providesTags: (_r, _e, id) => [{ type: "bookingAssignment", id }],
    }),
    createBookingAssignment: builder.mutation<
      { data: BookingAssignment },
      { bookingId: string; body: { photographerId: string; fee: number } }
    >({
      query: ({ bookingId, body }) => ({
        url: `/booking/${bookingId}/assignments`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_r, _e, { bookingId }) => [
        { type: "bookingAssignment", id: bookingId },
        { type: "bookingProfit", id: bookingId },
      ],
    }),
    updateBookingAssignment: builder.mutation<
      { data: BookingAssignment },
      { bookingId: string; id: string; body: { photographerId?: string; fee?: number } }
    >({
      query: ({ bookingId, id, body }) => ({
        url: `/booking/${bookingId}/assignments/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_r, _e, { bookingId }) => [
        { type: "bookingAssignment", id: bookingId },
        { type: "bookingProfit", id: bookingId },
      ],
    }),
    deleteBookingAssignment: builder.mutation<
      { data: { id: string } },
      { bookingId: string; id: string }
    >({
      query: ({ bookingId, id }) => ({
        url: `/booking/${bookingId}/assignments/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_r, _e, { bookingId }) => [
        { type: "bookingAssignment", id: bookingId },
        { type: "bookingProfit", id: bookingId },
      ],
    }),

    getBookingExpenses: builder.query<{ data: BookingLineExpense[] }, string>({
      query: (bookingId) => ({ url: `/booking/${bookingId}/expenses`, method: "GET" }),
      providesTags: (_r, _e, id) => [{ type: "bookingExpense", id }],
    }),
    createBookingExpense: builder.mutation<
      { data: BookingLineExpense },
      { bookingId: string; body: { label: string; amount: number } }
    >({
      query: ({ bookingId, body }) => ({
        url: `/booking/${bookingId}/expenses`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_r, _e, { bookingId }) => [
        { type: "bookingExpense", id: bookingId },
        { type: "bookingProfit", id: bookingId },
      ],
    }),
    updateBookingExpense: builder.mutation<
      { data: BookingLineExpense },
      { bookingId: string; id: string; body: { label?: string; amount?: number } }
    >({
      query: ({ bookingId, id, body }) => ({
        url: `/booking/${bookingId}/expenses/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_r, _e, { bookingId }) => [
        { type: "bookingExpense", id: bookingId },
        { type: "bookingProfit", id: bookingId },
      ],
    }),
    deleteBookingExpense: builder.mutation<
      { data: { id: string } },
      { bookingId: string; id: string }
    >({
      query: ({ bookingId, id }) => ({
        url: `/booking/${bookingId}/expenses/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_r, _e, { bookingId }) => [
        { type: "bookingExpense", id: bookingId },
        { type: "bookingProfit", id: bookingId },
      ],
    }),

    getBookingProfit: builder.query<{ data: BookingProfit }, string>({
      query: (bookingId) => ({ url: `/booking/${bookingId}/profit`, method: "GET" }),
      providesTags: (_r, _e, id) => [{ type: "bookingProfit", id }],
    }),
  }),
});

export const {
  useGetBookingAssignmentsQuery,
  useCreateBookingAssignmentMutation,
  useUpdateBookingAssignmentMutation,
  useDeleteBookingAssignmentMutation,
  useGetBookingExpensesQuery,
  useCreateBookingExpenseMutation,
  useUpdateBookingExpenseMutation,
  useDeleteBookingExpenseMutation,
  useGetBookingProfitQuery,
} = bookingFinanceApi;
