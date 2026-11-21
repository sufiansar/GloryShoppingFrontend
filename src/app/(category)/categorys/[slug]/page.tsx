import { Suspense } from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAllProductByCategoryBySlug,
  fetchAllCategories,
  getCategoryBySlug,
} from "@/action/categories/categories.action";
import { getAllBrand } from "@/action/brand/brand.action";
import CategoryProductsContent from "@/components/modules/Categorys/CategoryProductsContent";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export async function generateMetadata(
  props: CategoryPageProps
): Promise<Metadata> {
  const { slug } = await props.params;
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXTAUTH_URL ||
    "https://gloryshoppingbd.com";

  try {
    const result = await getAllProductByCategoryBySlug(slug);
    const products = Array.isArray(result?.data?.data)
      ? result.data.data
      : Array.isArray(result?.data)
      ? result.data
      : [];

    let category = (result as any)?.category || result?.data?.category || null;

    if (!category && products.length > 0) {
      if (products[0]?.category?.slug === slug) {
        category = products[0]?.category;
      } else if (products[0]?.secondaryCategory?.slug === slug) {
        category = products[0]?.secondaryCategory;
      }
    }

    if (!category) {
      try {
        const catRes = await getCategoryBySlug(slug);
        category = catRes?.data || catRes;
      } catch (e) {
        // Fallback
      }
    }

    const categoryName =
      category?.name ||
      slug
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");

    const formattedTitle = `${categoryName} | Authentic Products at Glory Shopping BD`;
    const description =
      category?.description ||
      `Shop genuine ${categoryName} products in Bangladesh at Glory Shopping BD. Guaranteed 100% authentic with fast nationwide delivery.`;

    const categoryUrl = `${siteUrl}/categorys/${slug}`;

    return {
      title: formattedTitle,
      description,
      alternates: {
        canonical: categoryUrl,
      },
      openGraph: {
        title: formattedTitle,
        description,
        url: categoryUrl,
        siteName: "Glory Shopping BD",
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title: formattedTitle,
        description,
      },
    };
  } catch (error) {
    const fallbackName = slug
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
    return {
      title: `${fallbackName} | Glory Shopping BD`,
      description: "Browse authentic products by category at Glory Shopping BD.",
    };
  }
}

export default async function CategoryPage(props: CategoryPageProps) {
  const { slug } = await props.params;
  const searchParams = await props.searchParams;

  try {
    const result = await getAllProductByCategoryBySlug(slug);
    const products = Array.isArray(result?.data?.data)
      ? result.data.data
      : Array.isArray(result?.data)
      ? result.data
      : [];

    let category = (result as any)?.category || result?.data?.category || null;

    if (!category && products.length > 0) {
      if (products[0]?.category?.slug === slug) {
        category = products[0]?.category;
      } else if (products[0]?.secondaryCategory?.slug === slug) {
        category = products[0]?.secondaryCategory;
      }
    }

    if (!category) {
      try {
        const catRes = await getCategoryBySlug(slug);
        category = catRes?.data || catRes;
      } catch (e) {
        // Fallback
      }
    }

    if (!category || !category.name) {
      const formattedName = slug
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");

      category = {
        id: slug,
        name: formattedName,
        slug: slug,
        description: `Shop authentic ${formattedName} products at Glory Shopping BD.`,
        images: [],
      };
    }

    const [categoriesResult, brandsResult] = await Promise.all([
      fetchAllCategories("limit=100"),
      getAllBrand("page=1&limit=200"),
    ]);

    const allCategories =
      categoriesResult?.data?.data || categoriesResult?.data || [];
    const allBrands = brandsResult?.data?.data || brandsResult?.data || [];

    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL ||
      process.env.NEXTAUTH_URL ||
      "https://gloryshoppingbd.com";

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
          name: "Categories",
          item: `${siteUrl}/categorys`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: category.name,
          item: `${siteUrl}/categorys/${slug}`,
        },
      ],
    };

    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
        />
        <Suspense fallback={<CategoryLoadingSkeleton />}>
          <CategoryProductsContent
            category={category}
            searchParams={searchParams}
            categories={allCategories}
            brands={allBrands}
          />
        </Suspense>
      </>
    );
  } catch (error) {
    notFound();
  }
}

function CategoryLoadingSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1 space-y-4">
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
          <div className="lg:col-span-3">
            <div className="h-96 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
