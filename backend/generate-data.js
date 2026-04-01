#!/usr/bin/env node
/**
 * Generates mock data for inbox, comments, and feed with 1000+ entries
 */

const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, 'mockData.json');

// Load existing data
let data = {};
if (fs.existsSync(dataPath)) {
    const raw = fs.readFileSync(dataPath, 'utf8');
    data = JSON.parse(raw);
}

// Ensure arrays exist
data.inbox = data.inbox || [];
data.comments = data.comments || [];
data.feed = data.feed || [];

const generateInboxEntry = (i) => {
    const genders = ['male', 'female', 'other'];
    const folders = ['inbox', 'page_done'];
    const starOptions = [true, false];
    const unreplyReasons = ['', ' temporarily unavailable', 'blocked', 'deleted account', 'privacy settings'];
    const tags = [['VIP'], ['Potential'], ['Follow-up'], [], ['Urgent']];
    const lastSenders = ['user', 'page'];
    
    return {
        account_id: `fb_${1000000 + i}`,
        account_name: `User ${i}`,
        gender: genders[i % genders.length],
        page_response_time: new Date(Date.now() - Math.random() * 10000000000).toISOString(),
        latest_message_time: new Date(Date.now() - Math.random() * 10000000000).toISOString(),
        page_read_time: new Date(Date.now() - Math.random() * 10000000000).toISOString(),
        last_sender: lastSenders[i % lastSenders.length],
        starred: starOptions[i % starOptions.length],
        folder: folders[i % folders.length],
        unreply_reason: unreplyReasons[i % unreplyReasons.length],
        unread_count: Math.floor(Math.random() * 10),
        latest_message: `This is sample message number ${i}`,
        tags: tags[i % tags.length]
    };
};

const generateCommentEntry = (i) => {
    const genders = ['male', 'female', 'other'];
    return {
        comment_id: `cmt_${1000000 + i}`,
        account_id: `fb_${2000000 + i}`,
        account_name: `Commenter ${i}`,
        gender: genders[i % genders.length],
        comment_time: new Date(Date.now() - Math.random() * 10000000000).toISOString(),
        reply_count: Math.floor(Math.random() * 50),
        reaction_count: Math.floor(Math.random() * 500),
        comment_message: `This is comment content ${i}`
    };
};

const generateFeedEntry = (i) => {
    const genders = ['male', 'female', 'other'];
    return {
        post_id: `post_${1000000 + i}`,
        account_id: `fb_${3000000 + i}`,
        account_name: `Post Author ${i}`,
        gender: genders[i % genders.length],
        post_time: new Date(Date.now() - Math.random() * 10000000000).toISOString(),
        like_count: Math.floor(Math.random() * 1000),
        comment_count: Math.floor(Math.random() * 200),
        share_count: Math.floor(Math.random() * 100),
        post_content: `Feed post content number ${i}`
    };
};

const targetCount = 1000;

// Generate inbox entries
if (data.inbox.length < targetCount) {
    const need = targetCount - data.inbox.length;
    for (let i = 0; i < need; i++) {
        data.inbox.push(generateInboxEntry(data.inbox.length));
    }
    console.log(`Generated ${need} inbox entries (total: ${data.inbox.length})`);
} else {
    console.log(`Inbox already has ${data.inbox.length} entries`);
}

// Generate comments entries
if (data.comments.length < targetCount) {
    const need = targetCount - data.comments.length;
    for (let i = 0; i < need; i++) {
        data.comments.push(generateCommentEntry(data.comments.length));
    }
    console.log(`Generated ${need} comments entries (total: ${data.comments.length})`);
} else {
    console.log(`Comments already has ${data.comments.length} entries`);
}

// Generate feed entries
if (data.feed.length < targetCount) {
    const need = targetCount - data.feed.length;
    for (let i = 0; i < need; i++) {
        data.feed.push(generateFeedEntry(data.feed.length));
    }
    console.log(`Generated ${need} feed entries (total: ${data.feed.length})`);
} else {
    console.log(`Feed already has ${data.feed.length} entries`);
}

// Write back
fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
console.log('Mock data updated successfully.');
