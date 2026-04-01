# 🚨 Incident Response Plan - Adverra Tool

## 1. ภาพรวม

แผนPractice responding to security incidents สำหรับ Adverra Tool และ server adverraorder.com

**Potential Incident Types:**
1. Data breach ( unauthorized access to scraped PII )
2. Token theft ( Access tokens compromised )
3. Server compromise ( attacker gains control of backend )
4. Malicious code injection ( tool scripts tampered with )
5. Account takeover ( user accounts compromised )
6. Abuse detection ( bulk scraping, spam, TOS violation )
7. DDoS attack ( service disruption )

---

## 2. Incident Detection & Monitoring

### 2.1 Automated Alerts

Configure monitoring to alert on:

```yaml
# prometheus/alert_rules.yml (example)
groups:
  - name: adverra_alerts
    rules:
      - alert: HighAuthFailureRate
        expr: rate(auth_failures_total[5m]) > 100
        for: 2m
        labels:
          severity: critical
        annotations:
          summary: "High authentication failure rate"
          
      - alert: DataExfiltration
        expr: api_requests_total{endpoint="export"} > 1000
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "Large data export detected"
          
      - alert: RateLimitBurst
        expr: rate(rate_limit_violations_total[1m]) > 50
        for: 2m
        labels:
          severity: high
        annotations:
          summary: "Multiple rate limit violations"
          
      - alert: SuspiciousGeoLocation
        expr: api_requests_from_country{country="CN"} > 100
        for: 10m
        labels:
          severity: medium
        annotations:
          summary: "Unusual geographic access pattern"
```

### 2.2 Log Collection

Ensure all logs are collected centrally:

- **API logs**: Nginx/Apache access logs + PHP error logs
- **Application logs**: All `audit_logs` table entries
- **Database logs**: Slow queries, errors
- **Redis logs**: Rate limiting counters
- **System logs**: Server access, SSH logs

Use ELK stack, Datadog, or Grafana Loki.

---

## 3. Incident Classification

| Level | Criteria | Response Time | Notification |
|-------|----------|---------------|--------------|
| 🔴 Critical | Data breach, server compromise, token theft | 15 minutes | Exec team, legal, PR |
| 🟠 High | Account takeover, malicious code injection | 1 hour | Security team, product |
| 🟡 Medium | Abuse detection, DDoS | 4 hours | Ops team |
| 🟢 Low | Configuration error, false positive | 24 hours | Dev team |

---

## 4. Response Procedures

### 4.1 🔴 CRITICAL: Data Breach / Server Compromise

**Detection:** Unusual database queries, unauthorized access alerts, ransomware notice, data on dark web.

**Immediate Actions (0-15 min):**

1. **Contain the breach**
   ```bash
   # Isolate compromised server
   sudo iptables -A INPUT -s <attacker_ip> -j DROP
   # Take server offline if needed
   sudo systemctl stop nginx
   ```

2. **Preserve evidence**
   ```bash
   # Create forensic snapshot BEFORE making changes
   sudo dd if=/dev/sda of=/forensics/disk-image-$(date +%s).img bs=4M
   sudo tar -czf /forensics/logs-$(date +%s).tar.gz /var/log/
   ```

3. **Notify incident response team**
   - Security Lead: [phone]
   - Legal Counsel: [phone]
   - PR/Communications: [phone]
   - System Admin: [phone]

4. **Assess scope**
   - What data was accessed? (check audit_logs for the attack window)
   - How many users affected?
   - What systems compromised?
   - How did attacker get in? (find vulnerability)

5. **Block attacker persistence**
   - Revoke all active tokens/sessions
   - Force password reset for all users
   - Invalidate all API keys
   - Rotate all secrets (database passwords, API keys, JWT secrets)

6. **Communicate (GDPR requirement within 72h)**
   - Notify affected users via email
   - Notify Data Protection Authority (DPA) if GDPR applies
   - Notify law enforcement if criminal activity

**Day 1:**
- Root cause analysis
- Apply security patches
- Restore from known good backup
- Implement additional monitoring for similar attacks

**Week 1-2:**
- Full security audit
- Penetration testing
- Review and update incident response plan

---

### 4.2 🔴 CRITICAL: Token Theft (Mass Compromise)

**Detection:** Large number of token reuse detected, unusual API calls from single user, tokens appearing in public repos.

**Immediate Actions:**

