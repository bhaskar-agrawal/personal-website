# Security Documentation

## Authentication Security

### Server-Side Validation Only

**All credential validation happens exclusively on the server. Nothing is stored or validated on the client.**

#### How It Works:

1. **Client-Side (Browser)**:
   - User enters username and password in the form
   - Credentials are sent to `/api/auth` endpoint via HTTPS
   - **NO validation logic on client**
   - **NO access to environment variables**
   - **NO hardcoded credentials**

2. **Server-Side (API Route)**:
   - `/app/api/auth/route.ts` is a Next.js API route
   - Runs **ONLY on the server** (never in browser)
   - Receives username/password from request
   - Calls `validateCredentials()` from `lib/auth.ts`
   - Compares against `process.env.ADMIN_USERNAME` and `process.env.ADMIN_PASSWORD`
   - Returns success/failure response

3. **Environment Variables**:
   - Stored in `.env.local` file (never committed to git)
   - `process.env` is **ONLY available on server** in Next.js
   - **NEVER bundled into client-side JavaScript**
   - **NEVER exposed to browser**

#### Security Features:

✅ **Constant-Time Comparison**: Password comparison uses constant-time algorithm to prevent timing attacks

✅ **No Client-Side Secrets**: Environment variables are never accessible from client code

✅ **HTTPS Required**: In production, all authentication happens over HTTPS

✅ **Session Tokens**: After successful login, only a session token is stored in browser (not credentials)

✅ **Token Expiration**: Session tokens expire after 24 hours

✅ **Server-Side Token Validation**: Every protected API call validates the session token on the server

#### Code Verification:

**Client Code** (`components/AuthForm.tsx`, `app/*/edit/page.tsx`):
- Only collects user input
- Sends to server via `fetch("/api/auth")`
- No validation logic
- No environment variable access

**Server Code** (`app/api/auth/route.ts`):
- Runs on server only
- Accesses `process.env.ADMIN_USERNAME` and `process.env.ADMIN_PASSWORD`
- Validates credentials server-side
- Returns session token on success

**Auth Library** (`lib/auth.ts`):
- `validateCredentials()` uses `process.env` (server-only)
- Constant-time comparison for security
- Never exposed to client bundle

#### Environment Variables:

```bash
# .env.local (never commit to git)
ADMIN_USERNAME=bhaskar
ADMIN_PASSWORD=your-secure-password-here
```

These variables:
- ✅ Only exist on server
- ✅ Never sent to browser
- ✅ Never in client-side JavaScript bundle
- ✅ Never in git repository (via .gitignore)

#### Verification Steps:

1. Check browser DevTools → Sources → No environment variables visible
2. Check Network tab → Credentials sent to `/api/auth` endpoint
3. Check server logs → Validation happens on server
4. Try accessing `process.env.ADMIN_PASSWORD` in client code → Returns `undefined`

## Conclusion

**All credential validation is 100% server-side. The client never has access to valid credentials or validation logic.**

