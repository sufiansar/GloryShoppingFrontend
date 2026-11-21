import { Metadata } from "next";
import { getAllProducts } from "@/action/product/product.action";
import ProductGrid from "@/components/modules/PublicProduct/ProductGrid";

interface ProductsPageProps {
  searchParams: Promise<{
    page?: string;
    limit?: string;
    searchTerm?: string;
    categoryId?: string;
    brandId?: string;
    sortBy?: string;
    sortOrder?: string;
  }>;
}

export async function generateMetadata({
  searchParams,
}: ProductsPageProps): Promise<Metadata> {
  const params = await searchParams;
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXTAUTH_URL ||
    "https://gloryshoppingbd.com";

  const searchTerm = params.searchTerm ? ` for "${params.searchTerm}"` : "";
  const pageNum = params.page ? ` - Page ${params.page}` : "";
  const title = `All Products${searchTerm}${pageNum} | Glory Shopping BD`;
  const description =
    "Explore our complete collection of 100% authentic skincare, beauty, makeup, fragrances, and baby care products in Bangladesh.";

  return {
    title,
    description,
    alternates: {
      canonical: `${siteUrl}/product`,
    },
    openGraph: {
      title,
      description,
      url: `${siteUrl}/product`,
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

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  const params = await searchParams;

  const page = parseInt(params.page || "1");
  const limit = parseInt(params.limit || "12");
  const searchTerm = params.searchTerm || "";
  const sortBy = params.sortBy || "createdAt";
  const sortOrder = params.sortOrder || "desc";

  const queryString = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
    sortBy,
    sortOrder,
    isActive: "true",
    ...(searchTerm && { searchTerm }),
    ...(params.categoryId && { categoryId: params.categoryId }),
    ...(params.brandId && { brandId: params.brandId }),
  }).toString();

  const result = await getAllProducts(queryString);

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXTAUTH_URL ||
    "https://gloryshoppingbd.com";

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Products | Glory Shopping BD",
    url: `${siteUrl}/product`,
    description:
      "Explore 100% authentic skincare, makeup, and beauty products in Bangladesh.",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />
      <div className="container mx-auto px-4 py-8">
        <ProductGrid
          products={result?.data || []}
          currentPage={page}
          totalPages={result?.totalPages || result?.meta?.totalPages || 1}
          totalItems={result?.total || result?.meta?.total || 0}
          itemsPerPage={limit}
        />
      </div>
    </>
  );
}
