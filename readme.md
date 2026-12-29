# http-requestor

`fetch` ベースの HTTP リクエスト関数を段階的に部分適用して組み立てる TypeScript ユーティリティ。

## シグネチャ

```ts
type HttpQueryParamValue = string | number | boolean | null | undefined;

type HttpMethod =
  | 'GET'
  | 'HEAD'
  | 'POST'
  | 'PUT'
  | 'DELETE'
  | 'CONNECT'
  | 'OPTIONS'
  | 'TRACE'
  | 'PATCH';

type HttpQueryParams = Record<string, HttpQueryParamValue>;

type Fetcher = typeof fetch;

export const httpRequestor =
  (fetcher: Fetcher) =>
  (baseUrl: string) =>
  (path: string) =>
  (method: HttpMethod) =>
  (params?: HttpQueryParams) =>
  (init?: Omit<RequestInit, 'method'>) =>
    Promise<Response>;
```

## 使い方

### 基本（GET）

```ts
const request = httpRequestor(fetch)('https://api.example.com');
const usersApi = request('/v1/users');

const res = await usersApi('GET')({ page: 1, active: true })();
const data = await res.json();
```

### POST / リクエストボディ・ヘッダ指定

```ts
const res = await httpRequestor(fetch)('https://api.example.com')('/v1/users')('POST')(undefined)({
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name: 'Alice' }),
});
```

### 事前バインド（クライアント・エンドポイント固定）

```ts
const api = httpRequestor(fetch)('https://api.example.com');
const getItems = api('/v1/items')('GET');

const page1 = await getItems({ limit: 20 })();
const page2 = await getItems({ limit: 20, cursor: 'abc' })();
```

## 引数仕様

| 引数 | 型 | 説明 |
| :--- | :--- | :--- |
| `fetcher` | `typeof fetch` | `fetch` 互換関数 |
| `baseUrl` | `string` | ベース URL。末尾スラッシュの有無は自動正規化される |
| `path` | `string` | パス。先頭スラッシュは除去され `baseUrl` に結合される |
| `method` | `HttpMethod` | HTTP メソッド |
| `params` | `HttpQueryParams \| undefined` | クエリパラメータ。`null` / `undefined` のキーは除外され、その他は `String(value)` で設定される |
| `init` | `Omit<RequestInit, 'method'> \| undefined` | `method` を除く `RequestInit` オプション |

## 挙動・注意点

- URL 構築は `new URL(path.replace(/^\/+/, ''), baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`)` で行われる。`path` が `http://...` のような絶対 URL の場合、`new URL` の仕様上 `baseUrl` が上書きされる。
- 同一キーで複数値を渡す配列クエリ（`?tag=a&tag=b`）には未対応（`URLSearchParams.set` で上書きされる）。
- `method` は第 4 引数で固定されるため、`init` 側には渡せない。
- ステータスコードによる例外化は行わず、`fetcher` の戻り値（`Promise<Response>`）をそのまま返す。
