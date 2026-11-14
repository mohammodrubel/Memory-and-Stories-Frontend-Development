import { baseApi } from "../../api/baseApi";

export interface Staff {
  id: string;
  name: string;
  role: string;
  monthlySalary: number;
  phone?: string | null;
  status: string;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export const staffApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getStaff: builder.query<{ data: Staff[] }, { includeInactive?: boolean } | void>({
      query: (arg) => ({
        url: `/staff${arg && arg.includeInactive ? "?includeInactive=true" : ""}`,
        method: "GET",
      }),
      providesTags: ["staff"],
    }),
    createStaff: builder.mutation<{ data: Staff }, Partial<Staff>>({
      query: (body) => ({ url: "/staff", method: "POST", body }),
      invalidatesTags: ["staff"],
    }),
    updateStaff: builder.mutation<{ data: Staff }, { id: string; body: Partial<Staff> }>({
      query: ({ id, body }) => ({ url: `/staff/${id}`, method: "PATCH", body }),
      invalidatesTags: ["staff"],
    }),
    deleteStaff: builder.mutation<{ data: { id: string } }, string>({
      query: (id) => ({ url: `/staff/${id}`, method: "DELETE" }),
      invalidatesTags: ["staff"],
    }),
  }),
});

export const {
  useGetStaffQuery,
  useCreateStaffMutation,
  useUpdateStaffMutation,
  useDeleteStaffMutation,
} = staffApi;
