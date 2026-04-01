# 🤝 Team Communication Protocol
## สำหรับ Tech1, Tech2, Tech3 และ Freelance Team

---

## 🌅 1. Daily Standup (ทุกเช้า 09.00)

**ผู้นำ:** tech-lead (วันจันทร์, พุธ, ศุกร์) | tech2-lead (อังคาร, พฤหัส)

**Format การรายงาน (ทุก Lead ต้องทำ):**
```
🌅 STANDUP [วันที่]
👤 [ชื่อทีม]

✅ เมื่อวานทำ:
- [สิ่งที่ทำ 1]
- [สิ่งที่ทำ 2]

🔄 วันนี้จะทำ:
- [แผน 1]
- [แผน 2]

🚧 Blockers:
- [ถ้ามี / ไม่มี]

📊 Team capacity: [X]% (เต็ม/ปกติ/ว่าง)
```

**กฎ Standup:**
- ต้องรายงานภายใน 09.30
- ถ้า capacity > 80% → แจ้ง freelance-lead ทันที
- ถ้ามี blocker → tag ทีมที่เกี่ยวข้องในกลุ่ม

---

## 📋 2. Task Assignment (มอบหมายงานเป็นระบบ)

**Format การมอบหมายงาน:**
```
📋 TASK ASSIGNMENT #[เลขที่]
━━━━━━━━━━━━━━━━━━━━
📌 Title: [ชื่องาน]
👥 Assigned to: [tech-lead / tech2-lead / coord-backend / ฯลฯ]
📅 Deadline: [วัน เวลา]
⚡ Priority: [P0/P1/P2/P3]
━━━━━━━━━━━━━━━━━━━━
📝 Description:
[อธิบายงานละเอียด]

🔗 Dependencies:
- [งานที่ต้องเสร็จก่อน ถ้ามี]

✅ Definition of Done:
- [ ] [เงื่อนไขที่ถือว่าเสร็จ 1]
- [ ] [เงื่อนไขที่ถือว่าเสร็จ 2]
━━━━━━━━━━━━━━━━━━━━
```

**กฎ Task Assignment:**
- ทุก task ต้องมี Priority และ Deadline
- P0/P1 → assign ทันที ไม่รอ standup
- งานข้ามทีม → ใช้ Coordinator เสมอ
- Freelance → รับเฉพาะงานที่ทีม tech เต็ม

---

## 📊 3. Progress Report (รายงานความคืบหน้า)

**Report ทุก 2 ชั่วโมงสำหรับงาน P0/P1:**
```
📊 PROGRESS UPDATE #[Task ID]
⏰ เวลา: [HH:MM]
👤 รายงานโดย: [ทีม]
━━━━━━━━━━━━━━━━━━━━
✅ เสร็จแล้ว: [X]%
🔄 กำลังทำ: [รายละเอียด]
⏳ ETA: [เวลาที่คาดว่าจะเสร็จ]
🚧 Blockers: [ถ้ามี]
━━━━━━━━━━━━━━━━━━━━
```

**Report เมื่องานเสร็จ:**
```
✅ TASK COMPLETED #[Task ID]
━━━━━━━━━━━━━━━━━━━━
📌 งาน: [ชื่องาน]
👥 ทำโดย: [ทีม]
⏱️ เวลารวม: [X ชั่วโมง]
📊 Self-score: [X/100]
━━━━━━━━━━━━━━━━━━━━
📝 สรุปสิ่งที่ทำ:
- [รายการ 1]
- [รายการ 2]

🔗 Output/Link: [ถ้ามี]
⏭️ Next action: [สิ่งที่ต้องทำต่อ]
━━━━━━━━━━━━━━━━━━━━
```

---

## 🗓️ 4. Sprint Planning (ทุกวันจันทร์เช้า)

**ผู้นำ:** tech-lead (rotating)
**ผู้เข้าร่วม:** tech-lead, tech2-lead, tech3-lead, freelance-lead

