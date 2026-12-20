"use server";

import { revalidatePath } from "next/cache";
import { makeApiCall } from "../apiClient";
import { NavItem, navItems as staticNavItems } from "@/components/Shared/NavItems/Navitems";
import {
  buildDynamicNavItemsTree,
  buildSeedPayloadFromStaticNavItems,
  NavbarItemRecord,
  NavMenuType,
} from "@/lib/navbarConfig";

export interface CreateNavbarItemPayload {
  menuType: NavMenuType;
  title: string;
  href: string;
  description?: string | null;
  isFeatured?: boolean;
  isActive?: boolean;
  order?: number;
}

export interface UpdateNavbarItemPayload {
  menuType?: NavMenuType;
  title?: string;
  href?: string;
  description?: string | null;
  isFeatured?: boolean;
  isActive?: boolean;
  order?: number;
}

/**
 * Fetches dynamic navbar items for the public storefront & homepage.
 * Live-site guarantee: if the DB is not yet seeded (isInitialized=false) or the API fails,
 * returns the existing static `navItems` array unchanged so zero live routes or menus break.
 */
export const getPublicNavbarItems = async (): Promise<NavItem[]> => {
  try {
    const res = await makeApiCall<any>("/navbar", {
      method: "GET",
      next: { revalidate: 300 },
    });

    const data = res?.data;
    if (!data || typeof data !== "object") {
      return staticNavItems;
    }

    const isInitialized = Boolean(data.isInitialized);
    const items = Array.isArray(data.items)
      ? (data.items as NavbarItemRecord[])
      : [];

    return buildDynamicNavItemsTree(items, isInitialized, staticNavItems);
  } catch (error) {
    console.error("Failed to fetch dynamic navbar items, using static fallback:", error);
    return staticNavItems;
  }
};

export const getAdminNavbarItems = async (params?: {
  menuType?: string;
  search?: string;
}) => {
  try {
    const query = new URLSearchParams();
    if (params?.menuType && params.menuType !== "ALL") {
      query.set("menuType", params.menuType);
    }
    if (params?.search?.trim()) {
      query.set("search", params.search.trim());
    }
    const qs = query.toString() ? `?${query.toString()}` : "";

    const res = await makeApiCall<any>(`/navbar/admin${qs}`, {
      method: "GET",
      cache: "no-store",
    });

    return {
      success: Boolean(res?.success),
      isInitialized: Boolean(res?.data?.isInitialized),
      totalInDb: Number(res?.data?.totalInDb ?? 0),
      items: Array.isArray(res?.data?.items)
        ? (res.data.items as NavbarItemRecord[])
        : [],
    };
  } catch (error: any) {
    console.error("Error fetching admin navbar items:", error);
    return {
      success: false,
      isInitialized: false,
      totalInDb: 0,
      items: [] as NavbarItemRecord[],
      message: error?.message || "Failed to load navbar items",
    };
  }
};

const revalidateNavbarCaches = () => {
  revalidatePath("/", "layout");
  revalidatePath("/admin/dashboard/navbar-management", "page");
};

export const createNavbarItemAction = async (
  payload: CreateNavbarItemPayload,
) => {
  try {
    const res = await makeApiCall<any>("/navbar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res?.success) {
      revalidateNavbarCaches();
    }
    return res;
  } catch (error: any) {
    console.error("Error creating navbar item:", error);
    return {
      success: false,
      message: error?.message || "Failed to create navbar item",
    };
  }
};

export const updateNavbarItemAction = async (
  id: string,
  payload: UpdateNavbarItemPayload,
) => {
  try {
    const res = await makeApiCall<any>(`/navbar/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res?.success) {
      revalidateNavbarCaches();
    }
    return res;
  } catch (error: any) {
    console.error("Error updating navbar item:", error);
    return {
      success: false,
      message: error?.message || "Failed to update navbar item",
    };
  }
};

export const deleteNavbarItemAction = async (id: string) => {
  try {
    const res = await makeApiCall<any>(`/navbar/${id}`, {
      method: "DELETE",
    });

    if (res?.success) {
      revalidateNavbarCaches();
    }
    return res;
  } catch (error: any) {
    console.error("Error deleting navbar item:", error);
    return {
      success: false,
      message: error?.message || "Failed to delete navbar item",
    };
  }
};

export const reorderNavbarItemsAction = async (
  items: { id: string; order: number }[],
) => {
  try {
    const res = await makeApiCall<any>("/navbar/reorder", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    });

    if (res?.success) {
      revalidateNavbarCaches();
    }
    return res;
  } catch (error: any) {
    console.error("Error reordering navbar items:", error);
    return {
      success: false,
      message: error?.message || "Failed to reorder navbar items",
    };
  }
};

export const seedDefaultNavbarItemsAction = async (
  mode: "if-empty" | "append-missing" | "replace" = "if-empty",
) => {
  try {
    const payload = buildSeedPayloadFromStaticNavItems(staticNavItems);
    const res = await makeApiCall<any>("/navbar/seed", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: payload, mode }),
    });

    if (res?.success) {
      revalidateNavbarCaches();
    }
    return res;
  } catch (error: any) {
    console.error("Error seeding default navbar items:", error);
    return {
      success: false,
      message: error?.message || "Failed to import default navbar items",
    };
  }
};
