import { API_BASE_URL } from '@/lib/constants';
import type { ApiResponse, User } from '@/types';

/* ------------------------------------------------------------------ */
/*  Google Apps Script compatible API Client                           */
/*                                                                    */
/*  Key GAS constraints:                                              */
/*  1. No CORS preflight support — must use Content-Type: text/plain  */
/*     for POST/PUT/DELETE (application/json triggers OPTIONS)        */
/*  2. Routing uses query param  ?path=auth/login                     */
/*  3. Auth token via query param  &token=JWT                         */
/*  4. GAS redirects browser POSTs; fetch with redirect:'follow'      */
/*     automatically follows and returns the final JSON response      */
/* ------------------------------------------------------------------ */

const AUTH_TOKEN_KEY = 'salu_auth_token';
const AUTH_USER_KEY = 'salu_auth_user';

/** Read the stored JWT token from localStorage */
export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

/** Read the stored user object from localStorage */
export function getStoredUser(): Pick<User, 'id' | 'email' | 'role'> | null {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Pick<User, 'id' | 'email' | 'role'>;
  } catch {
    return null;
  }
}

/** Persist token and user to localStorage */
export function persistAuth(token: string, user: Pick<User, 'id' | 'email' | 'role'>): void {
  try {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  } catch {
    /* storage full or unavailable — non-critical */
  }
}

/** Remove all persisted auth data */
export function clearAuthStorage(): void {
  try {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
  } catch {
    /* ignore */
  }
}

/* ------------------------------------------------------------------ */
/*  API Client                                                         */
/* ------------------------------------------------------------------ */

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  /* ---- helpers ---- */

  private getToken(): string | null {
    return getStoredToken();
  }

  /** Build the full GAS URL with path + token as query parameters */
  private buildUrl(endpoint: string, extraParams?: Record<string, string>): string {
    const url = new URL(this.baseUrl);
    url.searchParams.set('path', endpoint.replace(/^\//, '')); // strip leading /

    const token = this.getToken();
    if (token) {
      url.searchParams.set('token', token);
    }

    if (extraParams) {
      for (const [k, v] of Object.entries(extraParams)) {
        if (v !== undefined && v !== null) {
          url.searchParams.set(k, v);
        }
      }
    }

    return url.toString();
  }

  /* ---- core request ---- */

  private async request<T>(
    endpoint: string,
    options: {
      method?: string;
      body?: unknown;
      params?: Record<string, string>;
    } = {}
  ): Promise<ApiResponse<T>> {
    const { method = 'GET', body, params } = options;
    const url = this.buildUrl(endpoint, params);
    const isGet = method === 'GET';
    const isDelete = method === 'DELETE';

    /* ---- Logging ---- */
    console.groupCollapsed(`[API] ${method} ${endpoint}`);
    console.log('URL:', url);
    if (body) console.log('Body:', body);

    try {
      /* GAS needs text/plain for POST/PUT/DELETE to avoid CORS preflight.
         The body is still JSON — GAS reads it from e.postData.contents. */
      const fetchOptions: RequestInit = {
        method,
        redirect: 'follow',
        mode: 'cors',
      };

      if (!isGet && !isDelete && body !== undefined) {
        fetchOptions.headers = { 'Content-Type': 'text/plain' };
        fetchOptions.body = JSON.stringify(body);
      } else if (isDelete && body !== undefined) {
        // DELETE with body — some GAS setups need it
        fetchOptions.headers = { 'Content-Type': 'text/plain' };
        fetchOptions.body = JSON.stringify(body);
      }

      const response = await fetch(url, fetchOptions);

      console.log('Status:', response.status);
      console.log('Redirected:', response.redirected);
      console.log('URL after redirects:', response.url);

      /* ---- Parse response ---- */
      let data: unknown;
      const text = await response.text();

      try {
        data = JSON.parse(text);
      } catch {
        console.error('Invalid JSON response:', text.substring(0, 200));
        return {
          success: false,
          error: `Invalid response from server (HTTP ${response.status}). The server returned non-JSON content.`,
        };
      }

      console.log('Response:', data);
      console.groupEnd();

      /* ---- Handle GAS error responses ---- */
      if (!response.ok) {
        const errObj = data as Record<string, unknown>;
        return {
          success: false,
          error: (errObj.error as string) || (errObj.message as string) || `Server error (HTTP ${response.status})`,
        };
      }

      /* GAS always wraps in { success, data, error? } */
      const result = data as ApiResponse<T>;
      if (result && typeof result.success === 'boolean') {
        return result;
      }

      /* Fallback: if GAS returned raw data without wrapper */
      return { success: true, data: data as T };
    } catch (error: unknown) {
      console.error('Network/fetch error:', error);
      console.groupEnd();

      const msg = error instanceof Error ? error.message : String(error);

      // Detect specific error types
      if (msg.includes('Failed to fetch') || msg.includes('NetworkError') || msg.includes('TypeError')) {
        return {
          success: false,
          error: 'Unable to connect to the server. This may be a CORS issue, the API URL may be incorrect, or the server may be down. Please check the API configuration.',
        };
      }

      return {
        success: false,
        error: msg || 'An unexpected network error occurred',
      };
    }
  }

  /* ---- public methods ---- */

  async get<T>(endpoint: string, params?: Record<string, string>): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET', params });
  }

  async post<T>(endpoint: string, data?: unknown): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'POST', body: data });
  }

  async put<T>(endpoint: string, data?: unknown): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'PUT', body: data });
  }

  async delete<T>(endpoint: string, data?: unknown): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE', body: data });
  }

  /** Upload a file by encoding it as base64 inside a JSON body (GAS-compatible) */
  async upload<T>(endpoint: string, formData: FormData): Promise<ApiResponse<T>> {
    const file = formData.get('file') as File | null;
    const documentType = formData.get('documentType') as string | null;

    if (!file) {
      return { success: false, error: 'No file provided' };
    }

    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result as string;
          resolve(result.split(',')[1]); // strip data-url prefix
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      return this.post<T>(endpoint, {
        documentType,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
        fileData: base64,
      });
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'File upload failed',
      };
    }
  }
}

/* ------------------------------------------------------------------ */
/*  Singleton                                                          */
/* ------------------------------------------------------------------ */

export const apiClient = new ApiClient(API_BASE_URL);