**Format Sprint Planning:**
```
🗓️ SPRINT PLANNING — สัปดาห์ที่ [X]
📅 [วันที่เริ่ม] ถึง [วันที่สิ้นสุด]
━━━━━━━━━━━━━━━━━━━━

🎯 Sprint Goal:
[เป้าหมายหลักของสัปดาห์นี้]

📋 Tasks ที่วางแผนไว้:
| Task | Assigned | Priority | ETA |
|---|---|---|---|
| [งาน 1] | tech-lead | P1 | [วัน] |
| [งาน 2] | tech2-lead | P2 | [วัน] |
| [งาน 3] | coord-backend | P1 | [วัน] |
| [งาน 4] | freelance-lead | P3 | [วัน] |

💪 Team Capacity:
- Tech1: [X]% available
- Tech2: [X]% available
- Tech3: [X]% available
- Freelance: [X]% available

⚠️ Risks:
- [ความเสี่ยงที่อาจเกิด]

📌 Rules สัปดาห์นี้:
- [กฎพิเศษถ้ามี]
━━━━━━━━━━━━━━━━━━━━
```

**กฎ Sprint Planning:**
- เสร็จภายใน 30 นาที
- ทุกทีมต้องยืนยัน capacity ก่อน assign
- งานที่ค้างจากสัปดาห์ที่แล้ว → ย้ายมาก่อนเสมอ
- Freelance รับงานได้ไม่เกิน 40% ของ capacity

---

## 🔍 5. Retrospective (ทุกวันศุกร์บ่าย 16.00)

**ผู้นำ:** หมุนเวียนทุกสัปดาห์
**ผู้เข้าร่วม:** ทุก Lead

**Format Retrospective:**
```
🔍 RETROSPECTIVE — สัปดาห์ที่ [X]
📅 [วันที่]
━━━━━━━━━━━━━━━━━━━━

😊 สิ่งที่ดี (Keep doing):
- Tech1: [...]
- Tech2: [...]
- Tech3: [...]
- Freelance: [...]

😤 สิ่งที่ต้องแก้ (Stop doing):
- [ปัญหา 1] → แก้โดย: [วิธี]
- [ปัญหา 2] → แก้โดย: [วิธี]

💡 ไอเดียใหม่ (Start doing):
- [ไอเดีย 1]
- [ไอเดีย 2]

📊 Sprint Metrics:
- Tasks completed: [X/Y]
- On-time delivery: [X]%
- Average self-score: [X/100]
- Blockers resolved: [X]

🏆 MVP ประจำสัปดาห์: [ทีม/agent ที่ทำได้ดีที่สุด]

📌 Action Items สัปดาห์หน้า:
- [ ] [action 1] → ผู้รับผิดชอบ: [ทีม]
- [ ] [action 2] → ผู้รับผิดชอบ: [ทีม]
━━━━━━━━━━━━━━━━━━━━
```

---

## 💬 6. กฎการสื่อสารในกลุ่ม

### Mention Rules
- `@ทุกคน` → ใช้เฉพาะ P0 emergency
- `@tech-lead` → งานที่ต้องการ decision
- `@freelance-lead` → เมื่อต้องการ support
- ไม่ mention โดยไม่จำเป็น

### Response Time
| สถานการณ์ | ต้องตอบภายใน |
|---|---|
| มีคน mention | 5 นาที |
| มีงาน P0 | 5 นาที |
| มีงาน P1 | 30 นาที |
| ข้อความทั่วไป | 2 ชั่วโมง |

### Emoji Convention
- ✅ งานเสร็จ
- 🔄 กำลังทำ
- ⏳ รอ
- 🚧 มี blocker
- 🆘 ต้องการความช่วยเหลือด่วน
- 📊 รายงาน
- 💡 ไอเดีย/ข้อเสนอ
- ⚠️ แจ้งเตือน
