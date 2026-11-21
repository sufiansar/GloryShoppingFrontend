"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import {
  Search,
  MessageSquare,
  Loader2,
  Package,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { getAllProducts } from "@/action/product/product.action";
import logo from "@/components/Assets/Logo.png";

const SecondaryNavbar = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [unreadCount] = useState(2);
  const desktopSearchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const normalized = searchTerm.trim().replace(/\s+/g, " ");
    if (normalized) {
      router.push(`/product?searchTerm=${encodeURIComponent(normalized)}`);
      setSearchTerm("");
      setShowResults(false);
    }
  };

  // Real-time Debounced Search
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchTerm.trim().length >= 1) {
        setIsSearching(true);
        setShowResults(true);
        try {
          const res = await getAllProducts(`searchTerm=${encodeURIComponent(searchTerm)}&limit=6`);
          const products = res?.data?.data || res?.data || [];
          setSearchResults(Array.isArray(products) ? products : []);
        } catch (error) {
          setSearchResults([]);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults([]);
        setShowResults(false);
      }
    }, 280);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  // Click outside and scroll listener to dismiss search dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const isOutsideDesktop =
        desktopSearchRef.current &&
        !desktopSearchRef.current.contains(event.target as Node);
      const isOutsideMobile =
        mobileSearchRef.current &&
        !mobileSearchRef.current.contains(event.target as Node);

      if (isOutsideDesktop && isOutsideMobile) {
        setShowResults(false);
      }
    };

    const handleScroll = () => {
      if (window.scrollY > 80) {
        setShowResults(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleWhatsAppClick = () => {
    const phoneNumber = "8801577437554";
    const message = "Hello! I am interested in authentic beauty products from Glory Shopping BD.";
    window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`, "_blank");
  };

  const handleMessengerClick = () => {
    window.open("https://www.facebook.com/GloryShopingBD", "_blank");
  };

  const handleChatClick = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("openFloatingChat"));
    }
  };

  return (
    <nav
      className="relative w-full bg-white border-b border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] font-sans"
      style={{ position: "relative", zIndex: 100 }}
    >
      <div className="max-w-[1650px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-3 lg:py-3.5">
        <div className="flex items-center justify-between gap-4 lg:gap-8">
          {/* ================= 1. CLEAN BRAND LOGO ================= */}
          <Link href="/" className="shrink-0 group flex items-center gap-3">
            <div className="relative">
              <Image
                src={logo}
                alt="Glory Shopping BD - Authentic Cosmetics & Skincare"
                width={52}
                height={52}
                className="h-10 sm:h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                priority
              />
            </div>

            <div className="flex flex-col">
              <span className="text-base sm:text-lg lg:text-xl font-black tracking-tight text-gray-900 group-hover:text-[#ca428b] transition-colors leading-tight">
                Glory Shopping <span className="text-[#ca428b]">BD</span>
              </span>
              <span className="text-[9px] sm:text-[10px] font-bold tracking-[0.2em] uppercase text-gray-400">
                PREMIUM BEAUTY & SKINCARE
              </span>
            </div>
          </Link>

          {/* ================= 2. CRISP LUXURY SEARCHBAR ================= */}
          <div
            className="hidden md:block flex-1 max-w-md lg:max-w-lg xl:max-w-[560px] mx-auto relative"
            style={{ position: "relative", zIndex: 110 }}
            ref={desktopSearchRef}
          >
            <form onSubmit={handleSearch} className="relative w-full group">
              <div className="relative flex items-center bg-gray-50/90 hover:bg-white focus-within:bg-white rounded-full border border-gray-200 focus-within:border-[#ca428b] focus-within:ring-2 focus-within:ring-pink-100 transition-all duration-200 shadow-2xs focus-within:shadow-md">
                <Search className="h-4 w-4 text-gray-400 group-focus-within:text-[#ca428b] shrink-0 ml-4 transition-colors" />
                <input
                  type="text"
                  placeholder="Search for authentic cosmetics, skincare, perfume..."
                  className="w-full bg-transparent pl-3 pr-2 py-2.5 text-xs sm:text-[13px] font-medium text-gray-800 placeholder:text-gray-400 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onFocus={() => {
                    if (searchTerm.length >= 1) setShowResults(true);
                  }}
                />

                {isSearching && (
                  <Loader2 className="h-4 w-4 text-[#ca428b] animate-spin shrink-0 mx-2" />
                )}

                {searchTerm && !isSearching && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm("");
                      setShowResults(false);
                    }}
                    className="p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 mr-1 transition-colors"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}

                <button
                  type="submit"
                  aria-label="Search"
                  className="h-8.5 w-8.5 mr-1.5 rounded-full bg-[#ca428b] hover:bg-[#b03677] text-white flex items-center justify-center transition-all duration-200 hover:scale-105 shadow-xs shrink-0"
                >
                  <Search className="h-4 w-4 stroke-[2.2]" />
                </button>
              </div>

              {/* Real-time Results Dropdown */}
              {showResults && searchTerm.trim().length >= 1 && (
                <div
                  className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.25)] border border-pink-100 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
                  style={{ position: "absolute", zIndex: 9999 }}
                >
                  <div className="p-3 border-b border-gray-100 flex items-center justify-between bg-pink-50/40">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                      {isSearching
                        ? "Searching authentic beauty..."
                        : `Matching Products (${searchResults.length})`}
                    </span>
                    {searchTerm && (
                      <Link
                        href={`/product?searchTerm=${encodeURIComponent(searchTerm)}`}
                        onClick={() => setShowResults(false)}
                        className="text-[10px] font-bold uppercase tracking-wider text-[#ca428b] hover:underline"
                      >
                        View All Results →
                      </Link>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto py-1">
                    {isSearching ? (
                      <div className="py-8 flex flex-col items-center justify-center gap-2">
                        <Loader2 className="h-6 w-6 text-[#ca428b] animate-spin" />
                        <p className="text-xs font-semibold text-gray-400">Finding products...</p>
                      </div>
                    ) : searchResults.length > 0 ? (
                      searchResults.map((product) => (
                        <Link
                          key={product.id || product.slug}
                          href={`/product/${product.slug || product.id}`}
                          onClick={() => {
                            setShowResults(false);
                            setSearchTerm("");
                          }}
                          className="flex items-center gap-3.5 px-3.5 py-2 hover:bg-pink-50/60 transition-colors group"
                        >
                          <div className="h-11 w-11 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center overflow-hidden shrink-0 group-hover:scale-105 transition-transform">
                            {product.thumbleImage ? (
                              <Image
                                src={product.thumbleImage}
                                alt={product.name}
                                width={44}
                                height={44}
                                className="h-full w-full object-contain p-0.5"
                              />
                            ) : (
                              <Package className="h-4 w-4 text-gray-400" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-xs font-semibold text-gray-800 truncate group-hover:text-[#ca428b] transition-colors">
                              {product.name}
                            </h4>
                            <p className="text-[10px] text-gray-400 uppercase tracking-wider truncate">
                              {product?.category?.name || "Beauty"}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-xs font-bold text-[#ca428b]">
                              ৳{product.price}
                            </span>
                          </div>
                        </Link>
                      ))
                    ) : (
                      <div className="py-8 text-center space-y-1">
                        <p className="text-xs font-semibold text-gray-700">No products found</p>
                        <p className="text-[11px] text-gray-400">Try searching for sunscreen, serum, toner, etc.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </form>
          </div>

          {/* ================= 3. LUXURY CIRCULAR ACTION ICONS ================= */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* 1. Live Chat Icon Button */}
            <div className="relative group/chat">
              <button
                onClick={handleChatClick}
                aria-label="Live Chat Support"
                className="relative h-10 w-10 sm:h-11 sm:w-11 rounded-full flex items-center justify-center bg-pink-50 text-[#ca428b] border border-pink-200/80 hover:bg-[#ca428b] hover:text-white hover:border-[#ca428b] transition-all duration-200 hover:scale-105 shadow-2xs hover:shadow-md hover:shadow-pink-500/25 active:scale-95"
              >
                <MessageSquare className="h-4.5 w-4.5 sm:h-5 sm:w-5 stroke-[2]" />
              </button>

              {/* Unread Count Badge */}
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-5 min-w-[20px] px-1 bg-[#ca428b] text-white text-[10px] font-black rounded-full border-2 border-white flex items-center justify-center shadow-xs">
                  {unreadCount}
                </span>
              )}

              {/* Tooltip */}
              <span className="pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-gray-900 px-2 py-0.5 text-[10px] font-semibold text-white opacity-0 shadow-sm transition-opacity group-hover/chat:opacity-100 z-50">
                Live Chat
              </span>
            </div>

            {/* 2. Messenger Icon Button */}
            <div className="relative group/msg">
              <button
                onClick={handleMessengerClick}
                aria-label="Chat on Facebook Messenger"
                className="h-10 w-10 sm:h-11 sm:w-11 rounded-full flex items-center justify-center bg-blue-50 text-[#0084FF] border border-blue-200/80 hover:bg-[#0084FF] hover:text-white hover:border-[#0084FF] transition-all duration-200 hover:scale-105 shadow-2xs hover:shadow-md hover:shadow-blue-500/25 active:scale-95"
              >
                <svg className="h-4.5 w-4.5 sm:h-5 sm:w-5 fill-current shrink-0" viewBox="0 0 24 24">
                  <path d="M12 2C6.477 2 2 6.145 2 11.258c0 2.908 1.455 5.503 3.735 7.158V22l3.435-1.886c.905.251 1.865.387 2.83.387 5.523 0 10-4.145 10-9.243C22 6.145 17.523 2 12 2zm1.042 12.433l-2.584-2.757-5.045 2.757 5.549-5.892 2.651 2.757 4.978-2.757-5.549 5.892z" />
                </svg>
              </button>

              {/* Tooltip */}
              <span className="pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-gray-900 px-2 py-0.5 text-[10px] font-semibold text-white opacity-0 shadow-sm transition-opacity group-hover/msg:opacity-100 z-50">
                Messenger
              </span>
            </div>

            {/* 3. WhatsApp Icon Button */}
            <div className="relative group/wa">
              <button
                onClick={handleWhatsAppClick}
                aria-label="Chat on WhatsApp"
                className="h-10 w-10 sm:h-11 sm:w-11 rounded-full flex items-center justify-center bg-emerald-50 text-[#16a34a] border border-emerald-200/80 hover:bg-[#25D366] hover:text-white hover:border-[#25D366] transition-all duration-200 hover:scale-105 shadow-2xs hover:shadow-md hover:shadow-emerald-500/25 active:scale-95"
              >
                <svg className="h-4.5 w-4.5 sm:h-5 sm:w-5 fill-current shrink-0" viewBox="0 0 24 24">
                  <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.311.045-.698.077-2.164-.531-1.467-.608-2.408-2.094-2.48-2.191-.072-.096-.603-.803-.603-1.533 0-.729.382-1.088.518-1.233.136-.145.297-.182.396-.182.099 0 .198.001.284.006.091.004.212-.035.331.252.124.298.423 1.034.46 1.109.037.075.062.163.012.261-.05.099-.075.161-.149.248-.074.086-.157.192-.224.258-.075.074-.153.155-.066.304.087.149.387.639.83 1.033.57.507 1.05.664 1.2.738.15.075.237.062.324-.037.087-.099.373-.434.472-.583.099-.15.198-.124.335-.075.136.05.867.409 1.016.483.149.075.248.112.284.174.037.062.037.36-.107.765z" />
                  <path d="M12 2C6.477 2 2 6.477 2 12c0 1.89.525 3.66 1.438 5.168L2 22l4.98-1.39A9.96 9.96 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18.05c-1.63 0-3.14-.49-4.41-1.33l-.32-.21-2.96.83.84-2.88-.23-.34A8.04 8.04 0 014 12c0-4.41 3.59-8 8-8s8 3.59 8 8-3.59 8.05-8 8.05z" />
                </svg>
              </button>

              {/* Tooltip */}
              <span className="pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-gray-900 px-2 py-0.5 text-[10px] font-semibold text-white opacity-0 shadow-sm transition-opacity group-hover/wa:opacity-100 z-50">
                WhatsApp
              </span>
            </div>
          </div>
        </div>

        {/* ================= MOBILE SEARCHBAR ROW ================= */}
        <div
          className="md:hidden mt-2.5 relative"
          style={{ position: "relative", zIndex: 110 }}
          ref={mobileSearchRef}
        >
          <form onSubmit={handleSearch} className="relative">
            <div className="relative flex items-center bg-gray-50 rounded-full border border-gray-200 focus-within:border-[#ca428b] focus-within:bg-white shadow-2xs transition-colors">
              <Search className="h-4 w-4 text-[#ca428b] ml-3.5 shrink-0 stroke-[2]" />
              <input
                type="text"
                placeholder="Search products, brands, skincare..."
                className="w-full bg-transparent pl-2.5 pr-8 py-2 text-xs font-medium text-gray-800 placeholder:text-gray-400 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onFocus={() => {
                  if (searchTerm.length >= 1) setShowResults(true);
                }}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 p-0.5"
                  aria-label="Clear"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Mobile Real-time Results */}
            {showResults && searchTerm.trim().length >= 1 && (
              <div
                className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-pink-100 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150"
                style={{ position: "absolute", zIndex: 9999 }}
              >
                <div className="max-h-64 overflow-y-auto py-1">
                  {isSearching ? (
                    <div className="py-6 flex flex-col items-center justify-center gap-1.5 text-gray-400">
                      <Loader2 className="h-5 w-5 text-[#ca428b] animate-spin" />
                      <p className="text-[11px]">Searching...</p>
                    </div>
                  ) : searchResults.length > 0 ? (
                    searchResults.map((product) => (
                      <Link
                        key={product.id || product.slug}
                        href={`/product/${product.slug || product.id}`}
                        onClick={() => {
                          setShowResults(false);
                          setSearchTerm("");
                        }}
                        className="flex items-center gap-3 px-3 py-2 hover:bg-pink-50/50 transition-colors"
                      >
                        <div className="h-10 w-10 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center overflow-hidden shrink-0">
                          {product.thumbleImage ? (
                            <Image
                              src={product.thumbleImage}
                              alt={product.name}
                              width={38}
                              height={38}
                              className="h-full w-full object-contain p-0.5"
                            />
                          ) : (
                            <Package className="h-4 w-4 text-gray-400" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-semibold text-gray-800 truncate">
                            {product.name}
                          </h4>
                          <span className="text-[11px] font-bold text-[#ca428b]">
                            ৳{product.price}
                          </span>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <p className="py-6 text-center text-xs text-gray-400">
                      No results found
                    </p>
                  )}
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </nav>
  );
};

export default SecondaryNavbar;
