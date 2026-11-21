import { Metadata } from "next";
import {
  getBrandBySlugWithProducts,
  getAllBrand,
} from "@/action/brand/brand.action";
import BrandPageClient from "@/components/modules/Brand/BrandPageClient";

interface BrandPageProps {
  params: Promise<{
    slug: string;
  }>;
  searchParams: Promise<{
    page?: string;
  }>;
}

export async function generateMetadata({
  params,
}: BrandPageProps): Promise<Metadata> {
  const { slug } = await params;
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXTAUTH_URL ||
    "https://gloryshoppingbd.com";

  const brandName = slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  const title = `${brandName} Products in Bangladesh | Glory Shopping BD`;
  const description = `Buy 100% authentic ${brandName} products online in Bangladesh at Glory Shopping BD. Best prices, guaranteed genuine products, and fast home delivery.`;
  const url = `${siteUrl}/categorys/brand/${slug}`;

  return {
    title,
    description,
    keywords: [
      brandName,
      `${brandName} Bangladesh`,
      `original ${brandName}`,
      "Glory Shopping BD",
      "skincare cosmetics BD",
    ],
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: "Glory Shopping BD",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function BrandPage({
  params,
  searchParams,
}: BrandPageProps) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  const currentPage = parseInt(resolvedSearchParams?.page || "1", 10);
  const limit = 16;

  const brandsData = await getAllBrand("page=1&limit=100");
  const brands = brandsData?.data || [];

  const queryString = `page=${currentPage}&limit=${limit}`;
  const brandData = await getBrandBySlugWithProducts(queryString, slug);

  const brand = brandData?.data?.data || brandData?.data || brandData;
  const products = brand?.products || brandData?.data?.products || [];
  const meta = brandData?.data?.meta || brandData?.meta;

  const totalItems = typeof meta?.total === "number" ? meta.total : products.length;
  const totalPages = Math.ceil(totalItems / limit) || 1;

  const initialPagination = {
    currentPage: meta?.page || currentPage,
    totalPages,
    totalItems,
    itemsPerPage: meta?.limit || limit,
  };

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXTAUTH_URL ||
    "https://gloryshoppingbd.com";

  const brandName =
    brand?.name ||
    slug
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Brands",
        item: `${siteUrl}/categorys/brand`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: brandName,
        item: `${siteUrl}/categorys/brand/${slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <BrandPageClient
        brands={brands}
        initialProducts={products}
        initialBrandSlug={slug}
        initialPagination={initialPagination}
      />
    </>
  );
}
