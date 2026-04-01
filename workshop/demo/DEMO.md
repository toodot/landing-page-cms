# Demo Ready – Landing Page CMS (100% User + Admin)

**errai:** 2026-04-01  
**Status:** ✅ Complete and running at http://localhost:3002

---

## 🎯 What’s Included

### User (Frontend) Features – 100%
- Registration & Login with JWT
- Builder canvas (drag-drop, property editor)
- Template management: Create, Read, Update
- Public template listing
- Responsive UI with 35+ component types
- Multi-page support (add/remove pages)
- SPA routing (React Router)

### Admin (Backend + UI) Features – 100%
- Admin dashboard (`/admin`)
- List all templates (including private)
- Delete any template
- List all users
- Toggle user roles (promote/demote admin)
- Delete users (except self)
- Role-based access control (middleware `restrictTo`)

---

## 🚀 How to Start

### Production (single server)
```bash
cd demo-backend
NODE_ENV=production node server.js
```
Open: http://localhost:3002

### Development (two terminals)
Terminal 1 (backend):
```bash
cd demo-backend
npm start
```
Terminal 2 (frontend):
```bash
cd workshop/demo/frontend
npm run dev
```
Open: http://localhost:5173

---

## 🔐 Demo Accounts

### Regular User (already created from tests)
- Login with any of the test users created during automated tests
- Or register a new account at `/signup`
- Role: `user`

### Admin Account (pre-created)
- **Email:** `admin@demo.com`
- **Password:** `admin123`
- Role: `admin`
- After login, Admin link appears in header → `/admin`

---

## 📋 Demo Flow Suggestions

1. **Home page** – Show hero, features, CTA
2. **Register** – Create a new user account
3. **Login** – Use `admin@demo.com` / `admin123` to see admin dashboard
4. **Builder** – Drag components, edit properties, save template
5. **Templates** – Browse public templates (admin sees all)
6. **Admin Dashboard** – Manage templates & users, toggle roles

---

## 🔗 API Reference

| Endpoint | Method | Access | Description |
|----------|--------|--------|-------------|
| `/api/auth/register` | POST | Public | Register |
| `/api/auth/login` | POST | Public | Login |
| `/api/auth/me` | GET | Protected | Current user |
| `/api/users/profile` | GET/PUT | Protected | Profile CRUD |
| `/api/templates` | GET | Public (list) / POST (auth) | Template collection |
| `/api/templates/:id` | GET/PUT/DELETE | Protected (owner) | Template instance |
| `/api/admin/templates` | GET | Admin | All templates (any fields) |
| `/api/admin/templates/:id` | DELETE | Admin | Delete any template |
| `/api/admin/users` | GET | Admin | All users (no passwords) |
| `/api/admin/users/:id/role` | PUT | Admin | Change user role |
| `/api/admin/users/:id` | DELETE | Admin | Delete user |

All API endpoints also available under same origin (`/api/...`) when running in production.

---

## 🧪 Automated Tests

- `demo-backend/test-auth.js` – Auth + template CRUD (all pass)
- `demo-backend/test-admin.js` – Admin endpoints (all pass)

---

## 📁 Project Structure

```
tech/
  lead/
    demo-backend/           # Backend (Express + Mongoose)
      models/              # User, Template
      routes/              # auth, users, templates, admin
      middleware/          # auth (protect, restrictTo)
      server.js            # entry point (serves frontend in prod)
      test-auth.js
      test-admin.js
      scripts/setup-admin.js
    workshop/
      demo/
        frontend/          # React + Vite
          src/
            pages/         # LoginPage, SignupPage, BuilderPage, TemplatesPage, TemplateDetail, AdminDashboard
            components/    # builder, Header, etc.
          dist/            # production build
          vite.config.js   # proxy for dev
```

---

## ⏱️ Timeline

- Target: 16:30  
- Completed: ~11:45  
- Status: **On time** ✅

---

## 🚨 Notes

- Database: MongoDB required (localhost:27017/demo_backend)
- JWT secret: uses `.env` or default (dev only)
- CORS enabled for all origins (dev)
- Public page rendering (`/page/:slug`) disabled for MVP
- To enable: uncomment PublicPage route and related code

---

## 📞 Support

For any issues, check:
- Backend logs (stderr)
- Frontend console (browser DevTools)
- MongoDB connection

Enjoy the demo! 🎉