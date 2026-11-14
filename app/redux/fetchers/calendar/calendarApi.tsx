import { baseApi } from "../../api/baseApi";

export type CalendarBooking = {
  id: string;
  date: string;
  status: string;
  customerName?: string | null;
  customerEmail?: string | null;
  customerPhone?: string | null;
  notes?: string | null;
  gcalEventId?: string | null;
  gcalAddedAt?: string | null;
  eventId?: string | null;
  eventName?: string | null;
  venue?: string | null;
  eventNotes?: string | null;
  user?: { id: string; name: string; email: string } | null;
  service?: { id: string; title: string } | null;
};

export const calendarApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCalendarRange: builder.query<
      { data: CalendarBooking[] },
      { start: string; end: string }
    >({
      query: ({ start, end }) => ({
        url: `/calendar?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`,
        method: "GET",
      }),
      providesTags: ["calendar", "booking"],
    }),
    pushToGcal: builder.mutation<
      { data: { eventId?: string; htmlLink?: string; updated?: boolean } },
      string
    >({
      query: (id) => ({
        url: `/calendar/booking/${id}/push`,
        method: "POST",
      }),
      invalidatesTags: ["calendar", "booking"],
    }),
    removeFromGcal: builder.mutation<unknown, string>({
      query: (id) => ({
        url: `/calendar/booking/${id}/push`,
        method: "DELETE",
      }),
      invalidatesTags: ["calendar", "booking"],
    }),
  }),
});

export const {
  useGetCalendarRangeQuery,
  usePushToGcalMutation,
  useRemoveFromGcalMutation,
} = calendarApi;