1. **Revoke all tokens**
   ```php
   // api_new/admin_revoke_all_tokens.php
   $stmt = $pdo->prepare("UPDATE access_tokens SET revoked = 1 WHERE revoked = 0");
   $stmt->execute();
   // Or delete all tokens
   $stmt = $pdo->prepare("DELETE FROM access_tokens");
   $stmt->execute();
   
   // Also clear localStorage by pushing update to clients
   // Use service worker or extension update to clear storage
   ```

2. **Notify affected users**
   - Send email: "Your token was compromised. Please re-authenticate."
   - Disable tools until user re-authenticates securely

3. **Audit trail review**
   ```sql
   -- Find what actions were taken with stolen tokens
   SELECT user_id, action, COUNT(*) 
   FROM audit_logs 
   WHERE created_at >= '2025-03-26 00:00:00'
   GROUP BY user_id, action
   ORDER BY COUNT(*) DESC;
   ```

4. **Security improvements**
   - Implement token binding (tie token to device/IP)
   - Shorten token TTL (currently assumes long-lived)
   - Add anomaly detection: Alert if token used from 2 countries in 1 hour
   - Require 2FA for token generation

---

### 4.3 🔴 CRITICAL: Tool Script Tampering

**Detection:** SRI hash mismatch, unusual code changes on server, users reporting unexpected behavior.

**Immediate Actions:**

1. **Verify script integrity**
   ```bash
   # Compare server scripts with known good hashes
   for script in public/adverra_script/*.js; do
     actual=$(sha384sum $script | cut -d' ' -f1)
     expected=$(jq -r ".${script##*/}" script-integrity.json)
     if [ "$actual" != "$expected" ]; then
       echo "TAMPERED: $script"
     fi
   done
   ```

2. **Rollback to last known good version**
   ```bash
   git checkout HEAD@{1} -- public/adverra_script/
   # OR restore from backup
   cp -r /backups/adverra_script_2025-03-26/* public/adverra_script/
   ```

3. **Invalidate all clients**
   - Force extension update (bump manifest version)
   - Use Chrome Web Store "force update" feature
   - Clear all script caches

4. **Investigate compromise vector**
   - Check server logs for unauthorized file changes
   - Check SSH logs for suspicious logins
   - Scan server for malware/backdoors
   - Rotate all server credentials (SSH keys, API keys)

5. **Legal**
   - Report to authorities if criminal
   - Consider cyber insurance claim

---

### 4.4 🟠 HIGH: Account Takeover (ATO)

**Detection:** User reports unauthorized actions, unusual login locations, 2FA bypass.

**Response:**

1. **Lock compromised account immediately**
   ```php
   // api_new/admin_lock_account.php
   UPDATE users SET locked = 1 WHERE user_id = :uid;
   // Invalidate all tokens
   DELETE FROM access_tokens WHERE user_id = :uid;
   ```

2. **Preserve session data for investigation**
   - Don't delete logs yet
   - Capture all recent audit_logs for that user

3. **Force password reset**
   - Send password reset email with expiring link (1 hour)
   - Require 2FA setup upon next login

4. **Check for lateral movement**
   - Did attacker access other accounts?
   - Were any tools executed that could harvest data?
   - Check if attacker exported any data

5. **User communication**
   - Send email: "We detected unusual activity on your account"
   - List what actions were taken
   - Provide steps to secure account
   - Offer support contact

---

### 4.5 🟡 MEDIUM: Abuse Detection (Bulk Actions)

**Detection:** Rate limiter triggered, patterns like:
- 500 friend requests in 10 minutes
- 1000 comments in 1 hour
- Exporting >10,000 records

**Response:**

1. **Temporarily suspend the user**
   ```php
   UPDATE users SET suspended = 1 WHERE user_id = :uid;
   ```

2. **Review actions**
   ```sql
   SELECT * FROM audit_logs 
   WHERE user_id = :uid 
   AND created_at >= NOW() - INTERVAL 24 HOUR
   ORDER BY created_at DESC;
   ```

3. **Contact user**
   - Ask for justification: "Why so many friend requests?"
   - Verify legitimate use case
   - If spam/bad: permanent ban

4. **Adjust rate limits if needed**
   - Current limits: 20 friend requests/day (Facebook limit anyway)
   - May need smarter limits based on account age, trust score

---

## 5. Evidence Collection Checklist

For ALL incidents, collect:

