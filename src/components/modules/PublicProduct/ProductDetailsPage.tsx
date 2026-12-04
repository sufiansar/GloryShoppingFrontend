"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  Share2,
  Truck,
  ShieldCheck,
  Star,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Package,
  ZoomIn,
  Plus,
  Minus,
  CheckCircle2,
  Award,
  Home,
  MessageSquare,
  Ticket,
  FileText,
  FlaskConical,
  HelpCircle,
  Copy,
  Sparkles,
  Droplet,
  AlertTriangle,
  ShieldAlert,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Product } from "@/types/product.interface";
import ProductCard from "./ProductCard";
import AddToCartButton from "../Cart/AddToCartButton";
import { trackViewItem } from "@/lib/gtm";
import { ReviewForm } from "../Review/CreateReview";
import { cn } from "@/lib/utils";
import RichTextViewer from "@/components/Shared/RichTextViewer";
import { hasRichTextContent, isHtmlContent } from "@/lib/sanitizeHtml";

interface Variant {
  id?: string;
  images: string[];
  name?: string;
  color?: string;
  size?: string;
  sku?: string;
  price?: number;
  stock?: number;
}

interface ReviewItem {
  id?: string;
  rating?: number;
  comment?: string;
  createdAt?: string;
  user?: {
    name?: string;
    fullName?: string;
    email?: string;
  };
  userId?: string;
}

interface ProductDetailsPageProps {
  product: Product;
  relatedProducts: Product[];
  variants?: Variant[];
  reviews?: ReviewItem[];
  applicableCoupons?: any[];
}

