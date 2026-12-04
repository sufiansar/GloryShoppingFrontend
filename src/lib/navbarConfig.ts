import { NavItem } from "@/components/Shared/NavItems/Navitems";

export type NavMenuType =
  | "HOME"
  | "SKINCARE"
  | "PERFUME"
  | "MOM_BABY"
  | "SUPPLEMENT"
  | "HAIR_BEAUTY"
  | "SPECIAL"
  | "ACCESSORIES"
  | "BRAND";

export interface NavMenuDefinition {
  menuType: NavMenuType;
  title: string;
  href: string;
  allowSubItems: boolean;
  description: string;
}

export interface NavbarItemRecord {
  id: string;
  menuType: NavMenuType;
  title: string;
  href: string;
  description?: string | null;
  isFeatured: boolean;
  isActive: boolean;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface SeedNavbarItemInput {
  menuType: NavMenuType;
  title: string;
  href: string;
  description?: string | null;
  isFeatured?: boolean;
  isActive?: boolean;
  order?: number;
}

export const FIXED_NAV_MENUS: NavMenuDefinition[] = [
  {
    menuType: "HOME",
    title: "HOME",
    href: "/",
    allowSubItems: false,
    description: "Main storefront home link (no dropdown items)",
  },
  {
    menuType: "SKINCARE",
    title: "SKINCARE",
    href: "/categorys/skin-care",
    allowSubItems: true,
    description: "Skincare product categories and treatments",
  },
  {
    menuType: "PERFUME",
    title: "PERFUME",
    href: "/categorys/perfume",
    allowSubItems: true,
    description: "Perfume & fragrance categories",
  },
  {
    menuType: "MOM_BABY",
    title: "MOM & BABY",
    href: "/categorys/mom-baby",
    allowSubItems: true,
    description: "Mom & Baby care categories",
  },
  {
    menuType: "SUPPLEMENT",
    title: "SUPPLEMENT",
    href: "/categorys/supplement",
    allowSubItems: true,
    description: "Health & beauty supplements",
  },
  {
    menuType: "HAIR_BEAUTY",
    title: "HAIR AND BEAUTY",
    href: "/categorys/hair-beauty",
    allowSubItems: true,
    description: "Hair care & beauty categories",
  },
  {
    menuType: "SPECIAL",
    title: "SPECIAL",
    href: "/categorys/special",
    allowSubItems: true,
    description: "Special offers, seasonal & combo links",
  },
  {
    menuType: "ACCESSORIES",
    title: "ACCESSORIES",
    href: "/categorys/accessories",
    allowSubItems: true,
    description: "Makeup, accessories & beauty tools",
  },
  {
    menuType: "BRAND",
    title: "BRAND",
    href: "/categorys/brand",
    allowSubItems: true,
    description: "Brand showcase links",
  },
];

export const TITLE_TO_MENU_TYPE: Record<string, NavMenuType> = Object.fromEntries(
  FIXED_NAV_MENUS.map((def) => [def.title.toUpperCase(), def.menuType]),
) as Record<string, NavMenuType>;

export function buildSeedPayloadFromStaticNavItems(
  staticNavItems: NavItem[],
): SeedNavbarItemInput[] {
  const result: SeedNavbarItemInput[] = [];

  for (const parent of staticNavItems) {
    const menuType = TITLE_TO_MENU_TYPE[parent.title.toUpperCase()];
    if (!menuType || menuType === "HOME") continue;

    let orderIndex = 0;

    if (Array.isArray(parent.subItems)) {
      for (const sub of parent.subItems) {
        result.push({
          menuType,
          title: sub.title,
          href: sub.href,
          description: sub.description || null,
          isFeatured: false,
          isActive: true,
          order: orderIndex++,
        });
      }
    }

    if (Array.isArray(parent.featured)) {
      for (const feat of parent.featured) {
        // Avoid duplicating identical link if already in subItems
        const alreadyExists = parent.subItems?.some(
          (s) =>
            s.title.toLowerCase() === feat.title.toLowerCase() &&
            s.href.toLowerCase() === feat.href.toLowerCase(),
        );
        if (!alreadyExists) {
          result.push({
            menuType,
            title: feat.title,
            href: feat.href,
            description: feat.description || null,
            isFeatured: true,
            isActive: true,
            order: orderIndex++,
          });
        }
      }
    }
  }

  return result;
}

export function buildDynamicNavItemsTree(
  dbItems: NavbarItemRecord[],
  isInitialized: boolean,
  fallbackItems: NavItem[],
): NavItem[] {
  if (!isInitialized) {
    return fallbackItems;
  }

  return FIXED_NAV_MENUS.map((def) => {
    if (!def.allowSubItems) {
      return {
        title: def.title,
        href: def.href,
      };
    }

    const activeForMenu = dbItems
      .filter((item) => item.menuType === def.menuType && item.isActive)
      .sort((a, b) => a.order - b.order);

    const subItems: NavItem[] = activeForMenu
      .filter((item) => !item.isFeatured)
      .map((item) => ({
        title: item.title,
        href: item.href,
        ...(item.description ? { description: item.description } : {}),
      }));

    const featured: NavItem[] = activeForMenu
      .filter((item) => item.isFeatured)
      .map((item) => ({
        title: item.title,
        href: item.href,
        ...(item.description ? { description: item.description } : {}),
      }));

    // If admin marked items featured but didn't separate featured UI,
    // also keep them accessible or let subItems include regular items cleanly.
    const combinedSubItems =
      subItems.length > 0 ? subItems : featured.length > 0 ? featured : undefined;

    return {
      title: def.title,
      href: def.href,
      ...(combinedSubItems ? { subItems: combinedSubItems } : {}),
      ...(featured.length > 0 ? { featured } : {}),
    };
  });
}
