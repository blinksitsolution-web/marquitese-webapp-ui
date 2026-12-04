# Marqetise

Public site and admin studio for Marqetise (Digital Growth, Academy, Cybersecurity). The same React app runs in two modes:

| Mode | When | Data |
| --- | --- | --- |
| **Demo** (default) | `npm run dev`, `npm run build`, Vercel, GitHub Pages | Seeded copy kept in the browser. No database. |
| **Production** | `npm run build:production` plus the `api/` folder | PHP 8 + MySQL on the host (InterServer shared hosting). |

Brand colours stay `#113DA5` and `#F36409`. Placeholder lines such as “[email address — to be provided]” are intentional until the client fills them in the admin.

## Demo admin

Shown on the sign-in screen as well:

- Email: `james@marqetise.example`
- Password: `demo-password`

Edits, uploads and form submissions stay in that browser until you open the **Demo** badge and press **Reset** (or Settings → Data). Publishing updates the public site in the same browser, including another tab.

## Local demo

```bash
npm install
npm run dev
```

- Site: http://localhost:5173/
- Admin: http://localhost:5173/admin.html

```bash
npm run build      # static demo → dist/
npm run preview    # serves dist/
```

`dist/` is the folder to upload or to deploy. It does not talk to a database.

## Checks

```bash
npm test           # in-memory demo API (login, inbox, publish, course price, upload)
npm run lint
npm run typecheck  # src/api (the shared data layer)
```

## Production API (PHP + MySQL)

Plain PHP 8, PDO, no framework. Apache rewrites in `api/.htaccess` send `/api/...` to `api/index.php`.

Copy `api/config.example.php` to `api/config.php` and set the database user. `config.php` is gitignored.

Useful routes:

- `GET /api/content` — published site (public)
- `GET|PUT /api/content/draft`, `POST /api/content/publish`, `POST /api/content/discard`, `POST /api/content/reset`
- `GET|POST /api/services`, `GET|PUT|DELETE /api/services/{slug}`
- `GET|POST /api/courses`, `GET|PUT|DELETE /api/courses/{slug}`, cohort sub-routes
- `GET|POST /api/team`, `/api/testimonials`, `/api/case-studies` and `PUT|DELETE` by id
- `POST /api/media/upload` (JPEG, PNG, WebP, GIF, 5 MB, saved in `api/uploads/`)
- `POST /api/submissions` (public contact + waitlist), `GET|PATCH|DELETE` for the inbox
- `GET /api/booking/settings`, `GET /api/booking/availability?date=YYYY-MM-DD`, `POST /api/bookings` (public, CSRF, rate limited)
- `GET /api/bookings`, `PATCH /api/bookings/{id}` (admin), `PUT /api/booking/settings` (owner or admin)
- `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/password`
- `GET|POST /api/users`, `GET /api/roles`

Mutating requests need the `X-CSRF-Token` from `GET /api/auth/csrf` and the session cookie. Passwords use `password_hash`. Roles: Owner, Admin, Editor, Viewer.

Schema: `database/schema.sql` (includes `bookings` and `booking_settings`). Seed (pages, services, curriculum, cohorts, team, testimonials, case studies, media, settings, sample inbox, roles, first admin, default booking calendar): `database/seed.sql`. Regenerate after copy changes with `npm run seed`.

Already imported an older schema? Do not re-import `seed.sql` (it wipes the site). In phpMyAdmin, import `database/migrate-bookings.sql` once. That adds the bookings tables and the default calendar: Monday–Saturday, 09:00–17:00 Africa/Accra, 30-minute slots, Sunday closed. Change those under Admin → Bookings.

### Local setup on macOS (Homebrew)

One-time setup — PHP 8, MySQL, database, config, then both servers:

```bash
# 1. Install PHP and MySQL (Homebrew, no XAMPP/MAMP/Docker)
brew install php mysql
brew services start mysql

# 2. Create the database and import schema + seed
mysql -u root -e "CREATE DATABASE marqetise CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root marqetise < database/schema.sql
mysql -u root marqetise < database/seed.sql

# 3. Local API config (root user, empty password by default on Homebrew MySQL)
cp api/config.example.php api/config.php
#   then edit api/config.php: db.host=127.0.0.1, db.name=marqetise,
#   db.user=root, db.pass='' (or your MySQL root password), debug=true

# 4. Set the owner password (the seed ships an unusable hash)
php -r "echo password_hash('YOUR-LOCAL-PASSWORD', PASSWORD_DEFAULT), PHP_EOL;"
mysql -u root marqetise -e "UPDATE admin_users SET password_hash='PASTE-HASH-HERE' WHERE email='james@marqetise.example';"

# 5. Install JS dependencies
npm install
```

Start everything with one command (PHP API on `127.0.0.1:8099` + Vite with the production data driver):

```bash
npm run dev:full
```

- Site: http://localhost:5173/
- Admin: http://localhost:5173/admin.html (sign in with the owner email and the password you set)

The Vite dev server proxies `/api/*` to the PHP server, so cookies and the CSRF token work in the browser. To run the pieces separately: `php -S 127.0.0.1:8099 -t api api/dev-router.php` and `npm run dev:api`.

Notes: Homebrew's MySQL `root` has no password on a fresh install. If you set one, put it in `api/config.php` (gitignored). Stop the stack with Ctrl-C; stop MySQL with `brew services stop mysql`. `api/dev-router.php` is a dev-only router for `php -S` — Apache on the live host uses `api/.htaccess` instead.

