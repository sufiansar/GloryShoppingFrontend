import { fetchAllCategories } from "@/action/categories/categories.action";
import CategoryGrid from "@/components/modules/Categorys/CategoryGrid";
import { Metadata } from "next";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXTAUTH_URL ||
  "https://gloryshoppingbd.com";

export const metadata: Metadata = {
  title: "Shop by Category | Glory Shopping BD",
  description:
    "Discover authentic beauty, skincare, haircare, baby care, fragrances, and cosmetics across all categories at Glory Shopping BD.",
  alternates: {
    canonical: `${siteUrl}/categorys`,
  },
  openGraph: {
    title: "Shop by Category | Glory Shopping BD",
    description:
      "Discover authentic beauty, skincare, haircare, and cosmetics across all categories in Bangladesh.",
    url: `${siteUrl}/categorys`,
    siteName: "Glory Shopping BD",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Shop by Category | Glory Shopping BD",
    description: "Browse 100% authentic cosmetics and skincare categories.",
  },
};

export default async function CategoriesPage() {
  const categoriesRes = await fetchAllCategories("limit=100");
  const categories = categoriesRes?.data?.data || categoriesRes?.data || [];

  return (
    <div className="min-h-screen bg-linear-to-b from-gray-50 to-white">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="text-center mb-8 md:mb-12">
          <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-3 tracking-tight">
            Shop by Category
          </h1>
          <p className="text-sm md:text-base text-gray-600 max-w-2xl mx-auto">
            Discover 100% authentic products across all categories. Find exactly what your skin and beauty routine needs.
          </p>
        </div>

        <CategoryGrid categories={Array.isArray(categories) ? categories : []} />
      </div>
    </div>
  );
}
