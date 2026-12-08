const base = import.meta.env.VITE_API_URL
export async function request(path, { method = 'GET', body, token, logout } = {}) {
  const headers = {}
  if (token) headers.Authorization = 'Bearer ' + token
  if (body) headers['Content-Type'] = 'application/json'
  const response = await fetch(base + path, { method, headers, body: JSON.stringify(body) })
  if (response.status === 401 && logout) logout()
  const data = await response.json()
  if (!response.ok) throw new Error(data.errors?.join(' ') || data.message)
  return data
}
