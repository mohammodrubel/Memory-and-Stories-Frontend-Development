import { baseApi } from "../../api/baseApi";

export interface IPackageParams {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  includeArchived?: boolean;
}

export const packageApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createPackage: builder.mutation({
      query: (data) => ({
        url: "/package/create-package",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Package"],
    }),

    getAllPackage: builder.query({
      query: (params: IPackageParams = {}) => {
        const queryParams = new URLSearchParams();
        if (params.search) queryParams.append('search', params.search);
        if (params.page) queryParams.append('page', String(params.page));
        if (params.limit) queryParams.append('limit', String(params.limit));
        if (params.sortBy) queryParams.append('sortBy', params.sortBy);
        if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder);
        if (params.includeArchived) queryParams.append('includeArchived', '1');

        return {
          url: `/package${queryParams.toString() ? `?${queryParams.toString()}` : ''}`,
          method: "GET",
        };
      },
      providesTags: ["Package"],
    }),

    getSinglePackage: builder.query({
      query: (id: string) => ({
        url: `/package/${id}`,
        method: "GET",
      }),
      providesTags: ["Package"],
    }),

    updatePackage: builder.mutation({
      query: ({ id, data }) => ({
        url: `/package/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["Package"],
    }),

    deletePackage: builder.mutation({
      query: (id: string) => ({
        url: `/package/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Package"],
    }),
  }),
});

export const {
  useCreatePackageMutation,
  useGetAllPackageQuery,
  useGetSinglePackageQuery,
  useUpdatePackageMutation,
  useDeletePackageMutation,
} = packageApi;