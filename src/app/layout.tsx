import type { Metadata, Viewport } from "next";
import "./globals.css";
import AuthProviders from "@/providers/AuthProviders";
import { CartProvider } from "@/providers/CartProvider";
import { SocketProvider } from "@/providers/SocketProvider";
import { Toaster } from "@/components/ui/sonner";
import { TokenSyncProvider } from "@/providers/TokenSyncProvider";
import { Suspense } from "react";
import { FacebookPixel } from "@/components/Shared/FacebookPixel";
import { GoogleTagManager } from "@/components/Shared/GoogleTagManager";

import { LayoutChat } from "@/components/LayoutChat";

export const viewport: Viewport = {
  themeColor: "#ca428b",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ||
      process.env.NEXTAUTH_URL ||
      "https://gloryshoppingbd.com"
  ),
  title: {
    default:
      "Glory Shopping BD | Authentic Beauty, Skincare & Cosmetics in Bangladesh",
    template: "%s | Glory Shopping BD",
  },
  description:
    "Glory Shopping BD is your trusted online destination for 100% authentic skincare, haircare, makeup, perfumes, mom & baby products, and health supplements with fast nationwide delivery in Bangladesh.",
  keywords: [
    "Glory Shopping BD",
    "authentic cosmetics Bangladesh",
    "skincare products BD",
    "buy skincare online Bangladesh",
    "Korean skincare BD",
    "original makeup products",
    "perfumes BD",
    "beauty shop Bangladesh",
    "hair care BD",
    "genuine cosmetics Dhaka",
  ],
  authors: [{ name: "Glory Shopping BD", url: "https://gloryshoppingbd.com" }],
  creator: "Glory Shopping BD",
  publisher: "Glory Shopping BD",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://gloryshoppingbd.com",
    siteName: "Glory Shopping BD",
    title:
      "Glory Shopping BD | 100% Authentic Beauty, Skincare & Cosmetics in Bangladesh",
    description:
      "Shop 100% authentic Korean and international skincare, makeup, and perfumes in Bangladesh. Fast home delivery and cash on delivery available.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Glory Shopping BD - Premium Beauty & Skincare",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Glory Shopping BD | Authentic Beauty & Skincare",
    description:
      "Shop 100% authentic skincare, beauty, makeup, and perfumes in Bangladesh with nationwide delivery.",
    creator: "@GloryShoppingBD",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "https://gloryshoppingbd.com",
  },
  verification: {
    google: "1LOo4EP0TJAaEu3Cs1zPReVemcAesBoYu2gFiL4ezDM",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Schema.org Structured Data for Store and WebSite
  const storeSchema = {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    name: "Glory Shopping BD",
    url: "https://gloryshoppingbd.com",
    description:
      "Your trusted online destination for 100% authentic skincare, beauty, makeup, and perfumes in Bangladesh.",
    telephone: "+8801577437554",
    email: "gloryshopingbd@gmail.com",
    address: {
      "@type": "PostalAddress",
      addressCountry: "BD",
      addressLocality: "Dhaka",
    },
    priceRange: "৳৳",
    sameAs: [
      "https://www.facebook.com/GloryShopingBD",
      "https://wa.me/8801577437554",
    ],
    potentialAction: {
      "@type": "SearchAction",
      target: "https://gloryshoppingbd.com/product?searchTerm={search_term_string}",
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(storeSchema) }}
        />
      </head>
      <body className="antialiased min-h-screen">
        <AuthProviders>
          <Suspense fallback={null}>
            {/* <FacebookPixel /> */}
            <GoogleTagManager />
            <TokenSyncProvider>
              <SocketProvider>
                <CartProvider>
                  {children}
                  <Toaster position="top-right" richColors />
                  {/* Global Chat Button - Loaded Lazily */}
                  <LayoutChat />
                </CartProvider>
              </SocketProvider>
            </TokenSyncProvider>
          </Suspense>
        </AuthProviders>
      </body>
    </html>
  );
}
