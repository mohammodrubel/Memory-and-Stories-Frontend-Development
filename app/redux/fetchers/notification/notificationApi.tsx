import { baseApi } from "../../api/baseApi";

export type Notification = {
  id: string;
  type: string;
  title: string;
  body?: string | null;
  data?: Record<string, any> | null;
  readAt?: string | null;
  createdAt: string;
};

export const notificationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getNotifications: builder.query<
      { data: { items: Notification[]; unreadCount: number } },
      void
    >({
      query: () => ({ url: `/notifications?limit=30`, method: "GET" }),
      providesTags: ["notification"],
    }),
    markRead: builder.mutation<unknown, string>({
      query: (id) => ({ url: `/notifications/${id}/read`, method: "PATCH" }),
      invalidatesTags: ["notification"],
    }),
    markAllRead: builder.mutation<unknown, void>({
      query: () => ({ url: `/notifications/read-all`, method: "PATCH" }),
      invalidatesTags: ["notification"],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useMarkReadMutation,
  useMarkAllReadMutation,
} = notificationApi;
