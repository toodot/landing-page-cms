# 🔧 แนวทางการแก้ไขช่องโหว่ - Adverra Tool Security Fixes

เอกสารนี้ให้โค้ดตัวอย่างและ configuration เพื่อ fixing security issues ที่พบใน audit

---

## 1. เก็บ Token แบบเข้ารหัส (Encrypted Token Storage)

ไฟล์: `src/utils/secureStorage.ts` หรือ `public/js/secureStorage.js`

### ใช้ Web Crypto API ใน Modern Browsers

```javascript
/**
 * Secure Storage for Sensitive Data
 * ใช้ Web Crypto API เพื่อเข้ารหัสข้อมูลก่อนเก็บใน localStorage/IndexedDB
 */

const SecureStorage = {
  // Key derivation - ใช้ password จาก user
  async deriveKey(password) {
    const enc = new TextEncoder()
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      enc.encode(password),
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    )
    return crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: enc.encode('adverra-salt-v1'), // ใน production ควร generate ใหม่ทุก install
        iterations: 100000,
        hash: 'SHA-256'
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    )
  },

  async encrypt(data, key) {
    const enc = new TextEncoder()
    const iv = crypto.getRandomValues(new Uint8Array(12))
    const encrypted = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: iv },
      key,
      enc.encode(JSON.stringify(data))
    )
    return {
      iv: Array.from(iv),
      data: Array.from(new Uint8Array(encrypted))
    }
  },

  async decrypt(encryptedObj, key) {
    const dec = new TextDecoder()
    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: new Uint8Array(encryptedObj.iv) },
      key,
      new Uint8Array(encryptedObj.data)
    )
    return JSON.parse(dec.decode(decrypted))
  },

  // High-level API
  async setSecureItem(key, value, masterKey) {
    try {
      const derivedKey = await this.deriveKey(masterKey)
      const encrypted = await this.encrypt(value, derivedKey)
      localStorage.setItem(`enc_${key}`, JSON.stringify(encrypted))
    } catch (error) {
      console.error('SecureStorage set error:', error)
      throw error
    }
  },

  async getSecureItem(key, masterKey) {
    try {
      const stored = localStorage.getItem(`enc_${key}`)
      if (!stored) return null
      const encryptedObj = JSON.parse(stored)
      const derivedKey = await this.deriveKey(masterKey)
      return await this.decrypt(encryptedObj, derivedKey)
    } catch (error) {
      console.error('SecureStorage get error:', error)
      return null
    }
  },

  async deleteSecureItem(key) {
    localStorage.removeItem(`enc_${key}`)
  }
}

// การUsageใน global_functions.js
async function secureTokenStorage() {
  // ขอ password จาก user ครั้งแรก
  const password = prompt('กรุณากรอกรหัสผ่านเพื่อเข้ารหัสข้อมูล:', '')
  if (!password) throw new Error('รหัสผ่านจำเป็น')

  // Token encryption on save
  const token = 'EAAB...'  // จาก Facebook
  await SecureStorage.setSecureItem('token_poweredit', token, password)

  // Token retrieval
  const decryptedToken = await SecureStorage.getSecureItem('token_poweredit', password)
  if (decryptedToken) {
    console.log('Token loaded:', decryptedToken)
  }
}

window.SecureStorage = SecureStorage
```

---

## 2. Server-Side Rate Limiting (PHP/Redis)

ไฟล์: `api_new/rate_limiter.php`

