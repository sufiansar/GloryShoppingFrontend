import { Metadata } from "next";
import {
  getAllProducts,
  getProductBySlug,
} from "@/action/product/product.action";
import { getReviewsByProduct } from "@/action/review/review.action";
import { getApplicableCouponsAction } from "@/action/coupon/coupon.action";
import ProductDetailsPage from "@/components/modules/PublicProduct/ProductDetailsPage";
import { notFound } from "next/navigation";

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const productRes = await getProductBySlug(slug);
  const product = productRes?.data;

  if (!product) {
    return {
      title: "Product Not Found",
      description: "The requested product is not available at Glory Shopping BD.",
    };
  }

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXTAUTH_URL ||
    "https://gloryshoppingbd.com";

  const productUrl = `${siteUrl}/product/${slug}`;
  const title = `${product.name} | Glory Shopping BD`;
  const stripHtml = (value?: string | null) =>
    value ? value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() : "";

  const description =
    product.shortDesc ||
    stripHtml(product.description) ||
    `Buy authentic ${product.name} at Glory Shopping BD. Best prices, authentic guarantee, and fast nationwide delivery in Bangladesh.`;

  const imageUrl = product.thumbleImage
    ? product.thumbleImage.startsWith("http")
      ? product.thumbleImage
      : `${siteUrl}${product.thumbleImage}`
    : `${siteUrl}/og-image.jpg`;

  return {
    title,
    description,
    keywords: [
      product.name,
      product.brand?.name || "",
      product.category?.name || "",
      "Glory Shopping BD",
      "buy online Bangladesh",
      "authentic skincare BD",
    ].filter(Boolean),
    alternates: {
      canonical: productUrl,
    },
    openGraph: {
      type: "website",
      url: productUrl,
      title,
      description,
      siteName: "Glory Shopping BD",
      images: [
        {
          url: imageUrl,
          width: 800,
          height: 800,
          alt: product.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const productRes = await getProductBySlug(slug);
  const product = productRes?.data;

  if (!product) {
    notFound();
  }

  const reviews = (await getReviewsByProduct(product.id)) || [];
  const couponsResult = await getApplicableCouponsAction(product.id);
  const applicableCoupons = couponsResult?.data || [];

  // Fetch related products from same category
  let relatedProducts = [];
  try {
    const categoryId = product.categoryId;
    if (categoryId) {
      const relatedResult = await getAllProducts(
        new URLSearchParams({
          categoryId,
          limit: "6",
          isActive: "true",
        }).toString()
      );
      relatedProducts =
        relatedResult?.data
          ?.filter((p: any) => p.id !== product.id)
          .slice(0, 4) || [];
    }
  } catch (error) {
    console.warn("Error fetching related products:", error);
  }

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXTAUTH_URL ||
    "https://gloryshoppingbd.com";

  const stripSchemaHtml = (value?: string | null) =>
    value ? value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() : "";

  // Google Schema.org Product structured data for Rich Snippets
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.thumbleImage ? [product.thumbleImage] : [],
    description: product.shortDesc || stripSchemaHtml(product.description) || product.name,
    sku: product.id || slug,
    brand: {
      "@type": "Brand",
      name: product.brand?.name || "Glory Shopping BD",
    },
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/product/${slug}`,
      priceCurrency: "BDT",
      price: product.price || 0,
      availability:
        product.isStock && product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: "Glory Shopping BD",
      },
    },
    ...(product.reviewCount && product.reviewCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.averageRating || 5,
            reviewCount: product.reviewCount,
          },
        }
      : {}),
  };

  // BreadcrumbList Structured Data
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
        name: "Products",
        item: `${siteUrl}/product`,
      },
      ...(product.category?.name
        ? [
            {
              "@type": "ListItem",
              position: 3,
              name: product.category.name,
              item: `${siteUrl}/categorys/${product.category.slug || ""}`,
            },
            {
              "@type": "ListItem",
              position: 4,
              name: product.name,
              item: `${siteUrl}/product/${slug}`,
            },
          ]
        : [
            {
              "@type": "ListItem",
              position: 3,
              name: product.name,
              item: `${siteUrl}/product/${slug}`,
            },
          ]),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <ProductDetailsPage
        product={product}
        relatedProducts={relatedProducts}
        reviews={Array.isArray(reviews) ? reviews : []}
        applicableCoupons={applicableCoupons}
      />
    </>
  );
}
