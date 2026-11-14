import { baseApi } from "../../api/baseApi";

export const overviewApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardStats: builder.query({
      query: () => ({
        url: `/overview`,
        method: "GET",
      }),
      transformResponse: (response: { data: any }) => response.data,
      providesTags: ["overview"],
    }),
  }),
});

export const { useGetDashboardStatsQuery } = overviewApi;

export const useGetOverviewQuery = useGetDashboardStatsQuery;
