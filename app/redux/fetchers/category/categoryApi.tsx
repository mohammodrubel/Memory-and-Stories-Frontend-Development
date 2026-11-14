import { baseApi } from "../../api/baseApi";

export interface ICategoryParams {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

const buildQuery = (params: ICategoryParams) => {
  const qs = new URLSearchParams();
  if (params.search) qs.append("search", params.search);
  if (params.page) qs.append("page", String(params.page));
  if (params.limit) qs.append("limit", String(params.limit));
  if (params.sortBy) qs.append("sortBy", params.sortBy);
  if (params.sortOrder) qs.append("sortOrder", params.sortOrder);
  return qs.toString();
};

export const categoryApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createCategory: builder.mutation({
      query: (data) => ({
        url: `/category/create-category`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["category"],
    }),

    getAllCategories: builder.query({
      query: (params: ICategoryParams = {}) => {
        const qs = buildQuery(params);
        return {
          url: `/category${qs ? `?${qs}` : ""}`,
          method: "GET",
        };
      },
      providesTags: ["category"],
    }),

    getSingleCategory: builder.query({
      query: (id: string) => ({
        url: `/category/${id}`,
        method: "GET",
      }),
      providesTags: ["category"],
    }),

    updateCategory: builder.mutation({
      query: ({ id, data }) => ({
        url: `/category/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["category"],
    }),

    deleteCategory: builder.mutation({
      query: (id: string) => ({
        url: `/category/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["category", "portfolio"],
    }),
  }),
});

export const {
  useCreateCategoryMutation,
  useGetAllCategoriesQuery,
  useGetSingleCategoryQuery,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} = categoryApi;
