# 🚀 PDF Editor & Converter – 1-Team 2-Day Sprint (Self-Hosted MVP)

**Start:** 31 มีนาคม 2568, 20:00 ICT  
**Timeline:** 2 วัน (48 ชั่วโมง) 24/7  
**Launch:** 2 เมษายน 2568, 20:00 ICT  
**Work Mode:** 24/7 shift rotation (2 shifts × 12h per day)  
**Stack:** Next.js 14 + Node.js/Express + MongoDB + Tailwind CSS + pdf-lib  
**Orchestrator:** Kiryu Coco  
**Tech Lead:** [Your Name]  
**Manager:** @freelanceleadKiryubot (24/7 coordinator)

---

## 📢 **ประกาศสำคัญ**

**2-DAY SPRINT, 24/7 MODE**  
✅ ใช้เวลา 48 ชั่วโมงต่อเนื่อง  
✅ แบ่งเป็น shifts (A: 00-12, B: 12-24)  
✅ ทีม 5 คน ทำงาน rotation  
✅ Scope: MVP with all tools shown in screenshots  
✅ Quality: 80%+ functional, critical path tested

---

## 🎯 **SCOPE (MVP – All Tools from Screenshots)**

✅ **PDF Editor & Converter**  
   - Upload PDF → preview  
   - Edit tools (every tool shown in the 4 screenshots):
     • Crop
     • Rotate
     • Add Text
     • Highlight/Annotate
     • Delete Pages
     • ( possibly: Undo/Redo, Zoom, Save, Export )
   - Export edited PDF

✅ **Authentication System**  
   - Register/Login (Email + Password)  
   - Points wallet (trial 50 points)

✅ **Points & Payment**  
   - Each edit/export consumes points (configurable)  
   - Stripe payment to buy points (packages)  
   - Webhook to credit points

