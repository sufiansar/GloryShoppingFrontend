import { Metadata } from "next";
import { getAllBrand } from "@/action/brand/brand.action";
import { getAllProducts } from "@/action/product/product.action";
import BrandPageClient from "@/components/modules/Brand/BrandPageClient";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXTAUTH_URL ||
  "https://gloryshoppingbd.com";

export const metadata: Metadata = {
  title: "Shop by Brand | Glory Shopping BD",
  description:
    "Explore 100% authentic international and Korean skincare & cosmetic brands available in Bangladesh at Glory Shopping BD.",
  alternates: {
    canonical: `${siteUrl}/categorys/brand`,
  },
  openGraph: {
    title: "Shop by Brand | Glory Shopping BD",
    description:
      "Explore 100% authentic international skincare & cosmetic brands in Bangladesh.",
    url: `${siteUrl}/categorys/brand`,
    siteName: "Glory Shopping BD",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Shop by Brand | Glory Shopping BD",
    description: "Browse authentic brands at Glory Shopping BD.",
  },
};

export default async function BrandsPage({
  searchParams,
}: {
  searchParams?: Promise<{ page?: string; limit?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = parseInt(resolvedSearchParams?.page || "1", 10);
  const limit = parseInt(resolvedSearchParams?.limit || "16", 10);

  const [brandsData, productsData] = await Promise.all([
    getAllBrand("page=1&limit=100"),
    getAllProducts(`page=${page}&limit=${limit}&sortBy=createdAt&sortOrder=desc`),
  ]);

  const brands = brandsData?.data || [];
  const initialProducts = productsData?.data?.data || productsData?.data || [];
  const meta = productsData?.meta || productsData?.data?.meta;

  const totalItems = typeof meta?.total === "number" ? meta.total : initialProducts.length;
  const totalPages = Math.ceil(totalItems / limit) || 1;

  const initialPagination = {
    currentPage: meta?.page || page,
    totalPages,
    totalItems,
    itemsPerPage: meta?.limit || limit,
  };

  return (
    <BrandPageClient
      brands={brands}
      initialProducts={initialProducts}
      initialPagination={initialPagination}
    />
  );
}
