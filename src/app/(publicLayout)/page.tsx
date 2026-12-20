import { Suspense } from "react";
import { getSections } from "@/action/section/section.action";
import { fetchAllCategories } from "@/action/categories/categories.action";
import CategoryMarquee from "@/components/modules/category.marquee";
import CategoryShowcase from "@/components/modules/CategoryShowcase/CategoryShowcase";
import HeroSliderWrapper from "@/components/modules/Sections/HeroSectionSlider";
import { SkincareMarquee } from "@/components/SkincareMarquee";
import { Button } from "@/components/ui/button";
import ProductsPage from "./product/page";
import { ChevronRight } from "lucide-react";
import { Section } from "@/types/section.interface";
import BestProductSlider from "@/components/modules/PublicProduct/NewArrivals";
import { getPublicNavbarItems } from "@/action/navbar/navbar.action";
import { getAllProductByCategory, getAllProducts } from "@/action/product/product.action";
import { Category } from "@/types/categorys.interface";
import Link from "next/link";
import ProductFilters from "@/components/modules/PublicProduct/ProductFilters";

const normalizeKey = (val?: string) =>
  (val || "").toLowerCase().replace(/[^a-z0-9]/g, "");

const MainCategoryGroup = async ({
  mainItem,
  allCategories,
  productPool,
}: {
  mainItem: any;
  allCategories: Category[];
  productPool: any[];
}) => {
  const mainSlug = mainItem.href?.split("/").pop() || "";
  const normalizedMainSlug = normalizeKey(mainSlug);
  const normalizedMainTitle = normalizeKey(mainItem.title);

  const mainCategory =
    allCategories.find((cat: any) => cat.slug === mainSlug) ||
    allCategories.find(
      (cat: any) =>
        normalizeKey(cat.slug) === normalizedMainSlug ||
        normalizeKey(cat.name) === normalizedMainTitle,
    );

  const subCategorySlugs: string[] =
    mainItem.subItems
      ?.filter(
        (sub: any) =>
          sub.href.includes("/categorys/") &&
          !sub.href.includes("/categorys/brand/"),
      )
      .map((sub: any) => sub.href.split("/").pop())
      .filter(Boolean) || [];

  const normalizedSubSlugs = new Set(subCategorySlugs.map(normalizeKey));

  const subCategories = allCategories.filter(
    (cat: any) =>
      subCategorySlugs.includes(cat.slug) ||
      normalizedSubSlugs.has(normalizeKey(cat.slug)),
  );

  const categoryIds = Array.from(
    new Set(
      [mainCategory?.id, ...subCategories.map((c) => c.id)].filter(Boolean),
    ),
  ) as string[];

  if (categoryIds.length === 0) return null;

  const categoryIdSet = new Set(categoryIds);
  const categoryNameSet = new Set(
    [mainCategory?.name, ...subCategories.map((c) => c.name)]
      .filter(Boolean)
      .map((n) => normalizeKey(n)),
  );

  const showcaseCategory: Category = mainCategory || {
    id: categoryIds[0],
    name: mainItem.title,
    slug: mainSlug || normalizedMainTitle,
  };

  try {
    // Fast path: reuse products already fetched in the single home product pool
    const poolMatches = productPool.filter((p: any) => {
      if (p?.categoryId && categoryIdSet.has(p.categoryId)) return true;
      if (p?.secondaryCategoryId && categoryIdSet.has(p.secondaryCategoryId))
        return true;
      if (p?.category?.id && categoryIdSet.has(p.category.id)) return true;
      if (p?.categoryName && categoryNameSet.has(normalizeKey(p.categoryName)))
        return true;
      return false;
    });

    let combinedProducts = [...poolMatches];

    // Only fetch extra category endpoints when pool doesn't have enough items for this section
    if (combinedProducts.length < 8) {
      const settled = await Promise.allSettled(
        categoryIds
          .slice(0, 6)
          .map((id) => getAllProductByCategory("limit=12", id)),
      );

      const extraProducts = settled.flatMap((res) =>
        res.status === "fulfilled"
          ? res.value?.data?.data || res.value?.data || []
          : [],
      );
      combinedProducts = [...combinedProducts, ...extraProducts];
    }

    const uniqueProducts = Array.from(
      new Map(combinedProducts.map((p) => [p.id, p])).values(),
    ).slice(0, 20);

    if (uniqueProducts.length === 0) return null;

    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-3 md:p-6 mb-3 md:mb-8 last:mb-0 w-full overflow-hidden">
        <CategoryShowcase
          category={showcaseCategory}
          initialProducts={uniqueProducts}
          title={mainCategory?.name || mainItem.title}
        />
      </div>
    );
  } catch (error) {
    console.error(`Error loading group for ${showcaseCategory.name}:`, error);
    return null;
  }
};

function CategoryGroupSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4 md:p-6 mb-4 md:mb-8 animate-pulse">
      <div className="h-7 bg-gray-200 rounded w-48 mb-6" />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 md:gap-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-64 bg-gray-100 rounded-lg" />
        ))}
      </div>
    </div>
  );
}