```php
<?php
// rate_limiter.php
class RateLimiter {
  private $redis;
  private $limits = [
    'add_friend' => ['count' => 20, 'period' => 86400],  // 20 per day
    'send_message' => ['count' => 100, 'period' => 3600],  // 100 per hour
    'comment_post' => ['count' => 50, 'period' => 3600],
    'delete_post' => ['count' => 100, 'period' => 86400],
    'get_feed' => ['count' => 1000, 'period' => 3600],
    'get_inbox' => ['count' => 50, 'period' => 3600],
  ];

  public function __construct() {
    $this->redis = new Redis();
    $this->redis->connect('127.0.0.1', 6379);
    $this->redis->auth('your_redis_password');  // เปลี่ยน
  }

  /**
   * ตรวจสอบ rate limit
   * @param string $userId Facebook user ID
   * @param string $action Action name
   * @return bool|array True if allowed, false/array if rate limited
   */
  public function check($userId, $action) {
    if (!isset($this->limits[$action])) {
      return true;  // No limit for this action
    }

    $limit = $this->limits[$action];
    $key = "rate_limit:{$userId}:{$action}";
    $current = $this->redis->get($key);

    if ($current === false) {
      $this->redis->setex($key, $limit['period'], 1);
      return true;
    }

    if ($current >= $limit['count']) {
      $ttl = $this->redis->ttl($key);
      return [
        'allowed' => false,
        'remaining' => 0,
        'reset_after' => $ttl
      ];
    }

    $this->redis->incr($key);
    return [
      'allowed' => true,
      'remaining' => $limit['count'] - $current - 1,
      'reset_after' => $this->redis->ttl($key)
    ];
  }

  /**
   * Track action for audit
   */
  public function track($userId, $action, $metadata = []) {
    $key = "audit:{$userId}:" . date('Y-m-d-H');  // Log by hour
    $data = array_merge([
      'action' => $action,
      'timestamp' => time(),
      'ip' => $_SERVER['REMOTE_ADDR'] ?? 'unknown',
      'user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? 'unknown'
    ], $metadata);
    $this->redis->lPush($key, json_encode($data));
    $this->redis->ltrim($key, 0, 9999);  // Keep last 10k events
    $this->redis->expire($key, 86400 * 30);  // Keep 30 days
  }

  /**
   * Check for anomalies (potential abuse)
   */
  public function detectAbuse($userId, $windowMinutes = 60, $threshold = 100) {
    $keyPattern = "audit:{$userId}:*";
    $keys = $this->redis->keys($keyPattern);
    $count = 0;
    $cutoff = time() - ($windowMinutes * 60);

    foreach ($keys as $key) {
      $events = $this->redis->lRange($key, 0, -1);
      foreach ($events as $eventJson) {
        $event = json_decode($eventJson, true);
        if ($event['timestamp'] >= $cutoff) {
          $count++;
        }
      }
    }

    return $count > $threshold;
  }
}

// ใช้ใน API endpoints
require_once 'rate_limiter.php';
$limiter = new RateLimiter();

// Middleware-style check (call at top of each API)
$userId = $_POST['access_token'] ? getUserIdFromToken($_POST['access_token']) : null;
if (!$userId) {
  http_response_code(401);
  echo json_encode(['error' => 'Unauthorized']);
  exit;
}

$action = mapToolToAction($_SERVER['SCRIPT_NAME']);  // e.g., 'add_friend'
$limitCheck = $limiter->check($userId, $action);

if (isset($limitCheck['allowed']) && !$limitCheck['allowed']) {
  http_response_code(429);
  echo json_encode([
    'error' => 'Rate limit exceeded',
    'reset_after' => $limitCheck['reset_after']
  ]);
  exit;
}

// Track request for audit
$limiter->track($userId, $action, [
  'tool_id' => $_GET['tool'] ?? null,
  'ip' => $_SERVER['REMOTE_ADDR']
]);

// Detect abuse patterns
if ($limiter->detectAbuse($userId)) {
  error_log("ABUSE DETECTED: User {$userId} exceeded threshold");
  // Optionally: disable account, require verification, alert admin
}
?>
```

---

## 3. Server-Side Input Validation & Prepared Statements

ไฟล์: `api_new/validate.php`

