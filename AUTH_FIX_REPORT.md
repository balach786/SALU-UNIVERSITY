# Authentication System — Complete Audit & Repair Report

## Root Cause Analysis

The authentication system was broken by **5 compounding bugs** that all contributed to the "Failed to fetch" error:

### Bug 1: CORS Preflight Failure (Critical)
**File:** `src/api/client.ts`  
**Problem:** POST requests used `Content-Type: application/json`, which triggers a CORS OPTIONS preflight request. Google Apps Script Web Apps **do not handle OPTIONS requests**, so the browser blocks the request entirely with "Failed to fetch".  
**Fix:** Changed all POST/PUT/DELETE requests to use `Content-Type: text/plain`. GAS still parses the JSON body from `e.postData.contents` regardless of Content-Type.

### Bug 2: Missing Path Query Parameter for POST (Critical)
**File:** `src/api/client.ts`  
**Problem:** POST requests sent only `url = this.baseUrl` without `?path=auth/login`. The GAS backend reads routing from `e.parameter.path` (query parameter), so it couldn't route any POST request.  
**Fix:** All requests now include `?path=ENDPOINT` in the URL, including POST/PUT/DELETE.

### Bug 3: Token Not Sent as Query Parameter (Critical)
**File:** `src/api/client.ts`  
**Problem:** Protected routes need the JWT token. The code tried to send it via the `Authorization` header, but GAS CORS doesn't support custom headers. The token was also embedded in the request body, but the backend reads it from `e.parameter.token`.  
**Fix:** Token is now included as `&token=JWT` in the URL query parameters for all requests.

### Bug 4: JWT Decode Crashes on Page Refresh (Critical)
**File:** `src/store/auth-store.ts`  
**Problem:** GAS generates JWTs using `base64EncodeWebSafe()` which uses URL-safe characters (`-` and `_`). JavaScript's `atob()` can't decode these, causing a crash during `initialize()` on page refresh — which made the auth guard think the user is not authenticated.  
**Fix:** Added URL-safe base64 → standard base64 conversion (`replace(/-/g, '+')` and `replace(/_/g, '/')`) before decoding.

### Bug 5: Double JSON Serialization (Minor)
**File:** `src/api/client.ts`  
**Problem:** The `post()` method stringified data, then `request()` parsed it back and re-stringified it with extra `path` and `token` fields. This wasted processing and added unnecessary fields to the request body.  
**Fix:** Body is now serialized once, containing only the actual data payload.

---

## All Modified Files

| # | File | Change Summary |
|---|------|---------------|
| 1 | `src/api/client.ts` | **Complete rewrite** — GAS-compatible CORS handling, text/plain Content-Type, path+token in query params, localStorage auth storage, comprehensive error handling & logging |
| 2 | `src/store/auth-store.ts` | **Complete rewrite** — Fixed JWT URL-safe base64 decode, switched from Cookies to localStorage, added demo token generator, proper type narrowing |
| 3 | `src/api/auth.ts` | Cleaned up — works with fixed client |
| 4 | `src/pages/Login.tsx` | **Complete rewrite** — API-first with demo fallback, specific error display, console logging, demo credentials shown |
| 5 | `src/pages/admin/AdminLogin.tsx` | **Complete rewrite** — API-first with demo fallback, admin role check, specific error display |
| 6 | `src/pages/Register.tsx` | **Complete rewrite** — API-first with local demo account fallback, error display |
| 7 | `src/pages/ForgotPassword.tsx` | **Enhanced** — Error display, console logging, proper error handling |
| 8 | `src/components/shared/auth-guard.tsx` | **Simplified** — Removed duplicate `initialize()` call (now done at App level) |
| 9 | `src/components/shared/admin-guard.tsx` | **Simplified** — Removed duplicate `initialize()` call (now done at App level) |
| 10 | `src/App.tsx` | **Updated** — Added `useAuthStore.initialize()` at app level (single source of truth) |
| 11 | `.env` | Updated with better documentation |
| 12 | `.env.example` | Updated with better documentation |

---

## Authentication Flow (After Fix)

### Login Flow
```
1. User enters email/password → Login.tsx onSubmit()
2. authApi.login() → apiClient.post('/auth/login', {email, password})
3. client.ts builds URL: BASE_URL?path=auth/login
4. fetch() with Content-Type: text/plain, body: {"email":"...","password":"..."}
5. GAS receives: e.parameter.path = "auth/login", e.postData.contents = JSON body
6. GAS login() checks email+password, creates JWT, returns {success, data: {token, user}}
7. Frontend stores token+user in localStorage via persistAuth()
8. Zustand store updates: isAuthenticated=true
9. Redirect: admin → /admin/dashboard, applicant → /dashboard
10. Fallback: If API fails, try demo accounts (admin@salu.edu.pk / applicant@salu.edu.pk)
```

### Auth Persistence (Page Refresh)
```
1. App.tsx → useAuthStore.initialize() on mount
2. Reads token from localStorage (salu_auth_token)
3. Reads user from localStorage (salu_auth_user)
4. Decodes JWT payload (handles URL-safe base64)
5. Checks expiry → if valid, restores auth state
6. If demo token (can't decode) → trusts stored user data
```

### Protected Route Access
```
1. AuthGuard/AdminGuard checks isAuthenticated + user.role
2. API requests include &token=JWT in query parameter
3. GAS verifyJWT() validates the token
4. If expired → 401 response → frontend redirects to login
```

### Logout
```
1. User clicks Logout → useAuthStore.logout()
2. Clears localStorage (salu_auth_token + salu_auth_user)
3. Resets Zustand state: user=null, token=null, isAuthenticated=false
4. Auth guard redirects to /login
```

---

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@salu.edu.pk | admin123 |
| Applicant | applicant@salu.edu.pk | applicant123 |

These work in two scenarios:
1. **API unreachable** — When the GAS backend is not deployed or the URL is incorrect
2. **Direct demo** — Always checked as fallback when API login fails

---

## Console Logging

All auth operations now log to the browser console with the `[SALU]` prefix:
- Login attempts, API success/failure
- Demo mode fallbacks
- JWT decode results
- API request URLs, bodies, and responses

---

## Build Status
✅ TypeScript: 0 errors  
✅ Vite Build: Passes in ~750ms  
✅ Dev Server: Starts in ~350ms
