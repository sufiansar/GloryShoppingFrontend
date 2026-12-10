"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import ProductCard from "@/components/modules/PublicProduct/ProductCard";
import { ChevronRight, ChevronLeft, SlidersHorizontal, Search, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { getAllProducts } from "@/action/product/product.action";
import { getBrandBySlugWithProducts } from "@/action/brand/brand.action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Brand {
  id: string;
  name: string;
  slug?: string;
  logoUrl?: string | null;
  country?: string | null;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  discount?: number;
  thumbleImage?: string;
}

export interface PaginationState {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
}

interface BrandPageClientProps {
  brands: Brand[];
  initialProducts: Product[];
  initialBrandSlug?: string;
  initialPagination?: PaginationState;
}

export default function BrandPageClient({
  brands,
  initialProducts,
  initialBrandSlug,
  initialPagination,
}: BrandPageClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const brandParam = searchParams.get("brand");
  const brandSlug = brandParam || initialBrandSlug;
  const pageParam = searchParams.get("page");
  const limitParam = searchParams.get("limit");

  const generateSlug = (name: string): string => {
    return name
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/\./g, "")
      .replace(/&/g, "and");
  };

  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(() => {
    if (!brandSlug || !brands?.length) return null;
    return brands.find(
      (brand) => (brand.slug || generateSlug(brand.name)) === brandSlug
    ) || null;
  });

  const [products, setProducts] = useState<Product[]>(initialProducts || []);
  const [loading, setLoading] = useState(false);
  const [mobileBrandSheetOpen, setMobileBrandSheetOpen] = useState(false);
  const [brandSearch, setBrandSearch] = useState("");

  const filteredBrands = brands.filter((brand) =>
    brand.name.toLowerCase().includes(brandSearch.trim().toLowerCase())
  );

  const [pagination, setPagination] = useState<PaginationState>({
    currentPage: initialPagination?.currentPage || (pageParam ? parseInt(pageParam, 10) : 1),
    totalPages: initialPagination?.totalPages || 1,
    totalItems: initialPagination?.totalItems ?? (initialProducts?.length || 0),
    itemsPerPage: initialPagination?.itemsPerPage || (limitParam ? parseInt(limitParam, 10) : 16),
  });

  // Track if this is the initial mount to prevent re-fetching pre-rendered data
  const isFirstMount = useRef(true);

  // Sync selectedBrand when URL brandSlug changes
  useEffect(() => {
    if (!brandSlug || brands.length === 0) {
      setSelectedBrand(null);
      return;
    }

    const matchedBrand = brands.find(
      (brand) => (brand.slug || generateSlug(brand.name)) === brandSlug
    );
    setSelectedBrand(matchedBrand || null);
  }, [brandSlug, brands]);

  // Fetch products when brand, page, or itemsPerPage change
  const fetchProducts = useCallback(
    async (brand: Brand | null, pageToFetch: number, limitToFetch: number) => {
      try {
        setLoading(true);

        let brandProducts: any[] = [];
        let meta: any = null;

        if (brand) {
          const slug = brand.slug || generateSlug(brand.name);
          const queryString = `page=${pageToFetch}&limit=${limitToFetch}`;
          const result = await getBrandBySlugWithProducts(queryString, slug);

          brandProducts =
            result?.data?.data?.products ||
            result?.data?.products ||
            result?.data ||
            [];
          meta = result?.data?.meta || result?.meta;
        } else {
          const queryString = `page=${pageToFetch}&limit=${limitToFetch}&sortBy=createdAt&sortOrder=desc`;
          const result = await getAllProducts(queryString);

          brandProducts = result?.data?.data || result?.data || [];
          meta = result?.meta || result?.data?.meta;
        }

        const safeProducts = Array.isArray(brandProducts) ? brandProducts : [];
        setProducts(safeProducts);

        if (meta) {
          const total = typeof meta.total === "number" ? meta.total : safeProducts.length;
          const currPage = meta.page || pageToFetch;
          const perPage = meta.limit || limitToFetch;
          const totalPages = Math.ceil(total / perPage) || 1;

          setPagination({
            currentPage: currPage,
            totalPages,
            totalItems: total,
            itemsPerPage: perPage,
          });
        } else {
          setPagination((prev) => ({
            ...prev,
            currentPage: pageToFetch,
            totalItems: safeProducts.length,
            totalPages: Math.ceil(safeProducts.length / limitToFetch) || 1,
            itemsPerPage: limitToFetch,
          }));
        }
      } catch (error) {
        console.error("Failed to fetch products:", error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }

    fetchProducts(selectedBrand, pagination.currentPage, pagination.itemsPerPage);
  }, [selectedBrand, pagination.currentPage, pagination.itemsPerPage, fetchProducts]);

  const handleBrandClick = (brand: Brand | null) => {
    setSelectedBrand(brand);
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
    setMobileBrandSheetOpen(false);

    if (brand) {
      const slug = brand.slug || generateSlug(brand.name);
      router.push(`/categorys/brand/${slug}`, { scroll: false });
    } else {
      router.push("/categorys/brand", { scroll: false });
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > pagination.totalPages || newPage === pagination.currentPage) {
      return;
    }

    setPagination((prev) => ({ ...prev, currentPage: newPage }));

    const currentSlug = selectedBrand?.slug || (selectedBrand ? generateSlug(selectedBrand.name) : "");
    const basePath = currentSlug ? `/categorys/brand/${currentSlug}` : "/categorys/brand";
    router.push(`${basePath}?page=${newPage}&limit=${pagination.itemsPerPage}`, { scroll: false });

    // Smooth scroll to top of products section
    window.scrollTo({ top: 100, behavior: "smooth" });
  };

  const handleItemsPerPageChange = (newLimit: number) => {
    setPagination((prev) => ({ ...prev, itemsPerPage: newLimit, currentPage: 1 }));

    const currentSlug = selectedBrand?.slug || (selectedBrand ? generateSlug(selectedBrand.name) : "");
    const basePath = currentSlug ? `/categorys/brand/${currentSlug}` : "/categorys/brand";
    router.push(`${basePath}?page=1&limit=${newLimit}`, { scroll: false });
  };

  return (
    <div className="min-h-screen bg-white font-sans">
      <div className="max-w-[1600px] mx-auto px-2 md:px-4 py-8 md:py-12">
        {/* Page Header */}
        <div className="mb-6 md:mb-8">
          <h1 className="text-3xl md:text-5xl font-black text-[#ca428b] mb-2 md:mb-3 tracking-tight">
            Shop by Brand
          </h1>
          <p className="text-gray-500 text-sm md:text-base font-medium">
            {selectedBrand
              ? `Browse authentic products from ${selectedBrand.name}`
              : "Browse products from your favorite authentic brands"}
          </p>
        </div>

        {/* Mobile Brand Selector (Compact Bar + Searchable Sheet) */}
        <div className="lg:hidden mb-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <Sheet open={mobileBrandSheetOpen} onOpenChange={setMobileBrandSheetOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  className="h-10 px-4 rounded-xl border-pink-200 bg-pink-50/50 text-[#ca428b] hover:bg-pink-100/70 font-bold text-xs flex items-center gap-2 shrink-0"
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  <span>All Brands ({brands.length})</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[85vw] sm:w-[380px] p-0 flex flex-col">
                <SheetHeader className="p-4 border-b border-gray-100">
                  <SheetTitle className="text-left text-base font-bold text-gray-900">
                    All Brands ({brands.length})
                  </SheetTitle>
                  <div className="relative mt-2">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      value={brandSearch}
                      onChange={(e) => setBrandSearch(e.target.value)}
                      placeholder="Search brand..."
                      className="pl-9 h-9 text-sm rounded-xl border-gray-200"
                    />
                  </div>
                </SheetHeader>
                <div className="flex-1 overflow-y-auto p-3 space-y-1">
                  <button
                    onClick={() => handleBrandClick(null)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl transition-all text-xs font-bold ${
                      selectedBrand === null
                        ? "bg-[#ca428b] text-white shadow-xs"
                        : "text-gray-700 hover:bg-pink-50/60 hover:text-[#ca428b]"
                    }`}
                  >
                    All Brands
                  </button>
                  {filteredBrands.map((brand) => (
                    <button
                      key={brand.id}
                      onClick={() => handleBrandClick(brand)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl transition-all flex items-center gap-2.5 text-xs font-semibold ${
                        selectedBrand?.id === brand.id
                          ? "bg-[#ca428b] text-white shadow-xs"
                          : "text-gray-700 hover:bg-pink-50/60 hover:text-[#ca428b]"
                      }`}
                    >
                      {brand.logoUrl && (
                        <img
                          src={brand.logoUrl}
                          alt={brand.name}
                          className="w-4 h-4 object-contain shrink-0 rounded-xs"
                        />
                      )}
                      <span className="truncate">{brand.name}</span>
                    </button>
                  ))}
                  {filteredBrands.length === 0 && (
                    <p className="text-center text-xs text-gray-400 py-6">
                      No brands found
                    </p>
                  )}
                </div>
              </SheetContent>
            </Sheet>

            {selectedBrand && (
              <button
                onClick={() => handleBrandClick(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#ca428b] text-white text-xs font-semibold max-w-[60%]"
              >
                <span className="truncate">{selectedBrand.name}</span>
                <X className="h-3.5 w-3.5 shrink-0" />
              </button>
            )}
          </div>

          {/* Horizontal Scrollable Brand Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              onClick={() => handleBrandClick(null)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                selectedBrand === null
                  ? "bg-[#ca428b] text-white border-[#ca428b]"
                  : "bg-white text-gray-700 border-gray-200 hover:border-pink-200"
              }`}
            >
              All
            </button>
            {brands.map((brand) => (
              <button
                key={brand.id}
                onClick={() => handleBrandClick(brand)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                  selectedBrand?.id === brand.id
                    ? "bg-[#ca428b] text-white border-[#ca428b]"
                    : "bg-white text-gray-700 border-gray-200 hover:border-pink-200"
                }`}
              >
                {brand.logoUrl && (
                  <img
                    src={brand.logoUrl}
                    alt={brand.name}
                    className="w-3.5 h-3.5 object-contain shrink-0 rounded-xs"
                  />
                )}
                <span>{brand.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Brand Filter Sidebar (Desktop Only) */}
          <aside className="hidden lg:block lg:col-span-1">
            <div className="sticky top-20 bg-white rounded-2xl shadow-sm border border-gray-100 p-4 max-h-[calc(100vh-100px)] overflow-y-auto">
              <h2 className="text-sm font-bold uppercase tracking-wider text-gray-800 mb-3 px-1">
                All Brands ({brands.length})
              </h2>
              <div className="space-y-1">
                <button
                  onClick={() => handleBrandClick(null)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl transition-all text-xs font-bold ${
                    selectedBrand === null
                      ? "bg-[#ca428b] text-white shadow-xs"
                      : "text-gray-700 hover:bg-pink-50/60 hover:text-[#ca428b]"
                  }`}
                >
                  All Brands
                </button>
                {brands.map((brand) => (
                  <button
                    key={brand.id}
                    onClick={() => handleBrandClick(brand)}
                    className={`w-full text-left px-3 py-2 rounded-xl transition-all flex items-center gap-2.5 text-xs font-semibold ${
                      selectedBrand?.id === brand.id
                        ? "bg-[#ca428b] text-white shadow-xs"
                        : "text-gray-700 hover:bg-pink-50/60 hover:text-[#ca428b]"
                    }`}
                  >
                    {brand.logoUrl && (
                      <img
                        src={brand.logoUrl}
                        alt={brand.name}
                        className="w-4 h-4 object-contain shrink-0 rounded-xs"
                      />
                    )}
                    <span className="truncate">{brand.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="lg:col-span-4 flex flex-col min-h-[600px]">
            {/* Products Grid */}
            {loading ? (
              <div className="flex-1 flex flex-col items-center justify-center py-24 gap-3">
                <div className="animate-spin rounded-full h-12 w-12 border-3 border-pink-100 border-t-[#ca428b]"></div>
                <p className="text-xs font-semibold text-gray-400">Loading products...</p>
              </div>
            ) : products.length > 0 ? (
              <div className="flex-1 flex flex-col">
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product as any} />
                  ))}
                </div>

                {/* ================= PAGINATION CONTROLS ================= */}
                {pagination.totalItems > 0 && (
                  <div className="mt-12 pt-8 border-t border-pink-50">
                    <div className="flex flex-col items-center gap-6 md:gap-8">
                      {/* Page Buttons */}
                      <div className="flex items-center gap-2 sm:gap-3">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handlePageChange(pagination.currentPage - 1)}
                          disabled={pagination.currentPage <= 1 || loading}
                          className="h-10 w-10 sm:h-11 sm:w-11 rounded-full border border-gray-200 hover:bg-pink-50 hover:text-[#ca428b] transition-all duration-200 disabled:opacity-20"
                          aria-label="Previous Page"
                        >
                          <ChevronLeft className="h-5 w-5" />
                        </Button>

                        <div className="flex items-center gap-1.5 sm:gap-2">
                          {[...Array(pagination.totalPages)].map((_, i) => {
                            const pageNum = i + 1;
                            if (
                              pagination.totalPages > 7 &&
                              pageNum !== 1 &&
                              pageNum !== pagination.totalPages &&
                              Math.abs(pageNum - pagination.currentPage) > 1
                            ) {
                              if (Math.abs(pageNum - pagination.currentPage) === 2) {
                                return (
                                  <span
                                    key={pageNum}
                                    className="w-6 text-center text-gray-300 font-bold"
                                  >
                                    ...
                                  </span>
                                );
                              }
                              return null;
                            }

                            return (
                              <Button
                                key={pageNum}
                                variant={pagination.currentPage === pageNum ? "default" : "ghost"}
                                size="icon"
                                onClick={() => handlePageChange(pageNum)}
                                disabled={loading}
                                className={`h-10 w-10 sm:h-11 sm:w-11 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 ${
                                  pagination.currentPage === pageNum
                                    ? "bg-[#ca428b] hover:bg-[#b03677] text-white shadow-md shadow-pink-500/25 scale-105"
                                    : "text-gray-600 hover:bg-pink-50 hover:text-[#ca428b]"
                                }`}
                              >
                                {pageNum}
                              </Button>
                            );
                          })}
                        </div>

                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handlePageChange(pagination.currentPage + 1)}
                          disabled={pagination.currentPage >= pagination.totalPages || loading}
                          className="h-10 w-10 sm:h-11 sm:w-11 rounded-full border border-gray-200 hover:bg-pink-50 hover:text-[#ca428b] transition-all duration-200 disabled:opacity-20"
                          aria-label="Next Page"
                        >
                          <ChevronRight className="h-5 w-5" />
                        </Button>
                      </div>

                      {/* Info & Per Page selector */}
                      <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-6 px-6 py-3 bg-gray-50/80 rounded-2xl border border-gray-100">
                        <p className="text-xs sm:text-sm font-medium text-gray-500">
                          Showing{" "}
                          <span className="text-[#ca428b] font-bold">
                            {(pagination.currentPage - 1) * pagination.itemsPerPage + 1}
                            —
                            {Math.min(
                              pagination.currentPage * pagination.itemsPerPage,
                              pagination.totalItems
                            )}
                          </span>{" "}
                          of{" "}
                          <span className="text-gray-900 font-bold">
                            {pagination.totalItems}
                          </span>{" "}
                          products
                        </p>

                        <div className="hidden sm:block w-px h-4 bg-gray-200" />

                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                            Per Page
                          </span>
                          <Select
                            value={pagination.itemsPerPage.toString()}
                            onValueChange={(val) =>
                              handleItemsPerPageChange(parseInt(val, 10))
                            }
                            disabled={loading}
                          >
                            <SelectTrigger className="w-[115px] h-8 rounded-lg border-gray-200 bg-white shadow-2xs font-semibold text-gray-700 text-xs">
                              <SelectValue placeholder="16" />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl border border-pink-100">
                              <SelectItem value="12" className="text-xs">
                                12 Products
                              </SelectItem>
                              <SelectItem value="16" className="text-xs">
                                16 Products
                              </SelectItem>
                              <SelectItem value="24" className="text-xs">
                                24 Products
                              </SelectItem>
                              <SelectItem value="48" className="text-xs">
                                48 Products
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center py-20 text-center">
                <svg
                  className="w-16 h-16 text-gray-300 mx-auto mb-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M20 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z"
                  />
                </svg>
                <h3 className="text-lg font-bold text-gray-900 mb-1">
                  No Products Found
                </h3>
                <p className="text-sm text-gray-500">
                  {selectedBrand
                    ? `This brand doesn't have any products yet.`
                    : "No products available at the moment."}
                </p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
