# 📋 งานที่ต้องทำใน Sprint 2 วัน (48 ชั่วโมง)

## 🎯 Priority ลำดับล่างสุด (립ท µPungtod, แล้วถึงส่วนที่เหลือ)

### 🚨 CRITICAL PATH (ต้องเสร็จก่อนเสมอ)

1. **Environment Setup** (ทั้งหมด 6 ชั่วโมงแรก)
   - Local dev environment (MongoDB + Redis + Next.js)
   - Windows Server provisioning (IIS + ARR + SSL + PM2)
   - CI/CD pipeline ready
   - Test infrastructure (Jest + Playwright)

2. **Auth API** (Alpha crew - 6 ชั่วโมง)
   - User registration (email + password)
   - Login with JWT
   - Protected routes middleware
   - Rate limiting (Redis)
   - Seed superadmin

3. **Core Components** (Beta crew - 10 ชั่วโมgian)
   - Build 15 components แรก: Header, Hero, Features, Testimonials, Pricing, Contact, Footer, CTA, Gallery, Newsletter, Form, Countdown, Video, Map, Social
   - Responsive styling พื้นฐาน
   - Unit tests ครบ

4. **Builder Basic** (Gamma crew - 10 ชั่วโมง)
   - React-dnd canvas
   - Component palette sidebar
   - Drop zones + selection
   - Property panel (text, color, image)
   - Save to MongoDB
   - Responsive preview toggle

5. **Templates Initial** (Delta crew - 13 ชั่วโมง)
   - Template schema + CRUD API
   - สร้าง 25 templates (Business 10, Portfolio 8, Ecommerce 7)
   - Template preview generation
   - Categorization + search

6. **Admin Dashboard Basic** (Epsilon crew - 8 ชั่วโมง)
   - Dashboard layout + routing
   - User management (superadmin only - list, view)
   - Page management (list own pages, CRUD)
   - Settings page (basic)
   - Audit log (basic)

### 🔄 NORMAL PATH (ต่อจาก Critical Path)

7. **Auth Extension** (Alpha - 10 ชั่วโมง)
   - Google OAuth integration
   - Email verification (optional)
   - Password reset flow
   - User profile page
   - Payment integration (Stripe checkout)
   - Webhook handler
   - Subscription management

8. **Components Complete** (Beta - 14 ชั่วโมง)
   - 20 components ที่เหลือ (acc total 35 comps)
   - Component theming (CSS variables)
   - Accessibility (ARIA)
   - Component documentation (Storybook)

9. **Builder Advanced** (Gamma - 8 ชั่วโมง)
   - Property panel高级 (所有 component props)
   - Undo/redo implementation
   - Template cloning
   - Builder performance optimization
   - Real-time preview improvements
   - Export template JSON

10. **Templates Complete** (Delta - 17 ชั่วโมง)
    - 25 templates ที่เหลือ (acc total 50)
    - Template responsive final check
    - SEO meta tags per template
    - Template import/export

11. **Admin Dashboard Complete** (Epsilon - 16 ชั่วโมง)
    - User management CRUD (edit, ban, roles)
    - Template management (approve, edit, delete, feature)
    - Page management (settings, SEO, custom domain)
    - Analytics dashboard
    - Export to HTML/PDF
    - Settings (OAuth, SMTP, payment keys)
    - Audit log complete (with impersonation tracking)
    - Impersonation feature

12. **Deployment & Platform** (TechTeam3 - 9 ชั่วโมง)
    - Test deployment on Windows VM
    - Write deployment scripts (PowerShell)
    - CI/CD finalize (auto-deploy)
    - Monitoring setup (PM2 monit, alerts)
    - Load balancer config (if needed)

13. **Database & Performance** (TechTeam2 - 7 ชั่วโมง)
    - MongoDB indexes + optimization
    - Redis caching implementation
    - Performance tuning (queries)
    - Backup/restore testing

14. **Testing & QA** (TechTeam3 - 14 ชั่วโมง)
    - Full E2E test suite
    - Fix failing tests
    - Cross-browser testing
    - Mobile responsiveness final
    - Accessibility audit (WCAG 2.1 AA)
    - Security scan (npm audit, XSS scan)

