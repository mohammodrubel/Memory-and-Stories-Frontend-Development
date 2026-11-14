import { baseApi } from "../../api/baseApi";

export interface IPortfolioParams {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  categoryId?: string;
}

const buildQuery = (params: IPortfolioParams) => {
  const qs = new URLSearchParams();
  if (params.search) qs.append("search", params.search);
  if (params.page) qs.append("page", String(params.page));
  if (params.limit) qs.append("limit", String(params.limit));
  if (params.sortBy) qs.append("sortBy", params.sortBy);
  if (params.sortOrder) qs.append("sortOrder", params.sortOrder);
  if (params.categoryId) qs.append("categoryId", params.categoryId);
  return qs.toString();
};

export const portfolioApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createPortfolio: builder.mutation({
      query: (data) => ({
        url: `/portfolio/create-portfolio`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["portfolio", "portfolioCategory"],
    }),

    getAllPortfolios: builder.query({
      query: (params: IPortfolioParams = {}) => {
        const qs = buildQuery(params);
        return {
          url: `/portfolio${qs ? `?${qs}` : ""}`,
          method: "GET",
        };
      },
      providesTags: ["portfolio"],
    }),

    getSinglePortfolio: builder.query({
      query: (id: string) => ({
        url: `/portfolio/${id}`,
        method: "GET",
      }),
      providesTags: ["portfolio"],
    }),

    updatePortfolio: builder.mutation({
      query: ({ id, data }) => ({
        url: `/portfolio/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["portfolio", "portfolioCategory"],
    }),

    deletePortfolio: builder.mutation({
      query: (id: string) => ({
        url: `/portfolio/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["portfolio", "portfolioCategory"],
    }),
  }),
});

export const portfolioCategoryApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPortfolioCategories: builder.query({
      query: () => ({ url: `/portfolio-category`, method: "GET" }),
      providesTags: ["portfolioCategory"],
    }),
    createPortfolioCategory: builder.mutation({
      query: (data: { name: string }) => ({ url: `/portfolio-category`, method: "POST", body: data }),
      invalidatesTags: ["portfolioCategory"],
    }),
    updatePortfolioCategory: builder.mutation({
      query: ({ id, data }: { id: string; data: { name: string } }) => ({
        url: `/portfolio-category/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["portfolioCategory", "portfolio"],
    }),
    deletePortfolioCategory: builder.mutation({
      query: (id: string) => ({ url: `/portfolio-category/${id}`, method: "DELETE" }),
      invalidatesTags: ["portfolioCategory", "portfolio"],
    }),
  }),
});

export const {
  useGetPortfolioCategoriesQuery,
  useCreatePortfolioCategoryMutation,
  useUpdatePortfolioCategoryMutation,
  useDeletePortfolioCategoryMutation,
} = portfolioCategoryApi;

export const {
  useCreatePortfolioMutation,
  useGetAllPortfoliosQuery,
  useGetSinglePortfolioQuery,
  useUpdatePortfolioMutation,
  useDeletePortfolioMutation,
} = portfolioApi;
