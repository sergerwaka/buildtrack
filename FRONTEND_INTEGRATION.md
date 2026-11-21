# Frontend Integration Guide (BuildTrack Backend)

The backend is a REST API consumed by an HTML/CSS/JavaScript frontend. All responses use a consistent JSON envelope.

## Base URL

```
http://localhost:4000/api/v1
```

Configure the frontend origin in the backend `.env`:

```
APP_URL=http://localhost:5500   # your frontend dev server origin
```

## Response envelope

Every response:

```json
{ "success": true, "message": "...", "data": { ... } }
```

Errors:

```json
{ "success": false, "message": "...", "code": "ERROR_CODE", "details": { ... } }
```

HTTP status codes: 200/201 success, 400 validation, 401 unauthenticated, 403 forbidden, 404 not found, 409 conflict, 500 server error.

## Authentication flow

1. **Login** → store `accessToken` in memory and `refreshToken` in `localStorage` (or httpOnly cookie).
2. Attach `Authorization: Bearer <accessToken>` to every request.
3. On 401 with `code: TOKEN_EXPIRED`, call `/auth/refresh` with the refresh token, then retry.
4. On logout, call `/auth/logout` and clear stored tokens.

### Example (vanilla JS)

```js
const API = 'http://localhost:4000/api/v1';
let accessToken = null;
let refreshToken = localStorage.getItem('refreshToken');

async function api(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...options.headers,
    },
  });
  const json = await res.json();
  if (!res.ok) {
    if (res.status === 401 && json.code === 'TOKEN_EXPIRED') {
      await refreshTokens();
      return api(path, options);
    }
    throw new Error(json.message || 'Request failed');
  }
  return json.data;
}

async function login(email, password) {
  const data = await api('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  accessToken = data.accessToken;
  refreshToken = data.refreshToken;
  localStorage.setItem('refreshToken', refreshToken);
  return data.user;
}

async function refreshTokens() {
  const res = await fetch(`${API}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });
  const json = await res.json();
  if (!json.success) throw new Error('Session expired');
  accessToken = json.data.accessToken;
  refreshToken = json.data.refreshToken;
  localStorage.setItem('refreshToken', refreshToken);
}

async function logout() {
  await fetch(`${API}/auth/logout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });
  accessToken = null;
  refreshToken = null;
  localStorage.removeItem('refreshToken');
}
```

## File uploads

Use `multipart/form-data` (do **not** set `Content-Type` manually — the browser sets the boundary):

```js
const form = new FormData();
form.append('file', fileInput.files[0]);
await fetch(`${API}/projects/${projectId}/documents`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${accessToken}` },
  body: form,
});
```

## Pagination

List endpoints accept `?page=1&limit=20` and return:

```json
{ "success": true, "data": { "items": [...], "pagination": { "page": 1, "limit": 20, "total": 100, "pages": 5 } } }
```

## Site scoping

Managers only receive data for sites assigned to them. The backend enforces this; the frontend does not need to filter, but should handle 403 responses gracefully.

## CORS & credentials

The backend allows the configured `APP_URL` origin with credentials. If you serve the frontend from a different port, update `APP_URL` in `.env`.

## Interactive docs

Open `http://localhost:4000/api/docs` for the full Swagger/OpenAPI reference.
Raw spec: `http://localhost:4000/api/docs.json`.

## Environment variables (backend)

See `.env.example`. Key ones for frontend work:

- `PORT` (default 4000)
- `API_PREFIX` (default `/api/v1`)
- `APP_URL` (frontend origin for CORS)
- `JWT_ACCESS_TTL` / `JWT_REFRESH_TTL`
