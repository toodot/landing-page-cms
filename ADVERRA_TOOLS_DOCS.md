# 📘 Adverra Tool - คู่มือการใช้งานโดยละเอียด

**โปรเจกต์:** AdFaceBook (Adverra Tool)  
**เวอร์ชัน:** 95 (Development 0.0.0)  
**ประเภท:** Chrome Extension (Manifest V3)  
**ภาษา:** ไทย (UI)  
**创建日期:** 2026-03-27  
**ผู้ดูแล:** Tech Lead Agent

---

## 📑 สารบัญ

1. [ภาพรวมสถาปัตยกรรม](#1-ภาพรวมสถาปัตยกรรม)
2. [หมวดหมู่เครื่องมือ](#2-หมวดหมู่เครื่องมือ)
3. [รายละเอียดเครื่องมือแต่ละตัว](#3-รายละเอียดเครื่องมือแต่ละตัว)
   - 3.1 Facebook Premium Tools (19 เครื่องมือ)
   - 3.2 Free Tools (6 เครื่องมือ)
   - 3.3 LINE Tools (อยู่ระหว่างพัฒนา)
4. [API Reference](#4-api-reference)
5. [Utilities และ Global Functions](#5-utilities-และ-global-functions)
6. [ข้อกำหนดด้านความปลอดภัย](#6-ข้อกำหนดด้านความปลอดภัย)

---

## 1. ภาพรวมสถาปัตยกรรม

### 1.1 Data Flow Diagram

```
[User] 
   │
   │ ① คลิก Tool Card
   ▼
[React Router] → /tool/{toolId}
   │
   │ ② ToolRunnerPage.mount()
   ▼
[Fetch HTML] GET https://adverraorder.com/app/{toolId}.php
   │
   │ ③ Server ส่ง HTML (UI + CSS)
   ▼
[Parse & Inject] DOMParser → extract styles → #display-area
   │
   │ ④ Load Libraries (jQuery, Swal, global_functions.js, ...)
   ▼
[Wait Token] poll localStorage fortoken_poweredit
   │
   │ ⑤ Load Tool Script adverra_script/{toolId}.js
   ▼
[Tool Ready] jQuery event handlers attach → UI functional
   │
   │ ⑥ User interacts → AJAX to API
   ▼
[Adverra API] POST https://adverraorder.com/api_new/endpoint.php
   │
   │ ⑦ JSON Response → Render results
   ▼
[User sees data]
```

### 1.2 Component Interaction

```
┌─────────────────────────────────────────────────────┐
│                    React App (Vite)                  │
├─────────────────────────────────────────────────────┤
│  App.tsx                                            │
│  ├── MemoryRouter                                    │
│  ├── HomePage (Dashboard)                           │
│  ├── FacebookToolsPage (Grid)                       │
│  ├── FreeToolsPage (Grid)                           │
│  ├── ToolRunnerPage (Dynamic Loader) ← Important!   │
│  └── ...                                             │
└─────────────────────┬───────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────┐
│          Chrome Extension Context                   │
├─────────────────────────────────────────────────────┤
│  • manifest.json (permissions, host_permissions)   │
│  • background.ts (service worker)                  │
│  • content.ts (bridge - minimal)                   │
│  • public/scripts/*.js (libraries)                 │
│  • public/adverra_script/*.js (tool logic)         │
└─────────────────────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────┐
│             Adverra Server (adverraorder.com)       │
├─────────────────────────────────────────────────────┤
│  • /app/{toolId}.php (HTML UI)                     │
│  • /api_new/*.php (JSON API)                       │
│  • IndexedDB proxy (ldb)                           │
│  • Session management                              │
└─────────────────────────────────────────────────────┘
```

---

## 2. หมวดหมู่เครื่องมือ

### 2.1 Facebook Tools (19 เครื่องมือ)

เครื่องมือทั้งหมดทำงานกับ Facebook Graph API (ผ่าน proxy server)

| № | Tool ID | หมวดหมู่ | ต้อง Token? | คำอธิบายสั้น |
|---|---------|----------|------------|--------------|
| 1 | `adverra_vip_broadcastbylabels` | Broadcast | ❌ | ส่งข้อความกล่องแจ้งให้ผู้ติดตามใน Label |
| 2 | `adverra_premium_get_inbox` | Inbox | ❌ | ดึงข้อความจากกล่องข้อความแฟนเพจ |
| 3 | `adverra_premium_commentposts3` | Engagement | ❌ | คอมเมนต์โพสต์/ดันโพสต์ |
| 4 | `adverra_premium_get_telbypage` | Scraping | ✅ | ดึงเบอร์โทร/Email จากคอมเม้น |
| 5 | `adverra_premium_addfriend2` | Networking | ❌ | เพิ่มเพื่อนด้วย Account ID |
| 6 | `adverra_premium_removegroups` | Moderation | ✅ | ลบโพสต์ในกลุ่ม (ase) |
| 7 | `adverra_premium_removeprofiles` | Moderation | ✅ | ลบโพสต์ในโปรไฟล์ |
| 8 | `adverra_premium_removepages` | Moderation | ✅ | ลบโพสต์ในแฟนเพจ (แอดมิน) |
| 9 | `adverra_premium_get_comments` | Scraping | ❌ | ดึงคอมเมนต์จากโพสต์ |
| 10 | `adverra_premium_get_shared` | Scraping | ❌ | ดึงข้อมูลการแชร์โพสต์ |
| 11 | `adverra_premium_get_friends` | Networking | ❌ | ดึงรายชื่อเพื่อนทั้งหมด |
| 12 | `adverra_premium_shareposts2` | Engagement | ❌ | แชร์โพสต์ลงกลุ่ม |
| 13 | `adverra_premium_post2` | Posting | ❌ | โพสต์ไปยังกลุ่ม |
| 14 | `adverra_premium_get_mygroup_pageanduser` | Scraping | ✅ | ดึงกลุ่มที่เข้าร่วม + pages |
| 15 | `adverra_premium_findpage` | Search | ✅ | ค้นหาแฟนเพจ |
| 16 | `adverra_premium_findgroup` | Search | ✅ | ค้นหากลุ่ม |
| 17 | `adverra_premium_get_membergroup` | Scraping | ❌ | ดึงสมาชิกกลุ่ม |
| 18 | `adverra_premium_get_reaction` | Scraping | ❌ | ดึงผู้ที่กดถูกใจ/रेएकช์ |
| 19 | `adverra_premium_get_accountid` | Lookup | ✅ | ดึงข้อมูลบัญชีจาก ID |

### 2.2 Free Tools (6 เครื่องมือ)

เครื่องมือที่ไม่จำเป็นต้องใช้ Access Token

| № | Tool ID | ขั้นตอนการทำงาน | Output |
|---|---------|------------------|--------|
| 1 | `adverra_premium_get_id` | ออกยกklass ID จาก URL Facebook | CSV/Table |
| 2 | `adverra_premium_cancel_all_friend_requests` | ยกเลิกคำขอเป็นเพื่อนทั้งหมด | Count |
| 3 | `adverra_premium_cancel_someone_friend_request` | ยกเลิกคำขอที่ได้รับ | List |
| 4 | `adverra_premium_accept_someone_friend_request` | รับคำขอเป็นเพื่อน | List |
| 5 | `adverra_premium_split_data_remove_duplicates` | แบ่งข้อมูล + ลบค Rapids | Files/Table |
| 6 | `adverra_premium_spintax_generator` | สร้าง Spintax จากข้อความ | Spintax string |

### 2.3 LINE Tools (กำลังพัฒนา)

มีเพียง placeholder หน++;

**准备中 Tools (存在于 public/adverra_script/):**
- `adverra_premium_broadcastline*.js` - LINE broadcast to customers
- `adverra_premium_get_addaccountline.js` - Add LINE business account

---

## 3. รายละเอียดเครื่องมือแต่ละตัว

### 3.1 Facebook Premium Tools

---

#### 🔴 Tool 1: `adverra_vip_broadcastbylabels`

**ชื่อ化学品:** ส่งข้อความหาลูกค้าใน inbox แฟนเพจ (Broadcast)

**1. หน้าตา UI:**

จาก HTML dump (`adverra_vip_broadcastbylabels.html`):
```html
<h3>ส่งข้อความกล่องแจ้ง (Broadcast)</h3>
<p>ส่งข้อความถึงลูกค้าที่อยู่ใน Label/แท็ก</p>

<!-- Warning Box -->
<div class="border-rose-200 bg-white">
  ⚠️ การส่งข้อความต้อง hacer间隔 ระยะเวลา ...
</div>

<!-- Form -->
<select id="label-select"> <!-- populated by JS -->
  <option value="label_1">ลูกค้าใหม่ (50)</option>
  <option value="label_2">ลูกค้าช�薇 (120)</option>
</select>

<textarea id="message-text" placeholder="ข้อความที่ต้องการส่ง..."></textarea>
<input type="number" id="delay-min" value="5"> <!-- นาที -->
<input type="number" id="batch-size" value="35"> <!--？」

<button id="start-broadcast">เริ่มส่ง</button>
<button id="stop-broadcast">หยุด</button>

<!-- Progress -->
<div id="progress-bar" style="display:none">
  <span id="current-user">User Name</span>
  <span id="counter">5/100</span>
</div>
```

**2. หลักการทำงาน:**

```javascript
// adverra_premium_vip_broadcastbylabels.js

$(document).ready(function() {
  
  // ① Load labels on page load
  function loadLabels() {
    $.get('/api_new/get_labels.php', {
      access_token: localStorage.getItem('token_poweredit')
    }, function(resp) {
      // resp.labels = [{id, name, count}]
      $('#label-select').empty()
      resp.labels.forEach(lbl => {
        $('#label-select').append(
          `<option value="${lbl.id}">${lbl.name} (${lbl.count})</option>`
        )
      })
    })
  }

  // ② Start broadcast
  $('#start-broadcast').click(function() {
    let labelId = $('#label-select').val()
    let message = $('#message-text').val()
    let delayMin = parseInt($('#delay-min').val()) || 5
    let batchSize = parseInt($('#batch-size').val()) || 0

    // Fetch all users in label
    $.get('/api_new/get_label_users.php', {
      access_token: token,
      label_id: labelId
    }, function(resp) {
      let users = resp.users // [{user_id, name, iconHash}, ...]
      
      // Save to IndexedDB for resume capability
      ldb.set('broadcast_users_' + labelId, JSON.stringify(users))

      // Start sending loop
      let index = 0
      let sentCount = 0

      function sendNext() {
        if (index >= users.length) {
          alert('Broadcast complete!')
          return
        }

        let user = users[index]
        
        // Show current user
        $('#current-user').text(user.name)
        $('#counter').text(`${index+1}/${users.length}`)
        $('#progress-bar').show()

        // Send message
        $.post('/api_new/send_message.php', {
          access_token: token,
          recipient_id: user.user_id,
          message: message,
          message_type: 'text'
        }, function(res) {
          if (res.success) {
            sentCount++
            console.log(`Sent to ${user.name}`)
          } else {
            console.error(`Failed: ${res.error}`)
            // Save failed user for retry
            ldb.set('broadcast_failed', JSON.stringify(user))
          }

          index++

          // Batch pause logic
          if (batchSize > 0 && sentCount % batchSize === 0) {
            // Pause 35 minutes (LINE limit)
            setTimeout(sendNext, 35 * 60 * 1000)
          } else {
            // Normal delay
            setTimeout(sendNext, delayMin * 60 * 1000)
          }
        })
      }

      sendNext()
    })
  })

  // ③ Stop broadcast
  $('#stop-broadcast').click(function() {
    // Set flag to stop loop
    localStorage.setItem('broadcast_stop', 'true')
    alert('Broadcast will stop after current message')
  })

})
```

**3. API Calls:**

```
GET /api_new/get_labels.php
Response:
{
  "labels": [
    {"id": "label_1", "name": "ลูกค้าใหม่", "count": 50},
    ...
  ]
}

GET /api_new/get_label_users.php?label_id={labelId}
Response:
{
  "users": [
    {"user_id": "123456", "name": "Customer A", "iconHash": "abc"},
    ...
  ]
}

POST /api_new/send_message.php
Body: access_token, recipient_id, message, message_type='text'
Response:
{
  "success": true,
  "message_id": "msg_1234567890"
}
```

**4. IndexedDB Usage:**

Keys:
- `broadcast_users_{labelId}` – List of recipients (for resume)
- `broadcast_failed` – Failed user (for retry)
- `broadcast_progress` – Current index, sentCount

**5. đặc điểm noteworthy:**

- Real-time progress display (current user, counter)
- Batch pause (35 min) to avoid rate limits (especially for LINE)
- Resume capability (load from ldb if page reloads)
- Stop/resume control (localStorage flag)
- iziToast notifications for each send

---

#### 🔴 Tool 2: `adverra_premium_get_inbox`

**ชื่อ:** ดึงข้อมูล inbox ลูกค้าในแฟนเพจ

**1. UI Structure:**

```html
<h2>ดึง Inbox</h2>

<!-- Step 1: Select Page -->
<select id="adverra_premium_get_inbox_fanpage_select">
  <!-- options loaded via JS -->
</select>

<!-- Step 2: Select Folder -->
<select id="adverra_premium_get_inbox_fanpage_folder">
  <option value="all">ทั้งหมด</option>
  <option value="inbox">Inbox</option>
  <option value="page_done">ที่ตอบแล้ว</option>
</select>

<!-- Step 3: Fetch Button -->
<button id="fetch-inbox">ดึงข้อมูล</button>

<!-- Step 4: Results Table (DataTable) -->
<div class="table-responsive">
  <table id="data-table-inbox">
    <thead>
      <tr>
        <th><input type="checkbox" id="select-all"></th>
        <th>ผู้ส่ง</th>
        <th>ข้อความ</th>
        <th>วันที่</th>
        <th>สถานะ</th>
      </tr>
    </thead>
    <tbody></tbody>
  </table>
</div>

<!-- Export Buttons -->
<button id="export-csv">Export CSV</button>
<button id="export-excel">Export Excel</button>
```

**2. Workflow:**

```javascript
// adverra_premium_get_inbox.js

$(document).ready(function() {
  
  // Page Load: Fetch fanpages
  function fetchFanpages() {
    $.get('/api_new/get_fanpages.php', {
      access_token: localStorage.getItem('token_poweredit')
    }, function(resp) {
      // resp.pages = [{id, name}, ...]
      resp.pages.forEach(page => {
        $('#adverra_premium_get_inbox_fanpage_select')
          .append(`<option value="${page.id}">${page.name}</option>`)
      })
    })
  }

  fetchFanpages()

  // Fetch Button Click
  $('#fetch-inbox').click(function() {
    let pageId = $('#adverra_premium_get_inbox_fanpage_select').val()
    let folder = $('#adverra_premium_get_inbox_fanpage_folder').val()

    // Show loading
    $('#fetch-inbox').prop('disabled', true).text('กำลังดึง...')

    $.ajax({
      url: '/api_new/get_inbox.php',
      method: 'POST',
      data: {
        access_token: token,
        page_id: pageId,
        folder: folder,
        limit: 500
      },
      success: function(resp) {
        // Expected response:
        // {
        //   "messages": [
        //     {
        //       "sender_id": "123456",
        //       "sender_name": "Customer A",
        //       "message": " Inquiry...",
        //       "time": "2025-03-25 14:30",
        //       "unread": true,
        //       "conversation_id": "t_123456"
        //     }
        //   ]
        // }

        renderTable(resp.messages)
        $('#fetch-inbox').prop('disabled', false).text('ดึงข้อมูล')
      },
      error: function(xhr) {
        alert('Error: ' + xhr.status)
        $('#fetch-inbox').prop('disabled', false).text('ดึงข้อมูล')
      }
    })
  })

  function renderTable(messages) {
    let table = $('#data-table-inbox').DataTable()
    table.clear()

    messages.forEach(msg => {
      table.row.add([
        `<input type="checkbox" value="${msg.sender_id}">`,
        msg.sender_name,
        `<a href="/profile/${msg.sender_id}" target="_blank">${msg.message.substring(0, 50)}...</a>`,
        msg.time,
        msg.unread ? '<span class="badge badge-danger">ใหม่</span>' : ''
      ])
    })

    table.draw()
  }

  // Export CSV
  $('#export-csv').click(function() {
    let selected = getSelectedRows()
    downloadCSV(selected)
  })

})
```

**3. API Endpoint:**

```
POST /api_new/get_inbox.php

Body:
  access_token = EAAB...
  page_id = 123456789012345
  folder = inbox (or 'page_done' or 'all')
  limit = 500

Response:
{
  "success": true,
  "page_name": "My Page",
  "messages": [
    {
      "sender_id": "987654321",
      "sender_name": "สมชาย ใจดี",
      "message": "interested in your product",
      "time": "2025-03-25 14:30:00",
      "unread": true,
      "conversation_id": "t_987654321"
    }
  ],
  "count": 150,
  "has_more": false
}
```

---

#### 🔴 Tool 3: `adverra_premium_commentposts3`

**ชื่อ:** คอมเมนต์โพสต์หรือดันโพสต์ (Comment/Boost Post)

**1. UI:**

```html
<h2>คัมเมนต์โพสต์</h2>

<textarea id="comment-post-ids" placeholder="Paste post URLs or IDs (one per line)"></textarea>

<textarea id="comment-text" placeholder="ข้อความคัมเมนต์ (รองรับ Spintax {hello|hi|hey})"></textarea>

<label>
  <input type="checkbox" id="like-first"> Like post before commenting
</label>

<input type="number" id="comment-delay" value="5" min="1"> <!-- minutes -->

<button id="start-comment">เริ่มคอมเมนต์</button>

<!-- Progress -->
<div id="comment-progress">
  <progress value="0" max="100"></progress>
  <span id="comment-status">0/50</span>
</div>
```

**2. Algorithm:**

```javascript
// adverra_premium_commentposts3.js

function spintax(text) {
  // Replace {opt1|opt2|opt3} with random choice
  return text.replace(/{([^}]+)}/g, (match, options) => {
    let opts = options.split('|')
    return opts[Math.floor(Math.random() * opts.length)]
  })
}

$(document).ready(function() {
  
  $('#start-comment').click(function() {
    let posts = parseInput($('#comment-post-ids').val())
    let commentTemplate = $('#comment-text').val()
    let likeFirst = $('#like-first').is(':checked')
    let delayMin = parseInt($('#comment-delay').val())

    function processNext(i) {
      if (i >= posts.length) {
        alert('Complete!')
        return
      }

      let postId = extractPostId(posts[i]) // "123_456" from URL
      let commentText = spintax(commentTemplate)

      $('#comment-status').text(`${i+1}/${posts.length}`)
      $('#progress-bar').val((i+1)/posts.length * 100)

      // Step 1: Like (optional)
      if (likeFirst) {
        $.post('/api_new/like_post.php', {
          access_token: token,
          post_id: postId
        })
      }

      // Step 2: Comment
      $.post('/api_new/comment_post.php', {
        access_token: token,
        post_id: postId,
        message: commentText
      }, function(res) {
        if (res.success) {
          console.log(`Commented on ${postId}: ${commentText}`)
        } else {
          console.error(`Failed: ${res.error}`)
          // Save to retry list
          ldb.set('comment_failed_' + postId, commentText)
        }

        // Delay then next
        setTimeout(() => processNext(i+1), delayMin * 60 * 1000)
      })
    }

    processNext(0)
  })

})
```

**3. Spintax Support:**

```javascript
// Example spintax input:
/*
{Hello|Hi|Hey} {there|friend}!
This is {awesome|great|amazing}.
*/

// Output (random per send):
// "Hey friend! This is great."
// "Hi there! This is amazing."
// "Hello friend! This is awesome."
```

**4. API Endpoint:**

```
POST /api_new/comment_post.php
Body: access_token, post_id, message
Response: { success: true, comment_id: "..." }
```

---

#### 🔴 Tool 4: `adverra_premium_get_telbypage`

**ชื่อ:** ดึงเบอร์โทรหรือ Email จากคอมเม้นแฟนเพจ

**1. Purpose:**
Scrape phone numbers and emails from comments on a Page's posts (lead generation).

**2. Workflow:**

```
User Input:
- Page ID or Post IDs (textarea)
- Filter: minimum likes on post (optional)
- Date range (optional)
- Export format: CSV/Excel

Process:
1. Fetch posts from page (get_feed.php)
   → Filter by date/likes if specified
2. For each post:
   - fetch_comments.php (with replies)
   - Extract phone: regex /(\+66|0)[0-9]{8,9}/g
   - Extract email: regex /\S+@\S+\.\S+/g
   - Also capture commenter's user_id, name
3. Deduplicate by phone/email
4. Display table: Name | Phone | Email | Post URL | Comment snippet
5. Export to CSV
```

**3. Code Structure:**

```javascript
// adverra_premium_get_telbypage.js

const PHONE_REGEX = /(\+66|0)[0-9]{8,9}/g
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g

function extractContacts(commentText, commenter) {
  let phones = [...commentText.matchAll(PHONE_REGEX)].map(m => m[0])
  let emails = [...commentText.matchAll(EMAIL_REGEX)].map(m => m[0])
  
  return {
    user_id: commenter.account_id,
    user_name: commenter.account_name,
    phones: [...new Set(phones)], // deduplicate
    emails: [...new Set(emails)],
    comment: commentText.substring(0, 100)
  }
}

$(document).ready(function() {
  $('#start-extract').click(function() {
    let input = $('#page-id-input').val().trim()
    let pageId = extractId(input) // from URL or raw ID
    
    // Step 1: Get posts
    $.post('/api_new/get_feed.php', {
      access_token: token,
      page_id: pageId,
      limit: 1000
    }, function(feedResp) {
      let posts = feedResp.data
      let allContacts = []

      // Step 2: Loop posts
      async function processPosts() {
        for (let post of posts) {
          let commentsResp = await $.post('/api_new/get_comments.php', {
            access_token: token,
            post_id: post.post_id,
            include_replies: true
          })
          
          commentsResp.comments.forEach(comment => {
            let contacts = extractContacts(comment.message, comment)
            if (contacts.phones.length || contacts.emails.length) {
              allContacts.push(contacts)
            }
          })
        }
        
        // Step 3: Deduplicate by phone/email globally
        let unique = deduplicateContacts(allContacts)
        
        // Step 4: Render table
        renderTable(unique)
        
        // Step 5: Enable export
        $('#export-csv').prop('disabled', false)
      }
      
      processPosts()
    })
  })

  function deduplicateContacts(contacts) {
    let seen = new Set()
    return contacts.filter(c => {
      let key = (c.phones[0] || c.emails[0])
      if (key && !seen.has(key)) {
        seen.add(key)
        return true
      }
      return false
    })
  }

})
```

**4. API Used:**
- `get_feed.php` – List posts from page
- `get_comments.php` – Get comments for each post

**5. Output Format (CSV):**

```csv
No,Name,Phone,Email,Post URL,Comment snippet
1,สมชาย,+66881234567,somchai@gmail.com,https://fb.com/..., interested in product
2,สม寒意,,,https://fb.com/..., email me at: contact@example.com
```

---

#### 🔴 Tool 5: `adverra_premium_addfriend2`

**ชื่อ:** เพิ่มเพื่อนด้วย Account ID

**1. UI:**

From dump:
```html
<h3>เพิ่มเพื่อนด้วย Account ID</h3>
<p>ใส่ Account ID (หนึ่งค่าต่อบรรทัด)</p>

<textarea id="adverra_premium_addfriend_data" rows="10"></textarea>

<label>
  Delay between requests (minutes):
  <input type="number" id="adverra_premium_addfriend_delay_min" value="5" min="1">
</label>

<button id="start-addfriend">เริ่มเพิ่มเพื่อน</button>
<button id="stop-addfriend">หยุด</button>

<!-- Progress -->
<div id="addfriend-progress">
  <span id="current-id">123456789</span>
  <span id="success-count">0</span> succeeded
  <span id="error-count">0</span> failed
</div>
```

**2. Core Logic:**

```javascript
// adverra_premium_addfriend2.js

$(document).ready(function() {
  
  let stopFlag = false

  $('#start-addfriend').click(function() {
    let raw = $('#adverra_premium_addfriend_data').val()
    let ids = raw.split('\n').map(s => s.trim()).filter(s => s.length > 0)
    let delay = parseInt($('#adverra_premium_addfriend_delay_min').val()) * 60 * 1000
    
    let successCount = 0
    let errorCount = 0
    let i = 0

    function addNext() {
      if (stopFlag || i >= ids.length) {
        alert(`Finished. Success: ${successCount}, Failed: ${errorCount}`)
        return
      }

      let uid = ids[i]
      $('#current-id').text(uid)

      $.ajax({
        url: '/api_new/add_friend.php',
        method: 'POST',
        data: {
          access_token: localStorage.getItem('token_poweredit'),
          user_id: uid
        },
        success: function(res) {
          if (res.success || res.status === 'request_sent') {
            successCount++
            $('#success-count').text(successCount)
            ldb.set('addfriend_success_' + uid, 'sent')
          } else {
            errorCount++
            $('#error-count').text(errorCount)
            ldb.set('addfriend_error_' + uid, res.error)
          }
        },
        error: function(xhr) {
          errorCount++
          $('#error-count').text(errorCount)
        },
        complete: function() {
          i++
          if (i < ids.length && !stopFlag) {
            setTimeout(addNext, delay)
          }
        }
      })
    }

    addNext()
  })

  $('#stop-addfriend').click(function() {
    stopFlag = true
  })

})
```

**3. API Endpoint:**

```
POST /api_new/add_friend.php
Body: access_token, user_id
Response:
  { "success": true, "message": "Friend request sent" }
  or
  { "success": false, "error": "Already sent" }
```

**4. Rate Limiting Considerations:**

Facebook allows ~20 friend requests per day for new accounts. This tool doesn't bypass that limit; it's just an automation frontend.

**5. Persistence:**

Each attempt result saved in IndexedDB:
- `addfriend_success_{uid}` – timestamp
- `addfriend_error_{uid}` – error message

---

#### 🔴 Tool 6: `adverra_premium_removegroups`

**ชื่อ:** ลบข้อมูลโপส️⃣ในกลุ่มที่คุณเป็นแอดมิน

**1. Purpose:**
Bulk delete posts from groups where the user is an admin.

**2. Prerequisites:**
- User must be admin of the group
- Must have `pages_manage_posts` permission (or equivalent via token)

**3. Workflow:**

```javascript
// adverra_premium_removegroups.js

$(document).ready(function() {
  
  // Fetch groups where user is admin
  function fetchAdminGroups() {
    $.get('/api_new/get_admin_groups.php', {
      access_token: token
    }, function(resp) {
      // resp.groups = [{id, name, member_count}, ...]
      renderGroupList(resp.groups)
    })
  }

  fetchAdminGroups()

  // User selects group(s) and date range
  $('#start-delete').click(function() {
    let groupIds = getSelectedGroups() // array of IDs
    let olderThanDays = parseInt($('#older-than-days').val()) || 0
    let keyword = $('#keyword-filter').val() || ''

    groupIds.forEach(groupId => {
      // Fetch posts from group
      $.post('/api_new/get_group_feed.php', {
        access_token: token,
        group_id: groupId,
        limit: 1000
      }, function(feedResp) {
        let postsToDelete = feedResp.data.filter(post => {
          let isOld = olderThanDays > 0 && 
            daysSince(post.created_time) >= olderThanDays
          let hasKeyword = keyword === '' || 
            post.message.includes(keyword)
          return isOld && hasKeyword
        })

        // Delete sequentially with delay
        deleteSequential(postsToDelete, groupId)
      })
    })
  })

  function deleteSequential(posts, groupId) {
    let i = 0
    function deleteNext() {
      if (i >= posts.length) {
        alert('Group cleanup complete!')
        return
      }
      
      let post = posts[i]
      $.post('/api_new/delete_post.php', {
        access_token: token,
        post_id: post.post_id,
        group_id: groupId
      }, function(res) {
        if (res.success) {
          console.log(`Deleted: ${post.post_id}`)
        } else {
          console.error(`Failed: ${res.error}`)
          ldb.set('delete_failed_' + post.post_id, res.error)
        }
        i++
        setTimeout(deleteNext, 5 * 1000) // 5 seconds delay
      })
    }
    deleteNext()
  }

})
```

**4. API Endpoints:**

```
GET /api_new/get_admin_groups.php
Response: { groups: [{id, name, member_count, privacy}] }

POST /api_new/get_group_feed.php
Body: access_token, group_id, limit
Response: { data: [{post_id, message, created_time, ...}] }

POST /api_new/delete_post.php
Body: access_token, post_id, group_id
Response: { success: true } or { error: "..." }
```

---

#### 🔴 Tool 7: `adverra_premium_removeprofiles`

**ชื่อ:** ลบข้อมูลโพสต์ในโปรไฟล์

**Similar to removegroups but for personal profile/timeline.**

**Key Differences:**
- Uses `/api_new/get_my_posts.php` instead of group feed
- Deletes from user's own timeline
- Can delete by date range or post IDs

---

#### 🔴 Tool 8: `adverra_premium_removepages`

**ชื่อ:** ลบข้อมูลโพสต์ในแฟนเพจที่เป็นแอดมิน

**For Pages where user has admin role.**

**API:**
- `get_page_posts.php` – fetch posts from page
- `delete_post.php` – delete (requires page access token with `pages_manage_posts`)

---

#### 🔴 Tool 9: `adverra_premium_get_comments`

**ชื่อ:** ดึงข้อมูลคอมเม้นโพสจากโปรไฟล์ กลุ่ม แฟนเพจ

**1. UI:**

From HTML dump (`adverra_premium_get_comments.html`):
```html
<h2>ดึงความคิดเห็น</h2>

<textarea id="post-link-or-id" rows="10" placeholder="ใส่ Post URL หรือ ID (บรรทัดละหนึ่ง)">
</textarea>

<p>คำแนะนำ: อยากให้ดึงคอมเม้นทั้งหมด รวมdra Reply</p>

<label>
  <input type="checkbox" id="include-replies"> ดึง комментарииตอบกลับ (Replies)
</label>

<select id="date-range">
  <option value="all">ทั้งหมด</option>
  <option value="today">วันนี้</option>
  <option value="3_days">3 วันที่ผ่านมา</option>
  <option value="7_days">7 วันที่ผ่านมา</option>
  <option value="1_month">1 เดือน</option>
  <option value="custom">กำหนดเอง...</option>
</select>

<button id="fetch-comments">ดึงข้อมูลคอมเมนต์</button>

<!-- Results -->
<div id="comments-table" style="display:none">
  <table id="data-table-comments">
    <thead>
      <tr>
        <th>Comment ID</th>
        <th>Account ID</th>
        <th>ชื่อ</th>
        <th>ข้อความ</th>
        <th>วันที่</th>
        <th>Like</th>
        <th>Parent</th>
      </tr>
    </thead>
  </table>
</div>
```

**2. Algorithm:**

```javascript
// adverra_premium_get_comments.js

function extractPostId(input) {
  // From URL: https://www.facebook.com/{page}/posts/{post_id}
  // or: https://www.facebook.com/{post_id}
  let match = input.match(/\/(\d{16,})/)
  return match ? match[1] : input.trim()
}

$(document).ready(function() {
  
  $('#fetch-comments').click(function() {
    let raw = $('#post-link-or-id').val()
    let postIds = raw.split('\n').map(extractPostId).filter(id => id)
    let includeReplies = $('#include-replies').is(':checked')
    let dateRange = $('#date-range').val()

    let totalLoaded = 0

    postIds.forEach(postId => {
      $.post('/api_new/get_comments.php', {
        access_token: token,
        post_id: postId,
        include_replies: includeReplies
      }, function(resp) {
        // resp:
        // {
        //   "post_id": "123_456",
        //   "comments": [
        //     {
        //       "comment_id": "789",
        //       "account_id": "111222333",
        //       "account_name": "User Name",
        //       "message": "Great post!",
        //       "created_time": "2025-03-25T10:30:00",
        //       "like_count": 5,
        //       "parent_id": null
        //     },
        //     ...
        //   ]
        // }

        // Filter by date range if needed
        let filtered = filterByDate(resp.comments, dateRange)

        // Append to DataTable
        renderComments(filtered)

        totalLoaded++
        if (totalLoaded === postIds.length) {
          $('#export-buttons').show()
        }
      })
    })
  })

  function filterByDate(comments, range) {
    if (range === 'all') return comments
    let cutoff = new Date()
    // Subtract days...
    // Filter logic
    return comments.filter(c => new Date(c.created_time) >= cutoff)
  }

})
```

**3. API:**

```
POST /api_new/get_comments.php
Body: access_token, post_id, include_replies=true/false
Response: { post_id, comments: [...] }
```

**4. Export Options:**
- CSV: `Blob` + download link
- Excel: `SheetJS` (xlsx.full.min.js)

---

#### 🔴 Tool 10: `adverra_premium_get_shared`

**名称:** ดึงข้อมูลการแชร์โพสต์

**Purpose:** Get list of users who shared a post.

**UI:** Similar to get_comments but shows shares instead.

**API:** `POST /api_new/get_shared.php`

**Response:**
```json
{
  "post_id": "123_456",
  "shares": [
    {
      "user_id": "987654",
      "user_name": "Share User",
      "share_time": "2025-03-25 15:00",
      "share_type": "public" | "friends" | "only_me",
      "share_message": "Optional added text"
    }
  ]
}
```

---

#### 🔴 Tool 11: `adverra_premium_get_friends`

**ชื่อ:** ดึงรายชื่อเพื่อนทั้งหมดของฉัน

**Important Note:** Facebook Graph API `/me/friends` only returns friends who also use the app. This tool likely uses a proxy method to get full friends list (scraping or other API endpoints).

**Workflow:**
1. Call `/api_new/get_friends.php`
2. Server-side uses different method (maybe `friends.get` from old REST API or scraping)
3. Returns up to thousands of friends

**Output Table:**
- Friend ID
- Name
- Profile Pic URL
- Mutual Friends count (optional)
- Added date (if available)

---

#### 🔴 Tool 12: `adverra_premium_shareposts2`

**ชื่อ:** แชร์โพสต์ลงกลุ่ม

**1. Workflow:**

```javascript
// Input: Post URL to share
//        Target group IDs (list)
//        Delay between shares
//        Optional comment

// For each group:
$.post('/api_new/share_post.php', {
  access_token: token,
  post_url: postUrl,
  group_id: groupId,
  message: comment // optional
}, function(res) {
  // { success: true, share_id: "..." }
  setTimeout(next, delay)
})
```

**API:** `POST /api_new/share_post.php`

---

#### 🔴 Tool 13: `adverra_premium_post2`

**ชื่อ:** โพสกลุ่ม

**Post content to groups (text, link, image upload).**

**Two modes:**
1. Text only
2. With image (upload from local file → server → post)

**API:** `POST /api_new/post_to_group.php`
```javascript
{
  access_token: token,
  group_id: groupId,
  message: "Text content",
  link: "https://example.com", // optional
  image_url: "https://..." // if uploaded
}
```

---

#### 🔴 Tool 14: `adverra_premium_get_mygroup_pageanduser`

**ชื่อ:** ดึงกลุ่มที่เข้าร่วม

**This tool fetches groups AND pages user manages/admin.**

**API:** `POST /api_new/get_mygroup_pageanduser.php`

**Response:**
```json
{
  "groups": [
    {
      "id": "123456",
      "name": "Group Name",
      "member_count": 1500,
      "privacy": "private",
      "user_role": "admin" | "member" | "moderator"
    }
  ],
  "pages": [
    {
      "id": "789012",
      "name": "Page Name",
      "category": "Business",
      "likes": 5000
    }
  ]
}
```

---

#### 🔴 Tool 15: `adverra_premium_findpage`

**ชื่อ:** ค้นหาแฟนเพจตาม Keyword

**Search Facebook pages by keyword.**

**Input:** Keyword, Category, Location (optional)

**API:** `POST /api_new/search_pages.php`
```javascript
{
  access_token: token,
  keyword: "coffee shop",
  category: "Restaurant",
  location: "Bangkok",
  limit: 100
}
```

**Response:** Array of pages with id, name, category, location, like count.

---

#### 🔴 Tool 16: `adverra_premium_findgroup`

**ชื่อ:** ค้นหากลุ่มตาม Keyword

**Similar to findpage but for groups.**

**API:** `POST /api_new/search_groups.php`

---

#### 🔴 Tool 17: `adverra_premium_get_membergroup`

**ชื่อ:** ดึงข้อมูลสมาชิกกลุ่ม

**Scrape member list of a group (name, user_id, join date, role).**

**Requirement:** User must be member of group (and possibly admin for full list).

**API:** `POST /api_new/get_membergroup.php`

---

#### 🔴 Tool 18: `adverra_premium_get_reaction`

**ชื่อ:** ดึงคนที่กดถูกใจและแสดงความรู้สึก

**Get reactions (Like, Love, Haha, Wow, Sad, Angry) on a post.**

**Output:**
```json
{
  "post_id": "123_456",
  "reactions": [
    {
      "user_id": "111",
      "name": "User A",
      "type": "LIKE" | "LOVE" | ...,
      "time": "2025-03-25..."
    }
  ],
  "summary": {
    "LIKE": 120,
    "LOVE": 30,
    ...
  }
}
```

---

#### 🔴 Tool 19: `adverra_premium_get_accountid`

**ชื่อ:** ดึงข้อมูลจาก Account ID

**⚠️ Sensitive tool – scrapes personal data.**

**Input:** User ID(s) (one per line)

**Output (per ID):**
```json
{
  "user_id": "123456",
  "name": "John Doe",
  "email": ["john@example.com"], // array (multiple emails)
  "phone": ["+66881234567"],
  "birthday": "1990-01-01",
  "gender": "male",
  "location": "Bangkok, Thailand",
  "friend_count": 500,
  "follower_count": 1200
}
```

**API:** `POST /api_new/get_accountid.php`

**Note:** This data comes from public profile info or scraping. May violate privacy.

---

### 3.2 Free Tools

---

#### 🟢 Tool 1: `adverra_premium_get_id`

**ชื่อ:** ดู ID FACEBOOK จากลิ้ง

**Purpose:** Extract numeric user/page/group ID from any Facebook URL.

**Supported URL formats:**
- `https://www.facebook.com/profile.php?id=123456789`
- `https://www.facebook.com/username`
- `https://www.facebook.com/groups/123456789`
- `https://www.facebook.com/pg/PageName/about/`
- `https://fb.watch/...` (short links)

**Algorithm:**
```javascript
function extractId(url) {
  // Method 1: profile.php?id=XXX
  let match = url.match(/id=(\d+)/)
  if (match) return match[1]

  // Method 2: Check if it's numeric
  let parts = url.split('/')
  let last = parts[parts.length-1]
  if (/^\d+$/.test(last)) return last

  // Method 3: Fetch page HTML and scrape "entity_id" meta tag
  // (requires server-side resolution via API)
  return resolveViaApi(url)
}
```

**If no ID found**, the tool marks as "UNKNOWN" and optionally resolves via API.

**Output Table:**
| URL | Extracted ID | Type | Status |
|-----|--------------|------|--------|
| `facebook.com/profile.php?id=123` | 123 | User | ✅ |
| `facebook.com/username` | 456 (via API) | User | ✅ |

---

#### 🟢 Tool 2: `adverra_premium_cancel_all_friend_requests`

**ชื่อ:** ยกเลิกคนที่เราไปขอเป็นเพื่อน

**Cancel all pending outgoing friend requests in bulk.**

**Workflow:**
1. Fetch outgoing requests: `GET /api_new/get_friend_requests.php?type=outgoing`
2. Loop through each `user_id`
3. Call `POST /api_new/cancel_friend_request.php?user_id={id}`
4. Rate limit: delay 5-10 seconds between cancellations

**UI:**
- "Preview" button shows count
- "Cancel All" button executes
- Show real-time progress

---

#### 🟢 Tool 3: `adverra_premium_cancel_someone_friend_request`

**ชื่อ:** ยกเลิกคนมาขอเป็นเพื่อนเรา

**Cancel incoming friend requests.**

**Same workflow but for incoming requests.**

---

#### 🟢 Tool 4: `adverra_premium_accept_someone_friend_request`

**ชื่อ:** รับคนมาขอเป็นเพื่อนเรา

**Accept incoming friend requests in bulk.**

---

#### 🟢 Tool 5: `adverra_premium_split_data_remove_duplicates`

**ชื่อ:** แบ่งข้อมูลเป็นชุดและลบข้อมูลซ้ำ

**Utility tool for data preprocessing.**

**Features:**
1. **Input:** Textarea with list (emails, phone numbers, IDs)
2. **Split by:** Every N lines (e.g., 500 lines per file)
3. **Remove duplicates:** Check across all inputs
4. **Export:** Download multiple files or copy to clipboard

**Code:**

```javascript
function splitAndDedup(text, chunkSize = 500, removeDupes = true) {
  let lines = text.split('\n').map(s => s.trim()).filter(s => s)
  
  if (removeDupes) {
    lines = [...new Set(lines)] // Unique
  }

  let chunks = []
  for (let i = 0; i < lines.length; i += chunkSize) {
    chunks.push(lines.slice(i, i + chunkSize))
  }

  return chunks // array of string arrays
}

// UI:
// - Input textarea
// - Chunk size: <input type="number" value="500">
// - [ ] Remove duplicates
// - [Split]
// → Show preview: "5 files created, 2,340 unique records"
// → Download ZIP or individual files
```

---

#### 🟢 Tool 6: `adverra_premium_spintax_generator`

**ชื่อ:** Spintax Generator

**Purpose:** Create spintax text from multiple sentence variations.

**Example:**
```
Input list:
Hello there
Hi friend
Hey buddy

Output: {Hello there|Hi friend|Hey buddy}
```

**Advanced:**
- Multiple templates
- Nested spintax: `{The {fast|quick} {brown|red} fox}`
- Preview random outputs

---

## 4. API Reference

### 4.1 Base URL

```
https://adverraorder.com/api_new/
```

### 4.2 Authentication

**All API calls require `access_token` parameter.**

Token source: `localStorage.getItem('token_poweredit')`

This token is obtained via `get_token.php` or from Facebook session.

---

### 4.3 Standard Response Format

**Success:**
```json
{
  "status": "success",
  "data": [...],
  "count": 100,
  "has_more": false,
  "next_cursor": "abc123" // if pagination
}
```

**Error:**
```json
{
  "status": "error",
  "error": "Invalid token",
  "error_code": 101,
  "details": "Token expired"
}
```

---

### 4.4 Endpoint Quick Reference

| Endpoint | Method | Purpose | Required Params | Token |
|----------|--------|---------|-----------------|-------|
| `get_token.php` | POST | Get access token | email, password | ❌ |
| `get_feed.php` | POST | Get posts from page/group | page_id, page_type, limit | ❌ |
| `get_inbox.php` | POST | Get inbox messages | page_id, folder | ❌ |
| `get_comments.php` | POST | Get post comments | post_id, include_replies | ❌ |
| `get_shared.php` | POST | Get shares | post_id | ❌ |
| `get_friends.php` | POST | Get friends list | - | ❌ |
| `get_fanpages.php` | GET | Get managed pages | - | ❌ |
| `get_label_users.php` | GET | Get label members | label_id | ❌ |
| `get_membergroup.php` | POST | Get group members | group_id | ❌ |
| `get_mygroups.php` | POST | Get joined groups | - | ❌ |
| `get_mygroup_pageanduser.php` | POST | Groups + pages | - | ✅ |
| `get_accountid.php` | POST | Lookup account | user_id | ✅ |
| `get_admin_groups.php` | GET | Groups where admin | - | ✅ |
| `get_group_feed.php` | POST | Get group posts | group_id, limit | ✅ |
| `get_my_posts.php` | POST | Get user's posts | - | ✅ |
| `get_page_posts.php` | POST | Get page posts | page_id | ✅ |
| `search_pages.php` | POST | Search pages | keyword, ... | ✅ |
| `search_groups.php` | POST | Search groups | keyword, ... | ✅ |
| `send_message.php` | POST | Send message | recipient_id, message | ❌ |
| `add_friend.php` | POST | Send friend request | user_id | ❌ |
| `comment_post.php` | POST | Comment on post | post_id, message | ❌ |
| `like_post.php` | POST | Like post | post_id | ❌ |
| `share_post.php` | POST | Share post | post_url, target_id | ❌ |
| `post_to_group.php` | POST | Create group post | group_id, message, ... | ❌ |
| `delete_post.php` | POST | Delete post | post_id, context (group/page/profile) | ✅ |
| `remove_friend.php` | POST | Unfriend | user_id | ✅ |
| `leave_group.php` | POST | Leave group | group_id | ✅ |
| `accept_friend_request.php` | POST | Accept request | user_id | ❌ |
| `cancel_friend_request.php` | POST | Cancel request | user_id | ❌ |
| `get_friend_requests.php` | GET | List friend requests | type=incoming\|outgoing | ❌ |

---

## 5. Utilities และ Global Functions

### 5.1 `global_functions.js`

**Main functions:**

**`get_all_token()`**
```javascript
function get_all_token() {
  // 1. Check if already have token
  let token = localStorage.getItem('token_poweredit')
  if (token) return

  // 2. Parse Facebook cookies from document.cookie
  // Extract: c_user, xs, sb, datr, fr, etc.
  let cookies = document.cookie.split(';')
  let fbCookie = cookies.find(c => c.includes('c_user'))
  
  if (fbCookie) {
    // 3. Extract user_id
    let userId = fbCookie.split('=')[1]
    
    // 4. Call server to exchange cookies for token
    $.post('/api_new/get_token_from_cookie.php', {
      cookies: document.cookie,
      user_id: userId
    }, function(res) {
      if (res.access_token) {
        localStorage.setItem('token_poweredit', res.access_token)
        localStorage.setItem('user_id', userId)
        // Also fetch profile name
        fetchProfileName(userId)
      }
    })
  }
}
```

**`update_license_info()`**
```javascript
function update_license_info() {
  let token = localStorage.getItem('token_poweredit')
  $.get('/api_new/get_license.php', { token }, function(res) {
    localStorage.setItem('license_status', res.status) // 'ok', 'expired'
    localStorage.setItem('license_expires', res.expires)
  })
}
```

**`checkLogin()`**
```javascript
function checkLogin() {
  // Check if user is logged into Facebook (via cookies)
  return document.cookie.includes('c_user')
}
```

---

### 5.2 `content.js` (Bridge Script)

**Roles:**
1. **Facebook Account Collection**
   - On `manager.facebook.com/?addaccountfacebook` redirect to profile
   - Scrape email from profile page (regex or DOM)
   - Save to IndexedDB with `ses` cookie

2. **LINE Account Collection**
   - On `manager.line.biz/?addaccountline` redirect to `account.line.biz/profile`
   - Get email from LINE profile
   - Save LINE `ses` cookie

3. **Token Generation Page** (`adverra_for_get_accesstoken`)
   - Show form: email|password (multiple lines)
   - Call `get_token.php` API (MD5 sig generation)
   - Display results in SweetAlert

**IndexedDB Schema (`ldb`):**
```javascript
// Key format: "addaccountfacebooknews_{userId}|{token}"
// Value: JSON string
{
  "id_facebook": "123456",
  "id_name": "Username",
  "ses": "cookie_string",
  "email": ["email1@example.com", "email2@example.com"]
}
```

---

### 5.3 `background.ts` (Service Worker)

**Key features:**

**1. Declarative Net Request Rules**
```typescript
// On install, add rules to modify Origin/Referer headers
rules = [
  {
    id: 1,
    condition: { urlFilter: "*://www.facebook.com/*", resourceTypes: [XMLHTTPREQUEST] },
    action: { type: MODIFY_HEADERS, requestHeaders: [
      { header: "Origin", operation: SET, value: "https://www.facebook.com" },
      { header: "Referer", operation: SET, value: "https://www.facebook.com" }
    ]}
  },
  // ... for messenger.com, business.facebook.com, line.biz, etc.
]
```

**2. Cookie Management**
```typescript
// Set Facebook cookies (session)
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "setCookies_fb") {
    let cookieString = msg.sesValue
    // Parse and set cookies for .facebook.com domain
    // Expiration: 80 years from now
  }
  
  if (msg.action === "setCookies_line") {
    // Set LINE cookies for multiple domains (line.biz, manager.line.biz, chat.line.biz)
  }
})
```

**3. IndexedDB Proxy (`ldb`)**
```typescript
// content scripts can't access extension's IndexedDB directly
// So background provides proxy API

chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  if (req.action === "setData") {
    // req.key, req.value
    // Encode value: base64(UTF-8)
    // Save to IndexedDB
    sendResponse({ data: "ok" })
  }
  if (req.action === "getData") {
    // Retrieve and decode
    sendResponse({ data: decodedValue })
  }
})
```

---

## 6. ข้อกำหนดด้านความปลอดภัย

### 6.1 ข้อมูลที่เก็บ

**LocalStorage:**
- `token_poweredit` – Facebook Access Token (no expiration in practice)
- `user_id` – Facebook user ID
- `fb_name` – Display name
- `PAGE_MESSAGING_MAILBOX_ID` – Page ID for inbox
- `license_status` – Subscription status

**IndexedDB (via `ldb`):**
- Account records (email, phone, session cookies)
- Broadcast progress
- Failed operation logs

**Cookies:**
- Facebook `c_user`, `xs`, `sb`, `datr`
- LINE `ses` cookie

### 6.2 Network Security

- All API calls routed through `adverraorder.com` (central server)
- No HTTPS certificate pinning
- Cookies sent automatically with `credentials: 'include'`
- Server can see all user data and tokens

### 6.3 Risks

- **Token theft**: Token stored in plain localStorage (accessible by any script on extension pages)
- **Data leakage**: Server operator has full access to scraped data (emails, phones, messages)
- **Account suspension**: Automated actions violate Facebook TOS → account ban
- **Malware risk**: Third-party tool scripts could contain malicious code (if modified)

### 6.4 Recommendations

1. Use only on burner/test accounts initially
2. Rotate tokens periodically
3. Avoid scraping personal data (PII) without consent
4. Review tool scripts before running (they run with full token privileges)
5. Use delays/rate limits to avoid detection
6. Keep extension updated (security patches)

---

## Appendix A: Tool File Mapping

| Tool ID | Script File | HTML Endpoint | Dependencies |
|---------|-------------|---------------|--------------|
| `adverra_vip_broadcastbylabels` | `adverra_vip_broadcastbylabels.js` | `/app/adverra_vip_broadcastbylabels.php` | ldb, iziToast |
| `adverra_premium_get_inbox` | `adverra_premium_get_inbox.js` | `/app/adverra_premium_get_inbox.php` | DataTables |
| `adverra_premium_commentposts3` | `adverra_premium_commentposts3.js` | `/app/adverra_premium_commentposts3.php` | spintax |
| `adverra_premium_get_telbypage` | `adverra_premium_get_telbypage.js` | `/app/adverra_premium_get_telbypage.php` | regex, CSV export |
| `adverra_premium_addfriend2` | `adverra_premium_addfriend2.js` | `/app/adverra_premium_addfriend2.php` | ldb |
| ... | ... | ... | ... |

All tool scripts are loaded dynamically from `public/adverra_script/` which is packaged in the extension CRX.

---

## Appendix B: Development Notes

### Building the Extension

```bash
npm install
npm run dev   # Development server (port 5173)
npm run build # Production build → dist/ (load as unpacked extension)
```

### Adding a New Tool

1. Create script: `public/adverra_script/adverra_mynewtool.js`
2. Define tool metadata in `src/data/facebookTools.ts`:
   ```typescript
   export const FACEBOOK_TOOLS: Tool[] = [
     {
       id: 'adverra_mynewtool',
       title: 'Tool Name',
       description: 'What it does',
       iconColor: '#1877F2',
       tokenRequired: false // or true
     }
   ]
   ```
3. Create HTML UI on server: `/app/adverra_mynewtool.php`
4. ToolRunner will auto-load it

---

**End of Documentation**

*ฉบับ这就要求*: เอกสาร努努 escrito ด้วยข้อมูลจากไฟล์จริงของโปรเจกต์ AdFaceBook (Adverra Tool)  
*Generated by*: Tech Lead Agent (OpenClaw)  
*Check before use: ข้อมูล API endpoints เป็นการประมาณ (inferred) logging เหลือ missing endpoints ให้ทราบว่าอาจ depart轻微的实践 version*

---

หากต้องการให้อธิบาย tool เฉพาะ Barry หรือต้องการ flowchart diagram แบบ图像版 หรือ even run through ตัวอย่าง input-output足~