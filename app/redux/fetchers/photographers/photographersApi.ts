import { baseApi } from "../../api/baseApi";

export interface Photographer {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  notes?: string | null;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export const photographersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPhotographers: builder.query<{ data: Photographer[] }, { archived?: boolean } | void>({
      query: (arg) => ({
        url: `/photographer${arg && arg.archived ? "?archived=true" : ""}`,
        method: "GET",
      }),
      providesTags: ["photographer"],
    }),
    createPhotographer: builder.mutation<{ data: Photographer }, Partial<Photographer>>({
      query: (body) => ({ url: "/photographer", method: "POST", body }),
      invalidatesTags: ["photographer"],
    }),
    updatePhotographer: builder.mutation<
      { data: Photographer },
      { id: string; body: Partial<Photographer> }
    >({
      query: ({ id, body }) => ({ url: `/photographer/${id}`, method: "PATCH", body }),
      invalidatesTags: ["photographer", "bookingAssignment"],
    }),
    deletePhotographer: builder.mutation<{ data: { id: string } }, string>({
      query: (id) => ({ url: `/photographer/${id}`, method: "DELETE" }),
      invalidatesTags: ["photographer"],
    }),
  }),
});

export const {
  useGetPhotographersQuery,
  useCreatePhotographerMutation,
  useUpdatePhotographerMutation,
  useDeletePhotographerMutation,
} = photographersApi;
