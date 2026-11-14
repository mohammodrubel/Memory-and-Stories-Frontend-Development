import { baseApi } from "../../api/baseApi";

export type EventType = {
  id: string;
  name: string;
  icon?: string | null;
  sortOrder: number;
  active: boolean;
  createdAt: string;
};

export const eventTypeApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getEventTypes: builder.query<
      { data: EventType[] },
      { onlyActive?: boolean } | void
    >({
      query: (arg) => ({
        url: `/event-types${arg?.onlyActive ? "?active=1" : ""}`,
        method: "GET",
      }),
      providesTags: ["eventType"],
    }),
    createEventType: builder.mutation<
      unknown,
      { name: string; icon?: string; sortOrder?: number; active?: boolean }
    >({
      query: (body) => ({ url: `/event-types`, method: "POST", body }),
      invalidatesTags: ["eventType"],
    }),
    updateEventType: builder.mutation<
      unknown,
      {
        id: string;
        name?: string;
        icon?: string | null;
        sortOrder?: number;
        active?: boolean;
      }
    >({
      query: ({ id, ...body }) => ({
        url: `/event-types/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["eventType"],
    }),
    deleteEventType: builder.mutation<unknown, string>({
      query: (id) => ({ url: `/event-types/${id}`, method: "DELETE" }),
      invalidatesTags: ["eventType"],
    }),
  }),
});

export const {
  useGetEventTypesQuery,
  useCreateEventTypeMutation,
  useUpdateEventTypeMutation,
  useDeleteEventTypeMutation,
} = eventTypeApi;
