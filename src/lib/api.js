/* ------------------------------------------------------------------ */
/*  HTTP client — fetch with base URL, auth, timeouts, retries and     */
/*  typed errors. Framework-free; React hooks live in ./query.js.       */
/*                                                                     */
/*  const api = createApiClient({ baseUrl, getToken })                  */
/*  await api.get('/models', { query: { limit: 20 } })                   */
/*  await api.post('/tasks', { title })                                  */
/* ------------------------------------------------------------------ */

export class ApiError extends Error {
  constructor(message, { status = 0, body, url, method, cause } = {}) {
    super(message, { cause })
    this.name = 'ApiError'
    this.status = status
    this.body = body
    this.url = url
    this.method = method
  }
  get isNetwork() { return this.status === 0 }
  get isTimeout() { return this.status === 408 }
  get isAuth() { return this.status === 401 || this.status === 403 }
  get retryable() { return this.status === 0 || this.status === 408 || this.status === 429 || this.status >= 500 }
}

const IDEMPOTENT = new Set(['GET', 'HEAD', 'PUT', 'DELETE', 'OPTIONS'])
const sleep = (ms, signal) => new Promise((res, rej) => {
  const id = setTimeout(res, ms)
  signal?.addEventListener('abort', () => { clearTimeout(id); rej(signal.reason) }, { once: true })
})

/**
 * @param {object} cfg
 * @param {string} cfg.baseUrl
 * @param {() => string|null} [cfg.getToken]   bearer token supplier
 * @param {number} [cfg.timeout=15000]          ms per attempt
 * @param {number} [cfg.retries=2]              extra attempts for idempotent requests
 * @param {(err: ApiError) => void} [cfg.onError]          e.g. report / sign out on 401
 * @param {Record<string,string>} [cfg.headers]
 */
export function createApiClient({ baseUrl = '', getToken, timeout = 15000, retries = 2, onError, headers = {} } = {}) {
  async function request(method, path, { body, query, signal, headers: h, retries: r, raw } = {}) {
    const url = new URL((/^https?:/.test(path) ? path : baseUrl.replace(/\/$/, '') + path), window.location.origin)
    if (query) Object.entries(query).forEach(([k, v]) => v != null && url.searchParams.set(k, v))
    const token = getToken?.()
    const isForm = typeof FormData !== 'undefined' && body instanceof FormData
    const init = {
      method,
      headers: {
        Accept: 'application/json',
        ...(body != null && !isForm ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers, ...h
      },
      body: body == null ? undefined : isForm ? body : JSON.stringify(body)
    }
    const attempts = 1 + (IDEMPOTENT.has(method) ? (r ?? retries) : 0)

    let lastErr
    for (let i = 0; i < attempts; i++) {
      const ctrl = new AbortController()
      const timer = setTimeout(() => ctrl.abort(new DOMException('Timeout', 'TimeoutError')), timeout)
      const onAbort = () => ctrl.abort(signal.reason)
      signal?.addEventListener('abort', onAbort, { once: true })
      try {
        const res = await fetch(url, { ...init, signal: ctrl.signal })
        if (raw) return res
        const type = res.headers.get('content-type') || ''
        const data = res.status === 204 ? null : type.includes('json') ? await res.json().catch(() => null) : await res.text()
        if (!res.ok) {
          const msg = (data && (data.message || data.error?.message || data.error)) || `${method} ${url.pathname} failed with ${res.status}`
          throw new ApiError(String(msg), { status: res.status, body: data, url: url.href, method })
        }
        return data
      } catch (e) {
        if (signal?.aborted) throw e
        lastErr = e instanceof ApiError ? e
          : e?.name === 'TimeoutError' || e?.name === 'AbortError' ? new ApiError(`Request timed out after ${timeout / 1000}s`, { status: 408, url: url.href, method, cause: e })
          : new ApiError(`Can’t reach ${url.host} — check the server is running and allows CORS`, { status: 0, url: url.href, method, cause: e })
        if (!lastErr.retryable || i === attempts - 1) break
        await sleep(Math.min(400 * 2 ** i, 4000) + Math.random() * 200, signal)
      } finally {
        clearTimeout(timer)
        signal?.removeEventListener('abort', onAbort)
      }
    }
    onError?.(lastErr)
    throw lastErr
  }

  return {
    request,
    get: (p, o) => request('GET', p, o),
    delete: (p, o) => request('DELETE', p, o),
    post: (p, body, o) => request('POST', p, { ...o, body }),
    put: (p, body, o) => request('PUT', p, { ...o, body }),
    patch: (p, body, o) => request('PATCH', p, { ...o, body })
  }
}
