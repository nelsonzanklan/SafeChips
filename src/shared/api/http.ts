import { ApiError } from "@/shared/api/errors";

export type JsonBody = Record<string, unknown>;

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type RequestOptions = Omit<RequestInit, "method" | "body"> & {
  method?: HttpMethod;
  body?: unknown;
};

const JSON_HEADERS = { "Content-Type": "application/json" } as const;

export const TOKEN_STORAGE_KEY = "safechips_token";

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    /* localStorage indisponible */
  }
}

function authHeaders(): Record<string, string> {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function parseJson(response: Response): Promise<JsonBody> {
  try {
    return (await response.json()) as JsonBody;
  } catch {
    return {};
  }
}

function serializeBody(body: unknown): BodyInit | undefined {
  if (body === undefined || body === null) return undefined;
  if (typeof body === "string") return body;
  return JSON.stringify(body);
}

/**
 * Client HTTP bas niveau — toutes les requêtes passent par ici.
 */
export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, headers, ...rest } = options;

  let response: Response;
  try {
    response = await fetch(path, {
      method,
      headers: { ...JSON_HEADERS, ...authHeaders(), ...(headers as Record<string, string>) },
      body: serializeBody(body),
      ...rest,
    });
  } catch {
    throw ApiError.network();
  }

  const data = await parseJson(response);

  if (!response.ok) {
    const message = typeof data.error === "string" ? data.error : `Erreur serveur (${response.status})`;
    throw ApiError.http(response.status, message);
  }

  return data as T;
}

export const http = {
  get: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "GET" }),

  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "POST", body: body ?? {} }),
};
