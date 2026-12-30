// components/checkout/CheckoutForm.tsx
"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { createOrder } from "@/action/order/order.action";
import { getShippingConfigs } from "@/action/shipping/shipping.action";
import { trackBeginCheckout, trackPurchase } from "@/lib/gtm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Loader2,
  ShoppingCart,
  Package,
  CreditCard,
  Truck,
  MapPin,
  Home,
  Phone,
  Mail,
  User,
  ShieldCheck,
  Lock,
  CheckCircle,
  Clock,
  ArrowLeft,
  Ticket,
  Tag,
  X,
} from "lucide-react";
import {
  CheckoutInput,
  DeliveryInput,
  ICartItem,
} from "@/types/checkout.interface";
import { toast } from "sonner";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { validateCouponAction } from "@/action/coupon/coupon.action";

// Delivery charge constants (Fallbacks)
const DEFAULT_DELIVERY_CHARGES = {
  INSIDE_DHAKA: 60,
  OUTSIDE_DHAKA: 120,
} as const;

// Form validation schema
const formSchema = z.object({
  checkoutType: z.enum(["CART", "DIRECT"]),
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(10, "Please enter a valid phone number"),
  email: z
    .string()
    .email("Please enter a valid email")
    .optional()
    .or(z.literal("")),
  address: z.string().min(5, "Address must be at least 5 characters"),
  city: z.string().optional(),
  postalCode: z.string().optional(),
  deliveryZone: z.enum(["INSIDE_DHAKA", "OUTSIDE_DHAKA"]),
  // Direct checkout fields
  variantId: z.string().optional(),
  quantity: z.number().min(1).optional(),
});

interface CheckoutFormProps {
  cartItems: ICartItem[];
  cartItemIds?: string[];
  userId?: string;
  availableVariants?: Array<{
    id: string;
    name: string;
    price: number;
    productName: string;
    stock: number;
  }>;
  onOrderSuccess?: (order: any) => void;
  initialCheckoutType?: "CART" | "DIRECT";
  directVariantId?: string;
  directQuantity?: number;
}

