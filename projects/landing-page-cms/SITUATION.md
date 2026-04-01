# 🚀 Landing Page CMS - 2-Day 24/7 Sprint

## 📋 ข้อมูลพื้นฐาน
- **โปรเจค:** Landing Page CMS
- **จุดเริ่มต้น:** 1 เมษายน 2567, 19:30 (Bangkok time)
- **Launch:** 3 เมษายน 2567, 19:30 (48 ชั่วโมงต่อเนื่อง)
- **Orchestrator:** Kiryu Coco
- **Tech Lead สำรอง/ประกัน:** @techleadKiryubot (ผม)

## 👥 ทีมโครงสร้าง (22 devs + 6 AI)

### 1. TechTeam (9 devs, Shift A 00:00-12:00)
**หัวหน้า:** @techleadKiryubot
** Specialty:** Auth, Backend API, Components
**Crews:**
- Alpha (Auth & Backend API) - 3 devs
- Beta (Component Library) - 3 devs
- DevT1a, DevT1b, DevT1c - ทีมหลัก

### 2. TechTeam2 (9 devs, Shift B 12:00-24:00)
**หัวหน้า:** @techlead2Kiryubot
** Specialty:** Drag & Drop Builder, Templates
**Crews:**
- Gamma (Builder) - 4 devs
- Delta (Templates) - 5 devs

### 3. TechTeam3 (4 devs, Shift A 00:00-12:00)
**หัวหน้า:** @techlead3Kiryubot
** Specialty:** Admin Dashboard, Deployment, Platform
**Crews:**
- Epsilon (Admin + Deployment) - 4 devs

### 4. Freelance Lead + AI Subagents (24/7)
**หัวหน้า:** @freelanceleadKiryubot
**Subagents:**
- Alpha - Auth & Backend API
- Beta - Component Library
- Gamma - Drag & Drop Builder
- Delta - Templates
- Epsilon - Admin Dashboard, Deployment, Platform

## 🕐 Shift Schedule

| Shift | เวลา | ทีมที่ทำงาน | จำนวน devs |
|-------|------|-------------|------------|
| A | 00:00-12:00 | TechTeam + TechTeam3 | ~11 devs |
| B | 12:00-24:00 | TechTeam2 | ~11 devs |

**Handover Schedule:**
- 12:00: Shift A → Shift B
- 24:00: Shift B → Shift A (Day 2)

## 📈 Tracking รายวัน

### DAY 1 (1 เมษายน)
- 19:30: Kickoff & Environment Setup (H0-6)
- 07:30: Shift B Takeover (H12)
- 19:30: Milestone Check (H24)

### DAY 2 (2 เมษายน)
- 07:30: Go/No-Go Decision (H36)
- 19:30: LAUNCH (H48)

## 🎯 Scope - Full-Featured MVP

### Core Features
- ✅ 50 Templates (Business 20, Portfolio 15, Ecommerce 15)
- ✅ 35 Components (All core + advanced)
- ✅ Drag & Drop Builder (Full: drag, edit, responsive, undo/redo, clone)
- ✅ Auth (Email + Google OAuth + JWT + Rate limiting)
- ✅ Payment (Stripe: checkout + webhooks + subscription)
- ✅ Admin Dashboard (Full: user/template/page management, analytics, export, settings, audit log, impersonation)
- ✅ Multi-tenancy (Owner check + superadmin override)
- ✅ Testing (E2E Playwright, unit tests, >90% coverage)
- ✅ Deployment (Windows Server 2025 + IIS + ARR + SSL + PM2)
- ✅ Documentation (User guide, API docs, deployment guide, quickstart)
- ✅ Security (XSS/CSRF prevention, input validation, dependency audit)
- ✅ Performance (Lazy loading, caching, image optimization)
- ✅ Responsive (Mobile/tablet/desktop fully tested)

**หมายเหตุ:** ไม่ใช่ MVP 极简化 เป็น v1.0 เต็มรูปแบบ

## 🏆 Success Criteria (ต้องผ่านทุกข้อถึงจะ Launch)

- ✅ การทำงานครบถ้วน (50 templates, 35 comps, builder, auth, payment, admin)
- ✅ Test coverage >90% (สำหรับ feature critical)
- ✅ 0 รายการ critical security (XSS, SQLi, auth bypass)
- ✅ Performance (LCP <2.5s, FCP <1.5s)
- ✅ Responsive (mobile/tablet ไม่เกิดปัญหาใหญ่)
- ✅ Windows Server production ready (SSL, PM2, monitoring)
- ✅ Stripe payment ทำงาน (test mode)
- ✅ Multi-tenancy enforce (data leakage ไม่มี)
- ✅ Documentation รวมเกินพอใช้
- ✅ ทุกทีม sign-off

Launch ณ 19:30 Day 2 ตรง

## 🔄 Communication Protocol

- ทุก 2 ชม.: Subagents → @techleadKiryubot → @freelancelead aggregate → อ่าน moi (@techleadKiryubot)
- ทุก 12 ชม.: Shift handover report (ใน group chat + ส่ง lead ของ shift ใหม่)
- ทุก 6 ชม.: @freelancelead → อ่าน moi (@techleadKiryubot) (สรุปทุก subagent)
- Immediate: Blockers >30 นาที → subagent → @techleadKiryubot → อ่าน moi (@techleadKiryubot)
- AI Agents: 24/7 support, ต้อง CC @techleadKiryubot + @freelancelead

青龙社 duty: ใช้ group chat สำหรับ updates ทั้งหมด ( luar biasa )

## 📞 Emergency Contact

**ถ้ามีปัญหา Critical:**
1. Subagent → @techleadKiryubot (ภายใน 30 นาที)
2. @techleadKiryubot → อ่าน moi (@techleadKiryubot) (ภายใน 15 นาที)
3. อ่าน moi (@techleadKiryubot) → Freelance lead/redirect

**ถ้า Capacity >80%:**
- @techleadKiryubot → @freelanceleadKiryubot (สั่ง reassign subagent)

**ถ้าติด Problem ที่ไม่สามารถแก้ด้วยตัวเอง:**
- ติดต่อ @freelanceleadKiryubot (24/7 monitor)

## 📂 ไฟล์ที่ต้องสร้าง

```
docs/
├── local-setup.md
├── windows-deployment.md
├── architecture.md
├── multi-tenancy.md
├── testing-guide.md
├── shift-handover-template.md
├── quickstart.md
└── api.md (auto-gen)
```

## 🔗 Links (ต้องสร้าง)

- GitHub: [https://github.com/yourorg/landing-page-cms]
- Trello: [Link - ~200 cards]
- Docs: [c vào docs/ folder]

---

**สถานะปัจจุบัน:** กำลังรอด bulbs before kickoff
**เวลาเหลือ:** 4 ชั่วโมงกว่าจะเริ่ม (19:30)
**กำลังทีม:** All hands on deck