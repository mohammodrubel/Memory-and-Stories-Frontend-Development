import { baseApi } from "../../api/baseApi";

export interface IProductParams {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  minPrice?: number;
  maxPrice?: number;
  includeArchived?: boolean;
}

const buildQuery = (params: IProductParams) => {
  const qs = new URLSearchParams();
  if (params.search) qs.append("search", params.search);
  if (params.page) qs.append("page", String(params.page));
  if (params.limit) qs.append("limit", String(params.limit));
  if (params.sortBy) qs.append("sortBy", params.sortBy);
  if (params.sortOrder) qs.append("sortOrder", params.sortOrder);
  if (params.minPrice !== undefined) qs.append("minPrice", String(params.minPrice));
  if (params.maxPrice !== undefined) qs.append("maxPrice", String(params.maxPrice));
  if (params.includeArchived) qs.append("includeArchived", "1");
  return qs.toString();
};

export const productApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createProduct: builder.mutation({
      query: (data) => ({
        url: `/product/create-product`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["product"],
    }),

    getAllProducts: builder.query({
      query: (params: IProductParams = {}) => {
        const qs = buildQuery(params);
        return {
          url: `/product${qs ? `?${qs}` : ""}`,
          method: "GET",
        };
      },
      providesTags: ["product"],
    }),

    getSingleProduct: builder.query({
      query: (id: string) => ({
        url: `/product/${id}`,
        method: "GET",
      }),
      providesTags: ["product"],
    }),

    updateProduct: builder.mutation({
      query: ({ id, data }) => ({
        url: `/product/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["product"],
    }),

    deleteProduct: builder.mutation({
      query: (id: string) => ({
        url: `/product/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["product"],
    }),
  }),
});

export const {
  useCreateProductMutation,
  useGetAllProductsQuery,
  useGetSingleProductQuery,
  useUpdateProductMutation,
  useDeleteProductMutation,
} = productApi;
