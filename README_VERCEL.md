
# Univer GEO Visibility — Vercel Demo (Auth + OpenAI Rewriter)

## What’s included
- **Login**: email+magic token OR password (shared) using signed JWT (HMAC HS256).
- **Protected API**: /scan, /citations, /rewrite require Bearer token.
- **OpenAI Rewriter**: optional (uses OPENAI_API_KEY). Guardrails prevent invented facts and rankings.

## Deploy (Vercel)
1) Push to GitHub → Vercel **New Project** → Framework: **Other** → Deploy.
2) In Vercel → **Settings → Environment Variables**, add:
   - `AUTH_SECRET` = a long random string
   - `ALLOWED_EMAILS` = comma-separated list (e.g., `advisor@uni.edu,marketing@uni.edu`), or leave empty to allow any
   - `HEI_PASSWORD` = (optional) shared password for password login
   - `OPENAI_API_KEY` = (optional) to enable the rewriter
3) Redeploy.

## Using the app
- Open the site. If logged out, you’ll see the **Login** screen.
- **Magic link flow (demo)**:
  - Enter email → **Send Magic Link** → the API returns a token + demo link (since we didn’t connect email yet).
  - Paste token in the field → **Login with Token**.
- **Password flow**:
  - Enter allowed email + `HEI_PASSWORD` → **Login**.
- After login, use **Scan**, **Citations** (mock), and **Rewrite** (OpenAI if key set).

## Notes
- For production, swap the demo magic response with an email send via ZeptoMail/Resend, etc.
- JWT is HMAC-signed; consider rotating `AUTH_SECRET` periodically.
- Rewriter guardrails:
  - Temperature 0.2; max_tokens 400
  - System prompt forbids invented facts & rankings/accreditation unless present in input
  - Rejects guidelines asking to add rankings
