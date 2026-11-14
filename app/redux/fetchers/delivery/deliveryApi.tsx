import { baseApi } from "../../api/baseApi";

export type DeliveryFile = {
  id: string;
  name: string;
  mimeType: string;
  size?: string | null;
  thumbnailLink?: string | null;
  videoMediaMetadata?: { width?: number; height?: number; durationMillis?: string } | null;
  imageMediaMetadata?: { width?: number; height?: number } | null;
};

export type DeliveryListItem = {
  id: string;
  date: string;
  deliveredAt: string;
  deliveryFolderName?: string | null;
  status: string;
  service: { id: string; title: string };
};

export const deliveryApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyDeliveries: builder.query<{ data: DeliveryListItem[] }, void>({
      query: () => ({ url: `/deliveries/me`, method: "GET" }),
      providesTags: ["delivery"],
    }),
    getDelivery: builder.query<
      {
        data: {
          booking: {
            id: string;
            deliveredAt: string;
            folderName?: string;
            printLimit?: number;
          };
          currentFolderId: string;
          isRoot: boolean;
          files: DeliveryFile[];
          nextPageToken?: string | null;
          activePrintRequest?: {
            id: string;
            status: string;
            maxPhotos: number;
            selectedFileIds: string[];
          } | null;
        };
      },
      { bookingId: string; folderId?: string }
    >({
      query: ({ bookingId, folderId }) => ({
        url: folderId
          ? `/deliveries/${bookingId}?folderId=${encodeURIComponent(folderId)}`
          : `/deliveries/${bookingId}`,
        method: "GET",
      }),
      providesTags: ["delivery"],
    }),
  }),
});

export const { useGetMyDeliveriesQuery, useGetDeliveryQuery } = deliveryApi;