### 🐞 QA & FIXES (DAY 2 - Shift A)

15. **Bug Bash** (All crews - 12 ชั่วโมง)
    - Fix all P0/P1 from testing
    - Performance optimization
    - Security hardening
    - Responsive fixes
    - Documentation finalization

### 🚀 DEPLOY & LAUNCH (DAY 2 - Shift B)

16. **Deployment** (TechTeam1 + support - 4 ชั่วโมง)
    - Prepare Windows Server
    - Configure IIS
    - Start PM2
    - Health checks

17. **Production QA** (All - 2 ชั่วโมง)
    - Smoke test all features
    - Log issues, hotfix

18. **Hotfix Cycle** (if needed - 2 ชั่วโมง)
    - Max 2 iterations

19. **Launch Preparation** (1 ชั่วโมง)
    - Monitoring setup
    - Documentation published
    - Support channel ready
    - Team sign-off

20. **Rollback Plan** (1 ชั่วโมง)
    - Verify rollback procedure
    - Backup production DB
    - Document rollback steps

21. **Launch Sequence** (19:00-19:30)
    - Final health check
    - Team huddle
    - Countdown
    - GO LIVE!

## 📊 Progress Tracking Template

ieu mỗi subagent ต้องส่ง progress ให้ @techleadKiryubot ทุก 2 ชั่วโมง:

```
📊 PROGRESS REPORT - [CREW NAME] ([SHIFT])
Time: [HH:MM] | Day [1/2]
Lead: [ชื่อ]

✅ COMPLETED THIS PERIOD:
- [รายการ tasks ที่เสร็จ]

🔄 IN PROGRESS:
- [task] - [% complete] - [dev responsible]
- [task] - [% complete] - [dev responsible]

⚠️ BLOCKERS:
- [รายการ] - [action required]

🎯 NEXT 2H GOALS:
1. [task]
2. [task]

📈 METRICS:
- PRs merged: [number]
- Test coverage: [%]
- Commits: [number]
- Bugs found: [number]
```

## 📋 Handover Report Template (12h)

```
📋 SHIFT HANDOVER - [TEAM NAME]
From: Shift [A/B] ([Dev1, Dev2, ...]) | [start]-[end]
To: Shift [B/A]
Date: 2026-04-[date] [time]

✅ COMPLETED (last 12h):
- [List with PR links/Trello]

🔄 IN PROGRESS (will continue):
- [Current tasks, % complete]

⚠️ BLOCKERS (need attention):
- [Issues]

🎯 NEXT 12H GOALS (for incoming shift):
- [Specific deliverables]

🔗 RESOURCES:
- Trello: [link]
- GitHub: [link]
- Env vars needed: [list]
- Important docs: [links]

=== ENVIRONMENT STATUS ===
Local Dev: [ready/issue count]
Windows Server: [status]
CI/CD: [status]
Test Coverage: [%] → target [%]

=== DECISIONS MADE ===
- [decisions]

=== CONTACTS ===
Team Leads: @techleadKiryubot, @techlead2Kiryubot, @techlead3Kiryubot
TechLead: @techleadKiryubot
Freelance Lead: @freelancelead
```

## 🎯 Timeline Summary

| Time (from start) | Milestone | Target |
|-------------------|-----------|--------|
| 0-6h | Environment setup | All devs ready |
| 6h | Milestone 1 | Auth skeleton, 15 comps, builder basic, 25 templates, admin 70%, Windows Server installed |
| 12h | Shift B takeover | All critical path complete |
| 24h | Milestone 2 | 100% features complete (35 comps, 50 templates, admin 100%, payment working) |
| 36h | Milestone 3 | QA complete (>90% coverage, 0 critical security), ready for deploy |
| 48h | LAUNCH | 19:30 sharp |

---

**หมายเหตุ:** ทุก crew ต้อง(task) ตาม priority burst this la pàgina. ถ้ามี blocker เกิน 30 นาที → escalate กลับไปยัง @techleadKiryubot/Tech Lead ทันที

**เริ่มทำงาน:** 19:30 วันนี้ (ใน 4 ชั่วโมง)