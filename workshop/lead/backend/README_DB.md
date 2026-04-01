# Facebook Automation Database Setup

This directory contains the database schema, migrations, seed data generator, and connection module for the Facebook Automation system.

## Files

- **schema.sql** - Complete database schema with tables, indexes, and triggers
- **migrations/v1__init.sql** - Initial migration (same as schema.sql)
- **seed_data.js** - Generates test data (1000 users, 50 pages, 500 posts, 5000 comments, etc.)
- **db.js** - Database connection module supporting SQLite (dev) and PostgreSQL (prod)
- **package.json** - Node.js dependencies

## Quick Start

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Initialize Database

#### For Development (SQLite)
```bash
# Connect and create schema
node -e "require('./db').connect().then(() => require('fs').readFileSync('./schema.sql','utf8').split(';').forEach(sql=>sql.trim()&&require('./db').run(sql))).finally(()=>require('./db').close())"
```

Or manually copy schema.sql contents to your SQLite database.

#### For Production (PostgreSQL)
Set environment variables:
```bash
export NODE_ENV=prod
export DB_HOST=localhost
export DB_PORT=5432
export DB_NAME=facebook_automation
export DB_USER=postgres
export DB_PASSWORD=your_password
```

Then run the schema:
```bash
node -e "require('./db').connect().then(() => require('fs').readFileSync('./schema.sql','utf8').split(';').forEach(sql=>sql.trim()&&require('./db').run(sql))).finally(()=>require('./db').close())"
```

### 3. Seed Test Data (Optional)

```bash
npm run seed
```

For PostgreSQL, make sure to set NODE_ENV=prod environment variable first.

## Usage in Your Code

```javascript
const db = require('./db');

// Connect to database
await db.connect(); // Uses SQLite by default, or set NODE_ENV=prod for PostgreSQL

// Query data
const users = await db.query('SELECT * FROM users WHERE id = ?', [userId]);

// Insert data
const result = await db.run('INSERT INTO users (facebook_user_id, token) VALUES (?, ?)', ['fb_123', 'token_abc']);
console.log('New user ID:', result.lastID);

// Transaction
await db.transaction([
    { sql: 'INSERT INTO posts (page_id, message) VALUES (?, ?)', params: [1, 'Hello'] },
    { sql: 'INSERT INTO comments (post_id, account_id, message) VALUES (?, ?, ?)', params: [result.lastID, 2, 'Nice!'] }
]);

// Close connection
await db.close();
```

## Database Schema

### Tables
- **users** - Facebook users with authentication tokens
- **pages** - Facebook pages
- **labels** - Labels for organizing users
- **label_users** - Many-to-many relationship between labels and users
- **posts** - Posts on pages
- **comments** - Comments on posts
- **friends** - Friendships between users
- **groups** - Facebook groups
- **audit_log** - System activity logging

All tables include automatic timestamp tracking (created_at, updated_at).

## Notes

- The existing mockData.json is kept as a fallback for systems not yet migrated to SQL
- SQLite is used for development; PostgreSQL for production
- Foreign key constraints are enabled automatically
- Automatic timestamp updates via triggers

## Migration Strategy

1. Keep schema.sql as the source of truth
2. New migrations can be added in migrations/ folder with sequential naming (v2__description.sql, etc.)
3. Run migrations using a migration runner or manually apply them
