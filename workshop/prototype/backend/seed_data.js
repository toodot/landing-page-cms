/**
 * Seed Data Generator
 * Generates realistic test data for the Facebook automation database
 * Run: node seed_data.js
 */

const { faker } = require('@faker-js/faker');
const sqlite3 = require('sqlite3').verbose();
const { Client } = require('pg');

// Configuration
const config = {
    dev: {
        type: 'sqlite',
        dbPath: './backend.db'
    },
    prod: {
        type: 'postgresql',
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        database: process.env.DB_NAME || 'facebook_automation',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || ''
    }
};

// Default to SQLite for development
const env = process.env.NODE_ENV || 'dev';
const dbConfig = config[env];

async function generateSeedData() {
    console.log(`🚀 Starting seed data generation for ${env} environment...`);

    let db;
    
    try {
        // Connect to database
        if (dbConfig.type === 'sqlite') {
            db = new sqlite3.Database(dbConfig.dbPath);
            await new Promise((resolve, reject) => {
                db.serialize(() => {
                    // Enable foreign keys for SQLite
                    db.run('PRAGMA foreign_keys = ON', (err) => {
                        if (err) reject(err);
                        else resolve();
                    });
                });
            });
            console.log('✅ Connected to SQLite database');
        } else {
            db = new Client({
                host: dbConfig.host,
                port: dbConfig.port,
                database: dbConfig.database,
                user: dbConfig.user,
                password: dbConfig.password,
            });
            await db.connect();
            console.log('✅ Connected to PostgreSQL database');
        }

        // Generate data
        const userIds = await generateUsers(db, 1000);
        const pageIds = await generatePages(db, 50);
        const labelIds = await generateLabels(db, 100);
        await generateLabelUsers(db, userIds, labelIds);
        const postIds = await generatePosts(db, pageIds, 500);
        await generateComments(db, userIds, postIds, 5000);
        await generateFriends(db, userIds, 3000); // ~3 friends per user on average
        await generateGroups(db, 50);
        await generateAuditLogs(db, userIds, 500);

        console.log('✅ Seed data generation completed successfully!');
        console.log('📊 Summary:');
        console.log(`   - Users: ${userIds.length}`);
        console.log(`   - Pages: ${pageIds.length}`);
        console.log(`   - Labels: ${labelIds.length}`);
        console.log(`   - Label-User Mappings: ${userIdIds.length * 3} (approx)`);
        console.log(`   - Posts: ${postIds.length}`);
        console.log(`   - Comments: 5000`);
        console.log(`   - Friend Relationships: 3000`);
        console.log(`   - Groups: 50`);
        console.log(`   - Audit Logs: 500`);

    } catch (error) {
        console.error('❌ Error generating seed data:', error);
        throw error;
    } finally {
        if (db) {
            if (dbConfig.type === 'postgresql') {
                await db.end();
            } else {
                await new Promise(resolve => db.close(resolve));
            }
        }
    }
}

async function generateUsers(db, count) {
    console.log(`📝 Generating ${count} users...`);
    const ids = [];
    const insertSql = dbConfig.type === 'sqlite' 
        ? 'INSERT INTO users (facebook_user_id, token, permissions) VALUES (?, ?, ?)'
        : 'INSERT INTO users (facebook_user_id, token, permissions) VALUES ($1, $2, $3) RETURNING id';

    const stmt = db.prepare(insertSql);

    for (let i = 0; i < count; i++) {
        const facebookUserId = faker.string.uuid();
        const token = faker.string.alphanumeric(64);
        const permissions = JSON.stringify(['read', 'write', 'manage']);

        const row = [facebookUserId, token, permissions];

        if (dbConfig.type === 'sqlite') {
            stmt.run(row, function(err) {
                if (err) throw err;
                ids.push(this.lastID);
            });
        } else {
            const res = await db.query(insertSql, row);
            ids.push(res.rows[0].id);
        }

        if ((i + 1) % 100 === 0) {
            console.log(`   Progress: ${i + 1}/${count} users`);
        }
    }

    stmt.finalize();
    return ids;
}

