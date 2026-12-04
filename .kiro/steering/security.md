---
inclusion: always
---
# Security rules

## Secrets and repository hygiene
- **Never commit secrets, passwords, tokens or real database credentials.** `api/config.php` is **gitignored**; only `api/config.example.php` (placeholders like `CHANGE_ME`) is tracked. Also gitignored: `api/uploads/*` (except `.htaccess` and `.gitkeep`), `api/storage/*` (sessions) and `.env.local`.
- `.env` holds only non-secret build flags (`VITE_DATA_DRIVER`, `VITE_API_BASE`). Vite exposes `VITE_*` to the browser, so never put a secret in one.
- Do not write any real password in code, docs, seeds, tests or chat output. **No usable password or password hash ships in the repo.** `database/seed.sql` seeds the first Owner (`james@marqetise.example`) with the unusable hash `!`; at setup the owner generates a bcrypt hash with `password_hash()` (exact command in README "Set the owner password") and sets it via SQL, or rebuilds the seed with `SEED_OWNER_HASH` (bcrypt `$2y$…` only) — the generator rejects anything else. Demo-mode sign-in values live only in `src/api/demoStore.js` and are shown on the demo login screen; they never grant access to a production build. `scripts/api-smoke.mjs` reads `SMOKE_EMAIL` / `SMOKE_PASSWORD` from the environment and refuses to run without them.
- Production builds must set `debug => false` in `config.php`; error responses then return only "Something went wrong." / generic messages.

## Sessions and CSRF
- PHP sessions stored in `api/storage/sessions` (created with mode 0770), custom `session_name`, cookie params: `httponly: true`, `samesite: Lax`, `secure` when HTTPS, `path: /`, session-lifetime cookie. Regenerate the session id on login (`session_regenerate_id(true)`).
- A 64-hex CSRF token (`bin2hex(random_bytes(32))`) is created per session. `GET /api/auth/csrf` returns it. **Every mutating request** (POST/PUT/PATCH/DELETE, including public form posts and booking creation) must send it as `X-CSRF-Token`; the server compares with `hash_equals`. Return 403 on missing/invalid.
- The client (`src/api/client.js`) fetches the token once, sends `credentials: 'include'`, and clears it on logout.

## Authentication and passwords
- Passwords stored only with `password_hash(..., PASSWORD_DEFAULT)` and checked with `password_verify`. Minimum new password length 8 and the current password must be supplied to change it.
- Login is **rate limited per session: 8 failed attempts in 15 minutes** → 429. Generic error "Those details were not recognised." (never reveal whether the email exists). Placeholder users carry the hash `!` and can never sign in. `Disabled` users cannot sign in or keep a session; `Invited` users get 403 until activated.

## Roles and permissions
Permissions are a JSON list on each role: `content`, `publish`, `media`, `submissions`, `settings`, `users`.
| Role | Permissions |
| --- | --- |
| Owner | content, publish, media, submissions, settings, users |
| Admin | content, publish, media, submissions, settings, users |
| Editor | content, media, submissions (cannot publish) |
| Viewer | submissions only, **read-only** (all write calls are refused even with the permission) |
Enforce on the server, never only in the UI: `Auth::requireUser` (401), `Auth::requireRead(perm)` (403), `Auth::requirePerm(perm)` (403, and refuses Viewer). Content reset is further limited to Owner/Admin. UI hides what a role cannot do, but the API is the authority.

## Public endpoints and abuse limits
Only these are unauthenticated: `GET /health`, `GET /auth/csrf`, `POST /auth/login`, `GET /auth/me`, `GET /content` (published only), reading services/courses/team/etc. (published scope), `GET /booking/settings`, `GET /booking/availability`, `POST /bookings`, `POST /submissions`.
- `POST /submissions` (contact + waitlist): CSRF required, **max 30 per session per hour**, type must be `contact` or `waitlist`, name and valid email required, length caps (name 120, email 190, phone 40, company 190, interest 80, message 5000).
- `POST /bookings`: CSRF required, **max 20 per session per hour**, full server-side validation (service, date, time, name, email, phone, message ≤ 300) and double-booking protection (see the spec).
- Unauthenticated callers only ever see the **published** content document; drafts require sign-in.

## Input handling
- **Always PDO prepared statements** with bound parameters; never concatenate user input into SQL.
- Validate and clip every field server-side (`field_string` with max length; `mb_substr` for stored text); reject non-JSON bodies; cap request bodies (12,000,000 bytes) → 413.
- Output is JSON only (`Content-Type: application/json; charset=utf-8`, `Cache-Control: no-store`). React escapes text; never use `dangerouslySetInnerHTML` with content.

## Uploads
- `POST /api/media/upload` requires CSRF + `media` permission. Accept only real images: verify with `getimagesize()` (JPEG, PNG, WebP, GIF) — do not trust the extension or client MIME. Max **5,000,000 bytes**. Store under a random name `up-<12 hex>.<ext>` in `api/uploads/` using `move_uploaded_file`.
- `api/uploads/.htaccess` disables script execution (`Options -ExecCGI -Indexes`, deny `php|phtml|phar|cgi|pl|py|sh`, `php_flag engine off`, `RemoveHandler`, `AddType text/plain`). Uploaded files are served statically; PHP never runs there.

## Web server hardening
`api/.htaccess` forbids direct access to `config.php`, `config.example.php`, `dev-router.php` and `src/`, serves real files directly and routes everything else to `index.php`, and sets `X-Content-Type-Options: nosniff`, `Referrer-Policy: same-origin`, `X-Frame-Options: SAMEORIGIN`. The API sets the same headers itself.

## Privacy and honesty
Contact and booking data (names, emails, phones) are personal data: store only what the forms collect, show it only to signed-in staff with the `submissions` permission, and say plainly on the forms that they do not send email. Demo data is flagged `is_demo` and clearly labelled in the admin.
