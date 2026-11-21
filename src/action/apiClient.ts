import { getServerSession } from "next-auth";
import { cookies } from "next/headers";
import { authOptions } from "@/helpers/authOptions";

export const makeApiCall = async <T>(
  endpoint: string,
  options: Omit<RequestInit, "body"> & { body?: any } = {},
): Promise<T> => {
  let session = null;

  try {
    session = await getServerSession(authOptions);
  } catch (error) {
    session = null;
  }

  const headers = new Headers(options.headers);

  // Determine if this endpoint requires user/session cookies
  const isSessionEndpoint =
    endpoint.startsWith("/cart") ||
    endpoint.startsWith("/order") ||
    endpoint.startsWith("/checkout") ||
    endpoint.startsWith("/coupon") ||
    endpoint.startsWith("/user") ||
    endpoint.startsWith("/profile") ||
    endpoint.startsWith("/chat") ||
    endpoint.startsWith("/auth");

  const isGetRequest = options.method === "GET" || !options.method;
  const isAuthenticatedRequest = Boolean(session?.accessToken);

  // Read/forward cookies for session-specific endpoints, mutated requests, or authenticated users
  if (isSessionEndpoint || isAuthenticatedRequest || !isGetRequest) {
    try {
      const cookieStore = await cookies();
      let cookieHeader = cookieStore.toString();

      if (session?.accessToken && cookieHeader) {
        cookieHeader = cookieHeader
          .split("; ")
          .filter((c) => !c.startsWith("accessToken=") && !c.startsWith("refreshToken="))
          .join("; ");
      }

      if (cookieHeader) {
        headers.set("Cookie", cookieHeader);
      }

      const sessionIdFromCookie = cookieStore.get("sessionId")?.value;
      if (sessionIdFromCookie) {
        headers.set("x-session-id", sessionIdFromCookie);
      }

      const tokenFromCookie = cookieStore.get("accessToken")?.value;
      if (tokenFromCookie && !session?.accessToken && !headers.has("Authorization")) {
        headers.set("Authorization", `Bearer ${tokenFromCookie}`);
      }
    } catch (error) {
      // Ignore if outside cookie context
    }
  }

  if (session?.accessToken) {
    headers.set("Authorization", `Bearer ${session.accessToken}`);
  }

  const isFormData = options.body instanceof FormData;

  if (
    !headers.has("Content-Type") &&
    !isFormData &&
    options.method &&
    options.method !== "GET"
  ) {
    headers.set("Content-Type", "application/json");
  }

  if (options.body && typeof options.body === "object" && !isFormData) {
    options.body = JSON.stringify(options.body);
  }

  const fetchOptions: any = {
    ...options,
    headers,
    credentials: "include" as const,
  };

  // Cache & revalidation strategy:
  // 1. Explicit cache setting given by caller
  if (options.cache) {
    fetchOptions.cache = options.cache;
  }
  // 2. Caller provided Next.js ISR revalidation options
  else if ((options as any).next) {
    fetchOptions.next = (options as any).next;
  }
  // 3. User session / private endpoint / mutated requests -> no-store
  else if (!isGetRequest || isAuthenticatedRequest || isSessionEndpoint) {
    fetchOptions.cache = "no-store";
  }
  // 4. Public catalog GET endpoints -> Cache with ISR (revalidate every 5 minutes)
  else {
    fetchOptions.next = { revalidate: 300 };
  }

  let baseUrl = process.env.NEXT_PUBLIC_BASE_API || "";

  if (baseUrl && !baseUrl.startsWith("http")) {
    const protocol = typeof window !== "undefined" ? window.location.protocol : "https:";
    const host = typeof window !== "undefined" ? window.location.host : "localhost:3000";
    baseUrl = `${protocol}//${host}${baseUrl}`;
  }

  if (!baseUrl) {
    console.error("❌ [makeApiCall] NEXT_PUBLIC_BASE_API is not defined. API calls will fail.");
  }

  const res = await fetch(`${baseUrl}${endpoint}`, fetchOptions);

  // Read body once
  let data: any = null;
  try {
    const text = await res.text();
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  // Handle sessionId propagation from response to browser cookies for cart endpoints
  if (isSessionEndpoint) {
    try {
      const sessionIdFromData = data?.sessionId || data?.data?.sessionId;
      let sessionIdFromHeader = null;
      const setCookie = res.headers.get("Set-Cookie");
      if (setCookie && setCookie.includes("sessionId=")) {
        const match = setCookie.match(/sessionId=([^;]+)/);
        if (match) sessionIdFromHeader = match[1];
      }

      const finalSessionId = sessionIdFromData || sessionIdFromHeader;

      if (finalSessionId) {
        const cookieStore = await cookies();
        cookieStore.set("sessionId", finalSessionId, {
          path: "/",
          maxAge: 60 * 60 * 24 * 30, // 30 days
          sameSite: "lax",
          secure: process.env.NODE_ENV === "production",
        });
      }
    } catch (error) {
      // Ignored in read-only Server Component contexts
    }
  }

  if (!res.ok) {
    console.warn(`[makeApiCall] Error: ${res.status} ${res.statusText}`, data?.message || "");
  }

  if (res.status === 204) return null as any;

  // Normalize common API pagination shapes
  try {
    if (!data) return data as T;

    const buildPagination = (meta: any, inferredTotal = 0) => {
      const total = meta?.total ?? inferredTotal ?? 0;
      const limit = meta?.limit ?? meta?.perPage ?? 10;
      const derivedTotalPages = meta?.totalPages ?? meta?.totalPage;
      let totalPages: number;
      if (derivedTotalPages != null) {
        totalPages = derivedTotalPages;
      } else if (limit) {
        totalPages = Math.max(1, Math.ceil(total / limit));
      } else {
        totalPages = 1;
      }
      const page = meta?.page ?? 1;
      return { page, limit, total, totalPages };
    };

    if (data.data && data.data.data && Array.isArray(data.data.data)) {
      const inner = data.data;
      const meta = inner.meta || data.meta || {};
      const pagination = buildPagination(meta, inner.data.length);

      return {
        ...data,
        data: inner.data,
        category: inner.category || (data as any).category,
        meta: meta,
        pagination,
        page: pagination.page,
        limit: pagination.limit,
        total: pagination.total,
        totalPages: pagination.totalPages,
      } as T;
    }

    if (Array.isArray(data.data) && data.meta) {
      const meta = data.meta || {};
      const pagination = buildPagination(meta, data.data.length);

      return {
        ...data,
        meta,
        pagination,
        page: pagination.page,
        limit: pagination.limit,
        total: pagination.total,
        totalPages: pagination.totalPages,
      } as T;
    }

    if (Array.isArray(data.data)) {
      const pagination = {
        page: 1,
        limit: data.data.length || 0,
        total: data.data.length || 0,
        totalPages: 1,
      };
      return {
        ...data,
        pagination,
        page: pagination.page,
        limit: pagination.limit,
        total: pagination.total,
        totalPages: pagination.totalPages,
      } as T;
    }

    if (data.meta && !Array.isArray(data.data)) {
      const meta = data.meta || {};
      const pagination = buildPagination(meta, meta.total ?? 0);
      return {
        ...data,
        pagination,
        page: pagination.page,
        limit: pagination.limit,
        total: pagination.total,
        totalPages: pagination.totalPages,
      } as T;
    }

    return data as T;
  } catch (err: any) {
    console.error("❌ makeApiCall pagination normalization error:", endpoint, err);
    return data as T;
  }
};
