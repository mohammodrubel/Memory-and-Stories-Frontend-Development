import { baseApi } from "../../api/baseApi";

export interface SiteSettings {
  id: string;
  email?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  instagram?: string | null;
  facebook?: string | null;
  location?: string | null;
  heroProjects?: string | null;
  heroAwards?: string | null;
  heroYears?: string | null;
  updatedAt?: string;
}

export const siteSettingsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSiteSettings: builder.query<{ data: SiteSettings }, void>({
      query: () => ({ url: "/site-settings", method: "GET" }),
      providesTags: ["siteSettings"],
    }),
    updateSiteSettings: builder.mutation<{ data: SiteSettings }, Partial<SiteSettings>>({
      query: (body) => ({
        url: "/site-settings",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["siteSettings"],
    }),
  }),
});

export const { useGetSiteSettingsQuery, useUpdateSiteSettingsMutation } =
  siteSettingsApi;
