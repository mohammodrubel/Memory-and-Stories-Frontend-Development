import { baseApi } from "../../api/baseApi";

export interface IUserParams {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  role?: string;
}

const buildQuery = (params: IUserParams) => {
  const qs = new URLSearchParams();
  if (params.search) qs.append("search", params.search);
  if (params.page) qs.append("page", String(params.page));
  if (params.limit) qs.append("limit", String(params.limit));
  if (params.sortBy) qs.append("sortBy", params.sortBy);
  if (params.sortOrder) qs.append("sortOrder", params.sortOrder);
  if (params.role) qs.append("role", params.role);
  return qs.toString();
};

export const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllUsers: builder.query({
      query: (params: IUserParams = {}) => {
        const qs = buildQuery(params);
        return {
          url: `/user${qs ? `?${qs}` : ""}`,
          method: "GET",
        };
      },
      providesTags: ["user"],
    }),

    getProfile: builder.query({
      query: () => ({
        url: `/user/profile`,
        method: "GET",
      }),
      providesTags: ["user"],
    }),

    updateProfile: builder.mutation({
      query: (data) => ({
        url: `/user/profile`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["user"],
    }),

    getSingleUser: builder.query({
      query: (id: string) => ({
        url: `/user/${id}`,
        method: "GET",
      }),
      providesTags: ["user"],
    }),

    deleteUser: builder.mutation({
      query: (id: string) => ({
        url: `/user/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["user"],
    }),
  }),
});

export const {
  useGetAllUsersQuery,
  useGetProfileQuery,
  useUpdateProfileMutation,
  useGetSingleUserQuery,
  useDeleteUserMutation,
} = userApi;
