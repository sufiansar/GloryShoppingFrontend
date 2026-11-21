import { MetadataRoute } from "next";
import { fetchAllCategories } from "@/action/categories/categories.action";
import { getAllProducts } from "@/action/product/product.action";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXTAUTH_URL ||
    "https://gloryshoppingbd.com";

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/product`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/categorys`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  let categoryRoutes: MetadataRoute.Sitemap = [];
  try {
    const categoriesRes = await fetchAllCategories("limit=100");
    const categories = categoriesRes?.data?.data || categoriesRes?.data || [];
    if (Array.isArray(categories)) {
      categoryRoutes = categories
        .filter((c: any) => c.slug)
        .map((category: any) => ({
          url: `${baseUrl}/categorys/${category.slug}`,
          lastModified: category.updatedAt ? new Date(category.updatedAt) : new Date(),
          changeFrequency: "weekly" as const,
          priority: 0.8,
        }));
    }
  } catch (err) {
    console.warn("Could not fetch categories for sitemap generation:", err);
  }

  let productRoutes: MetadataRoute.Sitemap = [];
  try {
    const productsRes = await getAllProducts("limit=100&sortBy=createdAt&sortOrder=desc");
    const products = productsRes?.data || [];
    if (Array.isArray(products)) {
      productRoutes = products
        .filter((p: any) => p.slug || p.id)
        .map((product: any) => ({
          url: `${baseUrl}/product/${product.slug || product.id}`,
          lastModified: product.updatedAt ? new Date(product.updatedAt) : new Date(),
          changeFrequency: "daily" as const,
          priority: 0.7,
        }));
    }
  } catch (err) {
    console.warn("Could not fetch products for sitemap generation:", err);
  }

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
