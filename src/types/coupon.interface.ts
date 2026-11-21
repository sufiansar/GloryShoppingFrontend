export type PromotionType = "PERCENTAGE" | "FLAT";

export interface ICouponProduct {
  id: string;
  couponId: string;
  productId: string;
  product?: {
    id: string;
    name: string;
    price: number;
    thumbleImage?: string | null;
    slug?: string;
  };
}

export interface ICoupon {
  id: string;
  code: string;
  description?: string | null;
  discountType: PromotionType;
  discountValue: number;
  minPurchaseAmount?: number | null;
  maxDiscountAmount?: number | null;
  startDate?: string | null;
  expiryDate?: string | null;
  usageLimit?: number | null;
  perUserLimit?: number | null;
  usageCount: number;
  isActive: boolean;
  isAllProducts: boolean;
  products?: ICouponProduct[];
  _count?: {
    usages: number;
    orders: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ICreateCouponPayload {
  code: string;
  description?: string | null;
  discountType: PromotionType;
  discountValue: number;
  minPurchaseAmount?: number | null;
  maxDiscountAmount?: number | null;
  startDate?: string | null;
  expiryDate?: string | null;
  usageLimit?: number | null;
  perUserLimit?: number | null;
  isActive?: boolean;
  isAllProducts?: boolean;
  productIds?: string[];
}

export interface IUpdateCouponPayload {
  code?: string;
  description?: string | null;
  discountType?: PromotionType;
  discountValue?: number;
  minPurchaseAmount?: number | null;
  maxDiscountAmount?: number | null;
  startDate?: string | null;
  expiryDate?: string | null;
  usageLimit?: number | null;
  perUserLimit?: number | null;
  isActive?: boolean;
  isAllProducts?: boolean;
  productIds?: string[];
}

export interface IValidateCouponPayload {
  code: string;
  cartItemIds?: string[];
  variantId?: string;
  quantity?: number;
  email?: string;
  items?: {
    productId?: string;
    variantId?: string;
    quantity: number;
  }[];
}

export interface IValidatedCouponItem {
  productId: string;
  variantId?: string;
  productName: string;
  quantity: number;
  price: number;
  isEligible: boolean;
  discount: number;
  discountedPrice: number;
}

export interface ICouponValidationResult {
  isValid: boolean;
  coupon: {
    id: string;
    code: string;
    description: string | null;
    discountType: PromotionType;
    discountValue: number;
    maxDiscountAmount: number | null;
    minPurchaseAmount: number | null;
    isAllProducts: boolean;
  };
  subtotal: number;
  eligibleSubtotal: number;
  discountAmount: number;
  finalAmount: number;
  items: IValidatedCouponItem[];
}
