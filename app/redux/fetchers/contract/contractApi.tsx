import { baseApi } from "../../api/baseApi";

export type Clause = { title: string; body: string };

export type ContractTemplate = {
  id: string;
  title: string;
  intro?: string | null;
  clauses: Clause[];
  updatedAt: string;
};

export type BookingContract = {
  id: string;
  bookingId: string;
  signatoryName: string;
  signatureDataUrl: string;
  snapshotTitle: string;
  snapshotIntro?: string | null;
  snapshotClauses: Clause[];
  signedAt: string;
  signedIp?: string | null;
};

export const contractApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getContractTemplate: builder.query<{ data: ContractTemplate }, void>({
      query: () => ({ url: `/contract/template`, method: "GET" }),
      providesTags: ["contract"],
    }),
    updateContractTemplate: builder.mutation<
      unknown,
      { title?: string; intro?: string | null; clauses: Clause[] }
    >({
      query: (body) => ({ url: `/contract/template`, method: "PUT", body }),
      invalidatesTags: ["contract"],
    }),
    getBookingContract: builder.query<
      { data: BookingContract | null },
      string
    >({
      query: (bookingId) => ({
        url: `/contract/booking/${bookingId}`,
        method: "GET",
      }),
      providesTags: ["contract"],
    }),
    signBookingContract: builder.mutation<
      unknown,
      { bookingId: string; signatoryName: string; signatureDataUrl: string }
    >({
      query: ({ bookingId, ...body }) => ({
        url: `/contract/booking/${bookingId}/sign`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["contract", "booking"],
    }),
  }),
});

export const {
  useGetContractTemplateQuery,
  useUpdateContractTemplateMutation,
  useGetBookingContractQuery,
  useSignBookingContractMutation,
} = contractApi;
