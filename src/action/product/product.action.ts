"use server";
import { revalidatePath } from "next/cache";
import { makeApiCall } from "../apiClient";
import { redirect } from "next/navigation";

export const createProduct = async (payload: any) => {
  try {
    console.log("📤 Creating product with JSON payload");
    const result = await makeApiCall<any>("/product", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    revalidatePath("/", "layout");
    console.log("product", result);
    return result;
  } catch (error) {
    console.error("Error creating product:", error);
    throw new Error("Failed to create product");
  }
};

export const updateProduct = async (id: string, payload: any) => {
  try {
    let result: any;

    if (payload instanceof FormData) {
      const thumbImage = payload.get("thumbleImage");
      const hasFile = thumbImage instanceof File;

      if (hasFile) {
        result = await makeApiCall<any>(`/product/${id}`, {
          method: "PATCH",
          body: payload,
        });
      } else {
        const entries = Object.fromEntries(payload.entries());
        result = await makeApiCall<any>(`/product/${id}`, {
          method: "PATCH",
          body: JSON.stringify(entries),
          headers: { "Content-Type": "application/json" },
        });
      }
    } else {
      console.log("📤 Updating product with JSON payload:", id);
      result = await makeApiCall<any>(`/product/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
        headers: { "Content-Type": "application/json" },
      });
    }

    if (result?.id || result?.success) {
      revalidatePath("/product", "page");
      revalidatePath("/admin/dashboard/products", "page");
      revalidatePath(`/admin/dashboard/products/${id}/edit`, "page");
      revalidatePath("/", "layout");
    }

    return result;
  } catch (error) {
    console.error("Error updating product:", error);
    throw new Error("Failed to update product");
  }
};
export const getAllProducts = async (queryString: string) => {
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

    const result = await makeApiCall<any>(`/product?${builtQueryString}`, {
      method: "GET",
      next: { revalidate: 60, tags: ["products"] },
    });

    return result;
  } catch (error) {
    console.error("Error fetching products:", error);
    return { data: [], message: "Failed to fetch products" };
  }
};

export const getProductBySlug = async (slug: string) => {
  try {
    const result = await makeApiCall<any>(`/product/slug/${slug}`, {
      method: "GET",
      next: { revalidate: 60, tags: [`product-${slug}`] },
    });

    return result;
  } catch (error) {
    console.error("Error fetching product by slug:", error);
    throw new Error("Failed to fetch product by slug");
  }
};

export const getProductByBrand = async (brandId: string) => {
  try {
    const result = await makeApiCall<any>(`/product/brand/${brandId}`, {
      method: "GET",
    });

    return result;
  } catch (error) {
    console.error("Error fetching products by brand:", error);
    throw new Error("Failed to fetch products by brand");
  }
};

export const getProductBySkintype = async (
  queryString: string,
  skintypeId: string,
) => {
  try {
    const searchParams = new URLSearchParams(queryString);
    const page = searchParams.get("page") || "1";
    const limit = searchParams.get("limit") || "10";
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortOrder = searchParams.get("sortOrder") || "desc";
    const searchTerm = searchParams.get("searchTerm") || "";
    let builtQueryString = `?page=${page}&limit=${limit}&sortBy=${sortBy}&sortOrder=${sortOrder}`;
    if (searchTerm) {
      builtQueryString = `page=${page}&limit=${limit}&searchTerm=${encodeURIComponent(
        searchTerm,
      )}`;
    } else {
      builtQueryString = `page=${page}&limit=${limit}`;
    }

    const result = await makeApiCall<any>(
      `/product/skintype/${skintypeId}${builtQueryString}`,
      {
        method: "GET",
      },
    );

    return result;
  } catch (error) {
    console.error("Error fetching products by skintype:", error);
    throw new Error("Failed to fetch products by skintype");
  }
};

export const getProductBySkinConcern = async (
  query: string,
  skinConcernId: string,
) => {
  try {
    const searchParams = new URLSearchParams(query);
    const page = searchParams.get("page") || "1";
    const limit = searchParams.get("limit") || "10";
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortOrder = searchParams.get("sortOrder") || "desc";
    const searchTerm = searchParams.get("searchTerm") || "";
    let builtQueryString = `?page=${page}&limit=${limit}&sortBy=${sortBy}&sortOrder=${sortOrder}`;
    if (searchTerm) {
      builtQueryString = `page=${page}&limit=${limit}&searchTerm=${encodeURIComponent(
        searchTerm,
      )}`;
    } else {
      builtQueryString = `page=${page}&limit=${limit}`;
    }

    const result = await makeApiCall<any>(
      `/product/skinconcern/${skinConcernId}${builtQueryString}`,
      {
        method: "GET",
      },
    );

    return result;
  } catch (error) {
    console.error("Error fetching products by skin concern:", error);
    throw new Error("Failed to fetch products by skin concern");
  }
};

export const getProductById = async (id: string) => {
  try {
    const result = await makeApiCall<any>(`/product/${id}`, {
      method: "GET",
    });

    return result;
  } catch (error) {
    console.error("Error fetching product by ID:", error);
    throw new Error("Failed to fetch product by ID");
  }
};

export const getAllProductByCategory = async (
  queryString: string,
  categoryId: string,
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
      `/product/category/${categoryId}?${builtQueryString}`,
      {
        method: "GET",
        next: { revalidate: 60 },
      },
    );

    return result;
  } catch (error) {
    console.error("Error fetching products by category:", error);
    throw new Error("Failed to fetch products by category");
  }
};

export const deleteProduct = async (id: string) => {
  console.log("Deleting product:", id);

  try {
    const result = await makeApiCall<any>(`/product/${id}`, {
      method: "DELETE",
    });
    const isSuccess =
      result?.success === true ||
      result?.statusCode === 200 ||
      Boolean(result?.id);

    if (isSuccess) {
      revalidatePath("/admin/dashboard/products", "page");
      return { success: true };
    }

    return {
      success: false,
      message: result?.message || "Failed to delete product",
      result,
    };
  } catch (error) {
    console.error("Error deleting product:", error);
    throw new Error("Failed to delete product");
  }
};
