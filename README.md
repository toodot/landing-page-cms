# 🔧 AdFaceBook (Adverra Tool) - Facebook Automation Suite

[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](https://github.com/your-org/adfacebook)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D18.x-brightgreen.svg)](https://nodejs.org)
[![Security](https://img.shields.io/badge/security-critical-red.svg)](SECURITY.md)

**AdFaceBook** (also known as Adverra Tool) is a comprehensive Facebook automation platform featuring a Chrome extension (Manifest V3) and a robust backend API. It provides 25+ tools for managing Facebook pages, groups, and user interactions, along with sentiment analysis capabilities.

---

## ⚡ Features

### 🚀 Facebook Automation Tools (19 Premium)

| Category | Tools | Description |
|----------|-------|-------------|
| **Broadcast & Messaging** | 1 | Send mass messages to labeled contacts in Page Inbox |
| **Inbox Management** | 1 | Extract and manage customer messages from Page Inbox |
| **Engagement** | 2 | Auto-comment on posts, boost posts, share to groups |
| **Scraping & Lead Gen** | 7 | Extract comments, shares, friends, group members, phone/email from comments |
| **Networking** | 2 | Add friends, manage friend requests |
| **Moderation** | 3 | Delete posts from groups, pages, and personal profile |
| **Search & Discovery** | 2 | Find pages and groups by keyword |
| **Lookup** | 1 | Get account details from User ID |

### 🆓 Free Utilities (6 Tools)

- Extract Facebook ID from any URL
- Bulk cancel/accept friend requests
- Split data and remove duplicates
- Spintax generator for message variations

### 📊 Additional Features

- **Sentiment Analysis API** - Classify text sentiment using OpenRouter's LLMs
- **Modular Architecture** - Clean separation of concerns (Domain-Driven Design)
- **Multi-Stage Storage** - JSON → SQLite → PostgreSQL migration path
- **Rate Limiting** - Built-in protection against abuse
- **Audit Logging** - Track all system activities (when configured)

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Chrome Extension (Manifest V3)          │
├─────────────────────────────────────────────────────────────┤
│  • React UI (Vite)                                         │
│  • Zustand state management                                │
│  • Tool scripts (public/adverra_script/*.js)              │
│  • Global utilities (global_functions.js)                  │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                Backend API (Node.js + Express)             │
├─────────────────────────────────────────────────────────────┤
│  • RESTful endpoints (/api_new/*)                         │
│  • Authentication & token management                      │
│  • Rate limiting & CORS                                   │
│  • Database abstraction (JSON/SQLite/PostgreSQL)          │
│  • Sentiment analysis (OpenRouter integration)            │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    Data Storage                            │
├─────────────────────────────────────────────────────────────┤
│  Phase 1: JSON Files (mockData.json)                      │
│  Phase 2: SQLite (development)                            │
│  Phase 3: PostgreSQL (production)                         │
└─────────────────────────────────────────────────────────────┘
```

**Key Design Decisions:**
- **Modular Monolith** - Clear domain boundaries without microservice complexity (see [docs/adr/001-modular-monolith.md](docs/adr/001-modular-monolith.md))
- **URL Path Versioning** - `/api/v1/`, `/api/v2/` pattern (see [docs/adr/002-api-versioning.md](docs/adr/002-api-versioning.md))
- **Storage Evolution** - Seamless migration from JSON → SQLite → PostgreSQL (see [docs/adr/003-data-storage-evolution.md](docs/adr/003-data-storage-evolution.md))
- **Zustand State Management** - Lightweight, TypeScript-friendly frontend state (see [docs/adr/004-state-management.md](docs/adr/004-state-management.md))

---

## 📦 Installation

### Prerequisites

- **Node.js** 18.x or higher (tested on 24.x)
- **npm** or **yarn**
- **Git**
- **Chrome** or **Chromium** browser
- (Optional) **PHP 8.0+** if using legacy PHP endpoints

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/adfacebook.git
   cd adfacebook
   ```

2. **Install dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Configure environment**
   ```bash
   # Copy environment template
   cp .env.example .env

   # Edit .env with your settings:
   # - OPENROUTER_API_KEY (for sentiment analysis)
   # - APP_URL (your domain)
   # - Database configuration (if using SQLite/PostgreSQL)
   ```

4. **Initialize database**
   
   **For development (SQLite - recommended for first run):**
   ```bash
   # The schema.sql will be auto-executed on first connection
   node -e "require('./db').connect().then(()=>console.log('Database ready')).catch(console.error)"
   ```

   **For production (PostgreSQL):**
   ```bash
   export NODE_ENV=prod
   export DB_HOST=localhost
   export DB_PORT=5432
   export DB_NAME=facebook_automation
   export DB_USER=postgres
   export DB_PASSWORD=your_password

   # Run schema
   psql -U postgres -d facebook_automation -f schema.sql
   ```

5. **Seed sample data** (optional, for testing)
   ```bash
   npm run seed
   ```

6. **Start the server**
   ```bash
   npm start
   # Server runs on http://localhost:3000 by default
   ```

   For production with PM2:
   ```bash
   npm install -g pm2
   pm2 start server.js --name adfacebook-api
   pm2 save
   pm2 startup
   ```

7. **Test the API**
   ```bash
   # Health check
   curl http://localhost:3000/api/health

   # Sentiment analysis test
   curl -X POST http://localhost:3000/api_new/analyze_sentiment \
     -H "Content-Type: application/json" \
     -d '{"text":"I love this product!"}'

   # Node test script
   node test-endpoints.js
   ```

### Chrome Extension Setup

1. **Build the extension** (if developing)
   ```bash
   # From project root (if Vite config exists)
   npm run build
   ```

2. **Load in Chrome**
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable **Developer mode** (toggle in top right)
   - Click **Load unpacked**
   - Select the `dist/` or `public/` folder containing `manifest.json`
   - Extension icon appears in toolbar

3. **Configure extension**
   - Click the extension icon → Options
   - Enter API URL: `http://localhost:3000` (or your production URL)
   - Save settings

4. **Authentication**
   - Log into Facebook in your Chrome browser
   - The extension will detect Facebook cookies and obtain token automatically
   - Alternatively, use the token generation page in the extension

---

## 🚦 Quick Start

### Using the Extension

1. **Open the extension** - Click the toolbar icon
2. **Navigate to Tools** - Select "Facebook Tools" or "Free Tools"
3. **Choose a tool** - Click on any tool card to open its interface
4. **Enter required data** - Follow the tool's instructions (most tools require page IDs, post URLs, or user IDs)
5. **Configure delays** - Set appropriate delays to avoid rate limiting (Facebook may flag accounts for too many rapid actions)
6. **Start automation** - Click the start button and monitor progress

### Essential First Tools

- **Setup Token** - If auto-detection fails, use this to manually get access token
- **Get Page ID** - Convert Facebook page URL to numeric ID (required for many tools)
- **Get Post ID** - Same for posts
- **Test Connection** - Verify your token is working

### API Usage Example

```javascript
// Analyze sentiment of customer messages
const response = await fetch('http://localhost:3000/api_new/analyze_sentiment', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ text: 'Your product is amazing!' })
});

const result = await response.json();
console.log(`Sentiment: ${result.sentiment} (${result.confidence * 100}%)`);
// Output: Sentiment: positive (87%)
```

---

## 🔒 Security Notice

> **⚠️ WARNING: This tool automates actions on Facebook and handles sensitive data. Use responsibly and comply with Facebook's Terms of Service.**

### Risks & Considerations

1. **Account Suspension** - Facebook's automation detection can lead to temporary or permanent bans. Use with burner/test accounts first.
2. **Data Privacy** - Some tools scrape personal data (emails, phone numbers). Ensure you have legal basis to collect and store this data (GDPR, CCPA, PDPA compliance required).
3. **Token Security** - Access tokens are stored in browser localStorage. Any script on extension pages can read them. Consider using profile-specific tokens and rotating regularly.
4. **Rate Limiting** - While the tool includes delays, Facebook's limits are strict. Recommended: no more than 20 friend requests/day, 50 comments/hour, 5 messages/minute per account.
5. **PII Storage** - Scraped data is stored in IndexedDB without encryption. Anyone with access to your computer can read it. Enable disk encryption and use OS user accounts.

### Security Features

- **Token isolation** - Each user's token stored separately (multi-user support)
- **Rate limiting** - API endpoints protected by Redis-based rate limiting (when configured)
- **CORS configuration** - Restrict origins in production
- **Audit logging** - All actions can be logged to database (enable `audit_logs` table)

### Best Practices

- ✅ Use separate Facebook accounts for testing
- ✅ Start with small delays and increase if needed
- ✅ Never share your access tokens
- ✅ Clear IndexedDB data regularly
- ✅ Keep extension updated
- ✅ Review tool scripts before running (they execute with your token privileges)
- ❌ Don't automate personal accounts you care about
- ❌ Don't scrape data without consent
- ❌ Don't use for spam or harassment

For detailed security analysis, see [security-audit-adverra-tool.md](security-audit-adverra-tool.md).

---

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| [ADVERRA_TOOLS_DOCS.md](ADVERRA_TOOLS_DOCS.md) | Comprehensive user guide (Thai) with UI walkthroughs and detailed tool explanations |
| [ADVERRA_TOOLS_REFERENCE.md](ADVERRA_TOOLS_REFERENCE.md) | Technical reference: API endpoints, code snippets, algorithms |
| [backend/SENTIMENT_API.md](backend/SENTIMENT_API.md) | Sentiment Analysis API documentation |
| [backend/README_DB.md](backend/README_DB.md) | Database setup, migrations, and usage |
| [docs/adr/](docs/adr/) | Architecture Decision Records (ADRs) |
| [security-audit-adverra-tool.md](security-audit-adverra-tool.md) | Full security audit (OWASP Top 10, GDPR compliance) |
| [SECURITY-QUICK-REFERENCE.md](SECURITY-QUICK-REFERENCE.md) | Quick security checklist and fix priorities |
| [incident-response-plan.md](incident-response-plan.md) | Security incident response procedures |
| [IMPLEMENTATION_REPORT.md](IMPLEMENTATION_REPORT.md) | Backend API implementation details |

---

## 🛠️ Development

### Project Structure

```
.
├── backend/                 # Node.js API server
│   ├── server.js           # Main Express server
│   ├── db.js               # Database connection (SQLite/PostgreSQL)
│   ├── schema.sql          # Database schema
│   ├── mockData.json       # Sample data for development
│   ├── api_new/            # PHP endpoints (legacy/alternative)
│   ├── test-endpoints.js   # API test suite
│   └── SENTIMENT_API.md    # Sentiment API docs
├── public/                  # Extension frontend assets
│   └── scripts/            # Tool scripts (loaded by extension)
├── docs/                    # Documentation
│   ├── adr/                # Architecture Decision Records
│   └── ...
├── ADVERRA_TOOLS_DOCS.md   # Main user manual (Thai)
├── ADVERRA_TOOLS_REFERENCE.md  # Technical reference
├── security-audit-adverra-tool.md  # Security audit
└── package.json            # Root package (ETL pipeline)
```

### Development Workflow

1. **Backend changes** - Edit `backend/server.js`, run `npm run dev` (add nodemon if needed)
2. **Tool scripts** - Add/modify files in `public/adverra_script/`
3. **Database schema** - Update `backend/schema.sql` and run migration
4. **Documentation** - Update relevant `.md` files and run `docs/` validation if exists

### Testing

```bash
# Backend API tests
cd backend
node test-endpoints.js

# Sentiment API test
node test-sentiment.js

# Database tests (if exists)
npm run test:db
```

### Linting & Formatting

(Configure Prettier/ESLint as needed)

---

## 📄 License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

```
MIT License

Copyright (c) 2026 Adverra Team

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

[... standard MIT text ...]
```

---

## ⚠️ Disclaimer

This software is provided for educational and research purposes. The authors are not responsible for any misuse, including but not limited to:

- Facebook account suspensions or bans
- Violations of privacy laws (GDPR, CCPA, PDPA, etc.)
- Spam or harassment conducted via this tool
- Data breaches or unauthorized access to personal information

Users are solely responsible for ensuring their use complies with:
- Facebook's Terms of Service and Community Standards
- All applicable local, national, and international laws
- Data protection regulations in their jurisdiction

By using this software, you agree to indemnify the authors against any claims arising from your use.

---

## 🤝 Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) (to be created) for guidelines.

**Development areas needing help:**
- Security hardening (see security audit)
- End-to-end testing
- Microphone performance optimization
- Internationalization (currently Thai UI only)
- Documentation improvements

---

## 📞 Support

- **Issues**: https://github.com/your-org/adfacebook/issues
- **Email**: support@adverraorder.com
- **Security**: security@adverraorder.com (see [security policy](SECURITY.md))

---

## 📈 Roadmap

- [ ] Full TypeScript migration
- [ ] Multi-language support (English, Thai, Vietnamese)
- [ ] Cloud deployment templates (AWS, GCP, Azure)
- [ ] Official Chrome Web Store publication
- [ ] Mobile companion app (React Native)
- [ ] Advanced analytics dashboard
- [ ] Integration with CRM systems
- [ ] Webhook notifications for automation events

---

**Built with ❤️ (and lots of coffee) by the Adverra Team**