async function generatePages(db, count) {
    console.log(`📝 Generating ${count} pages...`);
    const ids = [];
    const categories = ['Business', 'Personal', 'Public Figure', 'Community', 'Brand', 'Non Profit', 'Entertainment', 'Education'];
    const insertSql = dbConfig.type === 'sqlite'
        ? 'INSERT INTO pages (page_id, name, category) VALUES (?, ?, ?)'
        : 'INSERT INTO pages (page_id, name, category) VALUES ($1, $2, $3) RETURNING id';

    const stmt = db.prepare(insertSql);

    for (let i = 0; i < count; i++) {
        const pageId = faker.string.uuid();
        const name = faker.company.name() + ' Page';
        const category = faker.helpers.arrayElement(categories);

        const row = [pageId, name, category];

        if (dbConfig.type === 'sqlite') {
            stmt.run(row, function(err) {
                if (err) throw err;
                ids.push(this.lastID);
            });
        } else {
            const res = await db.query(insertSql, row);
            ids.push(res.rows[0].id);
        }

        if ((i + 1) % 10 === 0) {
            console.log(`   Progress: ${i + 1}/${count} pages`);
        }
    }

    stmt.finalize();
    return ids;
}

async function generateLabels(db, count) {
    console.log(`📝 Generating ${count} labels...`);
    const ids = [];
    const insertSql = dbConfig.type === 'sqlite'
        ? 'INSERT INTO labels (label_id, name) VALUES (?, ?)'
        : 'INSERT INTO labels (label_id, name) VALUES ($1, $2) RETURNING id';

    const stmt = db.prepare(insertSql);

    for (let i = 0; i < count; i++) {
        const labelId = faker.string.uuid();
        const name = faker.lorem.words(2);

        const row = [labelId, name];

        if (dbConfig.type === 'sqlite') {
            stmt.run(row, function(err) {
                if (err) throw err;
                ids.push(this.lastID);
            });
        } else {
            const res = await db.query(insertSql, row);
            ids.push(res.rows[0].id);
        }

        if ((i + 1) % 20 === 0) {
            console.log(`   Progress: ${i + 1}/${count} labels`);
        }
    }

    stmt.finalize();
    return ids;
}

async function generateLabelUsers(db, userIds, labelIds) {
    console.log(`📝 Generating label-user mappings...`);
    const insertSql = dbConfig.type === 'sqlite'
        ? 'INSERT INTO label_users (label_id, user_id) VALUES (?, ?)'
        : 'INSERT INTO label_users (label_id, user_id) VALUES ($1, $2)';

    const stmt = db.prepare(insertSql);
    let count = 0;

    // Assign 3 labels on average to each user
    for (const userId of userIds) {
        const numLabels = faker.number.int({ min: 1, max: 5 });
        const shuffledLabels = faker.helpers.shuffle(labelIds);
        
        for (let i = 0; i < numLabels && i < shuffledLabels.length; i++) {
            stmt.run([shuffledLabels[i], userId], (err) => {
                if (err) throw err;
            });
            count++;
        }

        if (count % 500 === 0) {
            console.log(`   Progress: ${count} label-user mappings`);
        }
    }

    stmt.finalize();
}

async function generatePosts(db, pageIds, count) {
    console.log(`📝 Generating ${count} posts...`);
    const ids = [];
    const insertSql = dbConfig.type === 'sqlite'
        ? 'INSERT INTO posts (post_id, page_id, message, created_time) VALUES (?, ?, ?, ?)'
        : 'INSERT INTO posts (post_id, page_id, message, created_time) VALUES ($1, $2, $3, $4) RETURNING id';

    const stmt = db.prepare(insertSql);

    for (let i = 0; i < count; i++) {
        const postId = faker.string.uuid();
        const pageId = faker.helpers.arrayElement(pageIds);
        const message = faker.lorem.paragraphs(faker.number.int({ min: 1, max: 3 }));
        const createdTime = faker.date.recent({ days: 365 });

        const row = [postId, pageId, message, createdTime.toISOString()];

        if (dbConfig.type === 'sqlite') {
            stmt.run(row, function(err) {
                if (err) throw err;
                ids.push(this.lastID);
            });
        } else {
            const res = await db.query(insertSql, row);
            ids.push(res.rows[0].id);
        }

        if ((i + 1) % 50 === 0) {
            console.log(`   Progress: ${i + 1}/${count} posts`);
        }
    }

    stmt.finalize();
    return ids;
}