```php
<?php
// validate.php
class Validator {
  /**
   * Validate Facebook ID (numeric, 15-20 digits)
   */
  public static function facebookId($id) {
    if (!is_string($id) && !is_int($id)) return false;
    $id = trim($id);
    return preg_match('/^\d{15,20}$/', $id);
  }

  /**
   * Validate text input (length, prohibited content)
   */
  public static function text($text, $maxLength = 5000, $minLength = 1) {
    if (!is_string($text)) return false;
    $len = mb_strlen(trim($text));
    if ($len < $minLength || $len > $maxLength) return false;

    // Check for prohibited patterns
    $prohibited = ['<script', 'javascript:', 'onerror=', 'onload='];
    $lower = strtolower($text);
    foreach ($prohibited as $pattern) {
      if (strpos($lower, $pattern) !== false) {
        return false;
      }
    }

    return true;
  }

  /**
   * Validate delay/time values
   */
  public static function delay($value, $min = 1, $max = 3600) {
    if (!is_numeric($value)) return false;
    $val = (int)$value;
    return $val >= $min && $val <= $max;
  }

  /**
   * Validate date range
   */
  public static function dateRange($start, $end) {
    $startDt = DateTime::createFromFormat('d/m/Y H:i', $start);
    $endDt = DateTime::createFromFormat('d/m/Y H:i', $end);
    if (!$startDt || !$endDt) return false;
    return $startDt < $endDt;
  }
}

// ómo usar en un endpoint
require_once 'validate.php';

$postId = $_POST['post_id'] ?? '';
if (!Validator::facebookId($postId)) {
  http_response_code(400);
  echo json_encode(['error' => 'Invalid post ID']);
  exit;
}

$message = $_POST['message'] ?? '';
if (!Validator::text($message, 5000, 1)) {
  http_response_code(400);
  echo json_encode(['error' => 'Invalid message']);
  exit;
}
?>
```

### Prepared Statements Example

```php
// api_new/comment_post.php
require_once 'db.php';
require_once 'rate_limiter.php';
require_once 'validate.php';

header('Content-Type: application/json');

$token = $_POST['access_token'] ?? '';
$userId = validateToken($token);
if (!$userId) {
  http_response_code(401);
  echo json_encode(['error' => 'Invalid token']);
  exit;
}

// Validate inputs
$postId = $_POST['post_id'] ?? '';
$message = $_POST['message'] ?? '';

if (!Validator::facebookId($postId) || !Validator::text($message)) {
  http_response_code(400);
  echo json_encode(['error' => 'Invalid input']);
  exit;
}

// Rate limiting
$limiter = new RateLimiter();
$limitCheck = $limiter->check($userId, 'comment_post');
if (!$limitCheck['allowed']) {
  http_response_code(429);
  echo json_encode(['error' => 'Rate limit exceeded']);
  exit;
}

// Use prepared statement
$pdo = getPDO();
$stmt = $pdo->prepare("
  INSERT INTO comments (user_id, post_id, message, created_at)
  VALUES (:user_id, :post_id, :message, NOW())
");
$stmt->execute([
  ':user_id' => $userId,
  ':post_id' => $postId,
  ':message' => $message
]);

// Audit log
$limiter->track($userId, 'comment_post', [
  'post_id' => $postId,
  'message_length' => strlen($message)
]);

echo json_encode([
  'success' => true,
  'comment_id' => $pdo->lastInsertId()
]);
?>
```

---

## 4. Content Security Policy for Manifest V3

**manifest.json:**

```json
{
  "manifest_version": 3,
  "name": "Adverra Tool",
  "version": "95.0.0",
  "description": "Facebook & LINE Automation Tools",
  
  "permissions": [
    "storage",
    "unlimitedStorage"
  ],
  
  "host_permissions": [
    "https://adverraorder.com/*",
    "https://*.facebook.com/*",
    "https://*.messenger.com/*",
    "https://*.line.biz/*"
  ],
  
  "content_security_policy": {
    "extension_pages": "script-src 'self'; object-src 'none'"
  },
  
  "web_accessible_resources": [{
    "resources": ["public/*"],
    "matches": ["https://adverraorder.com/*"]
  }],
  
  "background": {
    "service_worker": "background.js",
    "type": "module"
  },
  
  "action": {
    "default_popup": "popup.html",
    "default_icon": {
      "16": "icons/icon16.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png"
    }
  },
  
  "icons": {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  }
}
```

**Background script origin validation:**

```javascript
// background.js
const allowedOrigins = [
  'https://adverraorder.com',
  'https://www.facebook.com'
];

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!allowedOrigins.includes(sender.origin)) {
    console.error('Rejected message from unauthorized origin:', sender.origin);
    return;
  }
  // Process message...
});
```