**No-sudo alternative (portable stack).** If `/usr/local` is not writable (Homebrew can't install), a self-contained PHP + MySQL can live in `~/.marqdev` with its own `my.cnf` (port 3306) and `bin/php` / `bin/mysql`. Keep that directory on `PATH` when starting, or use its `start-marqetise.sh`:

```bash
~/.marqdev/start-marqetise.sh     # starts MySQL (if down) + npm run dev:full
~/.marqdev/stop-mysql.sh
```

`api/config.php` then points at `127.0.0.1` with that stack's own user. The owner login for the local database is stored outside the repo (e.g. `~/.marqdev/LOCAL-ADMIN-LOGIN.txt`, never committed).

**MySQL 8 note.** The `media_assets.generated` column is quoted with backticks in `schema.sql`, `seed.sql` and `api/src/ContentStore.php` because `GENERATED` is a reserved word in MySQL 8. Keep the quotes when editing.

### Run the API on this machine

```bash
mysql -u root -e "CREATE DATABASE marqetise CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql marqetise < database/schema.sql
mysql marqetise < database/seed.sql
cp api/config.example.php api/config.php   # then set host, name, user, pass
php -S 127.0.0.1:8099 -t api api/dev-router.php
VITE_DATA_DRIVER=production npm run dev
```

The Vite dev server proxies `/api` to that PHP process. Sign in with the owner you activated below, not the demo password.

With the PHP server running, `node scripts/api-smoke.mjs` checks health, CSRF login, a course price, publish, a contact submission, an image upload, and reset. It needs the owner credentials from the environment — never from the repo:

```bash
export SMOKE_EMAIL="james@marqetise.example"
export SMOKE_PASSWORD="<the owner password you set below>"
node scripts/api-smoke.mjs
```

## Set the owner password after import

`database/seed.sql` ships the owner (`james@marqetise.example`) with an **unusable** password hash, so no secret exists in the repo. After importing the seed, choose your own password and set it with one command (run it on your computer or in cPanel terminal — never store the password in git):

```bash
php -r "echo password_hash('YOUR-NEW-PASSWORD-HERE', PASSWORD_DEFAULT), PHP_EOL;"
```

Copy the printed `$2y$…` hash, then update the owner row (phpMyAdmin → SQL, or `mysql`):

```sql
UPDATE admin_users
SET password_hash = 'PASTE-THE-HASH-HERE'
WHERE email = 'james@marqetise.example';
```

Sign in at `admin.html` with that email and the password you chose, then change it under **Users & roles** whenever you like. If you rebuild the seed and want the hash baked in instead, generate it the same way and run:

```bash
SEED_OWNER_HASH='$2y$…' npm run seed
```

### Seeded users

The owner (`james@marqetise.example`) cannot sign in until you set a password — see **Set the owner password after import** above. Other seeded users are samples and also cannot sign in until they have a real password.

## Deploy the static demo (Vercel)

`vercel.json` builds with `npm run build` and publishes `dist/`. No environment variables are required. The hash router does not need a catch-all rewrite; `/admin` is rewritten to `admin.html`.

Connect the GitHub repo in Vercel and deploy. Do not set `VITE_DATA_DRIVER=production` on Vercel — that build expects the PHP API on the same host.

GitHub Pages is optional. In the repo, **Settings → Pages → Source: GitHub Actions**, then run the **Demo on GitHub Pages** workflow by hand (`.github/workflows/pages.yml`). It is not required for Vercel.

## Deploy on InterServer (cPanel, PHP 8, MySQL)

The live site is static files plus the `api` folder. There is no Node process on the server.

1. In cPanel → **MySQL Databases**, create a database and a user, and add the user to the database with all privileges. Note the names cPanel prefixes, for example `account_marqetise`.
2. Open **phpMyAdmin**, select that database, and import `database/schema.sql`, then `database/seed.sql`.
3. On your computer, build the production frontend:

   ```bash
   npm install
   npm run build:production
   ```

   Output is `dist/`.
4. In cPanel **File Manager** (or FTP), open `public_html` (or the subdomain folder).
5. Upload **the contents** of `dist/` so `index.html` and `admin.html` sit in that folder (`img/`, `assets/`, `admin-assets/` included).
6. Upload the repo’s `api` folder so the server has `public_html/api/index.php`. Do not upload `node_modules`.
7. Copy `api/config.example.php` to `api/config.php` on the server and set `db.host` (usually `localhost`), `db.name`, `db.user` and `db.pass`. Leave `debug` false.
8. Make `api/uploads` and `api/storage` writable by PHP (permissions `755` or `775`).
9. Confirm the domain’s PHP version is 8.x (cPanel → **MultiPHP Manager**).
10. Visit `https://your-domain/admin.html`. The owner cannot sign in yet — set the password with the command in **Set the owner password after import**, sign in, then change it under **Users & roles** if you want a different one.
11. Open the public site, send a contact message, and confirm it appears under **Submissions**. Edit a page, press **Publish**, and reload the public page.

Apache must allow `.htaccess` (cPanel does). Requests such as `/api/content` are rewritten to `api/index.php`. Uploaded images are served from `/api/uploads/` and PHP is disabled in that folder.

If the site lives in a subfolder, set `upload_url` in `config.php` to `/subfolder/api/uploads`. The default `VITE_API_BASE=./api` is relative to `index.html`.

## Where the code lives

- `src/pages`, `src/components` — public site (existing design and motion)
- `src/admin` — studio UI
- `src/content/content.json` — shipped copy
- `src/api` — demo store and the client that calls either the demo store or the PHP API
- `api/` — PHP REST API
- `database/` — schema, seed, and `content.default.json` used by **Reset**

`VITE_DATA_DRIVER=demo` or `production` is read at build time. The React screens do not change between the two.

## Using Kiro

Project steering, the website spec, and the `marqetise-build` skill are in `.kiro/`. [`.kiro/HOW-TO-USE.md`](.kiro/HOW-TO-USE.md) explains how to open them in Kiro.
