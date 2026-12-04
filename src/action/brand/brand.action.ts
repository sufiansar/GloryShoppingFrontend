"use server";
import { revalidatePath } from "next/cache";
import { makeApiCall } from "../apiClient";
import {
  getBrandInfoFromSlug,
  getBrandNameFromSlug,
} from "@/components/utility/brand-slug-mapping";

export const createBrand = async (formdata: FormData) => {
  try {
    const result = await makeApiCall<any>("/brand", {
      method: "POST",
      body: formdata,
    });

    if (result?.success || result?.data?.id) {
      revalidatePath("/brand", "page");
      revalidatePath("/admin/dashboard/brand/brand-management", "page");
      revalidatePath("/", "layout");
      // redirect("/brands");
    }

    return result;
  } catch (error) {
    console.error("Error creating brand:", error);
    throw error;
  }
};

export const updateBrand = async (id: string, formdata: FormData) => {
  try {
    const modifyData = Object.fromEntries(formdata.entries());

    const modify: any = {
      name: modifyData.name,
      slug: modifyData.slug,
      country: modifyData.country,
      logoUrl: modifyData.logoUrl
        ? JSON.parse(modifyData.logoUrl as string)
        : "",
    };
    const result = await makeApiCall<any>(`/brand/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(modify),
    });

    if (result?.success || result?.data?.id) {
      revalidatePath("/brand", "page");
      revalidatePath("/admin/dashboard/brand/brand-management", "page");
      revalidatePath("/", "layout");
      // redirect("/brands");
    }

    return result;
  } catch (error) {
    console.error("Error updating brand:", error);
    throw error;
  }
};

export const getAllBrand = async (queryString: string) => {
  try {
    const searchParams = new URLSearchParams(queryString);
    const page = searchParams.get("page") || "1";
    const limit = searchParams.get("limit") || "10";
    const searchTerm = searchParams.get("searchTerm") || "";

    let builtQueryString = "";
    if (searchTerm) {
      builtQueryString = `page=${page}&limit=${limit}&searchTerm=${encodeURIComponent(
        searchTerm,
      )}`;
    } else {
      builtQueryString = `page=${page}&limit=${limit}`;
    }
    const result = await makeApiCall<any>(`/brand?${builtQueryString}`, {
      method: "GET",
    });
    return result;
  } catch (error) {
    console.error("Error fetching brands:", error);
    return { data: [], message: "Failed to fetch brands" };
  }
};

export const getAllBrandsComplete = async () => {
  try {
    const pageLimit = 500;
    const firstRes = await makeApiCall<any>(`/brand?page=1&limit=${pageLimit}`, {
      method: "GET",
      cache: "no-store",
    });

    const firstList = Array.isArray(firstRes?.data)
      ? firstRes.data
      : Array.isArray(firstRes?.data?.data)
      ? firstRes.data.data
      : [];

    const total = firstRes?.total ?? firstRes?.meta?.total ?? firstList.length;
    const totalPages =
      firstRes?.totalPages ??
      firstRes?.meta?.totalPages ??
      Math.max(1, Math.ceil(total / pageLimit));

    let allBrands = [...firstList];
    if (totalPages > 1) {
      const pagePromises = [];
      for (let p = 2; p <= totalPages; p++) {
        pagePromises.push(
          makeApiCall<any>(`/brand?page=${p}&limit=${pageLimit}`, {
            method: "GET",
            cache: "no-store",
          }),
        );
      }
      const restResults = await Promise.all(pagePromises);
      for (const res of restResults) {
        const list = Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res?.data?.data)
          ? res.data.data
          : [];
        allBrands.push(...list);
      }
    }

    const seen = new Set<string>();
    const uniqueBrands = allBrands.filter((b: any) => {
      if (!b?.id || seen.has(b.id)) return false;
      seen.add(b.id);
      return true;
    });

    return { success: true, data: uniqueBrands };
  } catch (error) {
    console.error("Error fetching complete brands list:", error);
    return { success: false, data: [] };
  }
};

// Get brand information by slug (frontend only)
export const getBrandBySlug = async (slug: string) => {
  try {
    // First, get the brand info from our mapping
    const brandInfo = getBrandInfoFromSlug(slug);

    if (!brandInfo) {
      return {
        id: null,
        name: getBrandNameFromSlug(slug),
        slug: slug,
      };
    }

    if (!brandInfo.id) {
      const allBrands = await getAllBrand("");
      const matchingBrand = allBrands.find(
        (b: any) => b.name.toLowerCase() === brandInfo.name.toLowerCase(),
      );

      if (matchingBrand) {
        brandInfo.id = matchingBrand.id;
        brandInfo.logo = matchingBrand.logo;
      }
    }

    return {
      id: brandInfo.id,
      name: brandInfo.name,
      slug: slug,
      logo: brandInfo.logo,
    };
  } catch (error) {
    console.error("Error getting brand by slug:", error);
    return {
      id: null,
      name: getBrandNameFromSlug(slug),
      slug: slug,
    };
  }
};

export const getBrandBySlugWithProducts = async (
  queryString: any,
  slug: string,
) => {
  try {
    const searchParams = new URLSearchParams(queryString);
    const page = searchParams.get("page") || "1";
    const limit = searchParams.get("limit") || "10";
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortOrder = searchParams.get("sortOrder") || "desc";
    const searchTerm = searchParams.get("searchTerm") || "";
    let builtQueryString = `page=${page}&limit=${limit}&sortBy=${sortBy}&sortOrder=${sortOrder}`;
    if (searchTerm) {
      builtQueryString += `&searchTerm=${encodeURIComponent(searchTerm)}`;
    }

    const result = await makeApiCall<any>(
      `/brand/slug/${slug}?${builtQueryString}`,
      {
        method: "GET",
      },
    );

    return result;
  } catch (error) {
    console.error("Error fetching brand with products:", error);
    return { data: [], message: "Failed to fetch brand with products" };
  }
};

export const getBrandById = async (id: string) => {
  const result = await makeApiCall<any>(`/brand/${id}`, {
    method: "GET",
  });
  return result;
};

export const deleteBrand = async (id: string) => {
  const result = await makeApiCall<any>(`/brand/${id}`, {
    method: "DELETE",
  });

  if (result?.success || result?.data?.id) {
    revalidatePath("/brand", "page");
    revalidatePath("/admin/dashboard/brand/brand-management", "page");
    revalidatePath("/", "layout");
  }

  return result;
};