---

## 5. Audit Logging Database Schema

```sql
-- audit_logs.sql
CREATE TABLE audit_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  tool_id VARCHAR(100) NOT NULL,
  action VARCHAR(50) NOT NULL,
  parameters JSON NULL,
  result JSON NULL,
  ip_address VARCHAR(45) NOT NULL,
  user_agent TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_action (action),
  INDEX idx_created_at (created_at),
  INDEX idx_user_action (user_id, action)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- violations_log.sql (table for suspicious activities)
CREATE TABLE violation_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  violation_type VARCHAR(50) NOT NULL,  -- 'rate_limit_exceeded', 'suspicious_activity', etc.
  description TEXT NOT NULL,
  metadata JSON NULL,
  ip_address VARCHAR(45) NOT NULL,
  action_taken VARCHAR(100),  -- 'none', 'account_locked', 'rate_limited'
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_violation_type (violation_type),
  INDEX idx_created_at (created_at)
);
```

**PHP Audit Middleware:**

```php
// audit_middleware.php
class AuditMiddleware {
  private $pdo;

  public function __construct(PDO $pdo) {
    $this->pdo = $pdo;
  }

  public function log($userId, $toolId, $action, $parameters = [], $result = []) {
    $stmt = $this->pdo->prepare("
      INSERT INTO audit_logs 
      (user_id, tool_id, action, parameters, result, ip_address, user_agent)
      VALUES (:user_id, :tool_id, :action, :parameters, :result, :ip, :ua)
    ");
    $stmt->execute([
      ':user_id' => $userId,
      ':tool_id' => $toolId,
      ':action' => $action,
      ':parameters' => json_encode($parameters),
      ':result' => json_encode($result),
      ':ip' => $_SERVER['REMOTE_ADDR'] ?? 'unknown',
      ':ua' => $_SERVER['HTTP_USER_AGENT'] ?? 'unknown'
    ]);
  }

  public function detectAnomalies($hours = 24) {
    $stmt = $this->pdo->prepare("
      SELECT user_id, COUNT(*) as action_count
      FROM audit_logs
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL :hours HOUR)
      GROUP BY user_id
      HAVING action_count > 1000
    ");
    $stmt->execute([':hours' => $hours]);
    return $stmt->fetchAll();
  }
}
```

---

## 6. Data Deletion & GDPR Compliance

### Client-Side "Delete My Data" Button

```javascript
// src/components/DataDeletion.js

async function deleteAllUserData() {
  if (!confirm('คุณแน่ใจใช่หรือไม่ที่จะลบข้อมูลทั้งหมด?\n\nการนี้จะลบ:\n- Token\n- ข้อมูลที่ดึงมา\n- ประวัติการทำงาน\n- ข้อมูลใน IndexedDB\n\nการลบไม่สามารถเรียกคืนได้')) {
    return;
  }

  const password = prompt('กรุณากรอกรหัสผ่านเพื่อยืนยัน:', '');
  if (!password) return;

  try {
    // 1. ลบ localStorage keys
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key.startsWith('adverra_') || key === 'token_poweredit') {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(key => localStorage.removeItem(key));

    // 2. ลบ IndexedDB
    if (window.indexedDB) {
      const request = indexedDB.deleteDatabase('adverra_tools');
      request.onsuccess = () => console.log('IndexedDB deleted');
      request.onerror = (e) => console.error('Failed to delete DB:', e);
    }

    // 3. Tell extension to clear permission data
    if (chrome?.storage?.local?.clear) {
      await chrome.storage.local.clear();
    }

    // 4. Send delete request to server
    const token = await SecureStorage.getSecureItem('token_poweredit', password);
    if (token) {
      await fetch('https://adverraorder.com/api_new/delete_user_data.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ access_token: token })
      });
    }

    alert('ลบข้อมูลสำเร็จ\n\nกรุณารีเฟรชหน้าเพื่อเริ่มใหม่');
    setTimeout(() => location.reload(), 2000);

  } catch (error) {
    console.error('Delete failed:', error);
    alert('เกิดข้อผิดพลาด: ' + error.message);
  }
}
```

