import { baseApi } from "../../api/baseApi";

export type PrintStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "CHANGES_REQUESTED"
  | "APPROVED"
  | "PRINTING"
  | "DELIVERED"
  | "REJECTED";

export type PrintSelection = {
  id: string;
  fileId: string;
  fileName: string;
  parentFolderId?: string | null;
  parentFolderName?: string | null;
};

export type PrintRequest = {
  id: string;
  bookingId: string;
  userId: string;
  status: PrintStatus;
  maxPhotos: number;
  adminNote?: string | null;
  rejectionReason?: string | null;
  submittedAt?: string | null;
  approvedAt?: string | null;
  printingAt?: string | null;
  printDeliveredAt?: string | null;
  createdAt: string;
  updatedAt: string;
  selections: PrintSelection[];
  booking?: {
    id: string;
    deliveryFolderName?: string | null;
    deliveryFolderId?: string | null;
    service?: { title?: string } | null;
  } | null;
  user?: { id: string; name: string; email: string } | null;
};

export const printRequestApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    initPrintRequest: builder.mutation<{ data: PrintRequest }, { bookingId: string }>({
      query: (body) => ({ url: `/print-requests/init`, method: "POST", body }),
      invalidatesTags: ["printRequest"],
    }),
    getMyPrintRequests: builder.query<{ data: PrintRequest[] }, void>({
      query: () => ({ url: `/print-requests/me`, method: "GET" }),
      providesTags: ["printRequest"],
    }),
    getAllPrintRequests: builder.query<{ data: PrintRequest[] }, void>({
      query: () => ({ url: `/print-requests`, method: "GET" }),
      providesTags: ["printRequest"],
    }),
    getPrintRequest: builder.query<{ data: PrintRequest }, string>({
      query: (id) => ({ url: `/print-requests/${id}`, method: "GET" }),
      providesTags: ["printRequest"],
    }),
    updateSelections: builder.mutation<
      unknown,
      {
        id: string;
        add?: { fileId: string; fileName: string }[];
        remove?: string[];
      }
    >({
      query: ({ id, ...body }) => ({
        url: `/print-requests/${id}/selections`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["printRequest"],
    }),
    submitPrintRequest: builder.mutation<
      unknown,
      { id: string; password: string }
    >({
      query: ({ id, password }) => ({
        url: `/print-requests/${id}/submit`,
        method: "POST",
        body: { password },
      }),
      invalidatesTags: ["printRequest"],
    }),
    adminAction: builder.mutation<
      unknown,
      { id: string; action: string; note?: string; reason?: string }
    >({
      query: ({ id, action, ...body }) => ({
        url: `/print-requests/${id}/${action}`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["printRequest"],
    }),
    setBookingPrintLimit: builder.mutation<
      unknown,
      { id: string; printLimit: number }
    >({
      query: ({ id, printLimit }) => ({
        url: `/booking/${id}/print-limit`,
        method: "PATCH",
        body: { printLimit },
      }),
      invalidatesTags: ["booking"],
    }),
  }),
});

export const {
  useInitPrintRequestMutation,
  useGetMyPrintRequestsQuery,
  useGetAllPrintRequestsQuery,
  useGetPrintRequestQuery,
  useUpdateSelectionsMutation,
  useSubmitPrintRequestMutation,
  useAdminActionMutation,
  useSetBookingPrintLimitMutation,
} = printRequestApi;
