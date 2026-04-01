# 📋 รายงานการ Implement API Endpoints (P0 CRITICAL)

**วันที่:** 2026-03-27
**สถานะ:** ✅ เสร็จแล้ว

---

## 📁 ไฟล์ที่สร้าง/แก้ไข

### 1. `backend/server.js` (ปรับปรุง)
- เพิ่ม CORS headers สำหรับทุก endpoints (`Access-Control-Allow-Origin: *`)
- Implement endpoints ทั้ง 5 ตัวด้วย Express.js:
  - `POST /api_new/get_token.php`
  - `POST /api_new/resolve_url.php`
  - `POST /api_new/remove_friend.php`
  - `POST /api_new/leave_group.php`
  - `POST /api_new/accept_friend_request.php`
- เพิ่ม authentication middleware (`authenticateToken`)
- การอ่าน/เขียนข้อมูลใช้ `backend/mockData.json`
- เพิ่ม static file serving สำหรับไฟล์ PHP (`/api_new`)

### 2. `backend/mockData.json` (ใหม่)
- สร้าง mock database กับข้อมูลตัวอย่าง:
  - `users`: 2 users
  - `friends`: ความสัมพันธ์ระหว่างผู้ใช้
  - `friend_requests`: friend requests ที่ยังpending
  - `groups`: groups พร้อมสมาชิก
  - `tokens`: validation tokens

### 3. `api_new/get_token.php` (ใหม่)
- PHP implementation ของ authentication endpoint
- Validate email/password จาก mock data
- Generate access token (รูปแบบ: `token_{user_id}_{timestamp}`)

### 4. `api_new/resolve_url.php` (ใหม่)
- แยก Facebook ID จาก URL หลากหลายรูปแบบ:
  - `profile.php?id=12345` → entity_id: "12345", type: "user"
  - `/username` → บันทึกเฉพาะตัวเลขท้าย
  - `/pages/.../123` → type: "page"
  - `/groups/.../123` → type: "group"

### 5. `api_new/remove_friend.php` (ใหม่)
- ใช้ access_token เพื่อ authenticate
- ลบ friend relationship และ reciprocal record
- SupportAuthorization header

### 6. `api_new/leave_group.php` (ใหม่)
- Check access_token
- Remove user from group members array

### 7. `api_new/accept_friend_request.php` (ใหม่)
- ค้นหา friend request (from_user → to_user)
- เปลี่ยนสถานะเป็น `accepted`
- เพิ่ม bidirectional friendship records

### 8. `backend/test-endpoints.js` (ใหม่)
- Test script สำหรับตรวจสอบทุก endpoints
- ใช้ axios เรียก API แล้วสรุปผล

---

## 🔧 การทดสอบ (Testing Instructions)

```bash
# 1. Start the Express server
cd backend
node server.js

# 2. 在新 terminal รัน tests
cd backend
node test-endpoints.js
```

**หมายเหตุ:** หากต้องการใช้ PHP endpoints โดยตรง ต้องมี PHP server (เช่น `php -S localhost:8000`) และจัดการ authentication เอง

---

## 🔐 Authentication Design

**Access Token Format:** `token_{user_id}_{timestamp}`

**Validation:**
- Token ต้องขึ้นต้นด้วย `token_`
- Extract `user_id` จาก token (ใน mock ก็แ-check format)
- สำหรับ production ควรใช้ JWT หรือการ query database

**Endpoints ที่ต้องการ authentication:**
- `remove_friend.php`
- `leave_group.php`
- `accept_friend_request.php`

---

## 📝 หมายเหตุเพิ่มเติม

1. **CORS:** มีเปิดพอร์ตทุก origin (`*`)
2. **OPTIONS:** รองรับ preflight requests
3. **Error Handling:** คำว่า`try-catch` และสถานะ HTTP ที่เหมาะสม
4. **Data Persistence:** ใช้ JSON file (`mockData.json`)
5. **Security:** ยังเป็น mock → ควร ADD proper password hashing, token storage, rate limiting ใน production

---

## ✅ งานเสร็จเรียบร้อย

cheat sheet:

```bash
# Run server
node backend/server.js

# Test
node backend/test-endpoints.js

# Files created:
# - backend/server.js (updated)
# - backend/mockData.json (new)
# - api_new/*.php (5 files)
# - backend/test-endpoints.js (new)
```

ส่ง patch complete แล้วครับ! 🎉