**Server-side deletion endpoint:**

```php
// api_new/delete_user_data.php
require_once 'validate_token.php';

header('Content-Type: application/json');

$token = $_POST['access_token'] ?? '';
$userId = validateToken($token);

if (!$userId) {
  http_response_code(401);
  echo json_encode(['error' => 'Unauthorized']);
  exit;
}

$pdo = getPDO();

// Delete user's audit logs (keep for legal retention maybe)
$stmt = $pdo->prepare("
  DELETE FROM audit_logs WHERE user_id = :uid
");
$stmt->execute([':uid' => $userId]);

// Delete IndexedDB proxy records in Redis
$redis = new Redis();
$redis->connect('127.0.0.1', 6379);
$keys = $redis->keys("addaccountfacebooknews_*|{$token}");
foreach ($keys as $key) {
  $redis->del($key);
}

// Log deletion request
$stmt = $pdo->prepare("
  INSERT INTO deletion_requests (user_id, requested_at, ip)
  VALUES (:uid, NOW(), :ip)
");
$stmt->execute([
  ':uid' => $userId,
  ':ip' => $_SERVER['REMOTE_ADDR']
]);

echo json_encode([
  'success' => true,
  'message' => 'User data deletion initiated',
  'deleted_records' => $stmt->rowCount()
]);
```

---

## 7. Token Scope System (OAuth 2.0 Style)

```php
// api_new/tokens.php

class TokenManager {
  private $pdo;
  
  const SCOPES = [
    'read_inbox' => ['get_inbox', 'get_feed', 'get_comments'],
    'post_comments' => ['comment_post', 'like_post'],
    'manage_friends' => ['add_friend', 'remove_friend', 'cancel_friend_request'],
    'read_profiles' => ['get_accountid', 'get_membergroup', 'get_friends'],
    'delete_content' => ['delete_post', 'remove_groups', 'remove_pages'],
    'send_messages' => ['send_message', 'broadcast_labels'],
  ];

  public function generateScopedToken($userId, $scopes, $ttl = 86400) {
    $token = bin2hex(random_bytes(32));
    $scopeString = implode(' ', $scopes);
    
    $stmt = $this->pdo->prepare("
      INSERT INTO access_tokens 
      (token, user_id, scopes, expires_at, created_at)
      VALUES (:token, :uid, :scopes, DATE_ADD(NOW(), INTERVAL :ttl SECOND), NOW())
    ");
    $stmt->execute([
      ':token' => $token,
      ':uid' => $userId,
      ':scopes' => $scopeString,
      ':ttl' => $ttl
    ]);
    
    return $token;
  }

  public function validateAndCheckScope($token, $requiredScope) {
    $stmt = $this->pdo->prepare("
      SELECT user_id, scopes, expires_at 
      FROM access_tokens 
      WHERE token = :token AND expires_at > NOW()
    ");
    $stmt->execute([':token' => $token]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$row) {
      return ['valid' => false, 'error' => 'Token expired or invalid'];
    }
    
    $scopes = explode(' ', $row['scopes']);
    if (!in_array($requiredScope, $scopes)) {
      return ['valid' => false, 'error' => 'Insufficient permissions'];
    }
    
    return [
      'valid' => true,
      'user_id' => $row['user_id']
    ];
  }
}

// Usage
$tokenManager = new TokenManager();
$check = $tokenManager->validateAndCheckScope($token, 'read_inbox');
if (!$check['valid']) {
  http_response_code(403);
  echo json_encode(['error' => $check['error']]);
  exit;
}
```

---

## 8. Input Sanitization for Messages

```javascript
// public/js/sanitizer.js

const MessageSanitizer = {
  sanitize(message) {
    if (typeof message !== 'string') return '';
    
    const MAX_LENGTH = 5000;
    let clean = message.substring(0, MAX_LENGTH);
    
    // Remove potentially dangerous patterns
    clean = clean.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    clean = clean.replace(/javascript:/gi, '');
    clean = clean.replace(/on\w+\s*=\s*["'][^"']*["']/gi, '');
    clean = clean.replace(/<[^>]*>/g, '');
    
    return clean.trim();
  },

  validateSpintax(text) {
    const openBraces = (text.match(/{/g) || []).length;
    const closeBraces = (text.match(/}/g) || []).length;
    if (openBraces !== closeBraces) {
      throw new Error('Spintax unbalanced: unmatched braces');
    }
    
    return true;
  }
};
```