✅ **Self-Hosted Deployment**  
   - Windows Server 2025 (IIS + ARR)  
   - MongoDB (Docker)  
   - SSL (Let's Encrypt)  
   - PM2 for process management  

✅ **Basic Dashboard**  
   - Points balance  
   - Recent documents list  
   - Upload button  

✅ **Multi-Tenancy**  
   - Each user sees only their PDFs  
   - Points isolation  

✅ **Testing (Critical Path)**  
   - Unit tests for points deduction  
   - E2E: upload → edit → export  
   - Coverage >70%  

---

## 👥 **TEAM STRUCTURE (5 Devs + 1 AI Coordinator)**

### **Management:**
- **@freelanceleadKiryubot** (AI): 24/7 coordinator, status collection, handover, blocker escalation
- **Tech Lead** (you): Final decisions, resource allocation, go/no-go

### **Development Team (5 Devs – Cross-Functional):**

**Team Size:** 5 developers

**Shift Distribution:**
- **Shift A (00:00-12:00):** 3 devs active
- **Shift B (12:00-24:00):** 2 devs active
- Rotation every 12h

**Roles & Responsibilities:**
- **Dev 1 (Frontend Lead):** Next.js UI, Tailwind, Editor canvas, Toolbar, Dashboard pages
- **Dev 2 (Backend Lead):** Node.js/Express API, Auth (JWT), PDF routing, points middleware
- **Dev 3 (PDF Engine):** pdf-lib integration, crop/rotate/text/highlight/delete, server-side editing, export
- **Dev 4 (Points & Payment):** Wallet logic, Stripe integration, webhook, transaction logging
- **Dev 5 (DevOps & QA):** Windows Server setup, Docker, PM2, SSL, testing (Jest+Playwright), deployment scripts

---

## 🕐 **24/7 SHIFT SYSTEM**

```
SHIFT A (Day): 00:00 - 12:00 Bangkok time
  • Dev1, Dev2, Dev3 (3 devs)
  • 12 hours continuous work

SHIFT B (Night): 12:00 - 24:00 Bangkok time
  • Dev4, Dev5 (2 devs)
  • 12 hours continuous work

CYCLE:
  Day 1:
    00:00-12:00: Shift A works
    12:00: Handover (Shift A → Shift B)
    12:00-24:00: Shift B works
    24:00: Handover (Shift B → Shift A for Day 2)
  Day 2:
    00:00-12:00: Shift A works
    12:00: Handover (Shift A → Shift B)
    12:00-20:00: Shift B works (half shift)
    20:00: LAUNCH
```

---

## 📅 **48-Hour Detailed Timeline**

### **DAY 1**

#### **HOUR 0-6 (20:00-02:00) – KICKOFF & SETUP**

**All Devs:**
- [ ] Clone repo, install dependencies (`npm ci`)
- [ ] Setup local MongoDB (`docker run -d -p 27017:27017 --name mongo mongo:latest`)
- [ ] Run initial migrations (User schema)
- [ ] Dev1: Initialize Next.js app (`npx create-next-app@14 --typescript --tailwind`)
- [ ] Dev2: Setup Express API (or Next.js API routes)
- [ ] Dev3: Test pdf-lib basic operations (crop, rotate, add text, highlight, delete)
- [ ] Dev4: Design Wallet schema
- [ ] Dev5: Prepare Windows Server 2025 (install Node.js, Docker, IIS basics)

**Milestone 6h (02:00):** Repo initialized, basic server running, pdf-lib tested locally

---

#### **HOUR 6-12 (02:00-08:00) – SHIFT A (CORE FEATURES)**

**Dev1 (Frontend):**
- [ ] Login & Register pages (Tailwind) (2h)
- [ ] Dashboard layout (points balance, file list) (2h)
- [ ] PDF upload UI (drag & drop) (1h)
- [ ] Editor workspace: canvas + toolbar (basic) (2h)

**Dev2 (Backend):**
- [ ] User registration & login API (JWT) (2h)
- [ ] File upload endpoint (store PDF in `uploads/`) (1h)
- [ ] Serve PDF preview (get `/api/files/:id/preview`) (1h)
- [ ] Authentication middleware (protect routes) (1h)

**Dev3 (PDF Engine):**
- [ ] Implement crop endpoint (using pdf-lib) (1.5h)
- [ ] Implement rotate endpoint (90° increments) (1h)
- [ ] Implement add text (overlay) endpoint (2h)
- [ ] Implement highlight/annotate endpoint (2h)
- [ ] Implement delete pages endpoint (1h)
- [ ] Export edited PDF endpoint (combine edits) (1.5h)

**Total:** ~12h each (parallel)

**Milestone 12h (08:00):**
✅ Auth working (register/login)  
✅ PDF upload & preview working  
✅ All 5 edit tools implemented backend (tested via Postman/curl)  
✅ Basic editor UI ready  

---

#### **HOUR 12-24 (08:00-20:00) – SHIFT B (INTEGRATION & POINTS)**

**Dev4 (Points & Payment):**
- [ ] Wallet schema (MongoDB) – points balance, transaction log (1h)
- [ ] Middleware: deduct points on edit/export (config cost: edit=1, export=5) (2h)
- [ ] Balance check before operation (reject if insufficient) (1h)
- [ ] Stripe checkout page (test mode) (2h)
- [ ] Stripe webhook handler to credit points (2h)
- [ ] Admin endpoint (manual points adjust) (1h)

**Dev5 (DevOps & QA):**
- [ ] Setup Windows Server 2025:
  - Install Node.js, Docker (MongoDB) (2h)
  - Configure IIS + ARR reverse proxy to localhost:3000 (2h)
  - SSL via win-acme (1h)
- [ ] PM2-windows-startup config (0.5h)
- [ ] GitHub Actions CI pipeline (build + test) (1.5h)
- [ ] Write unit tests (Jest) for points middleware (1h)
- [ ] Write E2E test (Playwright): upload → edit → export (2h)

**Dev1 (Frontend):**
- [ ] Connect frontend to backend API (editor tools) (3h)
- [ ] Display points balance in toolbar (1h)
- [ ] Show low balance warning (<10 pts) (0.5h)
- [ ] Stripe payment page integration (2h)
- [ ] Dashboard: recent documents, upload new (1.5h)

**Dev2 (Backend):**
- [ ] Integrate wallet middleware with edit/export endpoints (2h)
- [ ] Admin API (list users, adjust points) (1h)
- [ ] Fix security: input validation, rate limiting (1h)
- [ ] API documentation (Swagger/OpenAPI) (1h)

**Dev3 (PDF Engine):**
- [ ] polish: ensure all tools work end-to-end (2h)
- [ ] Error handling (invalid PDF, large files) (1h)
- [ ] Performance: limit file size (50MB), optimize preview (1h)

**Total:** ~12h each (parallel)

**Milestone 24h (20:00 Day1):**
✅ Full flow: user register → upload → edit (crop/rotate/text/highlight/delete) → export → points deducted  
✅ Stripe test payment → points credited  
✅ All backend endpoints functional  
✅ Frontend integrated and usable  
✅ Windows Server provisioned, IIS+ARR+SSL configured  
✅ CI/CD pipeline ready  
✅ Core tests passing (coverage 70%)

---

### **DAY 2 (24-48h) – QA, DEPLOY & LAUNCH**

#### **HOUR 24-36 (20:00-08:00) – SHIFT A (QA/FIXES)**

**All Devs:**
- [ ] Bug bash (P0/P1)
- [ ] Security hardening (XSS, CSRF, input sanitization)
- [ ] Performance tuning (large PDFs, memory leaks)
- [ ] Responsive fixes (desktop only but polish)
- [ ] Documentation final (user guide, deployment notes)

**Dev1:** UI polish, error messages, loading states
**Dev2:** API rate limiting, logging, monitoring endpoints
**Dev3:** Edge cases: empty pages, corrupted PDFs
**Dev4:** Edge cases: negative points, race conditions, Stripe webhook reliability
**Dev5:** Expand test coverage to >80%, prepare production build

**Milestone 36h (08:00 Day2):**
✅ All critical bugs fixed  
✅ Security audit passed (0 critical)  
✅ Performance acceptable (files up to 50MB)  
✅ Test coverage >70%  
✅ Documentation complete  
✅ Ready for production deploy  

---

#### **HOUR 36-48 (08:00-20:00) – SHIFT B (DEPLOY & LAUNCH)**

**08:00-12:00 – DEPLOYMENT (Dev5 leads, all assist):**
- Build production bundle (`npm run build`)
- Copy to Windows Server
- Configure IIS site, ARR proxy
- Start PM2 (`pm2 start ecosystem.config.js`)
- Test health endpoint
- Verify MongoDB connection

**12:00-14:00 – PRODUCTION QA:**
- End-to-end test on live server:
  - Register new user (trial 50 pts)
  - Upload PDF, edit (crop, rotate, add text, highlight, delete)
  - Export edited PDF
  - Check points deducted correctly
  - Stripe test payment (buy points)
- Log any issues, hotfix immediately

**14:00-16:00 – HOTFIX CYCLE (if needed)**
- Fix critical bugs found
- Deploy via CI/CD
- Re-test
- Max 2 iterations

**16:00-18:00 – FINAL PREPARATIONS:**
- Monitoring: PM2 monit, logs, uptime check
- Backup: schedule daily DB backup
- Support: Telegram/chat channel ready
- Team sign-off checklist

**18:00-19:30 – LAUNCH SEQUENCE:**
- 18:00: Final health check ✅
- 18:30: Notify stakeholders (if any)
- 19:00: Team huddle
- 19:15: Countdown
- **19:30: SITE LIVE** 🚀

**19:30-24:00 – POST-LAUNCH MONITORING (Shift A on-call):**
- Monitor logs, errors
- Watch registrations and usage
- Be ready for hotfixes
- Celebrate! 🎉

---

## 📋 **SHIFT HANDOVER TEMPLATE**

```
📋 SHIFT HANDOVER REPORT

=== BASIC INFO ===
From Shift: [A/B] | Date: [date] | Time: [start]-[end]
To Shift: [B/A]

=== COMPLETED TASKS ===
✅ [List tasks with PR/Trello links]

=== IN PROGRESS ===
🔄 [Tasks, % complete, assignee]

=== BLOCKERS ===
⚠️ [Issues >30min, needed action]

=== NEXT SHIFT GOALS ===
🎯 [Specific deliverables]

=== RESOURCES ===
Trello: [link]
GitHub: [repo]
Env vars needed: [...]
Docs: [...]

---
Send to group + @freelanceleadKiryubot
```

---

## 📊 **Progress Dashboard (Real-Time)**

```
🕐 SPRINT CLOCK: [elapsed]/48h
👥 ACTIVE SHIFT: Shift [A/B] (3 or 2 devs)

MILESTONES:
☐ Auth + Points (100%) – [progress%]
☐ PDF Engine (100%) – [progress%]
☐ Editor UI (100%) – [progress%]
☐ Payment (100%) – [progress%]
☐ Windows Deploy (100%) – [0%]
☐ Testing (70%) – [progress%]

🚧 BLOCKERS: [list]
🔀 PRs MERGED: [X]/[total]
📈 COVERAGE: [X]%
🖥️ LOCAL DEV: [5]/5 ready
🤖 COORDINATOR: @freelanceleadKiryubot online
```

---

## 🎯 **Success Criteria (Launch)**

- ✅ All 5 edit tools (crop, rotate, add text, highlight, delete pages) functional and tested
- ✅ Auth (register/login) working, JWT secure
- ✅ Points deduction correct (edit=1, export=5)
- ✅ Stripe test payment credits points
- ✅ Export edited PDF successful (preserves changes)
- ✅ Multi-tenant isolation (user A cannot see user B files)
- ✅ Self-hosted on Windows Server 2025 with SSL
- ✅ Test coverage >70% (critical path)
- ✅ Zero critical security issues (XSS, injection, auth bypass)
- ✅ Documentation sufficient for user and deploy

**Launch: 2 เมษายน 2568, 20:00 ICT**

---

## 🚀 **Immediate Actions (Start NOW)**

### **1. Devs (All):**
```bash
git clone [GitHub repo link]  # will be provided
cd pdf-editor
npm ci
docker run -d -p 27017:27017 --name mongo mongo:latest
cp .env.example .env.local
# Edit .env.local: MONGODB_URI=mongodb://localhost:27017/pdf_editor
npm run dev
```
- Ensure MongoDB running
- Read `docs/architecture.md` (will be created)
- Be ready for shift assignment

### **2. Dev1 (Frontend):**
- Create Next.js app if not yet
- Build Login/Register pages (Tailwind)
- Build Dashboard (points, recent docs)
- Build Upload UI
- Build Editor workspace (canvas + toolbar)

### **3. Dev2 (Backend):**
- Setup Express (or Next.js API routes)
- Implement User model + Auth (bcrypt, JWT)
- Implement File model (owner, filename, path)
- File upload endpoint (multipart)
- Serve PDF preview endpoint

### **4. Dev3 (PDF Engine):**
- Using `pdf-lib`, create functions:
  - `cropPDF(buffer, page, rect)`
  - `rotatePDF(buffer, page, angle)`
  - `addTextPDF(buffer, page, text, x, y)`
  - `highlightPDF(buffer, page, rect, color)`
  - `deletePagesPDF(buffer, pagesArray)`
  - `exportEditedPDF(originalId, edits)`
- Test each function locally

### **5. Dev4 (Points & Payment):**
- Design Wallet schema: `{ userId, balance, transactions[] }`
- Deduct points middleware (call after edit/export)
- Stripe checkout page (test mode)
- Stripe webhook handler (`/api/webhooks/stripe`)
- Admin endpoint to adjust points (for support)

### **6. Dev5 (DevOps & QA):**
- Provision Windows Server 2025 (if available) or use local Windows
- Install Node.js, Docker, IIS, ARR, URL Rewrite
- Configure SSL (self-signed for dev, Let's Encrypt for prod)
- Setup PM2 (`pm2 start ecosystem.config.js`)
- Create GitHub Actions workflow:
  - On push to main: run tests, build, deploy to Windows via WinRM/SSH
- Write unit tests (Jest) for points middleware, webhook
- Write E2E test (Playwright): full user flow

### **7. @freelanceleadKiryubot:**
- Create Trello board with lists: BACKLOG, IN PROGRESS, CODE REVIEW, TESTING, DONE, BLOCKED
- Generate cards for each task (from this kickoff) and label by Dev (Dev1-Dev5)
- Assign initial tasks based on shifts
- Begin collecting status every 2h from devs
- Prepare handover template

---

## 📞 **Communication Protocol**

- **Every 2h:** Each dev → @freelancelead (brief status: done/doing/blockers)
- **Every 12h:** Offgoing shift → incoming shift + @freelancelead (handover report)
- **Every 6h:** @freelancelead → @TechLead (summary of all devs)
- **Immediate (P0):** Dev → @freelancelead → @TechLead (within 5 min)
- **Group Chat:** Use for all updates (transparency)

---

## 📁 **Files to Create**

1. `docs/architecture.md` – System design (API, DB schema, PDF processing flow)
2. `docs/local-setup.md` – How to run locally (MongoDB, Redis if needed)
3. `docs/deployment-windows.md` – Windows Server steps (IIS, ARR, PM2, SSL)
4. `docs/api.md` – API endpoints (Auto-generated later)
5. `docs/testing-guide.md` – How to run Jest and Playwright tests
6. `docs/shift-handover-template.md` – Template for handover
7. `docs/user-guide.md` – End user documentation (how to use editor)
8. `KICKOFF_1TEAM.md` (this file)

---

## 🔗 **Important Links**

- **GitHub Repo:** https://github.com/[yourorg]/pdf-editor (create now)
- **Trello Board:** [Link – create with ~80 cards]
- **Local Setup:** `docs/local-setup.md`
- **Deployment Guide:** `docs/deployment-windows.md`

---

## 💡 **Why This Works in 2 Days**

- **Single team** eliminates coordination overhead
- **24/7 shifts** effectively double throughput (3 devs × 24h + 2 devs × 24h = 120 dev-hours per day → 240 total)
- **Focused scope** – only essential tools (5 core edit functions)
- **Self-hosted on Windows** matches requirement, using Docker for MongoDB simplifies
- **pdf-lib** is pure JavaScript, no heavy native dependencies
- **Points system** is simple flat rate, easy to implement and audit
- **Testing** focused on critical path only (70%+ coverage feasible)

---

## 🎉 **LET'S BUILD!**

**Start:** 31 มีนาคม 2568, 20:00 ICT  
**Launch:** 2 เมษายน 2568, 20:00 ICT  
**Team:** 5 devs + 1 AI coordinator  
**Motto:** "Focus, ship, launch in 2 days"

**Shift A (00:00-12:00) start right after this message.**  
Shift B (12:00-24:00) be ready for handover.

**First handover:** 12:00 April 1.

**Ready //--> GO!** 🚀

---

**Tech Lead**  
Orchestrator: Kiryu Coco  
Project: PDF Editor & Converter (1-Team 2-Day Sprint)  
Timeline: 48 ชั่วโมง (2 วัน)  
Goal: Full-featured MVP with all tools from screenshots, points system, self-hosted  
Stack: Next.js + Node.js + MongoDB + pdf-lib + Tailwind  
Management: @freelanceleadKiryubot + shift rotation

---

## 📎 Attachments (mental checklist)

- [Architecture Diagram]
- [PDF Tools List (from screenshots)]
- [Points Cost Table]
- [Deployment Checklist]
- [Shift Handover Template]
- [API Reference Outline]
- [User Guide Outline]

---

**FILE SAVED:** `workshop/PDF_EDITOR_1TEAM_KICKOFF.md`  
Ready to send to group and start sprint! 🔥