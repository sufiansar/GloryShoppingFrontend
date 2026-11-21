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

export const updateProduct = async (id: string, formData: FormData) => {
  try {
    // Get the entries
    const entries = Object.fromEntries(formData.entries());

    // Build the product data with proper types
    const productData: any = {
      name: entries.name as string,
      slug: entries.slug as string,
      description: entries.description as string,
      shortDesc: entries.shortDesc as string,
      longDesc: entries.longDesc as string,
      price: parseFloat(entries.price as string),
      discount: parseFloat(entries.discount as string) || 0,
      stock: parseInt(entries.stock as string),
      isNew: entries.isNew === "true",
      isFeatured: entries.isFeatured === "true",
      isTrending: entries.isTrending === "true",
      isBestSeller: entries.isBestSeller === "true",
      isStock: entries.isStock === "true",
      isActive: entries.isActive === "true",
    };



    // Add optional fields if they exist in entries
    if (entries.brandId) productData.brandId = entries.brandId as string;
    if (entries.categoryId) productData.categoryId = entries.categoryId as string;
    if ("secondaryCategoryId" in entries) {
      productData.secondaryCategoryId = entries.secondaryCategoryId ? (entries.secondaryCategoryId as string) : null;
    }
    if (entries.faquestions) productData.faquestions = entries.faquestions as string;

    // Check if there's a file to upload
    const thumbImage = formData.get("thumbleImage");
    const hasFile = thumbImage instanceof File;

    console.log("Updating product:", id, { productData, hasFile });

    // If there's a file, use FormData for multipart upload
    if (hasFile) {
      const uploadFormData = new FormData();
      uploadFormData.append("data", JSON.stringify(productData));
      uploadFormData.append("thumbleImage", thumbImage as File);

      const result = await makeApiCall<any>(`/product/${id}`, {
        method: "PATCH",
        body: uploadFormData,
      });

      if (result?.id || result?.success) {
        revalidatePath("/product", "page");
        revalidatePath("/admin/dashboard/products", "page");
        revalidatePath("/", "layout");
      }

      return result;
    } else {
      // If no file, send as JSON
      const result = await makeApiCall<any>(`/product/${id}`, {
        method: "PATCH",
        body: JSON.stringify(productData),
      });

      if (result?.id || result?.success) {
        revalidatePath("/product", "page");
        revalidatePath("/admin/dashboard/products", "page");
        revalidatePath("/", "layout");
      }

      return result;
    }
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