---

## 9. Consent Management UI

```javascript
// public/js/consentManager.js

class ConsentManager {
  constructor() {
    this.consentKey = 'adverra_consent_v1';
    this.requiredCategories = [
      {
        id: 'read_data',
        title: 'การอ่านข้อมูลจาก Facebook',
        description: 'ดึงข้อมูลจากแฟนเพจ, กลุ่ม, โพสต์, คอมเมนต์',
        required: true
      },
      {
        id: 'write_actions',
        title: 'การดำเนิน action บน Facebook',
        description: 'เผยแพร่โพสต์, ส่งข้อความ, เพิ่มเพื่อน, คอมเมนต์',
        required: true
      },
      {
        id: 'pii_collection',
        title: 'การเก็บข้อมูลส่วนบุคคล (PII)',
        description: 'เก็บรายชื่อ, เบอร์โทรศัพท์, อีเมล, ข้อมูลโปรไฟล์',
        required: false,
        sensitive: true
      }
    ];
  }

  async checkConsent() {
    const consent = localStorage.getItem(this.consentKey);
    if (!consent) {
      return await this.showConsentDialog();
    }
    return JSON.parse(consent);
  }

  async showConsentDialog() {
    return new Promise((resolve) => {
      const modal = document.createElement('div');
      modal.id = 'consent-modal';
      modal.style.cssText = `
        position: fixed; top: 0; left: 0; right: 0; bottom: 0;
        background: rgba(0,0,0,0.8); z-index: 10000;
        display: flex; align-items: center; justify-content: center;
      `;

      modal.innerHTML = `
        <div style="background: white; padding: 30px; border-radius: 10px; max-width: 600px;">
          <h2 style="margin-top: 0; color: #333;">การยินยอมในการใช้ข้อมูล</h2>
          <p style="color: #666;">Adverra Tool ต้องมีการยินยอมจากคุณสำหรับการประมวลผลข้อมูลต่อไปนี้:</p>
          
          <div style="margin: 20px 0;">
            ${this.requiredCategories.map(cat => `
              <div style="padding: 15px; border: 1px solid #ddd; margin-bottom: 10px; border-radius: 5px;">
                <div style="display: flex; align-items: flex-start;">
                  <input type="checkbox" 
                         id="consent-${cat.id}" 
                         ${cat.required ? 'required' : ''}
                         style="margin-right: 10px;">
                  <div>
                    <label for="consent-${cat.id}" style="font-weight: bold;">
                      ${cat.title}
                      ${cat.sensitive ? '<span style="color: red;"> (ข้อมูลละเอียดอ่อน)</span>' : ''}
                    </label>
                    <p style="margin: 5px 0 0 0; color: #777; font-size: 14px;">${cat.description}</p>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>

          <div style="text-align: right; margin-top: 20px;">
            <button id="consent-accept" style="background: #1877F2; color: white; border: none; padding: 12px 30px; border-radius: 5px; font-size: 16px;">
              ยินยอมและดำเนินการต่อ
            </button>
            <button id="consent-decline" style="background: #ccc; color: #333; border: none; padding: 12px 30px; border-radius: 5px; margin-left: 10px;">
              ยกเลิก
            </button>
          </div>
        </div>
      `;

      document.body.appendChild(modal);

      document.getElementById('consent-accept').onclick = () => {
        const consent = {};
        let allRequiredAccepted = true;
        
        this.requiredCategories.forEach(cat => {
          const checked = document.getElementById(`consent-${cat.id}`).checked;
          consent[cat.id] = checked;
          if (cat.required && !checked) {
            allRequiredAccepted = false;
          }
        });

        if (!allRequiredAccepted) {
          alert('กรุณายินยอมสำหรับข้อกำหนดที่จำเป็นทุกข้อ');
          return;
        }

        consent.timestamp = Date.now();
        consent.version = '1.0';
        localStorage.setItem(this.consentKey, JSON.stringify(consent));
        document.body.removeChild(modal);
        resolve(consent);
      };

      document.getElementById('consent-decline').onclick = () => {
        alert('คุณต้องยินยอมเพื่อใช้งาน Adverra Tool');
        resolve(null);
      };
    });
  }
}

