# Marqetise Kiro pack: how to use

This pack tells Kiro's AI what Marqetise is, how it is built, and the exact order to build it. It is based on the real project in https://github.com/blinksitsolution-web/marquitese-webapp-ui (main, commit 14d8679).

## What is inside
```
.kiro/
├─ steering/                      always-on project knowledge
│  ├─ product.md  tech.md  structure.md  security.md     (inclusion: always)
│  └─ design-system.md                                    (inclusion: fileMatch, CSS/JSX files)
├─ specs/marqetise-website/       the build plan
│  ├─ requirements.md             28 requirements, EARS-style acceptance criteria
│  ├─ design.md                   architecture, data model, MySQL tables, API, booking flow
│  └─ tasks.md                    17 ordered tasks with checkboxes
└─ skills/marqetise-build/        Agent Skill (same instructions, on demand)
   ├─ SKILL.md
   ├─ assets/                     approved copy (content.json), logos, 14 images, admin thumbnails
   └─ references/                 schema.sql, migrate-bookings.sql, config.example.php, .htaccess files, gitignore
```

## Steps
1. Install Kiro (https://kiro.dev) and sign in.
2. Create an empty folder for the project (or use a clone of the GitHub repo if you want Kiro to extend the existing code).
3. **Copy the `.kiro` folder into the project root** (so you have `<project>/.kiro/steering`, `<project>/.kiro/specs`, `<project>/.kiro/skills`).
4. Open that folder in Kiro. In the Kiro panel, check:
   - **Steering** lists product, tech, structure, security and design-system.
   - **Specs** lists `marqetise-website`.
   - **Agent Steering & Skills** lists `marqetise-build` (invoke it any time with `/marqetise-build`).
5. Open `.kiro/specs/marqetise-website/tasks.md` and run the tasks:
   - Click **Run all tasks** to let Kiro work through them in dependency order, or start each task one by one (recommended for the first run: tasks 1 to 5 first, then review).
   - Tasks marked with `*` are optional tests/checks; they run if you include optional tasks.
   - If you opened the existing GitHub repo instead of an empty folder, open `tasks.md` and use **Sync Files** (or ask "Check which tasks are already complete") so Kiro marks what already exists.
6. Alternative without specs: in chat type `/marqetise-build` and say "Build the Marqetise project following the skill."
7. Review each finished task: `npm install`, `npm run dev` (demo mode, no database), then `npm run lint` and `npm test`.

## After the build
- **Demo for the client:** `npm run build` → upload `dist/` to Vercel, Firebase Hosting or any static host. It uses `VITE_DATA_DRIVER=demo` and needs no database.
- **Production on InterServer (MySQL):** follow the README that task 16 generates: create the database in cPanel, import `database/schema.sql` then `database/seed.sql` in phpMyAdmin, run `npm run build:production`, upload `dist/` and the `api/` folder, create `api/config.php` from `api/config.example.php`, make `api/uploads` and `api/storage` writable. Change the owner password at first sign-in.

## Rules baked into the pack
- Blue `#113DA5` primary, orange `#F36409` secondary, fonts Bricolage Grotesque / Inter Tight / JetBrains Mono.
- PHP 8 + MySQL only (no PostgreSQL). `api/config.php` is never committed.
- No passwords are in this pack. Kiro is told to generate a password hash from a secret you supply; keep it out of git.
- The booking form is separate from the Contact form: service, calendar date, time slot (Africa/Accra), short message (300 characters), double-booking prevented.

## Tips
- Steering files load automatically; do not paste them into chat.
- Keep steering and spec files in git so the team shares them. Update `requirements.md` and `design.md` first when behaviour changes, then use **Sync Files** on `tasks.md`.
- Kiro features and labels change; if a menu name differs, see https://kiro.dev/docs/steering/, https://kiro.dev/docs/specs/ and https://kiro.dev/docs/skills/.
