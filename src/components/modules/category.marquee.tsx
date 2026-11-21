"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Category } from "@/types/categories.interface";
import {
  Sparkles,
  Heart,
  Leaf,
  Droplets,
  Moon,
  Sun,
} from "lucide-react";

interface CategoryMarqueeProps {
  categories: Category[];
}

export function CategoryMarquee({ categories }: CategoryMarqueeProps) {
  const [isMarqueeHovered, setIsMarqueeHovered] = useState(false);
  const marqueeRef = useRef<HTMLDivElement>(null);

  // Floating bubbles effect using pure CSS
  const FloatingBubbles = () => (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[...Array(5)].map((_, i) => (
        <div
          key={i}
          className="absolute skincare-bubble"
          style={
            {
              left: `${20 + i * 15}%`,
              animationDelay: `${i * 2}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );

  const SkincareCategoryCard = ({
    category,
    index,
  }: {
    category: Category;
    index: number;
  }) => {
    const [isHovered, setIsHovered] = useState(false);

    const skincareColorSchemes = [
      {
        bg: "linear-gradient(135deg, #FFE4E6 0%, #FBCFE8 100%)",
        border: "#FDA4AF",
      },
      {
        bg: "linear-gradient(135deg, #E0F2FE 0%, #BAE6FD 100%)",
        border: "#7DD3FC",
      },
      {
        bg: "linear-gradient(135deg, #F3E8FF 0%, #E9D5FF 100%)",
        border: "#C084FC",
      },
      {
        bg: "linear-gradient(135deg, #DCFCE7 0%, #BBF7D0 100%)",
        border: "#86EFAC",
      },
      {
        bg: "linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%)",
        border: "#FCD34D",
      },
      {
        bg: "linear-gradient(135deg, #FFEDD5 0%, #FED7AA 100%)",
        border: "#FDBA74",
      },
    ];

    const scheme = skincareColorSchemes[index % skincareColorSchemes.length];
    const categorySlug =
      category.slug ||
      category.name?.toLowerCase().replace(/\s+/g, "-") ||
      "category";

    const firstImage =
      category.images && category.images.length > 0
        ? typeof category.images[0] === "string"
          ? category.images[0]
          : (category.images[0] as { url: string }).url
        : null;

    return (
      <Link href={`/categorys/${categorySlug}`}>
        <div
          className="relative group cursor-pointer shrink-0"
          style={{
            width: "180px",
            height: "220px",
            borderRadius: "20px",
            overflow: "hidden",
            boxShadow: isHovered
              ? "0 20px 40px rgba(0,0,0,0.18), 0 8px 16px rgba(0,0,0,0.12)"
              : "0 4px 16px rgba(0,0,0,0.10)",
            border: "1px solid rgba(0,0,0,0.07)",
            transition:
              "transform 0.35s cubic-bezier(.25,.8,.25,1), box-shadow 0.35s ease",
            transform: isHovered
              ? "translateY(-8px) scale(1.02)"
              : "translateY(0) scale(1)",
          }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Background image or icon */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: scheme.bg,
            }}
          >
            {firstImage ? (
              <Image
                src={firstImage}
                alt={category.name || "Category"}
                fill
                sizes="180px"
                className={`object-cover transition-transform duration-500 ${isHovered ? "scale-110" : "scale-100"
                  }`}
              />
            ) : (
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {index % 6 === 0 ? (
                  <Droplets style={{ width: 56, height: 56, opacity: 0.35 }} />
                ) : index % 6 === 1 ? (
                  <Leaf style={{ width: 56, height: 56, opacity: 0.35 }} />
                ) : index % 6 === 2 ? (
                  <Sparkles style={{ width: 56, height: 56, opacity: 0.35 }} />
                ) : index % 6 === 3 ? (
                  <Heart style={{ width: 56, height: 56, opacity: 0.35 }} />
                ) : index % 6 === 4 ? (
                  <Moon style={{ width: 56, height: 56, opacity: 0.35 }} />
                ) : (
                  <Sun style={{ width: 56, height: 56, opacity: 0.35 }} />
                )}
              </div>
            )}
          </div>

          {/* Name strip */}
          <div
            style={{
              position: "absolute",
              bottom: "12px",
              left: "12px",
              right: "12px",
              background: "rgba(255, 255, 255, 0.85)",
              backdropFilter: "blur(8px)",
              padding: "6px 10px",
              borderRadius: "12px",
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: "13px",
                fontWeight: 700,
                color: "#111827",
                letterSpacing: "0.01em",
                lineHeight: 1.3,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {category.name}
            </p>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "3px",
                marginTop: "2px",
                opacity: isHovered ? 1 : 0.7,
                transition: "opacity 0.25s ease",
              }}
            >
              <span
                style={{
                  fontSize: "10px",
                  fontWeight: 700,
                  color: "#ca428b",
                  letterSpacing: "0.04em",
                }}
              >
                Shop Now
              </span>
              <span style={{ fontSize: "11px", color: "#ca428b" }}>→</span>
            </div>
          </div>
        </div>
      </Link>
    );
  };

  if (!categories || categories.length === 0) {
    return (
      <div className="skincare-container hidden md:block">
        <div className="skincare-empty-state">
          <Sparkles className="animate-pulse" size={48} />
          <p className="text-gray-600">No categories available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="skincare-container hidden md:block">
      <style jsx global>{`
        .skincare-container {
          background: linear-gradient(
            135deg,
            #f8f9fa 0%,
            #f0f3f8 50%,
            #e8f1f8 100%
          );
          position: relative;
          overflow: hidden;
          min-height: 250px;
          border-top: 1px solid rgba(0, 0, 0, 0.05);
          border-bottom: 1px solid rgba(0, 0, 0, 0.05);
        }

        .skincare-bubble {
          width: 40px;
          height: 40px;
          background: rgba(255, 255, 255, 0.8);
          border-radius: 50%;
          animation: bubble-float 8s ease-in-out infinite;
          filter: blur(2px);
          opacity: 0.3;
        }

        @keyframes bubble-float {
          0%,
          100% {
            transform: translateY(0) scale(1);
          }
          50% {
            transform: translateY(-50px) scale(1.1);
          }
        }

        @keyframes marquee-scroll-left-to-right {
          0% {
            transform: translateX(-50%);
          }
          100% {
            transform: translateX(0%);
          }
        }

        .skincare-empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 250px;
          color: #6b7280;
          gap: 16px;
        }
      `}</style>

      <FloatingBubbles />

      <div
        className="relative py-3 px-4"
        onMouseEnter={() => setIsMarqueeHovered(true)}
        onMouseLeave={() => setIsMarqueeHovered(false)}
      >
        <div
          ref={marqueeRef}
          className="flex gap-4"
          style={{
            animation: `marquee-scroll-left-to-right ${Math.max(65, (categories?.length || 20) * 2.5)}s linear ${
              isMarqueeHovered ? "paused" : "running"
            } infinite`,
            width: "max-content",
            willChange: "transform",
          }}
        >
          {[...categories, ...categories].map((category, index) => (
            <SkincareCategoryCard
              key={`${category.id || category.slug}-${index}`}
              category={category}
              index={index % categories.length}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default CategoryMarquee;
