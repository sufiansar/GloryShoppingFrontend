"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";
import { Product } from "@/types/product.interface";
import ProductCard from "./ProductCard";
import { useKeenSlider } from "keen-slider/react";
import "keen-slider/keen-slider.min.css";
import { getAllProducts } from "@/action/product/product.action";

interface BestProductSliderProps {
  initialProducts?: Product[];
}

export default function BestProductSlider({
  initialProducts = [],
}: BestProductSliderProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [error, setError] = useState(false);
  const timer = useRef<any>(null);

  useEffect(() => {
    if (initialProducts.length > 0) {
      setProducts(initialProducts);
      return;
    }

    const fetchProducts = async () => {
      try {
        const result = await getAllProducts(
          "limit=15&sortBy=createdAt&sortOrder=desc"
        );
        setProducts(result?.data || []);
      } catch {
        setError(true);
      }
    };
    fetchProducts();
  }, [initialProducts]);

  const [sliderRef, slider] = useKeenSlider<HTMLDivElement>({
    loop: true,
    slides: { perView: 5, spacing: 15 },
    breakpoints: {
      "(max-width: 1280px)": { slides: { perView: 4, spacing: 15 } },
      "(max-width: 1024px)": { slides: { perView: 3, spacing: 15 } },
      "(max-width: 768px)": { slides: { perView: 2, spacing: 12 } },
      "(max-width: 480px)": { slides: { perView: 2, spacing: 10 } },
    },
    created(s) {
      startAutoPlay(s);
      s.container.addEventListener("mouseenter", stopAutoPlay);
      s.container.addEventListener("mouseleave", () => startAutoPlay(s));
    },
  });

  const startAutoPlay = (s: any) => {
    stopAutoPlay();
    timer.current = setInterval(() => s.next(), 3000);
  };

  const stopAutoPlay = () => {
    if (timer.current) clearInterval(timer.current);
  };

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl md:text-3xl font-bold uppercase tracking-tight">
          New Arrivals
        </h2>

        <Link className="text-pink-500 border-pink-500" href="/product">
          <Button variant="outline" className="gap-2">
            See More <ChevronRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {error ? (
        <p className="text-red-600 text-center">Failed to load products</p>
      ) : products.length > 0 ? (
        <div
          ref={sliderRef}
          className="keen-slider cursor-grab w-full overflow-hidden"
        >
          {products.map((product) => (
            <div
              key={product.id}
              className="keen-slider__slide w-full min-w-0 h-auto"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 md:gap-4">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="h-64 bg-gray-100 rounded-lg animate-pulse"
            />
          ))}
        </div>
      )}
    </section>
  );
}
