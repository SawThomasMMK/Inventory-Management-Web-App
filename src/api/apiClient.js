const base = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1').replace(
  /\/$/,
  '',
)

export async function request(path, { method = 'GET', body, signal } = {}) {
  const headers = { Accept: 'application/json' }
  const token = localStorage.getItem('token')
  const auth = path === 'auth/login' || path === 'auth/register'
  if (token && !auth) headers.Authorization = 'Bearer ' + token
  if (body) headers['Content-Type'] = 'application/json'
  const timeout = AbortSignal.timeout(path === 'auth/logout' ? 5000 : 25000)
  let response, data
  try {
    response = await fetch(base + '/' + path, {
      headers,
      method,
      body: body ? JSON.stringify(body) : undefined,
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    })
    data = await response.json().catch(() => null)
  } catch {
    throw new Error(
      method === 'GET' || auth
        ? 'Cannot reach the server. Check your connection and try again.'
        : 'Could not confirm the change. Check the list before trying again.',
    )
  }
  if (!response.ok) {
    const messages = {
      401: auth
        ? 'Check your email and password and try again.'
        : 'Please log in to access this workspace.',
      403: 'You don’t have permission to do this.',
      409: 'This record has changed. Refresh the list before trying again.',
      422: data?.errors ? 'Check the highlighted fields and try again.' : data?.message,
    }
    const message =
      messages[response.status] ||
      (response.status < 500 && data?.message) ||
      'The server couldn’t complete the request. Try again later.'
    throw Object.assign(new Error(message), { status: response.status, fields: data?.errors })
  }
  if (method === 'GET' && !data) throw new Error('The server returned no data. Try again.')
  return data
}

export async function list(path, signal) {
  const result = await request(path, { signal })
  if (!Array.isArray(result.data)) throw new Error('The list could not be loaded. Try again.')
  return result.data
}
