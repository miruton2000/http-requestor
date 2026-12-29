# http-requestor

`fetch` ベースの HTTP リクエスト関数を段階的に部分適用して組み立てる TypeScript ユーティリティ。

- [source](src/http.requestor.ts)

## install

```bash
mkdir -p src/vendor
curl -sL https://github.com/miruton2000/http-requestor/releases/latest/download/http-requestor.tar.gz | tar -xz -C src/vendor/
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

- [example](src/example.ts)

## 挙動・注意点

- URL 構築は `new URL(path.replace(/^\/+/, ''), baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`)` で行われる。`path` が `http://...` のような絶対 URL の場合、`new URL` の仕様上 `baseUrl` が上書きされる。
- `method` は第 4 引数で固定されるため、`init` 側には渡せない。
- ステータスコードによる例外化は行わず、`fetcher` の戻り値（`Promise<Response>`）をそのまま返す。
