export interface ApiErrorDetail {
  field?: string;
  issue: string;
}

export interface ApiErrorPayload {
  error: {
    code: string;
    message: string;
    details?: ApiErrorDetail[];
  };
}

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: ApiErrorDetail[];

  constructor(status: number, code: string, message: string, details?: ApiErrorDetail[]) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface ApiClientOptions {
  /** API root, such as `/api/v1` or `https://api.example.test/api/v1`. */
  baseUrl?: string;
  fetcher?: typeof fetch;
  getAccessToken?: () => string | null | undefined | Promise<string | null | undefined>;
}

function normalizeBaseUrl(baseUrl: string | undefined): string {
  const candidate = (baseUrl ?? '/api/v1').trim();
  if (/^https?:\/\//i.test(candidate)) {
    const parsed = new URL(candidate);
    if (parsed.username || parsed.password) {
      throw new TypeError('API base URL must not contain credentials.');
    }
    if (parsed.search || parsed.hash) {
      throw new TypeError('API base URL must not contain a query or fragment.');
    }
    return parsed.toString().replace(/\/+$/, '');
  }

  if (!candidate.startsWith('/') || candidate.startsWith('//')) {
    throw new TypeError('API base URL must be an HTTP(S) URL or a same-origin path.');
  }
  return candidate.replace(/\/+$/, '') || '/';
}

function buildUrl(baseUrl: string, path: string): string {
  const candidate = path.trim();
  if (!candidate || /^[a-z][a-z\d+.-]*:/i.test(candidate)) {
    throw new TypeError('API request path must be relative to the configured API root.');
  }

  const safePath = candidate.replace(/^\/+/, '');
  const pathPart = safePath.split(/[?#]/, 1)[0] ?? '';
  if (!pathPart || pathPart.split('/').some((segment) => segment === '.' || segment === '..')) {
    throw new TypeError('API request path must not escape the configured API root.');
  }

  if (/^https?:\/\//i.test(baseUrl)) {
    const apiRoot = new URL(`${baseUrl}/`);
    const requestUrl = new URL(safePath, apiRoot);
    if (requestUrl.origin !== apiRoot.origin || !requestUrl.pathname.startsWith(apiRoot.pathname)) {
      throw new TypeError('API request path must stay within the configured API root.');
    }
    return requestUrl.toString();
  }
  return `${baseUrl === '/' ? '' : baseUrl}/${safePath}`;
}

function readApiError(payload: unknown, status: number): ApiClientError {
  if (payload && typeof payload === 'object' && 'error' in payload) {
    const error = (payload as { error?: unknown }).error;
    if (error && typeof error === 'object') {
      const value = error as { code?: unknown; message?: unknown; details?: unknown };
      const details = Array.isArray(value.details)
        ? value.details.filter(
            (detail): detail is ApiErrorDetail =>
              Boolean(detail) &&
              typeof detail === 'object' &&
              'issue' in detail &&
              typeof (detail as { issue?: unknown }).issue === 'string',
          )
        : undefined;
      return new ApiClientError(
        status,
        typeof value.code === 'string' ? value.code : 'REQUEST_FAILED',
        typeof value.message === 'string' ? value.message : 'The request could not be completed.',
        details,
      );
    }
  }

  return new ApiClientError(status, 'REQUEST_FAILED', 'The request could not be completed.');
}

export function createApiClient(options: ApiClientOptions = {}) {
  const baseUrl = normalizeBaseUrl(options.baseUrl);
  const fetcher = options.fetcher ?? globalThis.fetch.bind(globalThis);

  async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const requestUrl = buildUrl(baseUrl, path);
    const headers = new Headers(init.headers);
    if (!headers.has('Accept')) headers.set('Accept', 'application/json');
    if (init.body !== undefined && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    const accessToken = await options.getAccessToken?.();
    if (accessToken && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${accessToken}`);
    }

    let response: Response;
    try {
      response = await fetcher(requestUrl, {
        ...init,
        headers,
        credentials: init.credentials ?? 'omit',
      });
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') throw error;
      throw new ApiClientError(
        0,
        'NETWORK_ERROR',
        'Unable to reach Sporteefied. Check your connection and try again.',
      );
    }

    if (response.status === 204) return undefined as T;

    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      if (!response.ok) throw readApiError(undefined, response.status);
      throw new ApiClientError(
        response.status,
        'INVALID_RESPONSE',
        'The server returned an unreadable response.',
      );
    }

    if (!response.ok) throw readApiError(payload, response.status);
    return payload as T;
  }

  return {
    request,
    get<T>(path: string, init: Omit<RequestInit, 'method' | 'body'> = {}) {
      return request<T>(path, { ...init, method: 'GET' });
    },
    post<T, Body = unknown>(
      path: string,
      body: Body,
      init: Omit<RequestInit, 'method' | 'body'> = {},
    ) {
      return request<T>(path, { ...init, method: 'POST', body: JSON.stringify(body) });
    },
  };
}