- [ ] Server logs (nginx/Apache) for relevant timeframe
- [ ] Application logs (`audit_logs` table)
- [ ] Database queries run during incident (enable query log temporarily)
- [ ] Memory dump of compromised server (if possible)
- [ ] List of files modified (use `ls -laR` or tripwire)
- [ ] Network connections ( `netstat -tunlp`, `ss -tulpn` )
- [ ] Running processes ( `ps auxf` )
- [ ] Open file descriptors ( `lsof -p <pid>` )
- [ ] SSH logs ( `/var/log/auth.log` or `/var/log/secure` )
- [ ] Chrome extension installed on user accounts involved
- [ ] Payment records (if paid service)

Store evidence in secure, write-once location (WORM storage if available).

---

## 6. Communication Templates

### 6.1 User Notification (Data Breach)

```
Subject: Security Incident - Adverra Tool

Dear User,

We are writing to inform you of a security incident that may have affected your data.

Incident Summary:
- Date detected: [YYYY-MM-DD HH:MM UTC]
- What happened: [brief description]
- Data potentially accessed: [list types: emails, phone numbers, etc.]
- Number of affected users: [X]

What We've Done:
- [Containment actions taken]
- [Investigation status]
- [Remediation steps]

What You Should Do:
1. Change your password immediately
2. Enable two-factor authentication
3. Review your account for unauthorized activity
4. Monitor for phishing emails

Additional Support:
- Contact security@adverraorder.com
- FAQ: https://adverraorder.com/security-incident

We apologize for any inconvenience and appreciate your patience as we complete our investigation.

Sincerely,
Adverra Security Team
```

### 6.2 Regulator Notification (GDPR)

```
To: Data Protection Authority

Notification of Personal Data Breach

1. CONTACT INFORMATION
- Data Controller: Adverra Co., Ltd.
- Address: [address]
- DPO: [name], [email], [phone]

2. INCIDENT DETAILS
- Date of incident: [YYYY-MM-DD HH:MM UTC]
- Date of discovery: [YYYY-MM-DD HH:MM UTC]
- Likely date of compromise: [estimate]

3. NATURE OF THE DATA BREACH
- Type of data: email addresses, phone numbers, Facebook IDs
- Number of data subjects: approximately [X]
- Categories of data: personal data (PII)
- Likely consequences: phishing, identity theft, spam

4. CAUSE AND CONTAINMENT
- Root cause: [SQL injection, server compromise, insider threat]
- Containment: [server isolated, tokens revoked, etc.]
- Recovery: [restored from backup, system patched]

5. NOTIFICATION TO DATA SUBJECTS
- Will be notified: Yes/No
- Method: Email + website announcement
- Timeline: Within 48 hours of this notification

6. REPRESENTATIVE (if not established in EU)
- [details]

[Signature]
Date: [YYYY-MM-DD]
```

---

## 7. Post-Incident Review (Post-Mortem)

After incident resolved, conduct blameless post-mortem within 7 days.

**Template:**

```markdown
# Post-Mortem: [Incident Name] 

## Timeline
- HH:MM: Detected
- HH:MM: Team notified
- HH:MM: Containment complete
- HH:MM: Root cause identified
- HH:MM: System restored

## Root Cause
[5 Whys analysis]

## Impact
- Users affected: X
- Financial cost: $Y
- Reputation impact: [subjective assessment]

## What Went Well
- [positive aspects]

## What Could Be Improved
1. [gap 1]
2. [gap 2]

## Action Items
| Owner | Task | Due Date | Status |
|-------|------|----------|--------|
| @security | Implement token binding | 2025-04-01 | Todo |
| @devops | Set up centralized logging | 2025-04-15 | Todo |
| @product | Review rate limits | 2025-04-10 | Todo |

## Follow-up
- [ ] Review action items at next sprint retro
- [ ] Update incident response plan
- [ ] Conduct training based on lessons learned
```

---

## 8. Runbooks

### 8.1 Revoke All Tokens

```bash
#!/bin/bash
# revoke_all_tokens.sh

echo "Revoking all access tokens..."
php -r "
require 'db.php';
\$stmt = \$pdo->prepare('UPDATE access_tokens SET revoked = 1, revoked_at = NOW() WHERE revoked = 0');
\$stmt->execute();
echo 'Revoked ' . \$stmt->rowCount() . ' tokens\n';
"

# Push notification to clients to clear storage
echo '{"command":"clear_storage"}' | \
  redis-cli publish extension_commands '{"command":"clear_all"}'
```

### 8.2 Force Extension Update

