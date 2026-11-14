import { baseApi } from "../../api/baseApi";

export type DiscountKind = "AUTO_SALE" | "COUPON";
export type DiscountType = "FLAT" | "PERCENT";
export type DiscountSource = "AUTO_SALE" | "COUPON" | "AD_HOC";

export interface IDiscountService {
  discountId: string;
  serviceId: string;
}

export interface IDiscount {
  id: string;
  name: string;
  code: string | null;
  kind: DiscountKind;
  type: DiscountType;
  value: number;
  validFrom: string;
  validTo: string;
  usageCap: number | null;
  usageCount: number;
  perCustomerLimit: number | null;
  minBookingAmount: number | null;
  maxDiscountAmount: number | null;
  active: boolean;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  services?: IDiscountService[];
  _count?: { redemptions: number };
}

export interface IDiscountFilters {
  kind?: DiscountKind;
  active?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

export interface ICreateDiscountPayload {
  name: string;
  kind: DiscountKind;
  type: DiscountType;
  value: number;
  validFrom: string;
  validTo: string;
  code?: string | null;
  usageCap?: number | null;
  perCustomerLimit?: number | null;
  minBookingAmount?: number | null;
  maxDiscountAmount?: number | null;
  active?: boolean;
  serviceIds?: string[];
}

export type IUpdateDiscountPayload = Partial<ICreateDiscountPayload>;

export interface IValidateCouponPayload {
  code: string;
  serviceId: string;
}

export interface IValidateCouponResult {
  valid: boolean;
  discountId?: string;
  type?: DiscountType;
  value?: number;
  amount?: number;
  reason?: string;
}

export interface IAdHocDiscountPayload {
  bookingId: string;
  type: DiscountType;
  value: number;
  reason: string;
}

const buildQuery = (params: IDiscountFilters) => {
  const qs = new URLSearchParams();
  if (params.search) qs.append("search", params.search);
  if (params.page != null) qs.append("page", String(params.page));
  if (params.limit != null) qs.append("limit", String(params.limit));
  if (params.kind) qs.append("kind", params.kind);
  if (params.active != null) qs.append("active", params.active ? "true" : "false");
  return qs.toString();
};

export const discountApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listDiscounts: builder.query<
      { data: { items: IDiscount[]; meta?: { page: number; limit: number; total: number } } },
      IDiscountFilters | void
    >({
      query: (params = {}) => {
        const qs = buildQuery(params as IDiscountFilters);
        return {
          url: `/discounts${qs ? `?${qs}` : ""}`,
          method: "GET",
        };
      },
      providesTags: ["discount"],
    }),

    getDiscount: builder.query<{ data: IDiscount }, string>({
      query: (id) => ({
        url: `/discounts/${id}`,
        method: "GET",
      }),
      providesTags: (_result, _error, id) => [{ type: "discount" as const, id }],
    }),

    createDiscount: builder.mutation<{ data: IDiscount }, ICreateDiscountPayload>({
      query: (body) => ({
        url: `/discounts`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["discount"],
    }),

    updateDiscount: builder.mutation<{ data: IDiscount }, { id: string } & IUpdateDiscountPayload>({
      query: ({ id, ...body }) => ({
        url: `/discounts/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["discount"],
    }),

    softDeleteDiscount: builder.mutation<{ data: { id: string } }, string>({
      query: (id) => ({
        url: `/discounts/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["discount"],
    }),

    validateCoupon: builder.mutation<{ data: IValidateCouponResult }, IValidateCouponPayload>({
      query: (body) => ({
        url: `/discounts/validate-coupon`,
        method: "POST",
        body,
      }),
    }),

    applyAdHocDiscount: builder.mutation<{ data: unknown }, IAdHocDiscountPayload>({
      query: ({ bookingId, ...body }) => ({
        url: `/booking/${bookingId}/discounts`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["booking", "bookingDiscount"],
    }),

    removeBookingDiscount: builder.mutation<{ data: unknown }, string>({
      query: (bookingId) => ({
        url: `/booking/${bookingId}/discounts`,
        method: "DELETE",
      }),
      invalidatesTags: ["booking", "bookingDiscount"],
    }),
  }),
});

export const {
  useListDiscountsQuery,
  useGetDiscountQuery,
  useCreateDiscountMutation,
  useUpdateDiscountMutation,
  useSoftDeleteDiscountMutation,
  useValidateCouponMutation,
  useApplyAdHocDiscountMutation,
  useRemoveBookingDiscountMutation,
} = discountApi;
