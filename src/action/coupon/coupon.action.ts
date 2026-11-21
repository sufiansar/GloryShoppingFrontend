"use server";

import {
  ICreateCouponPayload,
  IUpdateCouponPayload,
  IValidateCouponPayload,
  ICoupon,
  ICouponValidationResult,
} from "@/types/coupon.interface";
import { makeApiCall } from "../apiClient";

const COUPON_BASE = "/coupon";

export const createCouponAction = async (payload: ICreateCouponPayload) => {
  try {
    const result = await makeApiCall<{
      success: boolean;
      message: string;
      data: ICoupon;
    }>(COUPON_BASE, {
      method: "POST",
      body: payload,
    });
    return result;
  } catch (error: any) {
    console.error("Error creating coupon:", error);
    return {
      success: false,
      message: error?.message || "Failed to create coupon",
      data: null,
    };
  }
};

export const getAllCouponsAction = async (queryString: string = "") => {
  try {
    const query = queryString ? `?${queryString}` : "";
    const result = await makeApiCall<{
      success: boolean;
      message: string;
      data: ICoupon[];
      meta?: {
        page: number;
        limit: number;
        total: number;
        totalPage: number;
      };
    }>(`${COUPON_BASE}${query}`, {
      method: "GET",
      cache: "no-store",
    });
    return result;
  } catch (error: any) {
    console.error("Error fetching coupons:", error);
    return {
      success: false,
      message: error?.message || "Failed to fetch coupons",
      data: [],
      meta: { page: 1, limit: 10, total: 0, totalPage: 1 },
    };
  }
};

export const getCouponByIdAction = async (id: string) => {
  try {
    const result = await makeApiCall<{
      success: boolean;
      message: string;
      data: ICoupon;
    }>(`${COUPON_BASE}/${id}`, {
      method: "GET",
      cache: "no-store",
    });
    return result;
  } catch (error: any) {
    console.error("Error fetching coupon details:", error);
    return {
      success: false,
      message: error?.message || "Failed to fetch coupon details",
      data: null,
    };
  }
};

export const updateCouponAction = async (
  id: string,
  payload: IUpdateCouponPayload,
) => {
  try {
    const result = await makeApiCall<{
      success: boolean;
      message: string;
      data: ICoupon;
    }>(`${COUPON_BASE}/${id}`, {
      method: "PATCH",
      body: payload,
    });
    return result;
  } catch (error: any) {
    console.error("Error updating coupon:", error);
    return {
      success: false,
      message: error?.message || "Failed to update coupon",
      data: null,
    };
  }
};

export const deleteCouponAction = async (id: string) => {
  try {
    const result = await makeApiCall<{
      success: boolean;
      message: string;
      data: any;
    }>(`${COUPON_BASE}/${id}`, {
      method: "DELETE",
    });
    return result;
  } catch (error: any) {
    console.error("Error deleting coupon:", error);
    return {
      success: false,
      message: error?.message || "Failed to delete coupon",
      data: null,
    };
  }
};

export const toggleCouponStatusAction = async (
  id: string,
  isActive?: boolean,
) => {
  try {
    const result = await makeApiCall<{
      success: boolean;
      message: string;
      data: ICoupon;
    }>(`${COUPON_BASE}/${id}/status`, {
      method: "PATCH",
      body: { isActive },
    });
    return result;
  } catch (error: any) {
    console.error("Error toggling coupon status:", error);
    return {
      success: false,
      message: error?.message || "Failed to toggle coupon status",
      data: null,
    };
  }
};

export const validateCouponAction = async (payload: IValidateCouponPayload) => {
  try {
    const result = await makeApiCall<{
      success: boolean;
      message: string;
      data: ICouponValidationResult;
    }>(`${COUPON_BASE}/validate`, {
      method: "POST",
      body: payload,
    });
    return result;
  } catch (error: any) {
    console.error("Error validating coupon:", error);
    return {
      success: false,
      message: error?.message || "Coupon is invalid or cannot be applied",
      data: null,
    };
  }
};

export const getApplicableCouponsAction = async (productId: string) => {
  try {
    const result = await makeApiCall<{
      success: boolean;
      message: string;
      data: Array<{
        id: string;
        code: string;
        description: string | null;
        discountType: "PERCENTAGE" | "FLAT";
        discountValue: number;
        minPurchaseAmount: number | null;
        maxDiscountAmount: number | null;
        expiryDate: string | null;
        isAllProducts: boolean;
      }>;
    }>(`${COUPON_BASE}/product/${productId}`, {
      method: "GET",
      next: { revalidate: 60 },
    });
    return result;
  } catch (error: any) {
    console.error("Error fetching applicable coupons for product:", error);
    return {
      success: false,
      message: error?.message || "Failed to fetch coupons",
      data: [],
    };
  }
};

export const applyCouponToCartAction = async (code: string) => {
  try {
    const result = await makeApiCall<{
      success: boolean;
      message: string;
      data: ICouponValidationResult;
    }>(`${COUPON_BASE}/apply-to-cart`, {
      method: "POST",
      body: { code },
    });
    return result;
  } catch (error: any) {
    console.error("Error applying coupon to cart:", error);
    return {
      success: false,
      message: error?.message || "Failed to apply coupon to cart",
      data: null,
    };
  }
};

export const removeCouponFromCartAction = async () => {
  try {
    const result = await makeApiCall<{
      success: boolean;
      message: string;
    }>(`${COUPON_BASE}/remove-from-cart`, {
      method: "DELETE",
    });
    return result;
  } catch (error: any) {
    console.error("Error removing coupon from cart:", error);
    return {
      success: false,
      message: error?.message || "Failed to remove coupon from cart",
    };
  }
};
