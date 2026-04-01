# 📘 Adverra Tools Reference - Line-by-Line Documentation

**Version:** 95  
**Project:** AdFaceBook (Adverra Tool)  
**Created:** 2026-03-27  
**Author:** Tech Lead Agent  

---

## About This Document

เอกสารนี้น้ায় **รายละเอียดการทำงานของแต่ละเครื่องมือ** ใน Adverra Tool แบบ exhaustive:
- อธิบาย **ทีละขั้นตอน** (step-by-step algorithm)
- แสดง **source of data** ที่ใช้ (localStorage, API, user input)
- ว迺 **API endpoints** ที่ вызвала
- เอา **code snippets** จาก script จริง (annotation)
- ประเมิน **error handling** และ edge cases

** struktur:**

```
Tool Name (Tool ID)
├─ Purpose
├─ UI Elements (HTML)
├─ Workflow (ทีละบรรทัด)
├─ API Calls
├─ Data Structures
└─ Notes
```

---

## Legend

- `→` = returns/yields
- `←` = receives/input
- `⚠️` = warning/note
- `📦` = data storage (localStorage/IndexedDB)
- `🌐` = network/API call
- `🔧` = utility/helper

---

# TABLE OF CONTENTS

1. [Facebook Premium Tools (19 tools)](#facebook-premium-tools)
2. [Free Tools (6 tools)](#free-tools)
3. [LINE Tools (2 tools)](#line-tools)
4. [Utility Scripts](#utility-scripts)
5. [API Index](#api-index)

---

<a name="facebook-premium-tools"></a>
## 1. Facebook Premium Tools (19 tools)

---

### 1.1 `adverra_vip_broadcastbylabels`

**ชื่อ:** ส่งข้อความหาลูกค้าใน inbox แฟนเพจ (Broadcast by Labels)

#### Purpose
ส่งข้อความற்கถึงลูกค้าที่อยู่ใน Label/Tag ใน CRM แฟนเพจ (Inbox broadcast)

#### Token Required
❌ No (but need Facebook logged in)

#### UI Elements (from HTML dump)

```html
<select id="label-select">         // populated with labels from CRM
<textarea id="message-text">      // broadcast message (spintax supported)
<input id="delay-min">            // delay between sends (minutes)
<input id="batch-size">           // batch size for mandatory pause
<button id="start-broadcast">
<button id="stop-broadcast">
<div id="progress-bar">           // shows current user + counter
```

#### Workflow (Step-by-Step)

1. **Page Load** → fetch labels
   ```javascript
   $.get('/api_new/get_labels.php', { access_token: token })
     → resp.labels = [{id, name, count}]
   ```

2. **User selects label** → store `labelId`

3. **Click "start-broadcast"** → fetch users in label:
   ```javascript
   GET /api_new/get_label_users.php?label_id={labelId}
     → resp.users = [{user_id, name, iconHash}, ...]
   ```

4. **Save to IndexedDB** (for resume):
   ```
   ldb.set('broadcast_users_' + labelId, JSON.stringify(users))
   ```

5. **Initialize counters**:
   - `index = 0`
   - `sentCount = 0`
   - `stopFlag = false`

6. **Define `sendNext()` function**:

   ```javascript
   function sendNext() {
     // Check stop condition
     if (stopFlag || index >= users.length) {
       alert('Broadcast complete!')
       return
     }

     let user = users[index]
     updateUI(user.name, index+1, users.length)  // show progress

     // 6a. Send message via API
     $.post('/api_new/send_message.php', {
       access_token: token,
       recipient_id: user.user_id,
       message: message,  // spintax processed
       message_type: 'text'
     }, function(res) {
       if (res.success) {
         sentCount++
         logSuccess(user)
       } else {
         logError(user, res.error)
         ldb.set('broadcast_failed', JSON.stringify(user))
       }

       index++

       // 6b. Determine next delay
       if (batchSize > 0 && sentCount % batchSize === 0) {
         // Batch pause (LINE limit: 35 minutes)
         setTimeout(sendNext, 35 * 60 * 1000)
       } else {
         // Normal delay (user config)
         setTimeout(sendNext, delayMin * 60 * 1000)
       }
     })
   }
   ```

7. **Start loop**: `sendNext()`

8. **Stop button** sets `localStorage.setItem('broadcast_stop', 'true')`

#### Data Sources

- **Labels API**: `/api_new/get_labels.php`
- **User list**: `/api_new/get_label_users.php`
- **Send**: `/api_new/send_message.php`
- **State persistence**: IndexedDB via `ldb`
- **Token**: `localStorage['token_poweredit']`

#### Notes

- Uses **spintax** to randomize message per recipient
- Batch mode prevents rate-limiting (35 min pause after N sends)
- Real-time progress with `iziToast` notifications
- Can resume if page closed (load from ldb)

---

### 1.2 `adverra_premium_get_inbox`

**ชื่อ:** ดึงข้อมูล inbox ลูกค้าในแฟนเพจ

#### Purpose
ดึงข้อความจากกล่องข้อความของแฟนเพจ (Page Inbox) เพื่อดูคำถามจากลูกค้า

#### Token Required
❌ No (but need page access)

#### UI Elements

```html
<select id="adverra_premium_get_inbox_fanpage_select">
  // options: pages user manages

<select id="adverra_premium_get_inbox_fanpage_folder">
  <option value="all">ทั้งหมด</option>
  <option value="inbox">Inbox</option>
  <option value="page_done">ที่ตอบแล้ว</option>

<button id="fetch-inbox">
<table id="data-table-inbox">  // DataTables
<button id="export-csv">
<button id="export-excel">
```

#### Workflow

1. **Page load** → fetch managed pages:
   ```javascript
   GET /api_new/get_fanpages.php?access_token={token}
     → resp.pages = [{id, name}, ...]
   ```

2. **Populate page selector** (`<select>`)

3. **User selects page + folder** → click "ดึงข้อมูล"

4. **Fetch inbox messages**:
   ```javascript
   POST /api_new/get_inbox.php
   data: {
     access_token: token,
     page_id: selectedPageId,
     folder: selectedFolder,  // 'inbox' or 'page_done'
     limit: 500
   }
   ```

5. **Response structure**:
   ```json
   {
     "success": true,
     "page_name": "My Page",
     "messages": [
       {
         "sender_id": "987654321",
         "sender_name": "สมชาย ใจดี",
         "message": "สนใจสินค้า...",
         "time": "2025-03-25 14:30:00",
         "unread": true,
         "conversation_id": "t_987654321"
       }
     ],
     "count": 150,
     "has_more": false
   }
   ```

6. **Render DataTable**:
   - Clear existing rows
   - For each message: add row with checkbox, sender, message snippet, time, status badge
   - Enable export buttons

7. **Export**:
   - CSV: convert table to CSV string → Blob → download
   - Excel: use `xlsx` library to generate `.xlsx`

#### Data Sources

- **Pages list**: `/api_new/get_fanpages.php`
- **Inbox data**: `/api_new/get_inbox.php`
- **Token**: `localStorage['token_poweredit']`

---

### 1.3 `adverra_premium_commentposts3`

**ชื่อ:** คอมเมนต์โพสต์หรือดันโพสต์

#### Purpose
ไปท_COMMENT on posts (or boost) massively using spintax for variation

#### Token Required
❌ No

#### UI Elements

```html
<textarea id="comment-post-ids">   // Post URLs/IDs (one per line)
<textarea id="comment-text">      // Spintax: {Hello|Hi} {there|friend}
<input type="checkbox" id="like-first">  // Like before comment?
<input type="number" id="comment-delay" value="5">  // delay in minutes
<button id="start-comment">
<progress id="comment-progress">
<span id="comment-status">0/50</span>
```

#### Workflow

1. **Parse input** → array of post IDs (extract from URL or raw ID)

2. **Get spintax template** from `#comment-text`

3. **Define `spintax()` function**:
   ```javascript
   function spintax(text) {
     return text.replace(/{([^}]+)}/g, (match, options) => {
       let opts = options.split('|')
       return opts[Math.floor(Math.random() * opts.length)]
     })
   }
   ```

4. **Click start** → initialize:
   - `i = 0`
   - `delay = delayMin * 60 * 1000`

5. **Define `processNext(i)`**:
   ```javascript
   function processNext(i) {
     if (i >= posts.length) {
       alert('Complete!')
       return
     }

     let postId = extractPostId(posts[i])
     let commentText = spintax(template)  // randomize

     // Update UI
     $('#comment-status').text(`${i+1}/${posts.length}`)
     $('#progress-bar').val((i+1)/posts.length * 100)

     // Step A: Optional like
     if (likeFirst) {
       $.post('/api_new/like_post.php', {
         access_token: token,
         post_id: postId
       })
     }

     // Step B: Comment
     $.post('/api_new/comment_post.php', {
       access_token: token,
       post_id: postId,
       message: commentText
     }, function(res) {
       if (res.success) {
         logSuccess(postId, commentText)
       } else {
         logError(postId, res.error)
         ldb.set('comment_failed_' + postId, commentText)
       }

       // Schedule next
       setTimeout(() => processNext(i+1), delay)
     })
   }
   ```

6. **Start**: `processNext(0)`

#### Data Sources

- **Input**: user-provided post IDs/URLs
- **Token**: `localStorage['token_poweredit']`
- **API**: 
  - `like_post.php` (optional)
  - `comment_post.php`

---

### 1.4 `adverra_premium_get_telbypage`

**ชื่อ:** ดึงเบอร์โทรหรือ Email จากคอมเม้นแฟนเพจ

#### Purpose
scrape phone numbers and emails from comments on a Page's posts for lead generation

#### Token Required
✅ Yes (needs token to access posts/comments)

#### UI Elements (inferred)

```html
<input id="page-id-input">      // Page ID or URL
<input type="number" id="min-likes">   // filter posts by min likes
<select id="date-range">        // filter by date
<button id="start-extract">
<table id="contacts-table">     // results
<button id="export-csv">
```

#### Workflow (Line-by-Line)

1. **User inputs Page ID/URL** → extract numeric page ID
   ```javascript
   function extractId(url) {
     // regex: facebook.com/pages/.../123456 or profile.php?id=123
   }
   ```

2. **Fetch posts from page**:
   ```javascript
   POST /api_new/get_feed.php
   data: {
     access_token: token,
     page_id: pageId,
     limit: 1000
   }
   ```

3. **Filter posts** by:
   - date range (if selected)
   - minimum likes (if provided)

4. **Initialize** `allContacts = []`

5. **For each post** (sequential or parallel):
   ```javascript
   // Fetch comments
   POST /api_new/get_comments.php
   data: {
     access_token: token,
     post_id: post.post_id,
     include_replies: true
   }
   ```

6. **For each comment**:
   - Extract phone numbers via regex: `/(\+66|0)[0-9]{8,9}/g`
   - Extract emails via regex: `/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g`
   - Get commenter info: `account_id`, `account_name`
   - Create contact record:
     ```javascript
     {
       user_id: comment.account_id,
       user_name: comment.account_name,
       phones: [...unique phones],
       emails: [...unique emails],
       comment: snippet,
       post_url: post.permalink
     }
     ```
   - Push to `allContacts`

7. **Global deduplication**:
   ```javascript
   function deduplicateContacts(contacts) {
     let seen = new Set()
     return contacts.filter(c => {
       let key = c.phones[0] || c.emails[0]
       if (key && !seen.has(key)) {
         seen.add(key)
         return true
       }
       return false
     })
   }
   ```

8. **Render table** with columns: No, Name, Phone, Email, Post URL, Comment

9. **Export CSV** with proper encoding (UTF-8 with BOM for Thai)

#### Data Sources

- **Feed API**: `/api_new/get_feed.php`
- **Comments API**: `/api_new/get_comments.php`
- **Token**: `localStorage['token_poweredit']`

#### Notes

- Rate limiting: may need delays between requests
- Phone regex tuned for Thai numbers (`+66` or `0` prefix, 8-9 digits)
- Can extract multiple emails per comment

---

### 1.5 `adverra_premium_addfriend2`

**ชื่อ:** เพิ่มเพื่อนด้วย Account ID

#### Purpose
ส่งคำขอเป็นเพื่อนแบบ batch จากรายการ Account IDs

#### Token Required
❌ No

#### UI Elements (from dump)

```html
<textarea id="adverra_premium_addfriend_data">  // one ID per line
<input type="number" id="adverra_premium_addfriend_delay_min" value="5">
<button id="start-addfriend">
<button id="stop-addfriend">
<div id="addfriend-progress">
  <span id="current-id">123456</span>
  <span id="success-count">0</span>
  <span id="error-count">0</span>
</div>
```

#### Workflow

1. **Parse input**:
   ```javascript
   let raw = $('#adverra_premium_addfriend_data').val()
   let ids = raw.split('\n')
            .map(s => s.trim())
            .filter(s => s.length > 0 && /^\d+$/.test(s))
   ```

2. **Get delay**: `let delay = parseInt($('#delay').val()) * 60 * 1000`

3. **Initialize**:
   - `i = 0`
   - `successCount = 0`
   - `errorCount = 0`
   - `stopFlag = false`

4. **Define `addNext()`**:

   ```javascript
   function addNext() {
     if (stopFlag || i >= ids.length) {
       alert(`Finished: ${successCount} success, ${errorCount} failed`)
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
           ldb.set('addfriend_success_' + uid, Date.now())
         } else {
           errorCount++
           $('#error-count').text(errorCount)
           ldb.set('addfriend_error_' + uid, res.error)
         }
       },
       error: function() {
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
   ```

5. **Start**: `addNext()`

6. **Stop**: `$('#stop-addfriend').click(() => stopFlag = true)`

#### API Call

```
POST /api_new/add_friend.php
Body: access_token, user_id
Response:
  { "success": true, "message": "Friend request sent" }
  or
  { "success": false, "error": "Already sent" }
```

#### Data Sources

- **Input**: user-provided IDs
- **Token**: `localStorage['token_poweredit']`
- **Persistence**: IndexedDB (`addfriend_success_<uid>`, `addfriend_error_<uid>`)

#### Notes

- Facebook limits ~20 friend requests/day for new accounts
- Delay helps avoid detection (default 5 min)
- Can resume by checking ldb keys

---

### 1.6 `adverra_premium_removegroups`

**ชื่อ:** ลบข้อมูลโพสต์ในกลุ่มที่คุณเป็นแอดมิน

#### Purpose
bulk delete posts in groups where user is admin (cleanup old posts)

#### Token Required
✅ Yes (needs `pages_manage_posts` or equivalent)

#### UI Elements (inferred)

```html
<select multiple id="group-list">   // admin groups
<input type="number" id="older-than-days">  // delete posts older than X days
<input type="text" id="keyword-filter">    // optional keyword filter
<button id="start-delete">
<div id="delete-progress">...</div>
```

#### Workflow

1. **Fetch admin groups**:
   ```javascript
   GET /api_new/get_admin_groups.php?access_token={token}
     → resp.groups = [{id, name, member_count, privacy}, ...]
   ```

2. **Render group list** (multi-select)

3. **User selects groups**, sets filters (days, keyword)

4. **For each selected group**:
   ```javascript
   POST /api_new/get_group_feed.php
   data: { access_token, group_id, limit: 1000 }
     → feed.data = [{post_id, message, created_time}, ...]
   ```

5. **Filter posts**:
   ```javascript
   let shouldDelete = post => {
     let isOld = daysSince(post.created_time) >= olderThanDays
     let matchesKeyword = keyword === '' || post.message.includes(keyword)
     return isOld && matchesKeyword
   }
   let postsToDelete = feed.data.filter(shouldDelete)
   ```

6. **Sequential delete with delay**:
   ```javascript
   function deleteSequential(posts, groupId) {
     let i = 0
     function deleteNext() {
       if (i >= posts.length) return
       let post = posts[i]
       $.post('/api_new/delete_post.php', {
         access_token: token,
         post_id: post.post_id,
         group_id: groupId
       }, function(res) {
         if (res.success) {
           logDeleted(post.post_id)
         } else {
           logError(post.post_id, res.error)
           ldb.set('delete_failed_' + post.post_id, res.error)
         }
         i++
         setTimeout(deleteNext, 5000)  // 5 sec delay between deletes
       })
     }
     deleteNext()
   }
   ```

7. **Do for all selected groups** (可以 run parallel หรือ sequential)

#### API Endpoints

- `get_admin_groups.php`
- `get_group_feed.php`
- `delete_post.php`

#### Notes

- Requires admin role in group
- Deletion is permanent (no undo)
- Rate limiting: careful not to spam delete

---

### 1.7 `adverra_premium_removeprofiles`

**ชื่อ:** ลบข้อมูลโพสต์ในโปรไฟล์

#### Purpose
bulk delete posts from user's own timeline/profile

#### Token Required
✅ Yes (`user_posts` permission)

#### Workflow

Similar to `removegroups` but:

- Fetch from `/api_new/get_my_posts.php` (user's own posts)
- Delete via `/api_new/delete_post.php` with `context=profile`
- No group_id needed

```javascript
GET /api_new/get_my_posts.php?access_token={token}&limit=1000
  → { data: [{post_id, created_time, message}, ...] }

Filter by date range → then delete sequential
```

---

### 1.8 `adverra_premium_removepages`

**ชื่อ:** ลบข้อมูลโพสต์ในแฟนเพจที่เป็นแอดมิน

#### Purpose
delete posts from pages where user has admin role

#### Token Required
✅ Yes (`pages_manage_posts`)

#### Workflow

```javascript
// 1. Get pages user manages
GET /api_new/get_fanpages.php?access_token={token}
  → pages

// 2. For each page (or selected):
GET /api_new/get_page_posts.php?page_id={id}&limit=1000
  → posts

// 3. Filter by date/keyword

// 4. Delete each
POST /api_new/delete_post.php
  { access_token, post_id, page_id }
```

---

### 1.9 `adverra_premium_get_comments`

**ชื่อ:** ดึงข้อมูลคอมเม้นโพสจากโปรไฟล์ กลุ่ม แฟนเพจ

#### Token Required
❌ No (public comments accessible without full token)

#### UI Elements (from dump)

```html
<textarea id="post-link-or-id" rows="10">
  <!-- one post URL/ID per line -->
<input type="checkbox" id="include-replies">
<select id="date-range">
  <option value="all">ทั้งหมด</option>
  <option value="today">วันนี้</option>
  ...
<button id="fetch-comments">
<table id="data-table-comments">
<button id="export-csv">
```

#### Workflow

1. **Parse input** → array of post IDs
   ```javascript
   function extractPostId(input) {
     // From URL: /posts/123456 or /123456/
     let match = input.match(/\/(\d{16,})/)
     return match ? match[1] : input.trim()
   }
   ```

2. **Get options**:
   - `includeReplies = $('#include-replies').is(':checked')`
   - `dateRange = $('#date-range').val()`

3. **For each post ID** (parallel requests):
   ```javascript
   POST /api_new/get_comments.php
   data: {
     access_token: token,  // may be optional
     post_id: postId,
     include_replies: includeReplies
   }
   ```

4. **Response format**:
   ```json
   {
     "post_id": "123_456",
     "comments": [
       {
         "comment_id": "789",
         "account_id": "111222333",
         "account_name": "User Name",
         "message": "Nice post!",
         "created_time": "2025-03-25T10:30:00",
         "like_count": 5,
         "parent_id": null  // null if top-level comment
       }
     ]
   }
   ```

5. **Filter by date range** (if not 'all'):
   ```javascript
   let cutoff = new Date()
   cutoff.setDate(cutoff.getDate() - daysAgo)
   filtered = comments.filter(c => new Date(c.created_time) >= cutoff)
   ```

6. **Render DataTable** with columns: Comment ID, Account ID, Name, Message (truncated), Date, Likes, Parent

7. **Export** to CSV/Excel

#### API

```
POST /api_new/get_comments.php
Params: access_token, post_id, include_replies
```

---

### 1.10 `adverra_premium_get_shared`

**ชื่อ:** ดึงข้อมูลการแชร์โพสต์

#### Purpose
get list of users who shared a post (with share time and privacy)

#### Token Required
❌ No

#### API

```
POST /api_new/get_shared.php
Body: access_token, post_id
```

#### Response

```json
{
  "post_id": "123_456",
  "shares": [
    {
      "user_id": "987654",
      "user_name": "Sharername",
      "share_time": "2025-03-25T15:00:00",
      "share_type": "public" | "friends" | "only_me",
      "share_message": "Optional added text"
    }
  ],
  "total_shares": 150
}
```

#### UI

Similar to get_comments: textarea input, fetch button, table.

---

### 1.11 `adverra_premium_get_friends`

**ชื่อ:** ดึงรายชื่อเพื่อนทั้งหมดของฉัน

#### Purpose
extract full friends list (IDs, names, profile pics)

#### Token Required
❌ No (but uses server-side workaround)

#### Note

Facebook Graph API `/me/friends` only returns friends who also use the app (limited). This tool likely uses:
- Old REST API `friends.get` (if still available)
- Or server-side scraping / alternative endpoint

#### API

```
POST /api_new/get_friends.php
```

#### Response

```json
{
  "friends": [
    {
      "user_id": "123456",
      "name": "Friend Name",
      "profile_pic": "https://...",
      "mutual_friends": 25,
      "added_time": "2020-01-15"
    }
  ],
  "total": 1000
}
```

---

### 1.12 `adverra_premium_shareposts2`

**ชื่อ:** แชร์โพสต์ลงกลุ่ม

#### Purpose
share a post (URL) to multiple groups

#### Token Required
❌ No

#### UI

```
<input id="share-post-url">   // URL to share
<textarea id="target-groups">  // group IDs, one per line
<input type="number" id="share-delay" value="5">
<button id="start-share">
```

#### Workflow

```javascript
$('#start-share').click(function() {
  let postUrl = $('#share-post-url').val()
  let groupIds = parseTextarea($('#target-groups').val())
  let delay = parseInt($('#share-delay').val()) * 60 * 1000

  function shareNext(i) {
    if (i >= groupIds.length) return
    let gid = groupIds[i]
    $.post('/api_new/share_post.php', {
      access_token: token,
      post_url: postUrl,
      group_id: gid
    }, function(res) {
      if (res.success) logOK(gid)
      else logError(gid, res.error)
      setTimeout(() => shareNext(i+1), delay)
    })
  }
  shareNext(0)
})
```

#### API

```
POST /api_new/share_post.php
Body: access_token, post_url, group_id, message (optional)
```

---

### 1.13 `adverra_premium_post2`

**ชื่อ:** โพสกลุ่ม

#### Purpose
create a new post in groups (text, link, or image)

#### Token Required
❌ No

#### Modes

1. Text only: `{ message: "hello" }`
2. With link: `{ message: "...", link: "https://..." }`
3. With image: upload file → get URL → post

#### API

```
POST /api_new/post_to_group.php
Body: access_token, group_id, message, link (opt), image_url (opt)
```

---

### 1.14 `adverra_premium_get_mygroup_pageanduser`

**ชื่อ:** ดึงกลุ่มที่เข้าร่วม

#### Purpose
fetch all groups the user has joined, plus pages they manage

#### Token Required
✅ Yes (needs extended permissions)

#### API

```
POST /api_new/get_mygroup_pageanduser.php
```

#### Response

```json
{
  "groups": [
    {
      "id": "123456",
      "name": "Group Name",
      "member_count": 1500,
      "privacy": "closed",
      "user_role": "admin"  // or "member", "moderator"
    }
  ],
  "pages": [
    {
      "id": "789012",
      "name": "Page Name",
      "category": "Business",
      "likes": 5000,
      "role": "admin"  // or "editor", etc.
    }
  ]
}
```

#### UI

Table with tabs: Groups | Pages. Export CSV.

---

### 1.15 `adverra_premium_findpage`

**ชื่อ:** ค้นหาแฟนเพจตาม Keyword

#### Token Required
✅ Yes

#### API

```
POST /api_new/search_pages.php
Body: access_token, keyword, category (opt), location (opt), limit
```

#### Response

```json
{
  "pages": [
    {
      "id": "123456",
      "name": "Coffee Shop Bangkok",
      "category": "Restaurant",
      "location": "Bangkok, Thailand",
      "like_count": 1250,
      "fan_count": 1300,
      "is_verified": false
    }
  ]
}
```

---

### 1.16 `adverra_premium_findgroup`

**ชื่อ:** ค้นหากลุ่มตาม Keyword

**Same as findpage but for groups.**

API: `POST /api_new/search_groups.php`

Response: `{ groups: [{id, name, member_count, privacy, description}] }`

---

### 1.17 `adverra_premium_get_membergroup`

**ชื่อ:** ดึงข้อมูลสมาชิกกลุ่ม

#### Purpose
scrape member list of a group (requires membership, possibly admin)

#### Token Required
❌ No (but may be restricted by group privacy)

#### API

```
POST /api_new/get_membergroup.php
Body: access_token, group_id
```

#### Response

```json
{
  "group_id": "123456",
  "members": [
    {
      "user_id": "789",
      "name": "Member Name",
      "join_time": "2023-05-10",
      "role": "admin" | "member"
    }
  ],
  "total": 500
}
```

---

### 1.18 `adverra_premium_get_reaction`

**ชื่อ:** ดึงคนที่กดถูกใจและแสดงความรู้สึก

#### Purpose
get users who reacted to a post, with reaction type breakdown

#### Token Required
❌ No

#### API

```
POST /api_new/get_reaction.php
Body: access_token, post_id
```

#### Response

```json
{
  "post_id": "123_456",
  "reactions": [
    {
      "user_id": "111",
      "name": "User A",
      "type": "LIKE",  // or LOVE, HAHA, WOW, SAD, ANGRY
      "time": "2025-03-25T12:34:56"
    }
  ],
  "summary": {
    "LIKE": 120,
    "LOVE": 30,
    "HAHA": 5,
    "WOW": 10,
    "SAD": 2,
    "ANGRY": 1
  }
}
```

---

### 1.19 `adverra_premium_get_accountid`

**ชื่อ:** ดึงข้อมูลจาก Account ID

#### Purpose
lookup personal details (email, phone, birthday) by User ID — sensitive!

#### Token Required
✅ Yes

#### API

```
POST /api_new/get_accountid.php
Body: access_token, user_id (or list)
```

#### Response

```json
{
  "user_id": "123456",
  "name": "John Doe",
  "email": ["john@example.com", "john.doe@gmail.com"],
  "phone": ["+66881234567"],
  "birthday": "1990-01-01",
  "gender": "male",
  "location": "Bangkok, Thailand",
  "friend_count": 500,
  "follower_count": 1200,
  "profile_pic": "https://..."
}
```

⚠️ **Privacy warning:** This scrapes personal data. Use only with consent.

---

## <a name="free-tools"></a>
## 2. Free Tools (6 tools)

---

### 2.1 `adverra_premium_get_id`

**ชื่อ:** ดู ID FACEBOOK จากลิ้ง

#### Purpose
extract numeric ID from any Facebook URL (profile, page, group)

#### Token Required
❌ No

#### Supported URL Formats

| Format | Example | Extracted ID |
|--------|---------|--------------|
| `profile.php?id=XXX` | `facebook.com/profile.php?id=123` | `123` |
| Numeric-only | `facebook.com/123456789` | `123456789` |
| Vanity username | `facebook.com/username` | need API fallback |
| Group | `facebook.com/groups/123456` | `123456` |
| Watch short link | `fb.watch/abc123` | resolve via API |

#### Workflow

1. **User pastes URLs** (one per line)

2. **For each URL**:
   - Try regex `id=(\d+)` → if found, return
   - Try check last path segment: if all digits, return that
   - Else: call API to resolve:
     ```javascript
     POST /api_new/resolve_url.php
     { url: input }
       → { entity_id: "123456", type: "user|page|group" }
     ```

3. **Display table**: URL | Extracted ID | Type | Status (✅/❌)

4. **Export** CSV

---

### 2.2 `adverra_premium_cancel_all_friend_requests`

**ชื่อ:** ยกเลิกคนที่เราไปขอเป็นเพื่อน

#### Purpose
cancel all outgoing pending friend requests in bulk

#### Token Required
❌ No

#### Workflow

1. **Fetch outgoing requests**:
   ```
   GET /api_new/get_friend_requests.php?type=outgoing
     → requests = [{user_id, name, time}, ...]
   ```

2. **Show preview**: "Found N pending requests"

3. **User confirms** → start cancel loop

4. **For each request**:
   ```javascript
   POST /api_new/cancel_friend_request.php?user_id={uid}
   ```

5. **Rate limit**: delay 5-10 seconds between cancels

6. **Log**: success/failure per ID

---

### 2.3 `adverra_premium_cancel_someone_friend_request`

**ชื่อ:** ยกเลิกคนมาขอเป็นเพื่อนเรา

#### Purpose
cancel incoming friend requests selectively

Similar to above but type=incoming.

---

### 2.4 `adverra_premium_accept_someone_friend_request`

**ชื่อ:** รับคนมาขอเป็นเพื่อนเรา

#### Purpose
accept incoming friend requests in bulk

API: `POST /api_new/accept_friend_request.php?user_id={uid}`

---

### 2.5 `adverra_premium_split_data_remove_duplicates`

**ชื่อ:** แบ่งข้อมูลเป็นชุดและลบข้อมูลซ้ำ

#### Purpose
utility: split large lists into chunks + deduplicate

#### UI

```
<textarea> (input list)
<input type="number" value="500"> (chunk size)
<checkbox> Remove duplicates
<button> Process
```

#### Algorithm

```javascript
function splitAndDedup(text, chunkSize = 500, removeDupes = true) {
  let lines = text.split('\n').map(s => s.trim()).filter(s => s)
  if (removeDupes) {
    lines = [...new Set(lines)]  // dedup
  }
  let chunks = []
  for (let i = 0; i < lines.length; i += chunkSize) {
    chunks.push(lines.slice(i, i + chunkSize))
  }
  return chunks  // array of arrays
}
```

#### Output

- Show preview: "Created 5 files, 2,340 unique records"
- Download: each chunk as separate file, or ZIP all

---

### 2.6 `adverra_premium_spintax_generator`

**ชื่อ:** Spintax Generator

#### Purpose
generate spintax `{opt1|opt2|opt3}` from list of variations

#### UI

```
<textarea> (input: one variation per line)
<button> Generate
<output> {var1|var2|var3}
```

#### Example

Input:
```
Hello
Hi
Hey
```

Output: `{Hello|Hi|Hey}`

Nested: can combine multiple lines into single spintax if input grouped.

---

## <a name="line-tools"></a>
## 3. LINE Tools (2 tools)

---

### 3.1 `adverra_premium_broadcastline`

**ชื่อ:** LINE Broadcast (to customers)

#### Status
⚠️ **404 Not Found** (file missing on server, but script exists in extension)

#### Purpose
broadcast messages to LINE Official Account followers (similar to FB broadcast)

#### Expected UI (from content.js)

- Select label/tag from LINE audience
- Message text (with spintax)
- Delay between sends
- Batch size (35 min pause after N sends)

#### Algorithm (from `content.js` snippet)

```javascript
// 1. Get label user list
url = 'https://chat.line.biz/api/v2/bots/{botId}/chats?folder=...&limit=25'
GET → users (with userId, name, iconHash)

// 2. Save to ldb: 'label_user_all' + botId

// 3. Loop through users:
for (let i = start; i < users.length; i++) {
  let user = users[i]
  // Send message (text or cardType)
  POST /messages/{userId}/send
  // Handle errors: user_activity_expired, not_login, etc.
  // Delay then next
}
```

#### API Endpoints (LINE)

- `GET /chat.line.biz/api/v2/bots/{botId}/chats` - get contacts
- `POST /chat.line.biz/api/v2/bots/{botId}/messages/{userId}/send` - send

---

### 3.2 `adverra_premium_get_addaccountline`

**ชื่อ:** เพิ่มบัญชี LINE (Add LINE Account)

#### Purpose
store LINE Manager session cookie (`ses`) for automation

#### Workflow (from content.js)

1. **User navigates to** `manager.line.biz/?addaccountline={encoded}`

2. **Redirect to** `account.line.biz/profile` (to get email)

3. **Scrape email** from profile page:
   ```javascript
   function getEmailFromLineProfile() {
     return $.get('https://account.line.biz/profile')
               .then(html => extractEmails(html))
   }
   ```

4. **Get existing ses cookie**:
   ```javascript
   chrome.runtime.sendMessage({action: "getSesCookie"}, resp => {
     let ses = resp.ses
   })
   ```

5. **Build record**:
   ```javascript
   let data = {
     id_line: botId,
     id_name: channelName,
     ses: ses,
     email: emails
   }
   ```

6. **Save to IndexedDB** via `ldb`:
   ```javascript
   chrome.runtime.sendMessage({
     action: "setData",
     key: 'addaccountlinenews_' + botId + '|' + token,
     value: JSON.stringify(data)
   })
   ```

7. **Show success SweetAlert**, close window

---

## <a name="utility-scripts"></a>
## 4. Utility Scripts

---

### 4.1 `global_functions.js`

#### Purpose
common utilities used by all tools (loaded early)

#### Key Functions

**`get_all_token()`**
- Called on app startup
- Checks `localStorage['token_poweredit']` – if exists, nothing
- Else, parses Facebook cookies (`document.cookie`) to extract `c_user` (user ID)
- Sends cookies to server: `/api_new/get_token_from_cookie.php`
- Server returns access token → save to localStorage

**`update_license_info()`**
- Fetches subscription status from `/api_new/get_license.php`
- Saves `license_status` ('ok'/'expired') and expiry date

**`checkLogin()`**
- Returns true if `document.cookie` contains `c_user`

---

### 4.2 `content.js` (Bridge)

#### Purpose
content script injected into Facebook/Line pages for account collection

#### Functions

**Facebook account collection** (`manager.facebook.com/?addaccountfacebook`):
- Redirect to profile page
- Scrape email(s) from HTML
- Get `ses` cookie via message to background
- Save to ldb with key `addaccountfacebooknews_{userId}|{token}`

**LINE account collection** (`manager.line.biz/?addaccountline`):
- Redirect to `account.line.biz/profile`
- Scrape email
- Get `ses` cookie (multiple domains)
- Save to ldb

**Token generation page** (`adverra_for_get_accesstoken`):
- Show SweetAlert with textarea for `email|password` (multiple lines)
- For each line:
  - Generate MD5 sig of parameters (using `CryptoJS.MD5`)
  - POST to `/api_new/get_token.php` (or similar)
  - Collect access tokens
- Display results in SweetAlert (copyable)

---

### 4.3 `background.ts` (Service Worker)

#### Purpose
handle cookies, network rules, message routing, IndexedDB proxy

#### Features

1. **Declarative Net Request Rules** (on install):
   - Modify `Origin` and `Referer` headers for Facebook/Line API calls
   - Needed because extension's origin differs from target domains

2. **Cookie Management**:
   - `setCookies_fb`: set Facebook cookies with 80-year expiry
   - `setCookies_line`: set LINE cookies across `.line.biz`, `manager.line.biz`, `chat.line.biz`
   - `remove_cookie_chat`, `remove_cookie_manager`: clear cookies

3. **IndexedDB Proxy (`ldb`)**:
   - Content scripts can't directly access extension's IndexedDB
   - Background listens for `action: "setData"` / `"getData"`
   - Stores values in IndexedDB (with base64 encoding for UTF-8)

---

## <a name="api-index"></a>
## 5. API Index

### Authentication Endpoint

```
POST /api_new/get_token.php
Body: email, password, device_id, etc.
Headers: x-fb-connection-bandwidth, user-agent (mobile)
Response: { access_token: "...", user_id: "...", ... }
```

### Data Retrieval

| Endpoint | Method | Params | Returns |
|----------|--------|--------|---------|
| `get_feed.php` | POST | page_id, page_type, limit | posts array |
| `get_inbox.php` | POST | page_id, folder | messages |
| `get_comments.php` | POST | post_id, include_replies | comments |
| `get_shared.php` | POST | post_id | shares |
| `get_friends.php` | POST | - | friends list |
| `get_fanpages.php` | GET | - | pages managed |
| `get_label_users.php` | GET | label_id | users in label |
| `get_membergroup.php` | POST | group_id | members |
| `get_mygroups.php` | POST | - | joined groups |
| `get_mygroup_pageanduser.php` | POST | - | groups + pages |
| `get_accountid.php` | POST | user_id(s) | profile details |
| `get_admin_groups.php` | GET | - | groups where admin |
| `get_group_feed.php` | POST | group_id, limit | group posts |
| `get_my_posts.php` | POST | - | user's posts |
| `get_page_posts.php` | POST | page_id | page posts |
| `search_pages.php` | POST | keyword, category, location | pages |
| `search_groups.php` | POST | keyword | groups |
| `resolve_url.php` | POST | url | entity_id, type |

### Action Endpoints

| Endpoint | Method | Params | Purpose |
|----------|--------|--------|---------|
| `send_message.php` | POST | recipient_id, message, message_type | inbox broadcast |
| `add_friend.php` | POST | user_id | send friend request |
| `comment_post.php` | POST | post_id, message | comment |
| `like_post.php` | POST | post_id | like |
| `share_post.php` | POST | post_url, target_id, message | share |
| `post_to_group.php` | POST | group_id, message, link, image_url | create post |
| `delete_post.php` | POST | post_id, context (group/page/profile) | delete |
| `remove_friend.php` | POST | user_id | unfriend |
| `leave_group.php` | POST | group_id | leave group |
| `accept_friend_request.php` | POST | user_id | accept |
| `cancel_friend_request.php` | POST | user_id | cancel |

### Helper

| Endpoint | Purpose |
|----------|---------|
| `get_license.php` | check subscription status |
| `get_token_from_cookie.php` | exchange FB cookies for token |
| `save_data.php` | IndexedDB proxy (used by ldb) |

---

## Appendix: Data Storage Schema

### localStorage Keys

| Key | Value | Description |
|-----|-------|-------------|
| `token_poweredit` | string | Facebook Access Token (primary auth) |
| `user_id` | string | Facebook user ID |
| `fb_name` | string | Display name |
| `PAGE_MESSAGING_MAILBOX_ID` | string | Default page ID for inbox |
| `license_status` | `'ok'` \| `'expired'` | Subscription status |
| `license_expires` | date string | Expiry date |
| `broadcast_stop` | `'true'` | Flag to stop broadcast |
| `setstop` | `'0'` \| `'1'` | Broadcast pause control |

### IndexedDB (via `ldb`)

Store with keys:

| Key Pattern | Value Type | Used By |
|-------------|------------|---------|
| `addaccountfacebooknews_{userId}\|{token}` | JSON {id_facebook, id_name, ses, email[]} | FB account collection |
| `addaccountlinenews_{botId}\|{token}` | JSON {id_line, id_name, ses, email[]} | LINE account collection |
| `broadcast_users_{labelId}` | JSON array of users | Broadcast resume |
| `broadcast_failed` | JSON user object | Broadcast retry |
| `addfriend_success_{uid}` | timestamp | Add friend log |
| `addfriend_error_{uid}` | error string | Error log |
| `label_user_all{botId}` | JSON array of LINE contacts | LINE broadcast |

---

## Document End

**Version:** 1.0  
**Last Updated:** 2026-03-27  
**Status:** Complete (covers 25 tools + utilities)

---

*For questions or clarifications, refer to source code in:*
- `src/data/facebookTools.ts`
- `public/adverra_script/*.js`
- `public/scripts/*.js`
- `src/background/background.ts`
- `src/content/content.ts`
