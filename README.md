# edu1.0 — Minimal CMS Prototype

A minimal content management system prototype built for the repository.

Features
- Express backend with a simple JSON file as storage (data/content.json)
- CRUD API for pages under /api/pages
- Static frontend: public/index.html (view pages) and public/admin.html (create/edit/delete)

Quick start

1. Install dependencies

   npm install

2. Run in development (requires nodemon installed as a devDependency)

   npm run dev

3. Open the site

   - Public: http://localhost:3000/
   - Admin:  http://localhost:3000/admin.html

API
- GET  /api/pages          — list pages
- GET  /api/pages/:id      — get page by id or slug
- POST /api/pages          — create page (JSON: { title, slug, content })
- PUT  /api/pages/:id      — update page
- DELETE /api/pages/:id    — delete page

Notes
- This is intentionally simple for learning and prototyping. For production use consider a real database, authentication, validation, and security hardening.