async function generateComments(db, userIds, postIds, count) {
    console.log(`📝 Generating ${count} comments...`);
    const insertSql = dbConfig.type === 'sqlite'
        ? 'INSERT INTO comments (comment_id, post_id, account_id, message, created_time) VALUES (?, ?, ?, ?, ?)'
        : 'INSERT INTO comments (comment_id, post_id, account_id, message, created_time) VALUES ($1, $2, $3, $4, $5)';

    const stmt = db.prepare(insertSql);

    for (let i = 0; i < count; i++) {
        const commentId = faker.string.uuid();
        const postId = faker.helpers.arrayElement(postIds);
        const accountId = faker.helpers.arrayElement(userIds);
        const message = faker.lorem.sentences(faker.number.int({ min: 1, max: 4 }));
        const createdTime = faker.date.recent({ days: 30 });

        const row = [commentId, postId, accountId, message, createdTime.toISOString()];

        stmt.run(row, (err) => {
            if (err) throw err;
        });

        if ((i + 1) % 500 === 0) {
            console.log(`   Progress: ${i + 1}/${count} comments`);
        }
    }

    stmt.finalize();
}

async function generateFriends(db, userIds, count) {
    console.log(`📝 Generating ${count} friend relationships...`);
    const insertSql = dbConfig.type === 'sqlite'
        ? 'INSERT INTO friends (user_id, friend_id, added_time) VALUES (?, ?, ?)'
        : 'INSERT INTO friends (user_id, friend_id, added_time) VALUES ($1, $2, $3)';

    const stmt = db.prepare(insertSql);
    const pairs = new Set();

    while (pairs.size < count) {
        const user1 = faker.helpers.arrayElement(userIds);
        const user2 = faker.helpers.arrayElement(userIds);
        
        if (user1 === user2) continue;

        // Ensure user1 < user2 for the CHECK constraint
        const [minId, maxId] = [user1, user2].sort((a, b) => a - b);
        const key = `${minId}-${maxId}`;

        if (pairs.has(key)) continue;

        pairs.add(key);

        const addedTime = faker.date.recent({ days: 365 }).toISOString();
        stmt.run([minId, maxId, addedTime], (err) => {
            if (err) throw err;
        });
    }

    stmt.finalize();
}

async function generateGroups(db, count) {
    console.log(`📝 Generating ${count} groups...`);
    const ids = [];
    const insertSql = dbConfig.type === 'sqlite'
        ? 'INSERT INTO groups (group_id, name, member_count) VALUES (?, ?, ?)'
        : 'INSERT INTO groups (group_id, name, member_count) VALUES ($1, $2, $3) RETURNING id';

    const stmt = db.prepare(insertSql);

    for (let i = 0; i < count; i++) {
        const groupId = faker.string.uuid();
        const name = faker.company.name() + ' Community';
        const memberCount = faker.number.int({ min: 1, max: 1000 });

        const row = [groupId, name, memberCount];

        if (dbConfig.type === 'sqlite') {
            stmt.run(row, function(err) {
                if (err) throw err;
                ids.push(this.lastID);
            });
        } else {
            const res = await db.query(insertSql, row);
            ids.push(res.rows[0].id);
        }

        if ((i + 1) % 10 === 0) {
            console.log(`   Progress: ${i + 1}/${count} groups`);
        }
    }

    stmt.finalize();
    return ids;
}

async function generateAuditLogs(db, userIds, count) {
    console.log(`📝 Generating ${count} audit logs...`);
    const actions = ['CREATE_USER', 'UPDATE_USER', 'DELETE_USER', 'LOGIN', 'LOGOUT', 'CREATE_POST', 'DELETE_POST', 'ADD_COMMENT', 'ADD_FRIEND', 'REMOVE_FRIEND', 'JOIN_GROUP', 'LEAVE_GROUP'];
    const insertSql = dbConfig.type === 'sqlite'
        ? 'INSERT INTO audit_log (action, user_id, timestamp, details) VALUES (?, ?, ?, ?)'
        : 'INSERT INTO audit_log (action, user_id, timestamp, details) VALUES ($1, $2, $3, $4)';

    const stmt = db.prepare(insertSql);

    for (let i = 0; i < count; i++) {
        const action = faker.helpers.arrayElement(actions);
        const userId = faker.helpers.arrayElement(userIds);
        const timestamp = faker.date.recent({ days: 30 }).toISOString();
        const details = JSON.stringify({
            ip: faker.internet.ip(),
            userAgent: faker.internet.userAgent(),
            reason: faker.lorem.sentence()
        });

        const row = [action, userId, timestamp, details];

        stmt.run(row, (err) => {
            if (err) throw err;
        });

        if ((i + 1) % 100 === 0) {
            console.log(`   Progress: ${i + 1}/${count} audit logs`);
        }
    }

    stmt.finalize();
}

// Run the seed
generateSeedData().then(() => {
    console.log('✅ All seed data generated successfully!');
    process.exit(0);
}).catch((error) => {
    console.error('❌ Failed to generate seed data:', error);
    process.exit(1);
});