export default function ProductDetailsPage({
  product,
  relatedProducts,
  variants = [],
  reviews = [],
  applicableCoupons = [],
}: ProductDetailsPageProps) {
  const router = useRouter();

  const productVariants =
    variants.length > 0 ? variants : product?.variants || [];

  const allImages = useMemo(() => {
    const raw = [
      product?.thumbleImage,
      ...productVariants.flatMap((v) => v.images || []),
    ].filter(Boolean) as string[];
    return Array.from(new Set(raw));
  }, [product?.thumbleImage, productVariants]);

  const [selectedImage, setSelectedImage] = useState(allImages[0] || "");
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(
    productVariants.length > 0 ? productVariants[0] : null,
  );
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 50, y: 50 });
  const [activeTab, setActiveTab] = useState<"description" | "ingredients" | "faq" | "reviews">("description");
  const [isTabExpanded, setIsTabExpanded] = useState(true);
  const [showReviewForm, setShowReviewForm] = useState(false);

  const handleTabSelect = (tab: "description" | "ingredients" | "faq" | "reviews") => {
    if (activeTab === tab) {
      setIsTabExpanded((prev) => !prev);
    } else {
      setActiveTab(tab);
      setIsTabExpanded(true);
    }
  };

  const handleJumpToReviews = () => {
    setActiveTab("reviews");
    setIsTabExpanded(true);
    document.getElementById("product-info-tabs")?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (product) {
      trackViewItem({
        item_id: product.id || product.slug || "",
        item_name: product.name,
        price: selectedVariant?.price || product.price || 0,
        item_category: product.category?.name,
        item_brand: product.brand?.name,
      });
    }
  }, [product?.id]);

  const availableStock = selectedVariant
    ? (selectedVariant.stock ?? product?.stock ?? 0)
    : (product?.stock ?? 0);

  const isOutOfStock = availableStock <= 0;

  const displayPrice = selectedVariant?.price || product?.price || 0;
  const originalPrice =
    product?.discount && product.discount > 0
      ? displayPrice * (1 + product.discount / 100)
      : null;

  const hasDescription =
    hasRichTextContent(product?.description) || Boolean(product?.shortDesc?.trim());

  const hasFaq = Boolean(product?.faquestions?.trim());

  const currentImageIndex = allImages.indexOf(selectedImage);

  const handlePrevImage = () => {
    if (allImages.length <= 1) return;
    const prevIdx = (currentImageIndex - 1 + allImages.length) % allImages.length;
    setSelectedImage(allImages[prevIdx]);
  };

  const handleNextImage = () => {
    if (allImages.length <= 1) return;
    const nextIdx = (currentImageIndex + 1) % allImages.length;
    setSelectedImage(allImages[nextIdx]);
  };

  const handleBuyNow = () => {
    const variantId = selectedVariant?.id || product?.variants?.[0]?.id;
    if (!variantId) {
      toast.error("Please select a product option");
      return;
    }
    router.push(
      `/checkout?type=DIRECT&variantId=${variantId}&quantity=${quantity}`,
    );
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.name,
          url: window.location.href,
        });
      } catch {
        // User cancelled native share sheet
      }
    } else {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Product link copied to clipboard!");
    }
  };

  const handleQuantityChange = (change: number) => {
    const maxStock = availableStock > 0 ? availableStock : 1;
    const newQuantity = quantity + change;
    if (newQuantity >= 1 && newQuantity <= maxStock) {
      setQuantity(newQuantity);
    }
  };

  const handleVariantSelect = (variant: Variant) => {
    setSelectedVariant(variant);
    if (variant.images && variant.images.length > 0) {
      setSelectedImage(variant.images[0]);
    }
    const nextStock = variant.stock ?? product?.stock ?? 0;
    if (nextStock > 0 && quantity > nextStock) {
      setQuantity(nextStock);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePosition({ x, y });
  };

  const getSafetyColor = (level?: string) => {
    switch (level) {
      case "SAFE":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "MODERATE":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "CAUTION":
        return "bg-orange-50 text-orange-700 border-orange-200";
      case "RESTRICTED":
        return "bg-purple-50 text-purple-700 border-purple-200";
      case "UNSAFE":
        return "bg-rose-50 text-rose-700 border-rose-200";
      default:
        return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  const renderIngredientDetail = (
    value: string,
    mode: "bullet" | "step" = "bullet",
    textClass = "text-slate-700",
  ) => {
    if (isHtmlContent(value)) {
      return <RichTextViewer content={value} className={cn("text-xs sm:text-sm", textClass)} />;
    }

    const lines = value
      .replace(/\r\n/g, "\n")
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean);

    if (lines.length <= 1) {
      return <p className={cn("text-xs sm:text-sm leading-relaxed", textClass)}>{lines[0]}</p>;
    }

    return (
      <ul className="space-y-1.5">
        {lines.map((line, i) => {
          const cleanLine = line.replace(/^[-•*]\s*/, "").replace(/^\d+[.)]\s*/, "");
          const colonMatch = cleanLine.match(/^([^:]{2,40}):\s+(.+)$/);

          return (
            <li
              key={i}
              className={cn("flex items-start gap-2 text-xs sm:text-sm leading-snug", textClass)}
            >
              <span className="font-semibold shrink-0 mt-[1px] opacity-75">
                {mode === "step" ? `${i + 1}.` : "•"}
              </span>
              <span>
                {colonMatch ? (
                  <>
                    <strong className="font-semibold">{colonMatch[1]}:</strong> {colonMatch[2]}
                  </>
                ) : (
                  cleanLine
                )}
              </span>
            </li>
          );
        })}
      </ul>
    );
  };

  if (!product) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-slate-500">
        Product not found
      </div>
    );
  }

  const ratingValue = product?.averageRating
    ? Number(product.averageRating).toFixed(1)
    : "4.8";

  return (
    <div className="w-full min-h-screen bg-[#fafafc] text-slate-900 pb-28 lg:pb-16">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-8">
        {/* Clean Breadcrumbs */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center flex-wrap gap-1.5 text-xs sm:text-sm text-slate-500"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-1 hover:text-[#ca428b] transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
          <Link
            href="/product"
            className="hover:text-[#ca428b] transition-colors"
          >
            Products
          </Link>
          {product.category?.name && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
              {product.category.slug ? (
                <Link
                  href={`/categorys/${product.category.slug}`}
                  className="hover:text-[#ca428b] transition-colors"
                >
                  {product.category.name}
                </Link>
              ) : (
                <span>{product.category.name}</span>
              )}
            </>
          )}
          <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
          <span className="font-medium text-slate-800 line-clamp-1 max-w-[220px] sm:max-w-md">
            {product.name}
          </span>
        </nav>

        {/* Main Hero: Image Gallery + Purchase Info */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
          {/* Left Column: Product Gallery */}
          <div className="w-full min-w-0 space-y-4">
            <div
              className="relative aspect-square w-full bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden group cursor-crosshair"
              onMouseEnter={() => setIsZoomed(true)}
              onMouseLeave={() => setIsZoomed(false)}
              onMouseMove={handleMouseMove}
            >
              {selectedImage ? (
                <>
                  <div
                    className={cn(
                      "relative w-full h-full p-6 sm:p-10 transition-opacity duration-300",
                      isZoomed ? "lg:opacity-0" : "opacity-100",
                    )}
                  >
                    <Image
                      src={selectedImage}
                      alt={product.name}
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-contain p-4 sm:p-8"
                      priority
                    />
                  </div>
                  {isZoomed && (
                    <div
                      className="absolute inset-0 bg-white hidden lg:block"
                      style={{
                        backgroundImage: `url(${selectedImage})`,
                        backgroundPosition: `${mousePosition.x}% ${mousePosition.y}%`,
                        backgroundSize: "220%",
                        backgroundRepeat: "no-repeat",
                      }}
                    />
                  )}
                </>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 gap-2">
                  <Package className="h-20 w-20" />
                  <span className="text-xs font-medium">No image available</span>
                </div>
              )}

              {/* Corner Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-1.5 z-10 pointer-events-none">
                {product?.discount && product.discount > 0 && (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-rose-600 text-white shadow-xs">
                    -{product.discount}% OFF
                  </span>
                )}
                {product?.isNew && (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-900 text-white shadow-xs">
                    New Arrival
                  </span>
                )}
              </div>

              {/* Zoom Hint */}
              {selectedImage && (
                <div className="absolute bottom-4 right-4 hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-xs border border-slate-200/80 text-[11px] font-medium text-slate-500 shadow-2xs pointer-events-none">
                  <ZoomIn className="w-3.5 h-3.5" />
                  <span>Hover to zoom</span>
                </div>
              )}

              {/* Gallery Prev / Next Arrows */}
              {allImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePrevImage();
                    }}
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/90 hover:bg-white border border-slate-200/80 shadow-sm flex items-center justify-center text-slate-700 opacity-90 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity cursor-pointer z-10"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleNextImage();
                    }}
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/90 hover:bg-white border border-slate-200/80 shadow-sm flex items-center justify-center text-slate-700 opacity-90 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity cursor-pointer z-10"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail Strip */}
            {allImages.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1 scrollbar-premium">
                {allImages.map((img, idx) => {
                  const isActive = selectedImage === img;
                  return (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      onClick={() => setSelectedImage(img)}
                      className={cn(
                        "relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 bg-white shrink-0 transition-all cursor-pointer p-1",
                        isActive
                          ? "border-[#ca428b] ring-2 ring-[#ca428b]/20 shadow-xs"
                          : "border-slate-200/80 hover:border-slate-300 opacity-80 hover:opacity-100",
                      )}
                    >
                      <Image
                        src={img}
                        alt={`${product.name} view ${idx + 1}`}
                        fill
                        sizes="80px"
                        className="object-contain p-1"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Product Purchase Summary */}
          <div className="w-full min-w-0 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-7 lg:p-8 space-y-6 lg:sticky lg:top-24">
            {/* Brand & Category Pills */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {product.brand?.name && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-pink-50 text-[#ca428b] border border-pink-100">
                    {product.brand.name}
                  </span>
                )}
                {product.category?.name && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                    {product.category.name}
                  </span>
                )}
                {product?.isBestSeller && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200/70">
                    <Award className="w-3.5 h-3.5" />
                    Bestseller
                  </span>
                )}
              </div>

              {(selectedVariant?.sku || product?.slug) && (
                <span className="text-[11px] font-mono text-slate-400">
                  SKU: {selectedVariant?.sku || product?.slug}
                </span>
              )}
            </div>

            {/* Product Title & Rating */}
            <div className="space-y-3">
              <h1 className="text-2xl sm:text-3xl lg:text-[2rem] font-bold tracking-tight text-slate-900 leading-snug">
                {product?.name}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-sm">
                <button
                  type="button"
                  onClick={handleJumpToReviews}
                  className="inline-flex items-center gap-1.5 text-slate-700 hover:text-[#ca428b] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={cn(
                          "w-4 h-4",
                          star <= Math.round(Number(ratingValue))
                            ? "text-amber-400 fill-amber-400"
                            : "text-slate-200 fill-slate-200",
                        )}
                      />
                    ))}
                  </div>
                  <span className="font-semibold">{ratingValue}</span>
                  <span className="text-slate-400">
                    ({product?.reviewCount || reviews.length || 0} reviews)
                  </span>
                </button>

                <span className="text-slate-200">|</span>

                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full",
                    isOutOfStock
                      ? "bg-rose-50 text-rose-600"
                      : availableStock < 10
                      ? "bg-amber-50 text-amber-700"
                      : "bg-emerald-50 text-emerald-700",
                  )}
                >
                  <span
                    className={cn(
                      "w-1.5 h-1.5 rounded-full",
                      isOutOfStock
                        ? "bg-rose-500"
                        : availableStock < 10
                        ? "bg-amber-500"
                        : "bg-emerald-500",
                    )}
                  />
                  {isOutOfStock
                    ? "Out of Stock"
                    : availableStock < 10
                    ? `Only ${availableStock} left`
                    : "In Stock"}
                </span>
              </div>

              {product?.shortDesc && (
                <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed pt-1">
                  {product.shortDesc}
                </p>
              )}
            </div>

            {/* Pricing Block */}
            <div className="rounded-xl bg-slate-50/90 border border-slate-200/70 p-4 sm:p-5">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                  ৳{(displayPrice * quantity).toFixed(2)}
                </span>

                {originalPrice && originalPrice > displayPrice && (
                  <span className="text-lg sm:text-xl text-slate-400 line-through font-medium">
                    ৳{(originalPrice * quantity).toFixed(2)}
                  </span>
                )}

                {product?.discount && product.discount > 0 && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold bg-rose-100 text-rose-700">
                    Save {product.discount}%
                  </span>
                )}
              </div>

              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                {quantity > 1 && (
                  <span className="font-medium text-slate-600">
                    ৳{displayPrice.toFixed(2)} per unit
                  </span>
                )}
                <span>Inclusive of all taxes • Authentic product guarantee</span>
              </div>
            </div>

            {/* Applicable Coupon Offers */}
            {applicableCoupons && applicableCoupons.length > 0 && (
              <div className="rounded-xl bg-pink-50/60 border border-pink-200/70 p-4 space-y-2.5">
                <div className="flex items-center gap-2">
                  <Ticket className="w-4 h-4 text-[#ca428b]" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Available Offers
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {applicableCoupons.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-pink-200 text-xs shadow-2xs"
                    >
                      <span className="font-bold text-slate-900 font-mono tracking-wide">
                        {c.code}
                      </span>
                      <span className="text-[#ca428b] font-semibold">
                        {c.discountType === "PERCENTAGE"
                          ? `${c.discountValue}% OFF`
                          : `৳${c.discountValue} OFF`}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(c.code);
                          toast.success(`Copied coupon code ${c.code}!`);
                        }}
                        className="ml-0.5 inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-pink-100 hover:bg-pink-200 text-[#ca428b] transition-colors cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                        Copy
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Variants Selector */}
            {productVariants.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Select Size / Variant
                  </span>
                  {selectedVariant?.size && (
                    <span className="text-xs font-semibold text-[#ca428b]">
                      {selectedVariant.size}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {productVariants.map((variant, idx) => {
                    const isSelected = selectedVariant?.id
                      ? selectedVariant.id === variant.id
                      : selectedVariant === variant;
                    const variantStock = variant.stock ?? product?.stock ?? 0;

                    return (
                      <button
                        key={variant.id || idx}
                        type="button"
                        onClick={() => handleVariantSelect(variant)}
                        className={cn(
                          "px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all cursor-pointer flex items-center gap-2",
                          isSelected
                            ? "bg-[#ca428b] text-white border-[#ca428b] shadow-sm"
                            : "bg-white text-slate-700 border-slate-200 hover:border-[#ca428b]/50 hover:bg-pink-50/30",
                          variantStock === 0 && !isSelected && "opacity-60",
                        )}
                      >
                        <span>{variant.size}</span>
                        {variant.price && variant.price !== product.price && (
                          <span
                            className={cn(
                              "text-xs font-medium",
                              isSelected ? "text-pink-100" : "text-slate-500",
                            )}
                          >
                            ৳{variant.price}
                          </span>
                        )}
                        {variantStock > 0 && variantStock < 10 && (
                          <span
                            className={cn(
                              "text-[10px] px-1.5 py-0.5 rounded-md font-medium",
                              isSelected
                                ? "bg-white/20 text-white"
                                : "bg-amber-50 text-amber-700",
                            )}
                          >
                            {variantStock} left
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity & Purchase CTA Row */}
            <div className="space-y-4 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block">
                    Quantity
                  </span>
                  <span className="text-xs text-slate-500">
                    {availableStock} units available
                  </span>
                </div>

                <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                    className="h-9 w-9 rounded-lg hover:bg-white text-slate-700 disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-11 text-center font-bold text-base text-slate-900 select-none">
                    {quantity}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleQuantityChange(1)}
                    disabled={isOutOfStock || quantity >= availableStock}
                    aria-label="Increase quantity"
                    className="h-9 w-9 rounded-lg hover:bg-white text-slate-700 disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Desktop Action Buttons */}
              <div className="hidden lg:flex items-center gap-3">
                <AddToCartButton
                  productId={product.id!}
                  productName={product.name}
                  price={displayPrice}
                  variantId={selectedVariant?.id || product?.variants?.[0]?.id}
                  quantity={quantity}
                  isOutOfStock={isOutOfStock}
                  className="flex-1 h-12 rounded-xl text-base font-bold shadow-sm hover:shadow-md transition-all cursor-pointer"
                />
                <Button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={isOutOfStock}
                  className="flex-1 h-12 rounded-xl text-base font-bold bg-slate-900 hover:bg-slate-800 text-white shadow-sm hover:shadow-md transition-all cursor-pointer disabled:opacity-50"
                >
                  Buy Now
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsWishlisted(!isWishlisted);
                    toast.success(
                      !isWishlisted ? "Added to wishlist" : "Removed from wishlist",
                    );
                  }}
                  aria-label="Toggle wishlist"
                  className={cn(
                    "h-12 w-12 rounded-xl shrink-0 cursor-pointer transition-colors",
                    isWishlisted
                      ? "bg-rose-50 border-rose-200 text-rose-500 hover:bg-rose-100"
                      : "border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50",
                  )}
                >
                  <Heart className={cn("w-5 h-5", isWishlisted && "fill-current")} />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleShare}
                  aria-label="Share product"
                  className="h-12 w-12 rounded-xl border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50 shrink-0 cursor-pointer"
                >
                  <Share2 className="w-5 h-5" />
                </Button>
              </div>
            </div>

            {/* Skin Types & Concerns Badges (if present) */}
            {((product.skinTypes && product.skinTypes.length > 0) ||
              (product.concerns && product.concerns.length > 0)) && (
              <div className="pt-3 border-t border-slate-100 space-y-2.5 text-xs">
                {product.skinTypes && product.skinTypes.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-slate-500 mr-1">
                      Skin Type:
                    </span>
                    {product.skinTypes.map((st, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium"
                      >
                        {st.skinType?.name}
                      </span>
                    ))}
                  </div>
                )}
                {product.concerns && product.concerns.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-slate-500 mr-1">
                      Targets:
                    </span>
                    {product.concerns.map((sc, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-0.5 rounded-full bg-pink-50 text-[#ca428b] font-medium"
                      >
                        {sc.skinConcern?.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Clean Trust Guarantees Strip */}
            <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-slate-100">
              <div className="flex flex-col items-center text-center p-2.5 rounded-xl bg-slate-50/80">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mb-1" />
                <span className="text-[11px] font-semibold text-slate-800">
                  100% Authentic
                </span>
              </div>
              <div className="flex flex-col items-center text-center p-2.5 rounded-xl bg-slate-50/80">
                <Truck className="w-4 h-4 text-[#ca428b] mb-1" />
                <span className="text-[11px] font-semibold text-slate-800">
                  Fast Delivery
                </span>
              </div>
              <div className="flex flex-col items-center text-center p-2.5 rounded-xl bg-slate-50/80">
                <ShieldCheck className="w-4 h-4 text-blue-600 mb-1" />
                <span className="text-[11px] font-semibold text-slate-800">
                  Verified Quality
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Tabbed & Collapsible Product Information (Description / FAQ / Reviews) */}
        <div
          id="product-info-tabs"
          className="mt-10 sm:mt-14 bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden scroll-mt-24"
        >
          {/* Tab Header Bar */}
          <div className="flex items-center justify-between gap-2 px-4 sm:px-6 pt-3 pb-0 border-b border-slate-200/80 bg-slate-50/50">
            <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto">
              <button
                type="button"
                onClick={() => handleTabSelect("description")}
                className={cn(
                  "inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-all whitespace-nowrap cursor-pointer -mb-px",
                  activeTab === "description"
                    ? "border-[#ca428b] text-[#ca428b]"
                    : "border-transparent text-slate-600 hover:text-slate-900",
                )}
              >
                <FileText className="w-4 h-4" />
                <span>Description</span>
              </button>

              <button
                type="button"
                onClick={() => handleTabSelect("ingredients")}
                className={cn(
                  "inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-all whitespace-nowrap cursor-pointer -mb-px",
                  activeTab === "ingredients"
                    ? "border-[#ca428b] text-[#ca428b]"
                    : "border-transparent text-slate-600 hover:text-slate-900",
                )}
              >
                <FlaskConical className="w-4 h-4" />
                <span>
                  Ingredients
                  {product?.ingredients && product.ingredients.length > 0
                    ? ` (${product.ingredients.length})`
                    : ""}
                </span>
              </button>

              {hasFaq && (
                <button
                  type="button"
                  onClick={() => handleTabSelect("faq")}
                  className={cn(
                    "inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-all whitespace-nowrap cursor-pointer -mb-px",
                    activeTab === "faq"
                      ? "border-[#ca428b] text-[#ca428b]"
                      : "border-transparent text-slate-600 hover:text-slate-900",
                  )}
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>FAQ</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => handleTabSelect("reviews")}
                className={cn(
                  "inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-all whitespace-nowrap cursor-pointer -mb-px",
                  activeTab === "reviews"
                    ? "border-[#ca428b] text-[#ca428b]"
                    : "border-transparent text-slate-600 hover:text-slate-900",
                )}
              >
                <Star className={cn("w-4 h-4", activeTab === "reviews" && "fill-[#ca428b]")} />
                <span>Reviews ({product?.reviewCount || reviews.length || 0})</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsTabExpanded((prev) => !prev)}
              aria-label={isTabExpanded ? "Collapse section" : "Expand section"}
              className="p-2 mb-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 transition-colors cursor-pointer shrink-0"
              title={isTabExpanded ? "Collapse" : "Expand"}
            >
              <ChevronDown
                className={cn(
                  "w-4 h-4 transition-transform duration-300",
                  isTabExpanded ? "rotate-180" : "rotate-0",
                )}
              />
            </button>
          </div>

          {/* Tab Panel Content (renders ONLY the selected tab when expanded) */}
          {isTabExpanded && (
            <div className="p-5 sm:p-8 animate-in fade-in duration-200">
              {activeTab === "description" && (
                <div>
                  <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100">
                    <div className="h-9 w-9 rounded-xl bg-pink-50 text-[#ca428b] flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-slate-900">
                        Product Description
                      </h2>
                      <p className="text-xs text-slate-500">
                        About this product, benefits &amp; usage
                      </p>
                    </div>
                  </div>

                  {hasDescription ? (
                    <div className="space-y-4">
                      {hasRichTextContent(product?.description) ? (
                        <RichTextViewer content={product.description} />
                      ) : (
                        <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                          {product.shortDesc}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-400 italic">
                      No detailed product description available.
                    </p>
                  )}
                </div>
              )}

              {activeTab === "ingredients" && (
                <div>
                  <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100">
                    <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <FlaskConical className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-slate-900">
                        Ingredients
                      </h2>
                      <p className="text-xs text-slate-500">
                        Active formulation &amp; safety details
                      </p>
                    </div>
                  </div>

                  {product?.ingredients && product.ingredients.length > 0 ? (
                    <div className="space-y-4">
                      {product.ingredients.map((item: any, idx: number) => {
                        const ing = item?.ingredient || item;
                        const hasBenefits = hasRichTextContent(ing?.benefits);
                        const hasUsage = hasRichTextContent(ing?.usage);
                        const hasSideEffects = hasRichTextContent(ing?.sideEffects);
                        const hasPrecautions = hasRichTextContent(ing?.precautions);
                        const hasDesc = hasRichTextContent(ing?.description);

                        return (
                          <div
                            key={ing?.id || idx}
                            className="p-5 sm:p-6 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-4"
                          >
                            {/* Ingredient Name & Safety Level */}
                            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/60">
                              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                                {ing?.name}
                              </h3>
                              <Badge
                                variant="outline"
                                className={cn(
                                  "text-[11px] font-bold px-3 py-0.5 uppercase tracking-wider shrink-0 rounded-full",
                                  getSafetyColor(ing?.safetyLevel),
                                )}
                              >
                                {ing?.safetyLevel || "SAFE"}
                              </Badge>
                            </div>

                            {/* Description (Rich Text) */}
                            {hasDesc && (
                              <div className="text-sm text-slate-700">
                                <RichTextViewer content={ing.description} />
                              </div>
                            )}

                            {/* Benefits, Usage, Side Effects, Precautions */}
                            {(hasBenefits || hasUsage || hasSideEffects || hasPrecautions) && (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
                                {hasBenefits && (
                                  <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200/60 space-y-2">
                                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
                                      <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                                      <span>Benefits</span>
                                    </div>
                                    {renderIngredientDetail(ing.benefits, "bullet", "text-emerald-950/85")}
                                  </div>
                                )}

                                {hasUsage && (
                                  <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-200/60 space-y-2">
                                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-800">
                                      <Droplet className="w-3.5 h-3.5 text-sky-600" />
                                      <span>Usage</span>
                                    </div>
                                    {renderIngredientDetail(ing.usage, "step", "text-sky-950/85")}
                                  </div>
                                )}

                                {hasSideEffects && (
                                  <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/60 space-y-2">
                                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800">
                                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                                      <span>Side Effects</span>
                                    </div>
                                    {renderIngredientDetail(ing.sideEffects, "bullet", "text-amber-950/85")}
                                  </div>
                                )}

                                {hasPrecautions && (
                                  <div className="p-4 rounded-xl bg-rose-50/70 border border-rose-200/60 space-y-2">
                                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-800">
                                      <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                                      <span>Precautions</span>
                                    </div>
                                    {renderIngredientDetail(ing.precautions, "bullet", "text-rose-950/85")}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-400 italic">
                      No specific ingredients listed for this product.
                    </p>
                  )}
                </div>
              )}

              {activeTab === "faq" && hasFaq && (
                <div>
                  <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100">
                    <div className="h-9 w-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                      <HelpCircle className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-slate-900">
                        Frequently Asked Questions
                      </h2>
                      <p className="text-xs text-slate-500">
                        Common questions about this product
                      </p>
                    </div>
                  </div>
                  <RichTextViewer content={product.faquestions} />
                </div>
              )}

              {activeTab === "reviews" && (
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">
                        <Star className="w-4 h-4 fill-amber-500" />
                      </div>
                      <div>
                        <h2 className="text-base sm:text-lg font-bold text-slate-900">
                          Customer Reviews
                        </h2>
                        <p className="text-xs text-slate-500">
                          Average rating {ratingValue} out of 5 ({product?.reviewCount || reviews.length || 0} reviews)
                        </p>
                      </div>
                    </div>

                    <Button
                      type="button"
                      onClick={() => setShowReviewForm(!showReviewForm)}
                      className="h-10 px-5 rounded-xl bg-[#ca428b] hover:bg-[#b03577] text-white text-xs sm:text-sm font-semibold cursor-pointer self-start sm:self-auto"
                    >
                      <MessageSquare className="w-4 h-4 mr-2" />
                      {showReviewForm ? "Close Review Form" : "Write a Review"}
                    </Button>
                  </div>

                  {showReviewForm && (
                    <div className="mb-6 p-5 rounded-xl bg-slate-50 border border-slate-200/70">
                      <ReviewForm productId={product.id ?? ""} />
                    </div>
                  )}

                  {reviews.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {reviews.map((review, idx) => (
                        <div
                          key={review.id || idx}
                          className="p-4 sm:p-5 rounded-xl border border-slate-200/70 bg-slate-50/40 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-pink-50 text-[#ca428b] flex items-center justify-center font-bold text-sm">
                                {(review.user?.name || review.user?.fullName || "U")[0].toUpperCase()}
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-slate-900">
                                  {review.user?.name || review.user?.fullName || "Verified Customer"}
                                </p>
                                <div className="flex items-center gap-0.5">
                                  {[1, 2, 3, 4, 5].map((s) => (
                                    <Star
                                      key={s}
                                      className={cn(
                                        "w-3 h-3",
                                        s <= (review.rating || 0)
                                          ? "text-amber-400 fill-amber-400"
                                          : "text-slate-200",
                                      )}
                                    />
                                  ))}
                                </div>
                              </div>
                            </div>
                            <span className="text-xs text-slate-400">
                              {review.createdAt
                                ? new Date(review.createdAt).toLocaleDateString()
                                : ""}
                            </span>
                          </div>
                          <p className="text-sm text-slate-600 leading-relaxed">
                            {review.comment || "No comment."}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-sm text-slate-400">
                      No reviews yet. Be the first to share your experience with this product!
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Related Products */}
        {relatedProducts?.length > 0 && (
          <div className="mt-14 pt-10 border-t border-slate-200">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  You May Also Like
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Similar products curated for you
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {relatedProducts.slice(0, 4).map((rp) => (
                <ProductCard key={rp.id} product={rp} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sticky Mobile Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden px-4 py-3 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-8px_30px_rgba(0,0,0,0.06)]">
        <div className="flex items-center gap-2.5 max-w-lg mx-auto">
          <div className="shrink-0 pr-1">
            <p className="text-[10px] text-slate-500 font-medium">Total</p>
            <p className="text-sm font-extrabold text-slate-900">
              ৳{(displayPrice * quantity).toFixed(0)}
            </p>
          </div>
          <div className="flex-1">
            <AddToCartButton
              productId={product.id!}
              productName={product.name}
              price={displayPrice}
              variantId={selectedVariant?.id || product.variants?.[0]?.id}
              quantity={quantity}
              isOutOfStock={isOutOfStock}
              className="w-full h-12 rounded-xl font-bold text-sm shadow-xs"
            />
          </div>
          <Button
            type="button"
            className="h-12 px-5 rounded-xl font-bold text-sm bg-slate-900 hover:bg-slate-800 text-white shadow-xs shrink-0"
            onClick={handleBuyNow}
            disabled={isOutOfStock}
          >
            Buy Now
          </Button>
        </div>
      </div>
    </div>
  );
}
