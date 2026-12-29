type Primitive = string | number | boolean;
type HttpSearchParamValue = Primitive | Array<Primitive> | null | undefined;
type HttpMethod = (
  'GET'     |
  'HEAD'    |
  'POST'    |
  'PUT'     |
  'DELETE'  |
  'CONNECT' |
  'OPTIONS' |
  'TRACE'   |
  'PATCH'
);
type HttpSearchParams = Record<string, HttpSearchParamValue>;

const buildUrl = (baseUrl: string, path: string, params?: HttpSearchParams) => {
  const url = new URL(path.replace(/^\/+/, ''), baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`);

  if (params) {
    const sp = url.searchParams;
    
    for (const [key, value] of Object.entries(params)) {
      if (value == null) continue;
      
      if (Array.isArray(value)) {
        for (const v of value) sp.append(key, String(v));
      } else {
        sp.set(key, String(value));
      }
    }
  }

  return url;
};

type Fetcher = typeof fetch;

export const httpRequestor =
  (fetcher: Fetcher) =>
  (baseUrl: string) =>
  (path: string) =>
  (method: HttpMethod) =>
  (params?: HttpSearchParams) =>
  (init?: Omit<RequestInit, 'method'>) =>
    fetcher(buildUrl(baseUrl, path, params), { method, ...init });
