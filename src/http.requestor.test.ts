import test from 'node:test';
import assert from 'node:assert/strict';
import { httpRequestor } from './http.requestor.ts';

type RecordedCall = {
  input: string | URL | Request;
  init?: RequestInit;
};

const createMockFetcher = (status = 200) => {
  const calls: RecordedCall[] = [];

  const fetcher = async (input: string | URL | Request, init?: RequestInit) => {
    calls.push({ input, init });
    return new Response(null, { status });
  };

  return { fetcher, calls };
};

test('baseUrl と path の末尾/先頭スラッシュを正規化して結合する', async () => {
  const { fetcher, calls } = createMockFetcher();
  const req = httpRequestor(fetcher)('https://example.com/api/')('/users/')('GET')();

  await req();

  assert.equal(calls.length, 1);
  assert.equal(String(calls[0].input), 'https://example.com/api/users/');
  assert.equal(calls[0].init?.method, 'GET');
});

test('null / undefined を除外してクエリパラメータを付与する', async () => {
  const { fetcher, calls } = createMockFetcher();
  const req = httpRequestor(fetcher)('https://example.com')('items')('GET')({
    page: 2,
    active: true,
    empty: '',
    skipNull: null,
    skipUndef: undefined,
  });

  await req();

  const url = new URL(String(calls[0].input));
  assert.equal(url.searchParams.get('page'), '2');
  assert.equal(url.searchParams.get('active'), 'true');
  assert.equal(url.searchParams.get('empty'), '');
  assert.equal(url.searchParams.has('skipNull'), false);
  assert.equal(url.searchParams.has('skipUndef'), false);
});

test('4xx / 5xx でも throw せず Response を返す', async () => {
  const { fetcher } = createMockFetcher(503);
  const req = httpRequestor(fetcher)('https://example.com')('health')('GET')();

  const res = await req();

  assert.equal(res.status, 503);
  assert.equal(res.ok, false);
});