```bash
# Bump version in manifest.json
VERSION=$(date +%Y.%m.%d.%H%M)
sed -i "s/\"version\": \".*\"/\"version\": \"$VERSION\"/" manifest.json

# Upload to Chrome Web Store
# chrome-webstore upload --source=dist/prod.zip --publish

# Monitor update adoption
SELECT COUNT(DISTINCT user_id) as updated_users
FROM audit_logs
WHERE action = 'extension_update' 
  AND created_at >= NOW() - INTERVAL 24 HOUR;
```

### 8.3 Block User

```sql
-- Add to database
ALTER TABLE users ADD COLUMN blocked TINYINT(1) DEFAULT 0;
ALTER TABLE users ADD COLUMN blocked_reason VARCHAR(255);
ALTER TABLE users ADD COLUMN blocked_at TIMESTAMP NULL;

-- Block user
UPDATE users SET blocked = 1, blocked_reason = 'Abuse', blocked_at = NOW() 
WHERE user_id = '123456';

-- Ensure blocked users cannot use API
-- Add this check at top of every API:
if (isBlocked($userId)) {
  http_response_code(403);
  echo json_encode(['error' => 'Account suspended']);
  exit;
}
```

### 8.4 Export Audit Logs for Legal

```bash
#!/bin/bash
# export_audit_logs.sh

USER_ID=$1
START_DATE=$2  # YYYY-MM-DD
END_DATE=$3    # YYYY-MM-DD

OUTPUT="audit_export_${USER_ID}_$(date +%s).json"

echo "Exporting audit logs for user $USER_ID from $START_DATE to $END_DATE..."

mysql -u root -p adverra -e "
SELECT * FROM audit_logs 
WHERE user_id = '$USER_ID'
  AND DATE(created_at) BETWEEN '$START_DATE' AND '$END_DATE'
INTO OUTFILE '/tmp/audit_${USER_ID}.csv'
FIELDS TERMINATED BY ',' 
ENCLOSED BY '\"'
LINES TERMINATED BY '\n';
" 2>/dev/null

# Also get JSON format
php -r "
require 'db.php';
\$stmt = \$pdo->prepare('SELECT * FROM audit_logs WHERE user_id = :uid AND DATE(created_at) BETWEEN :start AND :end');
\$stmt->execute([
  ':uid' => '$USER_ID',
  ':start' => '$START_DATE',
  ':end' => '$END_DATE'
]);
\$data = \$stmt->fetchAll(PDO::FETCH_ASSOC);
file_put_contents('$OUTPUT', json_encode(\$data, JSON_PRETTY_PRINT));
echo 'Exported to $OUTPUT\n';
"
```

---

## 9. Security Team Contacts

| Role | Name | Phone | Email | On-call |
|------|------|-------|-------|---------|
| Security Lead | [Name] | [phone] | security@adverraorder.com | Yes (PagerDuty) |
| DevOps | [Name] | [phone] | ops@adverraorder.com | Yes |
| Legal | [Name] | [phone] | legal@adverraorder.com | No |
| PR/Comms | [Name] | [phone] | press@adverraorder.com | No |
| External IR Firm | Company X | [phone] | 24/7 hotline | On retainer |

**On-call rotation:** PagerDuty / Opsgenie schedule

---

## 10. Legal & Compliance Requirements

| Jurisdiction | Notification Deadline | Threshold | Authority |
|--------------|----------------------|-----------|-----------|
| EU (GDPR) | 72 hours | Any personal data breach | DPA of affected country |
| California (CCPA) | 30 days (if >500 residents) | 500+ residents affected | CA Attorney General |
| Thailand (PDPA) | 72 hours (if likely to cause harm) | Personal data breach | Office of Personal Data Protection |
| UK (UK GDPR) | 72 hours | Any personal data breach | ICO |

---

## 11. Testing the Plan

**Quarterly tabletop exercises:**

Scenario 1: Database breach - attacker SQL injects and dumps user table
Scenario 2: Malicious extension update - compromised developer pushes backdoored code
Scenario 3: Insider threat - disgruntled employee scrapes all data
Scenario 4: DDoS attack - service unavailable for 4 hours

**Document results and update plan.**

---

## 12. Tools & Resources

- **Forensic tools**: Autopsy, Wireshark, dd
- **Log aggregation**: ELK, Splunk, Datadog
- **Incident tracking**: Jira Service Management, PagerDuty
- **Communication**: Slack (encrypted channels), Signal (emergency)
- **Legal templates**: GDPR breach notification templates, CCPA compliance checklist

---

**Review date:** Quarterly  
**Last updated:** 2025-03-27  
**Version:** 1.0
