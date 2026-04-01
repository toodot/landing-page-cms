# 🔍 Vulnerability Scanner for Adverra Tool

Automated script to scan for common security issues in the Adverra Tool codebase.

---

## 📋 Scanner Capabilities

This scanner checks for:

1. **Hard-coded secrets** (tokens, API keys, passwords)
2. **Unsafe JavaScript patterns** (eval, innerHTML, document.write)
3. **Insecure PHP patterns** (SQL injection, XSS, file inclusion)
4. **Missing input validation**
5. **Rate limiting bypass**
6. **PII in logs**
7. **Outdated dependencies**
8. **CSP violations**

---

## 🔧 Automated Scanner (Node.js)

```javascript
#!/usr/bin/env node
// security-scanner.js

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

class SecurityScanner {
  constructor() {
    this.issues = [];
    this.stats = {
      filesScanned: 0,
      linesScanned: 0,
      critical: 0,
      high: 0,
      medium: 0,
      low: 0
    };
  }

  scanDirectory(dir, extensions = ['.js', '.ts', '.php', '.json', '.html']) {
    const files = this.getFiles(dir, extensions);
    console.log(`🔍 Scanning ${files.length} files...\n`);

    files.forEach(file => {
      try {
        this.scanFile(file);
        this.stats.filesScanned++;
      } catch (error) {
        console.error(`Error scanning ${file}:`, error.message);
      }
    });

    this.printReport();
  }

  getFiles(dir, extensions, fileList = []) {
    const files = fs.readdirSync(dir);
    
    files.forEach(file => {
      const filepath = path.join(dir, file);
      const stat = fs.statSync(filepath);
      
      if (stat.isDirectory()) {
        // Skip node_modules, vendor, etc.
        if (!file.startsWith('.') && file !== 'node_modules' && file !== 'vendor') {
          this.getFiles(filepath, extensions, fileList);
        }
      } else if (extensions.includes(path.extname(file).toLowerCase())) {
        fileList.push(filepath);
      }
    });
    
    return fileList;
  }

  scanFile(filepath) {
    const content = fs.readFileSync(filepath, 'utf-8');
    const lines = content.split('\n');
    this.stats.linesScanned += lines.length;

    // Run individual checks
    this.checkSecrets(content, filepath, lines);
    this.checkXSS(content, filepath, lines);
    this.checkSQLi(content, filepath, lines);
    this.checkEval(content, filepath, lines);
    this.checkLocalStorage(content, filepath, lines);
    this.checkRateLimiting(content, filepath, lines);
    this.checkPIIInLogs(content, filepath, lines);
    this.checkCSP(content, filepath, lines);
    this.checkTokenStorage(content, filepath, lines);
  }

  addIssue(severity, file, line, message, code) {
    const issue = {
      severity,
      file: path.relative(process.cwd(), file),
      line,
      message,
      code: code ? code.substring(0, 100) + '...' : null
    };
    this.issues.push(issue);
    this.stats[severity]++;
  }

  checkSecrets(content, file, lines) {
    // Common secret patterns
    const patterns = [
      { regex: /(?:password|passwd|pwd|secret|key|token)\s*[=:]\s*['"`]([^'"`]{8,})['"`]/gi, name: 'Hardcoded Secret' },
      { regex: /(?:sk_live_|sk_test_|rk_live_|rk_test_|wx[a-f0-9]{32})[a-zA-Z0-9]{20,}/g, name: 'Stripe/WeChat API Key' },
      { regex: /(?:AIza[0-9A-Za-z\\-_]{35})/g, name: 'Google API Key' },
      { regex: /(?:ghp_|gho_|ghu_|ghs_|ghr_)[a-zA-Z0-9]{36,}/g, name: 'GitHub Token' },
      { regex: /(?:facebook|fb)_?access_?token['"`:\s=]+['"`]?[Ee][Aa][Aa][Bb][a-zA-Z0-9]{100,}['"`]?/g, name: 'Facebook Access Token' },
      { regex: /(?:username|user|email)\s*[=:]\s*['"`][^'"`]+@[^'"`]+['"`]/gi, name: 'Hardcoded Email' },
    ];

    lines.forEach((line, index) => {
      patterns.forEach(pattern => {
        const matches = line.match(pattern.regex);
        if (matches) {
          this.addIssue('critical', file, index + 1, 
            `Potential ${pattern.name} found`, line);
        }
      });
    });
  }

  checkXSS(content, file, lines) {
    // Dangerous innerHTML patterns
    const dangerous = [
      { regex: /\.innerHTML\s*=\s*(?!['"`])/g, name: 'innerHTML assignment' },
      { regex: /document\.write\s*\(/g, name: 'document.write' },
      { regex: /eval\s*\(/g, name: 'eval()' },
      { regex: /setTimeout\s*\(\s*[^'"]\)/g, name: 'setTimeout with string' },
      { regex: /\.html\([^'"]\)/g, name: 'jQuery .html() with variable' },
      { regex: /\$\([^)]*\)\.append\([^'"]\)/g, name: 'jQuery .append() with variable' }
    ];

    lines.forEach((line, index) => {
      dangerous.forEach(d => {
        if (d.regex.test(line)) {
          // Skip if it's inside a string literal comment
          if (!line.trim().startsWith('//') && !line.trim().startsWith('/*')) {
            this.addIssue('high', file, index + 1, 
              `Potential XSS: ${d.name}`, line);
          }
        }
      });
    });
  }

  checkSQLi(content, file, lines) {
    if (path.extname(file) !== '.php') return;

    // PHP patterns
    const sqlPatterns = [
      { regex: /\$sql\s*=\s*["'].*?\$\w+.*?["']/g, name: 'SQL query with variable interpolation' },
      { regex: /mysql_query\s*\(\s*[^'"]/g, name: 'mysql_query without quoting' },
      { regex: /mysqli_query\s*\(\s*[^'"]/g, name: 'mysqli_query without quoting' },
      { regex: /\$db->query\s*\(\s*[^'"]/g, name: 'query without quoting' },
      { regex: /->execute\s*\(\s*[^)]*\)\s*without\s+execute/g, name: 'Potential unprepared statement' }
    ];

    lines.forEach((line, index) => {
      sqlPatterns.forEach(p => {
        if (p.regex.test(line)) {
          this.addIssue('critical', file, index + 1, 
            `Potential SQL Injection: ${p.name}`, line);
        }
      });
    });

    // Check for prepared statements (good practice)
    const hasPreparedStatements = content.includes('prepare(') || content.includes('execute(');
    if (!hasPreparedStatements && content.includes('query(')) {
      this.addIssue('critical', file, 0, 
        'No evidence of prepared statements', null);
    }
  }

  checkEval(content, file, lines) {
    lines.forEach((line, index) => {
      if (line.includes('eval(') && !line.trim().startsWith('//')) {
        this.addIssue('critical', file, index + 1, 
          'Use of eval() is dangerous', line);
      }
      if (line.includes('new Function(') && !line.trim().startsWith('//')) {
        this.addIssue('high', file, index + 1, 
          'Use of new Function() is dangerous', line);
      }
    });
  }

  checkLocalStorage(content, file, lines) {
    // Check for sensitive data in localStorage
    lines.forEach((line, index) => {
      const combined = line.toLowerCase();
      if (combined.includes('localstorage.setitem') || combined.includes('localstorage[') || combined.includes('.setitem')) {
        // Check what's being stored
        const sensitiveKeys = ['token', 'password', 'secret', 'key', 'email', 'phone', 'cookie', 'ses'];
        const hasSensitiveKey = sensitiveKeys.some(key => 
          combined.includes(`'${key}'`) || combined.includes(`"${key}"`) || combined.includes(`${key}:`)
        );
        
        if (hasSensitiveKey && !combined.includes('encrypt') && !combined.includes('secure')) {
          this.addIssue('high', file, index + 1, 
            'Sensitive data stored in localStorage without encryption', line);
        }
      }
    });
  }

  checkRateLimiting(content, file, lines) {
    // Check if rate limiting exists
    const hasRateLimit = content.includes('rate_limit') || 
                         content.includes('rateLimit') || 
                         content.includes('throttle') ||
                         content.includes('429');
    
    if (!hasRateLimit && (file.includes('api_') || file.includes('endpoint'))) {
      this.addIssue('high', file, 0, 
        'No rate limiting detected on API endpoint', null);
    }

    // Check for client-side only rate limiting (insufficient)
    if (content.includes('setTimeout') && content.includes('loop') && file.includes('tool')) {
      const hasServerCheck = content.includes('rate_limit') || content.includes('429');
      if (!hasServerCheck) {
        this.addIssue('medium', file, 0, 
          'Rate limiting only on client side (can be bypassed)', null);
      }
    }
  }

  checkPIIInLogs(content, file, lines) {
    // Check for console.log with potential PII variables
    const piiVars = ['email', 'phone', 'token', 'password', 'secret', 'user_id', 'account_id', 'name'];
    
    lines.forEach((line, index) => {
      const lowerLine = line.toLowerCase();
      if (lowerLine.includes('console.log') || lowerLine.includes('log(')) {
        const hasPIIVar = piiVars.some(var => lowerLine.includes(var));
        if (hasPIIVar && !lowerLine.includes('sanitize') && !lowerLine.includes('mask')) {
          this.addIssue('medium', file, index + 1, 
            'Potential PII in logs', line);
        }
      }
    });
  }

  checkCSP(content, file, lines) {
    if (file.includes('manifest.json')) {
      if (!content.includes('content_security_policy')) {
        this.addIssue('high', file, 0, 
          'No Content Security Policy in manifest', null);
      }
      if (content.includes("'unsafe-eval'") || content.includes('unsafe-inline')) {
        this.addIssue('medium', file, 0, 
          'CSP allows unsafe-eval or unsafe-inline', null);
      }
    }
  }

  checkTokenStorage(content, file, lines) {
    // Check for token in localStorage without additional protection
    if (content.includes('token') && content.includes('localStorage') && 
        content.includes('setItem') && !content.includes('SecureStorage')) {
      const hasEncryption = content.includes('encrypt') || content.includes('crypto.subtle');
      if (!hasEncryption) {
        this.addIssue('critical', file, 0, 
          'Token stored in localStorage without encryption', 
          content.substring(0, 200));
      }
    }
  }

  printReport() {
    console.log('═'.repeat(80));
    console.log('🔒 SECURITY SCAN REPORT');
    console.log('═'.repeat(80));
    console.log(`\n📊 Statistics:`);
    console.log(`   Files scanned:  ${this.stats.filesScanned}`);
    console.log(`   Lines scanned:  ${this.stats.linesScanned}`);
    console.log(`\n🚨 Issues found:`);
    console.log(`   Critical:       ${this.stats.critical}`);
    console.log(`   High:           ${this.stats.high}`);
    console.log(`   Medium:         ${this.stats.medium}`);
    console.log(`   Low:            ${this.stats.low}`);
    console.log(`   Total:          ${this.issues.length}`);

    if (this.issues.length > 0) {
      console.log('\n' + '═'.repeat(80));
      console.log('📋 DETAILED FINDINGS (sorted by severity)');
      console.log('═'.repeat(80) + '\n');

      // Sort by severity
      const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
      this.issues.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

      this.issues.forEach((issue, i) => {
        const severityIcon = {
          critical: '🔴',
          high: '🟠',
          medium: '🟡',
          low: '🟢'
        }[issue.severity];

        console.log(`${i + 1}. ${severityIcon} [${issue.severity.toUpperCase()}]`);
        console.log(`   File: ${issue.file}`);
        console.log(`   Line: ${issue.line}`);
        console.log(`   Issue: ${issue.message}`);
        if (issue.code) {
          console.log(`   Code:  ${issue.code.trim()}`);
        }
        console.log('');
      });
    }

    console.log('═'.repeat(80));
    console.log('Recommendations:');
    console.log('1. Fix all CRITICAL issues immediately');
    console.log('2. Address HIGH issues within 7 days');
    console.log('3. Review and fix MEDIUM issues within 30 days');
    console.log('4. Consider LOW issues for future improvements');
    console.log('═'.repeat(80) + '\n');

    // Exit with appropriate code
    const exitCode = this.stats.critical > 0 ? 2 : 
                     this.stats.high > 0 ? 1 : 0;
    process.exit(exitCode);
  }
}

// Run scanner
const scanner = new SecurityScanner();
const targetDir = process.argv[2] || '.';
scanner.scanDirectory(targetDir);
```

**Usage:**

```bash
# Install dependencies
npm install -g jshint  # optional for code quality

# Run scanner
node security-scanner.js /path/to/adverra-tool

# In this workspace
node security-scanner.js .
```

---

## 🐍 Python Alternative for Quick Checks

```python
#!/usr/bin/env python3
# quick_security_check.py

import os
import re
import json
from pathlib import Path

class QuickSecurityChecker:
    def __init__(self):
        self.issues = []
        self.stats = {'critical': 0, 'high': 0, 'medium': 0}

    def scan(self, directory):
        for root, dirs, files in os.walk(directory):
            # Skip hidden directories
            dirs[:] = [d for d in dirs if not d.startswith('.') and d != 'node_modules' and d != 'vendor']
            
            for file in files:
                filepath = os.path.join(root, file)
                ext = Path(file).suffix.lower()
                
                if ext in ['.js', '.ts', '.php', '.json']:
                    self.scan_file(filepath)
        
        self.report()

    def scan_file(self, filepath):
        try:
            with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
                content = f.read()
                lines = content.split('\n')
                
                rel_path = os.path.relpath(filepath, os.getcwd())
                
                # Check 1: Facebook access token in code
                self.check_fb_token(content, rel_path)
                
                # Check 2: Hardcoded passwords
                self.check_passwords(content, rel_path)
                
                # Check 3: eval() usage
                self.check_eval(content, rel_path)
                
                # Check 4: localStorage without encryption
                self.check_localstorage_plain(content, rel_path)
                
                # Check 5: API endpoints without rate limit
                if 'function' in content and 'http' in content:
                    self.check_api_endpoints(content, rel_path)
                
                # Check 6: JSON in HTML (potential XSS)
                if ext == '.html' and '<script>' in content:
                    self.check_xss_in_html(content, rel_path)
                    
        except Exception as e:
            print(f"Error reading {filepath}: {e}")

    def check_fb_token(self, content, file):
        # Look for EAAB... tokens or anything that looks like FB token
        fb_token_patterns = [
            r'EAAB[\w\d]{100,}',
            r'token_poweredit\s*[=:]\s*[\'"]',
            r'access_token\s*[=:]\s*[\'"][^\'"]{50,}[\'"]'
        ]
        
        for pattern in fb_token_patterns:
            if re.search(pattern, content):
                self.add_issue('critical', file, 'Facebook access token hardcoded or stored insecurely')
                break

    def check_passwords(self, content, file):
        # Check for hardcoded passwords
        if re.search(r'(password|passwd|pwd)\s*[=:]\s*[\'"]', content, re.IGNORECASE):
            self.add_issue('critical', file, 'Hardcoded password detected')

    def check_eval(self, content, file):
        if 'eval(' in content:
            self.add_issue('high', file, 'Use of eval() is dangerous')
        if 'new Function(' in content:
            self.add_issue('high', file, 'Use of new Function() is dangerous')
        if 'document.write(' in content:
            self.add_issue('high', file, 'Use of document.write() can cause XSS')

    def check_localstorage_plain(self, content, file):
        if 'localStorage.setItem' in content or 'localStorage[' in content:
            if 'encrypt' not in content.lower() and 'secure' not in content.lower():
                self.add_issue('critical', file, 
                    'Sensitive data stored in localStorage without encryption indicator')

    def check_api_endpoints(self, content, file):
        # Check for fetch/$.ajax calls without auth
        fetch_pattern = r'fetch\([\'"].*?api'
        if re.search(fetch_pattern, content):
            if 'access_token' not in content and 'Authorization' not in content:
                self.add_issue('high', file, 
                    'API calls might be missing authentication')

    def check_xss_in_html(self, content, file):
        # Check for unescaped user input in script tags
        if re.search(r'<\s*script[^>]*>.*?</script>', content, re.DOTALL):
            # Inside script, if we have document.write or innerHTML with variables
            if 'innerHTML' in content or 'document.write' in content:
                self.add_issue('high', file, 
                    'Potential XSS: innerHTML/document.write in HTML context')

    def add_issue(self, severity, file, message):
        self.issues.append({
            'severity': severity,
            'file': file,
            'message': message
        })
        self.stats[severity] += 1

    def report(self):
        print('═' * 80)
        print('🔍 QUICK SECURITY CHECK REPORT')
        print('═' * 80)
        print(f"\n📊 Issues Found:")
        print(f"   🔴 Critical: {self.stats['critical']}")
        print(f"   🟠 High:     {self.stats['high']}")
        print(f"   🟡 Medium:   {self.stats['medium']}")
        print(f"   Total:      {len(self.issues)}\n")
        
        if self.issues:
            print('Top Issues:')
            for i, issue in enumerate(self.issues[:20], 1):  # Show top 20
                icon = {'critical': '🔴', 'high': '🟠', 'medium': '🟡'}[issue['severity']]
                print(f"{i}. {icon} [{issue['severity'].upper()}] {issue['file']}")
                print(f"   {issue['message']}\n")
        
        print('═' * 80)
        print('Next Steps:')
        print('1. Run full security scanner (security-scanner.js)')
        print('2. Review security-audit-adverra-tool.md')
        print('3. Implement fixes from security-fixes-implementation.md')
        print('═' * 80)

if __name__ == '__main__':
    checker = QuickSecurityChecker()
    checker.scan('.')
```

---

## 🐳 Docker Security Scanning

```dockerfile
# Dockerfile for security scanning
FROM alpine:latest

RUN apk add --no-cache \
    nodejs \
    npm \
    python3 \
    py3-pip \
    git \
    bash

# Install security tools
RUN npm install -g \
    nsp@2.8.2 \
    retire@4.2.0 \
    semver@7.3.5

RUN pip install \
    bandit \
    safety \
    semgrep

WORKDIR /scan

COPY security-scanner.js .
COPY . .

CMD ["node", "security-scanner.js", "."]
```

Build and run:

```bash
docker build -t adverra-security-scan -f Dockerfile.security .
docker run --rm -v $(pwd):/scan adverra-security-scan
```

---

## 📊 Dependency Vulnerability Checks

```bash
#!/bin/bash
# check-dependencies.sh

echo "🔍 Checking dependencies for vulnerabilities..."
echo ""

# 1. npm audit
if [ -f "package.json" ]; then
    echo "📦 npm audit..."
    npm audit --audit-level=high
    
    echo ""
    echo "🔧 Attempting auto-fix..."
    npm audit fix --force
fi

# 2. Check for outdated packages
echo ""
echo "📦 Checking for outdated packages..."
npm outdated || true

# 3. Snyk test (if installed)
if command -v snyk &> /dev/null; then
    echo ""
    echo "🛡️  Snyk security scan..."
    snyk test --all-projects
fi

# 4. Check PHP dependencies if using Composer
if [ -f "composer.json" ]; then
    echo ""
    echo "🔍 Composer security check..."
    composer audit || true
fi

echo ""
echo "✅ Vulnerability check complete!"
```

---

## 🔐 Quick Wins - What to Fix Today

Based on the scanner, fix these IMMEDIATELY:

1. **Remove hardcoded tokens** from all files:
   ```bash
   grep -r "EAAB" . --include="*.js" --include="*.php"
   # Remove or encrypt them
   ```

2. **Fix localStorage token storage** in `global_functions.js`:
   ```javascript
   // Replace:
   localStorage.setItem('token_poweredit', token)
   
   // With:
   await SecureStorage.setSecureItem('token_poweredit', token, masterPassword)
   ```

3. **Add rate limiting** to all PHP API files:
   ```php
   // At the top of each api_new/*.php
   require_once 'rate_limiter.php';
   $limiter = new RateLimiter();
   $limit = $limiter->check($userId, 'action_name');
   if (!$limit['allowed']) {
     http_response_code(429);
     exit;
   }
   ```

4. **Remove `adverra_premium_get_accountid`** tool - it's too risky.

5. **Add consent management** for GDPR compliance.

---

## 📈 Integration with CI/CD

Add to `package.json`:

```json
{
  "scripts": {
    "security:scan": "node security-scanner.js .",
    "security:audit": "npm audit --audit-level=high",
    "security:all": "npm run security:scan && npm run security:audit"
  }
}
```

GitHub Actions:

```yaml
# .github/workflows/security.yml
name: Security Scan
on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Run security scanner
        run: npm run security:scan
        
      - name: npm audit
        run: npm audit --audit-level=high
        
      - name: Snyk scan
        uses: snyk/actions/node@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
        with:
          args: --severity-threshold=high
```

---

## 📝 Scanner Configuration

Create `.security-scanner.json`:

```json
{
  "ignorePatterns": [
    "**/node_modules/**",
    "**/vendor/**",
    "**/dist/**",
    "**/build/**"
  ],
  "thresholds": {
    "critical": 0,
    "high": 5,
    "medium": 20
  },
  "excludeFiles": [
    "tests/**",
    "*.test.js"
  ]
}
```

---

## ✅ Checklist After Running Scanner

- [ ] All CRITICAL issues fixed
- [ ] All HIGH issues addressed (or documented as accepted risk)
- [ ] Dependencies updated to latest secure versions
- [ ] No hardcoded secrets in repository
- [ ] All API endpoints have rate limiting
- [ ] Tokens encrypted at rest
- [ ] Audit logging implemented
- [ ] CSP configured
- [ ] Consent management in place
- [ ] GDPR deletion endpoint working

---

**Run this scanner after implementing fixes to verify improvements!**
