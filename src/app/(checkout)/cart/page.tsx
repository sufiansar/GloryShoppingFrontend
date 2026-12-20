"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Trash2,
  Plus,
  Minus,
  ShoppingCart,
  ChevronRight,
  AlertCircle,
  Home,
  Heart,
  Shield,
  Ticket,
} from "lucide-react";
import { useCart } from "@/providers/CartProvider";
import {
  getCart,
  updateCartItem,
  removeCartItem,
} from "@/action/addToCart/addToCart.action";
import { toast } from "sonner";

interface CartItem {
  id: string;
  productId: string;
  variantId?: string;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  originalPrice?: number;
  slug?: string;
}

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { refreshCartCount } = useCart();

  const baseColor = "oklch(52.801% 0.15987 344.323)";

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async ({ showLoader = true } = {}) => {
    try {
      if (showLoader) {
        setIsLoading(true);
      }
      const result = await getCart();
      console.log("[CartPage] API Result:", result);

      // Parse cart items from response - handle various possible structures
      let items: any[] = [];

      if (result?.data?.items && Array.isArray(result.data.items)) {
        items = result.data.items;
      } else if (result?.items && Array.isArray(result.items)) {
        items = result.items;
      } else if (result?.data?.data?.items && Array.isArray(result.data.data.items)) {
        items = result.data.data.items;
      } else if (result?.data?.cartItems && Array.isArray(result.data.cartItems)) {
        items = result.data.cartItems;
      } else if (result?.cartItems && Array.isArray(result.cartItems)) {
        items = result.cartItems;
      } else if (Array.isArray(result?.data)) {
        items = result.data;
      } else if (Array.isArray(result)) {
        items = result;
      }

      console.log("[CartPage] Raw parsed items:", items);

      const validItems = items.filter(item => item !== null && typeof item === 'object');

      const normalizedItems: CartItem[] = validItems.map((item) => {
        let productImage = "/placeholder.png";
        if (item.productImage) productImage = item.productImage;
        else if (item.product?.images && item.product.images.length > 0) productImage = item.product.images[0];
        else if (item.variant?.images && item.variant.images.length > 0) productImage = item.variant.images[0];
        else if (item.image) productImage = item.image;
        else if (item.variant?.image) productImage = item.variant.image;

        return {
          id: item.id || item._id || Math.random().toString(),
          productId: item.productId || item.product?.id || item.variantId || item.id,
          variantId: item.variantId || item.variant?.id,
          slug: item.slug || item.product?.slug || item.variant?.product?.slug,
          productName: item.productName || item.product?.name || item.name || item.variant?.productName || "Unknown Product",
          productImage: productImage,
          price: item.price || item.unitPrice || item.product?.price || item.variant?.price || 0,
          quantity: item.quantity || 1,
          originalPrice: item.originalPrice || item.product?.originalPrice,
        };
      });

      // Sort items purely on frontend to guarantee order stability (jumping prevention)
      normalizedItems.sort((a, b) => a.id.localeCompare(b.id));

      console.log("[CartPage] Normalized items:", normalizedItems);
      setCartItems(normalizedItems);
      setError(null);
    } catch (err) {
      console.error("Error fetching cart:", err);
      setError("Error loading cart");
      setCartItems([]);
    } finally {
      if (showLoader) {
        setIsLoading(false);
      }
    }
  };

  const handleUpdateQuantity = async (
    productId: string,
    variantId: string | undefined,
    newQuantity: number,
  ) => {
    if (newQuantity < 1) return;

    try {
      const result = await updateCartItem({
        productId,
        variantId,
        quantity: newQuantity,
      });

      if (result && result.success === false) {
        setError(result.message || "Failed to update quantity");
        return;
      }

      setCartItems((items) =>
        items.map((item) => {
          if (variantId) {
            return item.productId === productId && item.variantId === variantId
              ? { ...item, quantity: newQuantity }
              : item;
          }
          return item.productId === productId
            ? { ...item, quantity: newQuantity }
            : item;
        }),
      );

      fetchCart({ showLoader: false });

      await refreshCartCount();
    } catch (err) {
      console.error("Error updating quantity:", err);
      setError("Failed to update quantity");
    }
  };

  const handleRemoveItem = async (productId: string, variantId?: string) => {
    try {
      const result = await removeCartItem(productId, variantId);

      if (result && result.success === false) {
        setError(result.message || "Failed to remove item");
        return;
      }

      setCartItems((items) =>
        items.filter((item) => {
          if (variantId) {
            return !(item.productId === productId && item.variantId === variantId);
          }
          return item.productId !== productId;
        }),
      );
      fetchCart({ showLoader: false });

      await refreshCartCount();
    } catch (err) {
      console.error("Error removing item:", err);
      setError("Failed to remove item");
    }
  };

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const total = subtotal;

  if (isLoading) {
    return (
      <div
        className="min-h-screen py-12 "
        style={{
          background: `linear-gradient(135deg, #fdf2f8, #fce7f3, #fbcfe8)`,
        }}
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <div className="relative">
                <div
                  className="absolute inset-0 rounded-full blur-xl opacity-50 animate-pulse"
                  style={{ backgroundColor: baseColor }}
                />
                <ShoppingCart
                  className="h-16 w-16 mx-auto relative animate-bounce"
                  style={{ color: baseColor }}
                />
              </div>
              <p className="text-slate-600 mt-4">Loading your cart...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div
        className="min-h-screen py-12"
        style={{
          background: `linear-gradient(135deg, #fdf2f8, #fce7f3, #fbcfe8)`,
        }}
      >
        <div className="container mx-auto px-4">
          <Card className="max-w-2xl mx-auto border-0 shadow-2xl rounded-3xl overflow-hidden">
            <div
              className="h-2 w-full"
              style={{
                background: `linear-gradient(90deg, ${baseColor}, #db2777, #2563eb)`,
              }}
            />
            <CardContent className="p-12 text-center">
              <div className="inline-flex p-4 bg-linear-to-br from-pink-50 to-purple-50 rounded-3xl mb-6 border border-pink-100">
                <ShoppingCart
                  className="h-16 w-16"
                  style={{ color: baseColor }}
                  strokeWidth={1.5}
                />
              </div>
              <h2
                className="text-3xl font-bold mb-3"
                style={{
                  background: `linear-gradient(135deg, ${baseColor}, #db2777)`,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                Your cart is empty
              </h2>
              <p className="text-slate-600 mb-8 max-w-sm mx-auto">
                Add some beautiful products to get started!
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  asChild
                  className="text-white shadow-lg hover:shadow-xl transition-all transform hover:scale-[1.02]"
                  style={{
                    background: `linear-gradient(135deg, ${baseColor}, #db2777)`,
                  }}
                >
                  <Link href="/product" className="px-8">
                    <Home className="mr-2 h-4 w-4" />
                    Continue Shopping
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  asChild
                  className="border-2"
                  style={{ borderColor: `${baseColor}40` }}
                >
                  <Link href="/wishlist">
                    <Heart
                      className="mr-2 h-4 w-4"
                      style={{ color: baseColor }}
                    />
                    View Wishlist
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-b from-[#fff7fa] via-white to-[#fdf9fb] py-6 md:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Bar: Breadcrumb + 3-Step Bag Progress */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-pink-100/80">
          <div className="flex items-center gap-2 text-xs sm:text-sm">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-slate-500 hover:text-[#ca428b] transition-colors font-medium"
            >
              <Home className="w-4 h-4 text-[#ca428b]" />
              <span>Home</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            <span className="font-semibold text-slate-900">Shopping Bag</span>
          </div>

          {/* 3-Step Checkout Progress Pill */}
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ca428b] text-white shadow-xs">
              <span className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center text-[10px]">
                1
              </span>
              Bag
            </span>
            <span className="w-4 h-px bg-pink-200" />
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-400">
              <span className="w-4 h-4 rounded-full bg-slate-100 flex items-center justify-center text-[10px]">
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

        {/* Page Title & Continue Shopping */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-slate-900">
                Your Shopping Bag
              </h1>
              <Badge
                className="rounded-full px-3 py-1 text-xs font-bold text-white border-none"
                style={{ backgroundColor: baseColor }}
              >
                {cartItems.length}{" "}
                {cartItems.length === 1 ? "Item" : "Items"}
              </Badge>
            </div>
            <p className="text-sm text-slate-500 mt-1">
              Review your selected products and adjust quantities before checkout.
            </p>
          </div>

          <Link
            href="/product"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#ca428b] hover:underline shrink-0"
          >
            <span>Continue Shopping</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {error && (
          <div className="mb-6">
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-rose-500 shrink-0" />
              <p className="text-sm font-medium text-rose-700">{error}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left: Cart Items List */}
          <div className="lg:col-span-8 space-y-4">
            {cartItems.map((item) => {
              const lineTotal = item.price * item.quantity;
              const lineOriginal = item.originalPrice
                ? item.originalPrice * item.quantity
                : null;
              const discountPct =
                item.originalPrice && item.originalPrice > item.price
                  ? Math.round(
                      ((item.originalPrice - item.price) / item.originalPrice) *
                        100,
                    )
                  : 0;

              return (
                <div
                  key={item.id}
                  className="group relative bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:border-[#ca428b]/35 hover:shadow-md transition-all duration-300 overflow-hidden"
                >
                  {/* Subtle left accent bar on hover */}
                  <div
                    className="absolute inset-y-0 left-0 w-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ backgroundColor: baseColor }}
                  />

                  <div className="p-4 sm:p-5 md:p-6 flex flex-col sm:flex-row gap-4 sm:gap-6">
                    {/* Product Thumbnail */}
                    <Link
                      href={`/product/${item.slug || item.productId}`}
                      className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-slate-50 border border-slate-100 shrink-0 mx-auto sm:mx-0"
                    >
                      <Image
                        src={item.productImage}
                        alt={item.productName}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </Link>

                    {/* Details + Controls */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-4">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="min-w-0 space-y-1.5 text-center sm:text-left">
                          <Link href={`/product/${item.slug || item.productId}`}>
                            <h3 className="text-base sm:text-lg font-bold text-slate-900 hover:text-[#ca428b] transition-colors line-clamp-2">
                              {item.productName}
                            </h3>
                          </Link>
                          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[11px] font-semibold">
                              <Shield className="w-3 h-3" />
                              100% Authentic
                            </span>
                            <span className="text-xs text-slate-400 font-medium">
                              ৳{item.price.toFixed(2)} / unit
                            </span>
                          </div>
                        </div>

                        {/* Line Price */}
                        <div className="text-center sm:text-right shrink-0">
                          <div
                            className="text-xl font-black tracking-tight"
                            style={{ color: baseColor }}
                          >
                            ৳{lineTotal.toFixed(2)}
                          </div>
                          {lineOriginal && lineOriginal > lineTotal && (
                            <div className="flex items-center justify-center sm:justify-end gap-1.5 mt-0.5">
                              <span className="text-xs text-slate-400 line-through">
                                ৳{lineOriginal.toFixed(2)}
                              </span>
                              {discountPct > 0 && (
                                <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200/70">
                                  -{discountPct}%
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Bottom Row: Quantity Stepper + Remove */}
                      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                        <div className="inline-flex items-center bg-slate-50 p-1 rounded-xl border border-slate-200/80">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-lg hover:bg-white hover:shadow-2xs text-slate-700 cursor-pointer"
                            onClick={() =>
                              handleUpdateQuantity(
                                item.productId,
                                item.variantId,
                                item.quantity - 1,
                              )
                            }
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </Button>
                          <span className="w-10 text-center font-bold text-slate-900 text-sm">
                            {item.quantity}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-lg hover:bg-white hover:shadow-2xs text-slate-700 cursor-pointer"
                            onClick={() =>
                              handleUpdateQuantity(
                                item.productId,
                                item.variantId,
                                item.quantity + 1,
                              )
                            }
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </Button>
                        </div>

                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl h-8 px-3 transition-colors font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                          onClick={() =>
                            handleRemoveItem(item.productId, item.variantId)
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remove</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Order Summary Sidebar */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 space-y-4">
              <div className="bg-white rounded-3xl border border-pink-100/90 shadow-sm overflow-hidden">
                {/* Sleek Gradient Header Strip */}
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
                    {cartItems.length}{" "}
                    {cartItems.length === 1 ? "item" : "items"}
                  </span>
                </div>

                <div className="p-6 space-y-5">
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between items-center text-slate-600">
                      <span>Bag Subtotal</span>
                      <span className="font-semibold text-slate-900">
                        ৳{subtotal.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-slate-600">
                      <span>Delivery Charge</span>
                      <span className="text-xs font-medium text-slate-400">
                        Calculated at checkout
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-baseline justify-between">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                        Estimated Total
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Taxes included where applicable
                      </span>
                    </div>
                    <div
                      className="text-2xl sm:text-3xl font-black tracking-tight"
                      style={{ color: baseColor }}
                    >
                      ৳{total.toFixed(2)}
                    </div>
                  </div>

                  <Button
                    className="w-full h-12 text-sm sm:text-base font-bold text-white shadow-lg shadow-pink-500/20 hover:opacity-95 transition-all rounded-2xl group cursor-pointer"
                    style={{
                      background: `linear-gradient(135deg, ${baseColor}, #db2777)`,
                    }}
                    asChild
                  >
                    <Link
                      href="/checkout"
                      className="flex items-center justify-center gap-2"
                    >
                      <span>Proceed to Checkout</span>
                      <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </Button>

                  <div className="pt-2 flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-400">
                    <Shield className="w-3.5 h-3.5 text-emerald-500" />
                    <span>100% Secure &amp; Encrypted Checkout</span>
                  </div>
                </div>
              </div>

              {/* Minimal Guarantee Strip */}
              <div className="rounded-2xl bg-pink-50/70 border border-pink-100 p-4 flex items-center gap-3.5">
                <div className="bg-white h-10 w-10 rounded-xl flex items-center justify-center border border-pink-100 shrink-0 text-[#ca428b]">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">
                    Glory Authentic Guarantee
                  </h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed mt-0.5">
                    Verified authentic products with fast nationwide delivery.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