// Bangkok hàng định DOMContentLoaded
document.addEventListener('DOMContentLoaded', async () => {
  const consentManager = new ConsentManager();
  const consent = await consentManager.checkConsent();
  
  if (!consent) {
    document.body.innerHTML = `
      <div style="text-align: center; padding: 50px;">
        <h1>ต้องยินยอมก่อนใช้งาน</h1>
        <p>กรุณารีเฟรชหน้าและยินยอมในการเก็บข้อมูล</p>
      </div>
    `;
    return;
  }
});
```

---

## 10. Script Integrity Verification

**Server-side: Generate SRI hashes:**

```php
// scripts during build
$scripts = glob('public/adverra_script/*.js');
$manifest = [];

foreach ($scripts as $script) {
  $content = file_get_contents($script);
  $hash = 'sha384-' . base64_encode(hash('sha384', $content, true));
  $manifest[basename($script)] = $hash;
}

file_put_contents('public/script-integrity.json', json_encode($manifest, JSON_PRETTY_PRINT));
```

**Client-side:**

```javascript
// public/js/scriptLoader.js

class SecureScriptLoader {
  constructor() {
    this.integrityMap = null;
  }

  async loadIntegrityMap() {
    const resp = await fetch('/public/script-integrity.json');
    this.integrityMap = await resp.json();
  }

  async loadToolScript(toolId) {
    if (!this.integrityMap) {
      await this.loadIntegrityMap();
    }

    const scriptUrl = `/public/adverra_script/${toolId}.js`;
    const expectedHash = this.integrityMap[toolId + '.js'];
    
    if (!expectedHash) {
      throw new Error(`No integrity hash found for ${toolId}`);
    }

    const resp = await fetch(scriptUrl);
    if (!resp.ok) {
      throw new Error(`Failed to load script: ${resp.status}`);
    }
    
    const scriptContent = await resp.text();
    
    // Verify hash
    const encoder = new TextEncoder();
    const data = encoder.encode(scriptContent);
    const hashBuffer = await crypto.subtle.digest('SHA-384', data);
    const actualHash = 'sha384-' + btoa(String.fromCharCode(...new Uint8Array(hashBuffer)));
    
    if (actualHash !== expectedHash) {
      console.error('Integrity check failed for', toolId);
      throw new Error('Script integrity verification failed - possible tampering');
    }

    // Execute
    const scriptEl = document.createElement('script');
    scriptEl.textContent = scriptContent;
    document.head.appendChild(scriptEl);
  }
}

window.SecureScriptLoader = SecureScriptLoader;
```

---

## 11. Server Security Headers (PHP/nginx)

```php
// In all API endpoints, at the top:
header('Strict-Transport-Security: max-age=31536000; includeSubDomains; preload');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('Permissions-Policy: camera=(), microphone=(), geolocation=()');
header('Content-Security-Policy: default-src \'self\'; script-src \'self\' https://adverraorder.com; style-src \'self\' \'unsafe-inline\'; img-src \'self\' data: https://*.fbcdn.net');
```

**nginx config:**

```nginx
server {
    listen 443 ssl http2;
    server_name adverraorder.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "DENY" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
    add_header Content-Security-Policy "default-src 'self'; script-src 'self' https://adverraorder.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://*.fbcdn.net" always;
    
    # Rate limiting zone
    limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;
    limit_req_zone $binary_remote_addr zone=login_limit:10m rate=5r/m;
    
    location /api_new/ {
        limit_req zone=api_limit burst=20 nodelay;
        
        # Pass to PHP
        fastcgi_pass php-fpm;
        include fastcgi_params;
        fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
    }
    
    location /api_new/get_token.php {
        limit_req zone=login_limit burst=5;
        # ... same as above
    }
}
```

---

## 12. Dependency Management

Update `package.json`:

```json
{
  "name": "adverra-tool",
  "version": "95.0.0",
  "scripts": {
    "audit": "npm audit",
    "audit:fix": "npm audit fix",
    "security-check": "npx snyk test",
    "build": "vite build"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.22.0",
    "jquery": "^3.7.1",
    "sweetalert2": "^11.10.0",
    "datatables.net": "^1.13.8",
    "datatables.net-dt": "^1.13.8",
    "xlsx": "^0.18.5"
  },
  "devDependencies": {
    "@typescript-eslint/eslint-plugin": "^6.21.0",
    "@typescript-eslint/parser": "^6.21.0",
    "eslint": "^8.48.0",
    "vite": "^5.0.0",
    "snyk": "^0.22.0"
  }
}
```

**Run regularly:**

```bash
# Weekly
npm audit
npm audit fix --force  # review changes carefully

