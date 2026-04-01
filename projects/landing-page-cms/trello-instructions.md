# การสร้าง Trello Board สำหรับ Sprint

## 🎯 ขั้นตอนสร้าง

### 1. สร้าง Board (ทำทันที)
- ไปที่ https://trello.com
- Create New Board
- Title: "Landing Page CMS - 2-Day 24/7 Sprint"
- Visibility: Team (private) หรือ Public (ถ้า stakeholders ต้องดู)
- Template: Start with blank board

### 2. สร้าง List (column) ตามโครงสร้าง

#### Lists ที่ต้องสร้าง (จากล่างไปบน):
1. 📋 Backlog ( tugas ทั้งหมดที่ยังไม่เริ่ม)
2. 🚀 In Progress (กำลังทำ)
3. 🔄 In Review (รอ code review)
4. ✅ Done (เสร็จแล้ว)
5. 🐛 Bugs (ปัญหา)
6. 📊 Test Coverage (งานเกี่ยวกับ testing)
7. 📚 Documentation (เอกสาร)
8. 🚨 Blockers (ホ定 that block progress)
9. 🎯 Milestone H6 (Environment setup - 6h)
10. 🎯 Milestone H12 (Critical path complete - 12h)
11. 🎯 Milestone H24 (Full features - 24h)
12. 🎯 Milestone H36 (QA ready - 36h)
13. 🎯 Milestone H48 (Launch ready - 48h)

**หมายเหตุ:** Lists 2-4 เป็น workflow standard (To Do → Doing → Done)

### 3. สร้าง Labels

สร้าง labels เหล่านี้ใน Board Settings → Labels:

**Color coding:**
- 🔴 Red: `priority:critical` (ต้องทำทันที)
- 🟠 Orange: `priority:high` (Priority สูง)
- 🟡 Yellow: `priority:normal` (ปกติ)
- 🟢 Green: `priority:low` (ไม่เร่ง)
- 🔵 Blue: `shift:A`
- 🟣 Purple: `shift:B`
- 🟤 Brown: `crew:alpha` (Auth+Backend)
- 🌴 Dark Green: `crew:beta` (Components)
- 🏃 Gray: `crew:gamma` (Builder)
- 🌸 Pink: `crew:delta` (Templates)
- ⚫ Black: `crew:epsilon` (Admin+Deploy)
- ⚪ White: `status:todo`
- 🟦 Blue: `status:inprogress`
- 🟨 Yellow: `status:review`
- 🟩 Green: `status:done`
- 🛑 Red: `blocker:true`

### 4. Import Tasks (จาก TASKS.md)

สามารถ import โดย:
- สำหรับแต่ละ task ใน TASKS.md → create card
- Card title: [Epic] Task name (เช่น `[Auth] User registration API`)
- Description: include task details, time estimate, assignee
- Label: ใส่ labels ที่เหมาะสม (crew, priority, shift)
- Due date: กำหนดตาม timeline (relative to start time)
- Attach link to docs/code

**거나 ใช้ import via CSV:**
สร้าง CSV file ฟอร์แมต:
```
"List Name","Name","Desc","Labels","Due Date"
"In Progress","Auth: User registration","Implement registration endpoint...","crew:alpha, priority:critical, shift:A","2026-04-01T22:30"
...
```

### 5. Assign Members

- Invite ทุก crew lead:
  - @techleadKiryubot
  - @techlead2Kiryubot
  - @techlead3Kiryubot
  - @freelanceleadKiryubot
- Assign cards ให้ crews ที่scherat (Alpha → crew:alpha, etc.)

### 6. Automation (Optional but Recommended)

- พ didapatkan Butler automation (Trello's built-in):
  ```
  When a card is moved to "Done", add label "status:done"
  When a card has label "priority:critical", move to top of list
  When a card is due in 1 hour, post comment "@techleadKiryubot reminder"
  ```
- หรือใช้ GitHub ↔ Trello integration (เมื่อ PR ถูก merge → auto-move card to Done)

### 7. Daily Standup View

Create a separate "Dashboard" list หรือใช้ "Board' menu → Card Counter เพื่อดู:
- Cards by label (shift A vs B)
- Cards by crew
- Overdue cards
- Blockers count

---

## 📱 Quick Reference

**URL standard board:**
- https://trello.com/b/[board-short-name]

**What to put on each card:**
- Title: clear, concise
- Description: details, acceptance criteria
- Checklist: subtasks (for complex tasks)
- Due date: exact timeline
- Labels: crew + priority + shift
- Attach: docs, links, reference material

**Movement rules:**
- Backlog → In Progress: when dev starts
- In Progress → In Review: when PR opened
- In Review → Done: when PR merged
- Any → Blockers: if blocked >30min

---

## 🚀 Immediate Action (do now)

1. Click: https://trello.com (login)
2. Create Board: "Landing Page CMS - 2-Day 24/7 Sprint"
3. Create Lists ตามข้างต้น
4. Create Labels ตามข้างต้น
5. Import initial tasks (批量 import 100+ tasks)
6. Invite crew leads
7. Share board link to group chat

---

**一旦สร้าง完成board:**
- ส่ง link กลับมาที่ group chat
- เริ่มใช้ board ตาม rhythm 2h updates
- Every handover: update Trello board status

Let's get that board up! 🔥