import { getNewAccessToken } from "@/service/auth/auth.service";
import { getCookie } from "@/service/auth/tokenHandlers";
import { headers as nextHeaders } from "next/headers";
import { cache as reactCache } from "react";

const BACKEND_API_URL =
  process.env.NEXT_PUBLIC_BASE_API_URL || "http://localhost:5000/api/v1";

// Next.js extended fetch options
type NextFetchRequestConfig = {
  revalidate?: number | false;
  tags?: string[];
};

type ServerFetchOptions = RequestInit & {
  next?: NextFetchRequestConfig;
  cache?: RequestCache;
};

const DEBUG = process.env.NODE_ENV === "development";

// No refresh before these (refresh-token would recurse)
const SKIP_REFRESH = ["/auth/login", "/auth/refresh-token"];

// Parallel calls in one server render share a single refresh
const refreshOnce = reactCache(() => getNewAccessToken());

const serverFetchHelper = async (
  endpoint: string,
  options: ServerFetchOptions = {}
): Promise<Response> => {
  const { headers, next, cache, ...restOptions } = options;

  if (!SKIP_REFRESH.includes(endpoint)) {
    await refreshOnce();
  }

  const accessToken = await getCookie("accessToken");

  const requestHeaders = new Headers(headers);
  if (!requestHeaders.has("Cookie") && accessToken) {
    requestHeaders.set("Cookie", `accessToken=${accessToken}`);
  }
  requestHeaders.set("Accept-Encoding", "identity");

  // Tell the backend who the real visitor is
  const incoming = await nextHeaders();
  const clientIp = incoming.get("x-forwarded-for")?.split(",")[0].trim();
  const secret = process.env.INTERNAL_API_SECRET;
  if (clientIp && secret) {
    requestHeaders.set("x-client-ip", clientIp);
    requestHeaders.set("x-internal-secret", secret);
  }

  const url = `${BACKEND_API_URL}${endpoint}`;
  const method = restOptions.method ?? "GET";

  if (DEBUG) {
    console.log("[serverFetch] →", method, url, "| has token:", !!accessToken);
  }

  const startedAt = Date.now();

  const response = await fetch(url, {
    ...restOptions,
    headers: requestHeaders,
    ...(next && { next }),
    ...(cache && { cache }),
  });

  if (DEBUG) {
    console.log(
      "[serverFetch] ←",
      response.status,
      `| ${Date.now() - startedAt}ms |`,
      response.headers.get("content-type")
    );
  }

  return response;
};

const withMethod =
  (method: string) =>
  (endpoint: string, options: ServerFetchOptions = {}): Promise<Response> =>
    serverFetchHelper(endpoint, { ...options, method });

export const serverFetch = {
  get: withMethod("GET"),
  post: withMethod("POST"),
  put: withMethod("PUT"),
  patch: withMethod("PATCH"),
  delete: withMethod("DELETE"),
};