export function CheckoutForm({
  cartItems,
  cartItemIds,
  userId,
  availableVariants = [],
  onOrderSuccess,
  initialCheckoutType,
  directVariantId,
  directQuantity: initialDirectQuantity = 1,
}: CheckoutFormProps) {
  const { data: session } = useSession();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<string>(
    directVariantId || "",
  );
  const [directQuantity, setDirectQuantity] = useState(initialDirectQuantity);
  const [shippingConfigs, setShippingConfigs] = useState<any[]>([]);
  const [couponInput, setCouponInput] = useState("");
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const hasTrackedBeginCheckout = React.useRef(false);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) {
      toast.error("Please enter a coupon code");
      return;
    }

    setIsApplyingCoupon(true);
    try {
      const payload: any = { code: couponInput.trim() };

      if (watchCheckoutType === "CART") {
        if (cartItemIds && cartItemIds.length > 0) {
          payload.cartItemIds = cartItemIds;
        } else {
          payload.items = cartItems.map((item) => ({
            variantId: item.variantId,
            quantity: item.quantity,
          }));
        }
      } else if (watchCheckoutType === "DIRECT" && selectedVariant) {
        payload.variantId = selectedVariant;
        payload.quantity = directQuantity;
      }

      const res = await validateCouponAction(payload);

      if (res.success && res.data) {
        setAppliedCoupon(res.data);
        toast.success(
          `Coupon '${res.data.coupon.code}' applied! You saved ৳${res.data.discountAmount.toFixed(2)}`,
        );
      } else {
        toast.error(res.message || "Invalid coupon code");
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to validate coupon");
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    toast.info("Coupon removed");
  };

  // Fetch shipping configurations
  useEffect(() => {
    const fetchShipping = async () => {
      const result = await getShippingConfigs();
      if (result.success && result.data && result.data.length > 0) {
        setShippingConfigs(result.data);
      }
    };
    fetchShipping();
  }, []);

  const baseColor = "oklch(52.801% 0.15987 344.323)";

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      checkoutType:
        initialCheckoutType || (cartItems.length > 0 ? "CART" : "DIRECT"),
      name: "",
      phone: "",
      email: "",
      address: "",
      city: "",
      postalCode: "",
      deliveryZone: "INSIDE_DHAKA",
      quantity: initialDirectQuantity,
    },
  });

  const watchCheckoutType = form.watch("checkoutType");
  const watchDeliveryZone = form.watch("deliveryZone");

  // Track GTM begin_checkout for both CART and DIRECT (Buy Now) checkouts
  useEffect(() => {
    if (hasTrackedBeginCheckout.current) return;

    const fullName =
      form.getValues("name")?.trim() || session?.user?.name?.trim() || "";
    const userData = {
      first_name: fullName,
      email: form.getValues("email") || session?.user?.email || "",
      phone_number: form.getValues("phone") || "",
      city: form.getValues("city")?.trim() || "",
      postal_code: form.getValues("postalCode")?.trim() || "",
    };

    if (watchCheckoutType === "CART" && cartItems.length > 0) {
      hasTrackedBeginCheckout.current = true;
      trackBeginCheckout(
        cartItems.map((item) => ({
          item_id: item.variantId || item.id || "",
          item_name: item.productName || "Product",
          price: item.price || 0,
          quantity: item.quantity,
        })),
        cartItems.reduce((sum, item) => sum + (item.price || 0) * item.quantity, 0),
        "BDT",
        userData,
      );
    } else if (watchCheckoutType === "DIRECT" && availableVariants.length > 0) {
      const targetVariant =
        availableVariants.find((v) => v.id === selectedVariant) ||
        availableVariants[0];
      if (targetVariant) {
        hasTrackedBeginCheckout.current = true;
        trackBeginCheckout(
          [
            {
              item_id: targetVariant.id,
              item_name: targetVariant.productName || targetVariant.name,
              price: targetVariant.price || 0,
              quantity: directQuantity || 1,
            },
          ],
          (targetVariant.price || 0) * (directQuantity || 1),
          "BDT",
          userData,
        );
      }
    }
  }, [
    watchCheckoutType,
    cartItems,
    availableVariants,
    selectedVariant,
    directQuantity,
    form,
    session,
  ]);

  // Get delivery charge based on zone from API, fallback to defaults
  const deliveryCharge = React.useMemo(() => {
    if (shippingConfigs.length > 0) {
      const config = shippingConfigs.find(c => c.zoneName === watchDeliveryZone);
      if (config) return config.charge;
    }
    return DEFAULT_DELIVERY_CHARGES[watchDeliveryZone];
  }, [shippingConfigs, watchDeliveryZone]);

  // Calculate totals based on checkout type
  const calculateTotals = () => {
    let productTotal = 0;
    if (watchCheckoutType === "CART") {
      productTotal = cartItems.reduce(
        (sum, item) => sum + (item.price || 0) * item.quantity,
        0,
      );
    } else {
      // Direct checkout
      const variant = availableVariants.find((v) => v.id === selectedVariant);
      productTotal = variant ? variant.price * directQuantity : 0;
    }

    const discount = appliedCoupon?.discountAmount || 0;
    const finalGrandTotal = Math.max(0, productTotal - discount) + deliveryCharge;

    return {
      productTotal,
      deliveryCharge,
      discountAmount: discount,
      grandTotal: finalGrandTotal,
    };
  };

  const { productTotal, grandTotal, discountAmount } = calculateTotals();

  async function onSubmit(values: z.infer<typeof formSchema>) {
    // Validate based on checkout type
    if (watchCheckoutType === "CART" && cartItems.length === 0) {
      toast("Your cart is empty. Please add items to proceed.");
      return;
    }

    if (watchCheckoutType === "DIRECT") {
      if (!selectedVariant) {
        toast("Please select a product variant for direct purchase.");
        return;
      }
      if (directQuantity < 1) {
        toast("Please enter a valid quantity for direct purchase.");
        return;
      }
    }

    setIsLoading(true);

    try {
      // Prepare delivery data
      const deliveryData: DeliveryInput = {
        name: values.name,
        phone: values.phone,
        email: values?.email || "example@example.com",
        address: values.address,
        city: values?.city || "",
        postalCode: values.postalCode || "",
        deliveryCharge,
        deliveryZone: values.deliveryZone,
      };

      // Prepare checkout input based on type
      const checkoutInput: CheckoutInput = {
        type: watchCheckoutType,
        delivery: deliveryData,
        ...(appliedCoupon?.coupon?.code && {
          couponCode: appliedCoupon.coupon.code,
        }),
      };

      if (watchCheckoutType === "CART" && cartItemIds) {
        checkoutInput.cartItemIds = cartItemIds;
      } else if (watchCheckoutType === "DIRECT") {
        checkoutInput.variantId = selectedVariant;
        checkoutInput.quantity = directQuantity;
      }

      // Call your API client function
      const result = await createOrder(checkoutInput);

      if (!result?.data) {
        if (result?.message?.includes("Cart items not found") || result?.message?.includes("not found")) {
          toast.error("Your cart is out of sync or items were already ordered. Refreshing your cart...");
          setTimeout(() => {
            window.location.href = "/product";
          }, 2000);
          return;
        }
        throw new Error(result?.message || "Failed to create order");
      }

      const order = result.data;

      // Track GTM purchase event
      try {
        const purchaseItems =
          watchCheckoutType === "CART"
            ? cartItems.map((item) => ({
                item_id: item.variantId || item.id || "",
                item_name: item.productName || "Product",
                price: item.price || 0,
                quantity: item.quantity,
              }))
            : availableVariants
                .filter((v) => v.id === selectedVariant)
                .map((v) => ({
                  item_id: v.id,
                  item_name: v.productName || v.name,
                  price: v.price,
                  quantity: directQuantity,
                }));

        const fullName = values.name?.trim() || "";

        trackPurchase({
          transaction_id: order.id || (order as any)._id || String(Date.now()),
          value: order.amount || grandTotal,
          shipping: deliveryCharge,
          currency: "BDT",
          items: purchaseItems,
          user_first_name: fullName,
          user_email: values.email || "",
          user_phone: values.phone || "",
          user_city: values.city?.trim() || "",
          user_postal_code: values.postalCode?.trim() || "",
        });
      } catch (gtmErr) {
        console.error("GTM purchase tracking error:", gtmErr);
      }

      toast("Order Created Successfully!", {
        description: `Order ID: ${order.id}`,
      });

      toast("Your order has been successfully placed!", {
        description: `Order #${order.id} - Total: ৳${order.amount?.toFixed(2) || grandTotal.toFixed(2)}`,
      });

      if (onOrderSuccess) {
        onOrderSuccess(order);
      }
    } catch (error) {
      console.error("Order creation error:", error);
      toast("Failed to create order. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form
        id="checkout-form"
        onSubmit={form.handleSubmit(onSubmit)}
        className="min-h-screen bg-linear-to-b from-[#fff7fa] via-white to-[#fdf9fb] py-6 md:py-10 px-4"
      >
        <div className="max-w-7xl mx-auto">
          {/* Top Bar: Breadcrumb + 3-Step Progress */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-pink-100/80">
            <div className="flex items-center gap-2 text-xs sm:text-sm">
              <a
                href="/"
                className="inline-flex items-center gap-1.5 text-slate-500 hover:text-[#ca428b] transition-colors font-medium"
              >
                <Home className="w-4 h-4 text-[#ca428b]" />
                <span>Home</span>
              </a>
              <span className="text-slate-300">/</span>
              <a
                href="/cart"
                className="text-slate-500 hover:text-[#ca428b] transition-colors font-medium"
              >
                Cart
              </a>
              <span className="text-slate-300">/</span>
              <span className="font-semibold text-slate-900">Checkout</span>
            </div>

            {/* 3-Step Checkout Progress Pill */}
            <div className="flex items-center gap-2 text-xs font-semibold">
              <a
                href="/cart"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 transition-colors"
              >
                <CheckCircle className="w-3.5 h-3.5" />
                Bag
              </a>
              <span className="w-4 h-px bg-pink-200" />
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ca428b] text-white shadow-xs">
                <span className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center text-[10px]">
                  2
                </span>
                Checkout
              </span>
              <span className="w-4 h-px bg-pink-200" />
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-400">
                <span className="w-4 h-4 rounded-full bg-slate-100 flex items-center justify-center text-[10px]">
                  3
                </span>
                Done
              </span>
            </div>
          </div>

          {/* Page Title */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-slate-900">
                Complete Your Order
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Confirm your delivery zone, shipping details, and review your order total.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/70 text-emerald-700 text-xs font-semibold w-fit">
              <Lock className="w-3.5 h-3.5" />
              <span>SSL Secured Checkout</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* Left Column - Order Details */}
            <div className="lg:col-span-8 space-y-6">
              {/* Checkout Type Selector - Only show if both modes are available */}
              {cartItems.length > 0 && availableVariants.length === 0 && (
                <Card className="shadow-xs border border-slate-200/80 bg-white overflow-hidden rounded-2xl">
                  <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50/60">
                    <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-2">
                      <ShoppingCart
                        className="h-4 w-4"
                        style={{ color: baseColor }}
                      />
                      Checkout Method
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 sm:p-5">
                    <FormField
                      control={form.control}
                      name="checkoutType"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <RadioGroup
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                              className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                            >
                              <Label
                                htmlFor="cart"
                                className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${
                                  field.value === "CART"
                                    ? "border-[#ca428b] bg-pink-50/50"
                                    : "border-slate-200 hover:border-slate-300 bg-white"
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  <RadioGroupItem value="CART" id="cart" />
                                  <div className="flex items-center gap-2 font-semibold text-sm text-slate-800">
                                    <ShoppingCart
                                      className="h-4 w-4"
                                      style={{ color: baseColor }}
                                    />
                                    <span>Checkout from Cart</span>
                                  </div>
                                </div>
                                {cartItems.length > 0 && (
                                  <Badge
                                    variant="secondary"
                                    className="bg-pink-100 text-[#ca428b] border-none font-bold text-xs"
                                  >
                                    {cartItems.length}{" "}
                                    {cartItems.length === 1 ? "item" : "items"}
                                  </Badge>
                                )}
                              </Label>

                              <Label
                                htmlFor="direct"
                                className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${
                                  field.value === "DIRECT"
                                    ? "border-[#ca428b] bg-pink-50/50"
                                    : "border-slate-200 hover:border-slate-300 bg-white"
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  <RadioGroupItem value="DIRECT" id="direct" />
                                  <div className="flex items-center gap-2 font-semibold text-sm text-slate-800">
                                    <Package
                                      className="h-4 w-4"
                                      style={{ color: baseColor }}
                                    />
                                    <span>Direct Purchase</span>
                                  </div>
                                </div>
                              </Label>
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              )}

              {/* Product Selection for Direct Checkout */}
              {watchCheckoutType === "DIRECT" &&
                availableVariants.length > 0 && (
                  <Card className="shadow-xs border border-slate-200/80 bg-white overflow-hidden rounded-2xl">
                    <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50/60">
                      <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-2">
                        <Package
                          className="h-4 w-4"
                          style={{ color: baseColor }}
                        />
                        Product Details
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-5 space-y-4">
                      {availableVariants.length === 1 ? (
                        <div className="p-4 sm:p-5 rounded-xl bg-pink-50/35 border border-pink-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <span className="inline-block px-2 py-0.5 rounded-full bg-pink-100 text-[#ca428b] text-[10px] font-bold uppercase tracking-wider mb-1.5">
                              Direct Purchase
                            </span>
                            <h3 className="font-bold text-lg sm:text-xl text-slate-900">
                              {availableVariants[0].productName}
                            </h3>
                            <p className="text-xs font-mono text-slate-500 mt-0.5">
                              SKU: {availableVariants[0].name}
                            </p>
                          </div>
                          <div className="sm:text-right shrink-0">
                            <p
                              className="text-2xl font-black tracking-tight"
                              style={{ color: baseColor }}
                            >
                              ৳{availableVariants[0].price}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <Label htmlFor="variant-select">
                            Product Variant
                          </Label>
                          <Select
                            value={selectedVariant}
                            onValueChange={setSelectedVariant}
                          >
                            <SelectTrigger
                              id="variant-select"
                              className="h-11 rounded-xl"
                            >
                              <SelectValue placeholder="Select a product variant" />
                            </SelectTrigger>
                            <SelectContent>
                              {availableVariants.map((variant) => (
                                <SelectItem key={variant.id} value={variant.id}>
                                  <div className="flex justify-between items-center w-full gap-4">
                                    <span>
                                      {variant.productName} - {variant.name}
                                    </span>
                                    <span className="text-slate-500 font-semibold">
                                      ৳{variant.price}
                                    </span>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}

                      {selectedVariant && (
                        <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                          <Label
                            htmlFor="quantity"
                            className="text-xs font-bold uppercase tracking-wider text-slate-600"
                          >
                            Order Quantity
                          </Label>
                          <div className="inline-flex items-center bg-white p-1 rounded-xl border border-slate-200">
                            <Button
                              type="button"
                              className="w-8 h-8 rounded-lg hover:bg-pink-50 hover:text-[#ca428b] border-none cursor-pointer"
                              variant="ghost"
                              size="icon"
                              onClick={() =>
                                setDirectQuantity(
                                  Math.max(1, directQuantity - 1),
                                )
                              }
                              disabled={directQuantity <= 1}
                            >
                              -
                            </Button>
                            <span
                              className="text-sm font-black w-10 text-center"
                              style={{ color: baseColor }}
                            >
                              {directQuantity}
                            </span>
                            <Button
                              type="button"
                              className="w-8 h-8 rounded-lg hover:bg-pink-50 hover:text-[#ca428b] border-none cursor-pointer"
                              variant="ghost"
                              size="icon"
                              onClick={() =>
                                setDirectQuantity(directQuantity + 1)
                              }
                            >
                              +
                            </Button>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

              {/* Cart Items Display for Cart Checkout */}
              {watchCheckoutType === "CART" && cartItems.length > 0 && (
                <Card className="shadow-xs border border-slate-200/80 bg-white overflow-hidden rounded-2xl">
                  <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50/60 flex flex-row items-center justify-between">
                    <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-2">
                      <ShoppingCart
                        className="h-4 w-4"
                        style={{ color: baseColor }}
                      />
                      Cart Items
                    </CardTitle>
                    <Badge
                      variant="secondary"
                      className="bg-pink-50 text-[#ca428b] border border-pink-100 font-bold text-xs"
                    >
                      {cartItems.length}{" "}
                      {cartItems.length === 1 ? "item" : "items"}
                    </Badge>
                  </CardHeader>
                  <CardContent className="p-4 sm:p-5">
                    <div className="space-y-3">
                      {cartItems.map((item, index) => (
                        <div
                          key={item.variantId || index}
                          className="flex items-center justify-between gap-4 p-4 bg-slate-50/60 hover:bg-pink-50/25 rounded-xl border border-slate-200/70 transition-colors"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center font-bold text-[#ca428b] text-xs shrink-0 shadow-2xs">
                              {index + 1}
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-sm sm:text-base text-slate-900 truncate">
                                {item.productName || "Product"}
                              </p>
                              <p className="text-xs text-slate-500 mt-0.5">
                                Qty: {item.quantity} × ৳{item.price?.toFixed(2)}
                              </p>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <p
                              className="font-black text-base sm:text-lg tracking-tight"
                              style={{ color: baseColor }}
                            >
                              ৳{((item.price || 0) * item.quantity).toFixed(2)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Delivery Zone Selection */}
              <Card className="shadow-xs border border-slate-200/80 bg-white overflow-hidden rounded-2xl">
                <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50/60">
                  <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-2">
                    <Truck className="h-4 w-4" style={{ color: baseColor }} />
                    Delivery Zone
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 sm:p-5">
                  <FormField
                    control={form.control}
                    name="deliveryZone"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                          >
                            <Label
                              htmlFor="inside-dhaka"
                              className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${
                                field.value === "INSIDE_DHAKA"
                                  ? "border-[#ca428b] bg-pink-50/50"
                                  : "border-slate-200 hover:border-slate-300 bg-white"
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <RadioGroupItem
                                  value="INSIDE_DHAKA"
                                  id="inside-dhaka"
                                  className="mt-1"
                                />
                                <div>
                                  <p className="font-bold text-sm text-slate-900">
                                    {shippingConfigs.find(
                                      (c) => c.zoneName === "INSIDE_DHAKA",
                                    )?.description || "Inside Dhaka"}
                                  </p>
                                  <p className="text-xs text-slate-500 mt-0.5">
                                    Dhaka City Corporation areas
                                  </p>
                                </div>
                              </div>
                              <span
                                className="font-black text-base shrink-0 ml-2"
                                style={{ color: baseColor }}
                              >
                                ৳
                                {shippingConfigs.find(
                                  (c) => c.zoneName === "INSIDE_DHAKA",
                                )?.charge ?? DEFAULT_DELIVERY_CHARGES.INSIDE_DHAKA}
                              </span>
                            </Label>

                            <Label
                              htmlFor="outside-dhaka"
                              className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${
                                field.value === "OUTSIDE_DHAKA"
                                  ? "border-[#ca428b] bg-pink-50/50"
                                  : "border-slate-200 hover:border-slate-300 bg-white"
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <RadioGroupItem
                                  value="OUTSIDE_DHAKA"
                                  id="outside-dhaka"
                                  className="mt-1"
                                />
                                <div>
                                  <p className="font-bold text-sm text-slate-900">
                                    {shippingConfigs.find(
                                      (c) => c.zoneName === "OUTSIDE_DHAKA",
                                    )?.description || "Outside Dhaka"}
                                  </p>
                                  <p className="text-xs text-slate-500 mt-0.5">
                                    Other cities and districts
                                  </p>
                                </div>
                              </div>
                              <span
                                className="font-black text-base shrink-0 ml-2"
                                style={{ color: baseColor }}
                              >
                                ৳
                                {shippingConfigs.find(
                                  (c) => c.zoneName === "OUTSIDE_DHAKA",
                                )?.charge ?? DEFAULT_DELIVERY_CHARGES.OUTSIDE_DHAKA}
                              </span>
                            </Label>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Delivery Information Form */}
              <Card className="shadow-xs border border-slate-200/80 bg-white overflow-hidden rounded-2xl">
                <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50/60">
                  <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-2">
                    <MapPin className="h-4 w-4" style={{ color: baseColor }} />
                    Shipping Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-5 space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-semibold text-slate-700">
                            Full Name *
                          </FormLabel>
                          <FormControl>
                            <div className="relative">
                              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                              <Input
                                placeholder="John Doe"
                                className="pl-10 h-11 rounded-xl border-slate-200 focus-visible:ring-[#ca428b]/25"
                                {...field}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-semibold text-slate-700">
                            Phone Number *
                          </FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                              <Input
                                placeholder="017XXXXXXXX"
                                className="pl-10 h-11 rounded-xl border-slate-200 focus-visible:ring-[#ca428b]/25"
                                {...field}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-semibold text-slate-700">
                          Email Address{" "}
                          <span className="text-slate-400 font-normal">
                            (Optional)
                          </span>
                        </FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                            <Input
                              type="email"
                              placeholder="john@example.com"
                              className="pl-10 h-11 rounded-xl border-slate-200 focus-visible:ring-[#ca428b]/25"
                              {...field}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-semibold text-slate-700">
                          Delivery Address *
                        </FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Home className="absolute left-3.5 top-3.5 text-slate-400 w-4 h-4" />
                            <Textarea
                              placeholder="House, Road, Area, Apartment"
                              className="min-h-20 pl-10 pt-3 rounded-xl border-slate-200 focus-visible:ring-[#ca428b]/25"
                              {...field}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-semibold text-slate-700">
                            City
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Dhaka"
                              className="h-11 rounded-xl border-slate-200 focus-visible:ring-[#ca428b]/25"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="postalCode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-semibold text-slate-700">
                            Postal Code{" "}
                            <span className="text-slate-400 font-normal">
                              (Optional)
                            </span>
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="1212"
                              className="h-11 rounded-xl border-slate-200 focus-visible:ring-[#ca428b]/25"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Order Summary */}
            <div className="lg:col-span-4 space-y-5">
              <div className="sticky top-24 space-y-5">
                <Card className="shadow-sm border border-pink-100/90 bg-white overflow-hidden rounded-3xl">
                  {/* Gradient Header Strip matching Cart */}
                  <div
                    className="px-6 py-4 text-white flex items-center justify-between"
                    style={{
                      background:
                        "linear-gradient(135deg, #6b205a 0%, #ca428b 100%)",
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <ShoppingCart className="w-4 h-4" />
                      <h2 className="text-base font-bold tracking-tight">
                        Order Summary
                      </h2>
                    </div>
                    <span className="text-xs font-semibold bg-white/20 px-2.5 py-0.5 rounded-full">
                      {watchCheckoutType === "CART"
                        ? `${cartItems.length} ${cartItems.length === 1 ? "item" : "items"}`
                        : `${directQuantity} ${directQuantity === 1 ? "item" : "items"}`}
                    </span>
                  </div>

                  <CardContent className="p-6 space-y-5">
                    {/* Items Summary */}
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                        {watchCheckoutType === "CART"
                          ? `Items (${cartItems.length})`
                          : "Item Details"}
                      </h3>
                      <div className="space-y-2">
                        {watchCheckoutType === "CART"
                          ? cartItems.map((item, index) => (
                              <div
                                key={index}
                                className="flex justify-between items-center text-sm gap-2"
                              >
                                <span className="truncate text-slate-700 font-medium">
                                  {item.productName || "Product"}
                                  <span className="text-slate-400 ml-1">
                                    ×{item.quantity}
                                  </span>
                                </span>
                                <span className="font-semibold text-slate-900 shrink-0">
                                  ৳
                                  {((item.price || 0) * item.quantity).toFixed(2)}
                                </span>
                              </div>
                            ))
                          : selectedVariant && (
                              <div className="flex justify-between items-center text-sm gap-2">
                                <span className="truncate text-slate-700 font-medium">
                                  {
                                    availableVariants.find(
                                      (v) => v.id === selectedVariant,
                                    )?.productName
                                  }
                                  <span className="text-slate-400 ml-1">
                                    ×{directQuantity}
                                  </span>
                                </span>
                                <span className="font-semibold text-slate-900 shrink-0">
                                  ৳{productTotal.toFixed(2)}
                                </span>
                              </div>
                            )}
                      </div>
                    </div>

                    <div className="border-t border-dashed border-slate-200" />

                    {/* Coupon Code Section */}
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-1.5">
                        <Ticket className="w-3.5 h-3.5 text-[#ca428b]" />
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                          Have a Coupon?
                        </span>
                      </div>

                      {appliedCoupon ? (
                        <div className="flex items-center justify-between p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                          <div className="flex items-center gap-2">
                            <Tag className="w-4 h-4 text-emerald-600" />
                            <div>
                              <span className="font-bold text-xs text-emerald-800">
                                {appliedCoupon.coupon.code}
                              </span>
                              <span className="ml-1.5 text-xs font-semibold text-emerald-600">
                                (-৳{appliedCoupon.discountAmount.toFixed(2)})
                              </span>
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={handleRemoveCoupon}
                            className="h-7 w-7 p-0 text-slate-400 hover:text-rose-500 hover:bg-white rounded-full cursor-pointer"
                            title="Remove coupon"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <Input
                            placeholder="Enter coupon code"
                            value={couponInput}
                            onChange={(e) =>
                              setCouponInput(e.target.value.toUpperCase())
                            }
                            className="uppercase text-xs font-semibold h-10 rounded-xl border-slate-200"
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                handleApplyCoupon();
                              }
                            }}
                          />
                          <Button
                            type="button"
                            variant="outline"
                            onClick={handleApplyCoupon}
                            disabled={isApplyingCoupon || !couponInput.trim()}
                            className="h-10 px-4 text-xs font-bold shrink-0 rounded-xl border-pink-200 text-[#ca428b] hover:bg-pink-50 cursor-pointer"
                          >
                            {isApplyingCoupon ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              "Apply"
                            )}
                          </Button>
                        </div>
                      )}
                    </div>

                    <div className="border-t border-dashed border-slate-200" />

                    {/* Pricing Breakdown */}
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-500 font-medium">
                          Subtotal
                        </span>
                        <span className="text-slate-900 font-bold">
                          ৳{productTotal.toFixed(2)}
                        </span>
                      </div>

                      {discountAmount > 0 && (
                        <div className="flex justify-between items-center text-emerald-600 font-semibold text-sm">
                          <div className="flex items-center gap-1.5">
                            <Tag className="w-3.5 h-3.5" />
                            <span>Coupon Discount</span>
                          </div>
                          <span>-৳{discountAmount.toFixed(2)}</span>
                        </div>
                      )}

                      <div className="flex justify-between items-center text-sm">
                        <div>
                          <span className="text-slate-500 font-medium block">
                            Shipping
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {watchDeliveryZone === "INSIDE_DHAKA"
                              ? "Inside Dhaka delivery"
                              : "Outside Dhaka delivery"}
                          </span>
                        </div>
                        <span className="text-slate-900 font-bold">
                          ৳{deliveryCharge.toFixed(2)}
                        </span>
                      </div>

                      <div className="border-t border-slate-100 pt-3 flex items-baseline justify-between">
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                            Total Amount
                          </span>
                          <span className="text-[11px] text-slate-400">
                            Inclusive of all taxes
                          </span>
                        </div>
                        <span
                          className="text-2xl sm:text-3xl font-black tracking-tight"
                          style={{ color: baseColor }}
                        >
                          ৳{grandTotal.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <Button
                      type="submit"
                      form="checkout-form"
                      className="w-full h-12 rounded-2xl text-sm sm:text-base font-bold text-white shadow-lg shadow-pink-500/20 hover:opacity-95 transition-all cursor-pointer"
                      style={{
                        background: `linear-gradient(135deg, ${baseColor}, #db2777)`,
                      }}
                      disabled={
                        isLoading ||
                        (watchCheckoutType === "CART" &&
                          cartItems.length === 0) ||
                        (watchCheckoutType === "DIRECT" && !selectedVariant)
                      }
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Processing Your Order...
                        </>
                      ) : (
                        <>
                          <CreditCard className="mr-2 h-4 w-4" />
                          Place Order - ৳{grandTotal.toFixed(2)}
                        </>
                      )}
                    </Button>

                    <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 font-medium">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Secured by SSL Encryption</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Delivery Info Card */}
                <Card className="shadow-xs border border-slate-200/80 bg-white overflow-hidden rounded-2xl">
                  <CardHeader className="py-3.5 px-5 border-b border-slate-100 bg-slate-50/60">
                    <CardTitle
                      className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider"
                      style={{ color: baseColor }}
                    >
                      <Truck className="h-4 w-4" />
                      Delivery Info
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-5 space-y-2.5 text-xs sm:text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Zone</span>
                      <span className="font-semibold text-slate-800">
                        {watchDeliveryZone === "INSIDE_DHAKA"
                          ? "Inside Dhaka"
                          : "Outside Dhaka"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Charge</span>
                      <span className="font-semibold text-slate-800">
                        ৳{deliveryCharge.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Estimated Time</span>
                      <span className="font-semibold text-slate-800">
                        {watchDeliveryZone === "INSIDE_DHAKA"
                          ? "1-2 business days"
                          : "3-5 business days"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Tracking</span>
                      <span className="font-semibold text-slate-800">
                        Available after shipping
                      </span>
                    </div>
                  </CardContent>
                </Card>

                {/* Trust & Benefits Grid */}
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { icon: ShieldCheck, title: "100% Authentic" },
                    { icon: Lock, title: "Secure Payment" },
                    { icon: Clock, title: "Fast Delivery" },
                    { icon: CheckCircle, title: "Expert Support" },
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-white border border-slate-200/80 flex items-center gap-2.5 shadow-2xs"
                    >
                      <div className="w-8 h-8 rounded-lg bg-pink-50 flex items-center justify-center shrink-0">
                        <item.icon
                          className="w-4 h-4"
                          style={{ color: baseColor }}
                        />
                      </div>
                      <span className="text-xs font-semibold text-slate-700 leading-tight">
                        {item.title}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </Form>
  );
}