const PublicPage = async ({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    limit?: string;
    searchTerm?: string;
    categoryId?: string;
    brandId?: string;
    sortBy?: string;
    sortOrder?: string;
  }>;
}) => {
  const params = await searchParams;
  const limit = params.limit || "15";

  try {
    // Parallel data fetching for instant above-the-fold render (single product pool shared across sections)
    const [
      sectionsResponse,
      allCategoriesResult,
      productPoolResult,
      dynamicNavItems,
    ] = await Promise.all([
      getSections(),
      fetchAllCategories("limit=1000"),
      getAllProducts("limit=120&sortBy=createdAt&sortOrder=desc"),
      getPublicNavbarItems(),
    ]);

    const allSections = sectionsResponse?.data || [];
    const allCategories =
      allCategoriesResult?.data?.data || allCategoriesResult?.data || [];
    const productPool =
      productPoolResult?.data?.data || productPoolResult?.data || [];
    const initialBestProducts = productPool.slice(0, 15);

    const heroSections = allSections
      .filter(
        (section: Section) =>
          section.type === "HERO" &&
          section.isVisible !== false &&
          section.images &&
          section.images.length > 0
      )
      .sort((a: Section, b: Section) => {
        const dateA = new Date(a.createdAt || 0).getTime();
        const dateB = new Date(b.createdAt || 0).getTime();
        return dateB - dateA;
      });

    const heroSection: Section | undefined = heroSections[0];

    const CURATED_ORDER = [
      "SKINCARE",
      "PERFUME",
      "MOM & BABY",
      "SUPPLEMENT",
      "HAIR AND BEAUTY",
      "ACCESSORIES",
    ];
    const curatedNavItems = CURATED_ORDER.map((title) =>
      dynamicNavItems.find((item) => item.title === title),
    ).filter((item): item is NonNullable<typeof item> => Boolean(item));

    return (
      <main className="flex flex-col min-h-screen">
        {/* Semantic accessibility H1 for SEO */}
        <h1 className="sr-only">
          Glory Shopping BD | Authentic Beauty, Skincare & Cosmetics in Bangladesh
        </h1>

        {/* Integrated First Screen: Hero Slider + Brand Marquee */}
        <div className="hidden md:flex flex-col bg-white">
          <div className="h-[5px] w-full bg-white flex-none" />
          <div className="flex-none md:h-[470px]">
            {heroSection ? (
              <section className="w-full h-full" aria-label="Featured Promotions">
                <HeroSliderWrapper
                  section={heroSection}
                  autoPlay={true}
                  autoPlayInterval={5000}
                  showNavigation={true}
                  showDots={true}
                  pauseOnHover={true}
                  height="100%"
                  className="h-full"
                  showText={false}
                />
              </section>
            ) : (
              <section className="p-2 h-full">
                <div className="container mx-auto h-full bg-linear-to-r from-gray-100 to-gray-200 rounded-xl flex items-center justify-center">
                  <p className="text-gray-500">Welcome to Glory Shopping BD</p>
                </div>
              </section>
            )}
          </div>

          <div className="h-[5px] w-full bg-white flex-none" />

          <div className="flex-none">
            <SkincareMarquee />
          </div>
        </div>

        {/* Category Cards Showcase */}
        <div className="z-30 bg-white">
          <CategoryMarquee categories={allCategories} />
        </div>

        <div className="max-w-[1600px] mx-auto px-2 md:px-4 py-2 md:py-6 w-full overflow-x-hidden">
          {/* Best Products (New Arrivals) - Pre-rendered on server for zero CLS */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-3 md:p-6 mb-3 md:mb-8 w-full overflow-hidden">
            <BestProductSlider initialProducts={initialBestProducts} />
          </div>

          {/* Curated Category Showcases streamed with Suspense */}
          {curatedNavItems.map((mainItem) => (
            <Suspense key={mainItem.title} fallback={<CategoryGroupSkeleton />}>
              <MainCategoryGroup
                mainItem={mainItem}
                allCategories={allCategories}
                productPool={productPool}
              />
            </Suspense>
          ))}
        </div>

        <div className="max-w-[1600px] mx-auto px-2 md:px-4 py-4 md:py-8 mb-2 flex flex-col md:flex-row items-center justify-between gap-4 w-full overflow-hidden">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
              RECOMMENDED FOR YOU
            </h2>
          </div>
          <div className="flex gap-4 items-center">
            <Link href="/product">
              <Button
                variant="outline"
                size="sm"
                className="gap-2 border-pink-500 text-pink-600 font-semibold hover:bg-pink-50"
              >
                See All
                <ChevronRight className="h-4 w-4" />
              </Button>
            </Link>
            <ProductFilters />
          </div>
        </div>

        <Suspense fallback={<CategoryGroupSkeleton />}>
          <ProductsPage searchParams={Promise.resolve({ ...params, limit })} />
        </Suspense>
      </main>
    );
  } catch (error) {
    console.error("Error in PublicPage:", error);
    return (
      <div className="max-w-[1600px] mx-auto px-2 md:px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Something went wrong</h2>
        <ProductsPage searchParams={Promise.resolve({ limit })} />
      </div>
    );
  }
};

export default PublicPage;
