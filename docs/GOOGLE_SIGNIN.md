# Google Sign-In (BuildTrack)

This document covers the Google OAuth 2.0 / OpenID Connect integration that was added
to the existing authentication system. The existing email + password login is unchanged
and still works.

## How it works

```
Browser                      API                            Postgres
-------                      ---                            --------
GoogleSignInButton
  └─ GIS returns ID token
        │  POST /api/v1/auth/google { idToken }
        ▼
                    verifyIdToken() with google-auth-library
                    (signature, audience, issuer, expiry)
                        │
                        ├─ GoogleIdentity found by `sub`
                        │     └─ load linked user → check status → session
                        │
                        └─ not linked
                              └─ look up User by *verified* Google email
                                    ├─ no user        → 403 (no self-registration)
                                    ├─ not ACTIVE     → 403 (never reactivated)
                                    ├─ other link     → 409 (conflict)
                                    └─ ok             → create link → session
                                                                  │
                    existing JWT access + refresh token ◄──────────┘
```

Google is only an identity provider. Roles, permissions, approval status and
site scoping are read from Postgres on every request by the existing
`authenticate` / `authorizeRoles` / `authorizePermissions` middleware.

## Data model

New table `GoogleIdentity` (migration `20261203150000_add_google_identity`):

| Column       | Notes                                            |
| ------------ | ------------------------------------------------ |
| `id`         | cuid primary key                                 |
| `googleId`   | Google `sub`, **unique** — one link per Google account |
| `userId`     | **unique** — one Google account per BuildTrack user |
| `email`      | Google email at link time (audit only)           |
| `linkedAt`   | default now                                      |
| `lastUsedAt` | updated on each sign-in                          |

No existing table or column was removed or renamed.

## Google Cloud Console setup

1. Go to <https://console.cloud.google.com/> and create (or select) a project.
2. **APIs & Services → OAuth consent screen**
   - User type: **External** (or Internal for Workspace-only)
   - App name: `BuildTrack`, support email, developer email
   - Scopes: only `openid`, `email`, `profile` (these are non-sensitive)
   - Publish the app (or add test users while in "Testing")
3. **APIs & Services → Credentials → Create credentials → OAuth client ID**
   - Application type: **Web application**
   - Name: `BuildTrack Web`
   - **Authorised JavaScript origins**
     - `http://localhost:5173`
     - `https://<your-vercel-domain>` (e.g. `https://buildtrack-eta-ruddy.vercel.app`)
   - **Authorised redirect URI** — not required for the ID-token flow we use.
4. Copy the **Client ID** (ends in `.apps.googleusercontent.com`).
   There is no client secret to copy — the ID-token flow does not use one.

## Environment variables

Backend (`backend/.env`, Render dashboard):

```
GOOGLE_CLIENT_ID=1234567890-xxxxxxxx.apps.googleusercontent.com
```

Frontend (`frontend/.env.local` locally, Vercel project settings in production):

```
VITE_GOOGLE_CLIENT_ID=1234567890-xxxxxxxx.apps.googleusercontent.com
VITE_API_URL=https://<render-service>.onrender.com/api/v1
```

`VITE_*` values are baked in at build time — redeploy after changing them.

## Endpoint

```
POST /api/v1/auth/google
Content-Type: application/json

{ "idToken": "<credential from Google Identity Services>" }
```

Success (same shape as `/auth/login`):

```json
{
  "success": true,
  "message": "Login successful",
  "data": { "user": { "...": "..." }, "accessToken": "...", "refreshToken": "..." }
}
```

Error codes:

| Code                          | Status | Meaning                                        |
| ----------------------------- | ------ | ---------------------------------------------- |
| `INVALID_GOOGLE_TOKEN`        | 401    | Bad signature, wrong audience, expired token   |
| `GOOGLE_NOT_CONFIGURED`       | 503    | Server has no `GOOGLE_CLIENT_ID`               |
| `GOOGLE_EMAIL_UNVERIFIED`     | 403    | Google has not verified the email address      |
| `GOOGLE_ACCOUNT_NOT_REGISTERED` | 403  | No account with this email — admin must create |
| `ACCOUNT_PENDING`             | 403    | Awaiting administrator activation              |
| `ACCOUNT_SUSPENDED`           | 403    | Suspended by an administrator                  |
| `ACCOUNT_INACTIVE`            | 403    | Any other non-active status                    |
| `GOOGLE_IDENTITY_CONFLICT`    | 409    | Account already linked to another Google user  |
| `RATE_LIMITED`                | 429    | More than 20 attempts / 15 min per IP          |

## Security notes

- The backend never trusts `email`, `name` or `role` sent by the client; only the
  cryptographically verified ID token is used.
- Google cannot create users, change roles, grant permissions or approve accounts.
- Accounts that are not `ACTIVE` are refused and left untouched.
- The ID token is **not stored**; no Google access/refresh tokens are requested,
  so there is no Gmail or Drive scope.
- The session still uses the existing JWT + hashed refresh-token design
  (`localStorage` on the client, as before). Moving to HttpOnly cookies would be a
  separate change to the whole app and was intentionally not done here.
- The endpoint is rate limited separately from the global limiter.
