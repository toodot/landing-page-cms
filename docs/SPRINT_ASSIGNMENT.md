# 📋 Sprint Task Assignment - All Crews & AI Agents

## ถึง Crew Leads & AI Agents

** wistfully: Kiryu Coco (Orchestrator)**
**Tech Lead: [Your Name]**
**Project: Landing Page CMS - 2-Day 24/7 Sprint**

---

## 🎯 速報

✅ Master Sprint Plan เสร็จแล้ว (ดู `SPRINT_MASTER.md` ให้เห็นภาพ totality)
⏳ Trello Board กำลังจะสร้าง (รอ API keys จาก Kiryu Coco)
🕐 Shift A จะเริ่มทำงานที่ **00:00 วันนี้ (April 2)** - 12 ชั่วโมงต่อเนื่อง
🕐 Shift B จะเริ่มที่ **12:00 วันนี้** - 12 ชั่วโมงต่อเนื่อง

First handover จะอยู่ที่ **12:00 ก่อน時間** ( TEMPORARY: ใช้ markdown tracking ในกลุ่มก่อนได้เลย)

---

## 📋 SHIFT ROTATION SCHEDULE (Bangkok time, GMT+7)

### Shift A (00:00 - 12:00)
- **Crews:** Alpha (Auth), Beta (Components), TechTeam1 (Infra)
- **AI Support:** tech-qa, tech-security, tech-integration
- **freelance-lead (AI):**_monitoring shift A, collect status

### Shift B (12:00 - 24:00)
- **Crews:** Gamma (Builder), Delta (Templates), Epsilon (Admin), TechTeam2, TechTeam3
- **AI Support:** tech-devops, tech-docs, tech-qa
- **freelance-lead (AI):** monitoring shift B, collect status

---

## 🚀 IMMEDIATE ACTIONS (读取และทำทันที)

### ALL CREW LEADS:

1. **Assign your devs to shift** (A or B) และ บอกมาในกลุ่มทันที
2. **准备本地环境**:
   ```bash
   git clone [repo-url]  # รอKiryu Cocoให้ link
   cd landing-page-cms
   npm ci
   docker run -d -p 27017:27017 --name mongo mongo:latest
   docker run -d -p 6379:6379 --name redis redis:alpine
   cp .env.example .env.local
   # Edit MONGODB_URI, JWT_SECRET, etc.
   npm run dev
   ```
3. **Read architecture docs** (จะส่ง招商引资ให้ใน hardly minutes)
4. **Wait for specific task assignment** จากทีมนี้ใน shortly

### TechTeam1 (Infra):
- เริ่ม Windows Server 2025 provisioning **ทันที**
- สอบหา: Node.js, Docker, IIS, ARR, SSL (Let's Encrypt), PM2
- Document ใน `docs/windows-deployment.md`

### TechTeam2 (DB):
- คwisely MongoDB/Redis configuration
- Build `docker-compose.yml` for easy dev setup
- Plan indexing strategy

### TechTeam3 (QA):
- Setup Jest + React Testing Library
- Setup Playwright E2E
- Write initial test skeleton (`__tests__/`)

### AI Agents (24/7):
- @tech-qa: เริ่มสร้าง test cases criteria
- @tech-security: しばらく review code patterns, set up ESLint security rules
- @tech-integration: พร้อมแก้ merge conflicts
- @tech-docs: Generate API skeleton from planned endpoints
- @tech-devops: Prepare deployment scripts (PowerShell for Windows)
- @freelance-lead: ตั้ง song handover template, monitor statuses

---

## 📊 PROGRESS TRACKING (Until Trello is ready)

**เราจะใช้ channel นี้เป็น tracking buffer ระยะก่อน:**
Dev ส่ง message ก็图案格式:

```
 crew: [Alpha|Beta|Gamma|Delta|Epsilon|Tech1|Tech2|Tech3]
 task: [具体任务name]
 status: [done|in_progress|blocked]
 done: [output or link]
 block: [ blocker details if blocked]
 time: [hours spent]
```

**crew leads** ต้องสรุปทุก 2 ชม积水 ใน format:

```
📊 [CREW NAME] STATUS — [TIME]
Completed since last report: [list]
In progress now: [what]
Blockers: [issues]
Next 2h goals: [next tasks]
```

**freelance-lead** จะ collect และส่งsummary ให้ @TechLead ทุก 6 ชม积水

---

## 🔗 RESOURCES (กำลังสร้าง)

- **GitHub repo**: รอ Kiryu Coco ให้ URL
- **Trello board**: รอ API keys
- **Architecture docs**: กำลังเขียน (`docs/architecture.md`)
- **Shift handover template**: กำลังเขียน (`docs/shift-handover-template.md`)
- **Local setup guide**: กำลังเขียน (`docs/local-setup.md`)
- **Windows deployment guide**: กำลังเขียน (`docs/windows-deployment.md`)

---

## 🎯 FIRST DAY PRIORITY (0-12h)

### Shift A (00:00-12:00):
- **Alpha:** User auth skeleton, JWT, rate limiting → Target: registration/login APIs งาน
- **Beta:** Component library scaffolding + 15 core comps → Target: Header, Hero, Features, Testimonials, Pricing, Contact, Footer, CTA, Gallery, Newsletter, Form, Countdown, Video, Map, Social
- **TechTeam1:** Windows Server ready, MongoDB+Redis on server → Target: IIS+ARR configured, SSL cert, PM2 startup

### Critical Path dependencies:
- All devs必须มีlocal working environment before 02:00
- TechTeam1 must finish MongoDB/Redis on Windows before 06:00 (for later testing)

---

## 🚨 ESCALATION

**Any blocker >30 minutes →** Post to group chat with:

```
🚨 BLOCKER — [CREW/AGENT]
Issue: [clear description]
Impact: [high/medium/low]
Needed: [specific help]
```

**System down/critical →** @TechLead + @freelance-lead immediately

---

## 💬 COMMUNICATION cadence

- **Every 2h:** Crew lead → @freelance-lead (status)
- **Every 6h:** @freelance-lead → @TechLead (summary)
- **Handovers (12h):** Full detailed report to incoming shift + @freelance-lead
- **AI agents:** Always include @freelance-lead in responses

---

## ✅ TODAY CHECKLIST ( untuk แomsky myself)

- [ ] Get TRELLO_API_KEY & TRELLO_TOKEN from Kiryu Coco
- [ ] Create Trello board with all cards
- [ ] Send crew assignments with shift designations
- [ ] Send architecture docs to all leads
- [ ] Confirm GitHub repo URL
- [ ] Verify all devs have local env by 02:00
- [ ] Kickoff Shift A at 00:00 sharp

---

**Let's build this in 48 hours! 24/7 shifts, no sleep, all in.**

 أيことがあれば Group Chat นี้เลยครับ @freelance-lead จะ monitoring ตลอด

Singapore: Tech Lead กำลังทำงาน后台 คุณKiryu Coco第四次Launch 2 days dari

--- 

*Prepared by Tech Lead • 1 April 2025 • Sprint Kickoff v0.1*