# Monthly
npx snyk monitor  # Start monitoring
npx snyk wizard  # Interactive fix guidance

# CI/CD integration (GitHub Actions)
# .github/workflows/security.yml
name: Security Scan
on: [push, pull_request]
jobs:
  snyk:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: snyk/actions/node@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
```

---

## 13. Removal of `get_accountid` Tool

This tool is **legally risky** and should be removed or heavily restricted.

**Option A: Remove completely**

Delete files:
- `/app/adverra_premium_get_accountid.php`
- `/public/adverra_script/adverra_premium_get_accountid.js`
- Remove from `facebookTools.ts` list

**Option B: Require explicit consent per user**

```php
// api_new/get_accountid.php
require_once 'validate_token.php';

$userId = validateToken($token);
if (!$userId) {
  http_response_code(401);
  exit;
}

// Check if user has consent for PII scraping
$stmt = $pdo->prepare("
  SELECT pii_consent FROM user_consents 
  WHERE user_id = :uid AND pii_consent = 1
");
$stmt->execute([':uid' => $userId]);
if (!$stmt->fetch()) {
  http_response_code(403);
  echo json_encode(['error' => 'Requires explicit PII consent']);
  exit;
}

// Also implement per-request justification
$justification = $_POST['justification'] ?? '';
if (strlen($justification) < 50) {
  http_response_code(400);
  echo json_encode(['error' => 'Must provide justification (>50 chars)']);
  exit;
}

// Log justification for legal review
$stmt = $pdo->prepare("
  INSERT INTO pii_access_logs (user_id, target_user_id, justification, timestamp)
  VALUES (:uid, :target, :just, NOW())
");
$stmt->execute([
  ':uid' => $userId,
  ':target' => $targetUserId,
  ':just' => $justification
]);

// ... proceed with data retrieval but limit fields
// Don't return email/phone without additional consent
```

---

## 14. Rate Limiting Configuration (Redis)

Create a configuration file:

```yaml
# config/rate_limits.yaml
rate_limits:
  add_friend:
    count: 20
    period: 86400  # seconds (1 day)
    burst: 5
  send_message:
    count: 100
    period: 3600
    burst: 20
  comment_post:
    count: 50
    period: 3600
    burst: 10
  delete_post:
    count: 100
    period: 86400
    burst: 20
  get_feed:
    count: 1000
    period: 3600
    burst: 100
  # Global limit: all actions combined
  global:
    count: 5000
    period: 86400
```

Load in PHP:

```php
$config = yaml_parse_file('config/rate_limits.yaml');
$limiter = new RateLimiter($config['rate_limits']);
```

---

**Conclusion:**

Implement these fixes in priority order:

**P0 (Critical - Immediate):**
1. Encrypt token storage
2. Add server-side rate limiting
3. Remove/get_accountid tool
4. Implement audit logging

**P1 (High - 1 week):**
5. Add input validation + prepared statements
6. Set up CSP and security headers
7. Add consent management

**P2 (Medium - 1 month):**
8. Implement token scopes
9. Add script integrity verification
10. Set up dependency monitoring
11. Implement GDPR deletion endpoint

**Ongoing:**
- Monthly security scans
- Quarterly penetration tests
- Developer training
