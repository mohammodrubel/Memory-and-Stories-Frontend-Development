import { baseApi } from "../../api/baseApi";

export const googleDriveApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDriveStatus: builder.query<
      { data: { connected: boolean; email?: string; since?: string } },
      void
    >({
      query: () => ({ url: `/integrations/google/status`, method: "GET" }),
      providesTags: ["googleDrive"],
    }),
    getConnectUrl: builder.query<
      { data: { url: string; state: string } },
      void
    >({
      query: () => ({ url: `/integrations/google/connect`, method: "GET" }),
    }),
    disconnectDrive: builder.mutation<unknown, void>({
      query: () => ({
        url: `/integrations/google/disconnect`,
        method: "DELETE",
      }),
      invalidatesTags: ["googleDrive"],
    }),
    getPickerToken: builder.query<
      {
        data: {
          accessToken: string;
          apiKey: string;
          appId: string;
          clientId: string;
        };
      },
      void
    >({
      query: () => ({ url: `/integrations/google/picker-token`, method: "GET" }),
    }),
    refreshSnapshot: builder.mutation<unknown, string>({
      query: (id) => ({
        url: `/booking/${id}/refresh-snapshot`,
        method: "POST",
      }),
      invalidatesTags: ["booking", "delivery"],
    }),
    deliverBooking: builder.mutation<
      unknown,
      { id: string; folderId: string; folderName?: string; printLimit?: number }
    >({
      query: ({ id, folderId, folderName, printLimit }) => ({
        url: `/booking/${id}/deliver`,
        method: "POST",
        body: { folderId, folderName, printLimit },
      }),
      invalidatesTags: ["booking", "delivery"],
    }),
  }),
});

export const {
  useGetDriveStatusQuery,
  useLazyGetConnectUrlQuery,
  useDisconnectDriveMutation,
  useLazyGetPickerTokenQuery,
  useDeliverBookingMutation,
  useRefreshSnapshotMutation,
} = googleDriveApi;
