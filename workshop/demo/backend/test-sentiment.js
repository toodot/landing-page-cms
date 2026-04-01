/**
 * Sentiment Analysis API Usage Example
 *
 * This script demonstrates how to use the sentiment analysis endpoint
 * with sample inbox messages.
 *
 * Usage:
 *   1. Ensure server is running: node server.js
 *   2. Run this script: node test-sentiment.js
 */

const fetch = require('node:fetch');
const fs = require('fs');
const path = require('path');

const API_BASE = 'http://localhost:3000';

// Sample inbox messages for testing
const sampleMessages = [
    "I absolutely love this product! It's amazing and works perfectly.",
    "This is the worst experience ever. I'm never buying from you again.",
    "The package arrived on time. It's okay, nothing special.",
    "Thank you so much for your excellent service!",
    "I'm disappointed with the quality. It broke after one use.",
    "Just another day, nothing exciting happened.",
    "The customer support was incredibly helpful and friendly.",
    "Waste of money. Do not recommend.",
    "It's fine, I guess. Not great but not terrible either.",
    "I'm thrilled with my purchase! Best decision ever."
];

// Load messages from mockData.json inbox if available
function loadInboxMessages(count = 5) {
    try {
        const dataPath = path.join(__dirname, 'mockData.json');
        if (fs.existsSync(dataPath)) {
            const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
            const inbox = data.inbox || [];
            // Extract text/content from inbox messages (assuming they have a message field)
            const messages = inbox
                .slice(0, count)
                .map(msg => msg.message || msg.text || msg.content || msg.subject || 'No content')
                .filter(text => text && text.length > 0);
            return messages;
        }
    } catch (error) {
        console.warn('Could not load inbox from mockData.json:', error.message);
    }
    return [];
}

async function analyzeSentiment(text) {
    try {
        const response = await fetch(`${API_BASE}/api_new/analyze_sentiment`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ text })
        });

        const result = await response.json();

        if (!response.ok) {
            return {
                text,
                error: result.message || 'Unknown error',
                status: response.status
            };
        }

        return {
            text,
            sentiment: result.sentiment,
            confidence: result.confidence,
            processed_at: result.processed_at,
            model: result.model_used
        };
    } catch (error) {
        return {
            text,
            error: error.message,
            status: 'network_error'
        };
    }
}

async function runTests() {
    console.log('='.repeat(80));
    console.log('Sentiment Analysis API Test');
    console.log('='.repeat(80));
    console.log();

    // Check API health first
    try {
        const healthRes = await fetch(`${API_BASE}/api_new/health`);
        const health = await healthRes.json();
        console.log(`Server status: ${health.status}`);
        console.log(`Uptime: ${Math.floor(health.uptime)} seconds`);
        console.log();
    } catch (error) {
        console.error('Cannot connect to server. Make sure it is running on', API_BASE);
        console.error('Error:', error.message);
        process.exit(1);
    }

    // Try to use real inbox messages if available
    const inboxMessages = loadInboxMessages(5);
    const messagesToTest = inboxMessages.length > 0 ? inboxMessages : sampleMessages;

    if (inboxMessages.length > 0) {
        console.log(`Testing with ${inboxMessages.length} inbox messages from mockData.json:`);
    } else {
        console.log('Using sample messages (no inbox data found):');
    }
    console.log();

    let passed = 0;
    let failed = 0;

    for (const message of messagesToTest) {
        const result = await analyzeSentiment(message);

        if (result.error) {
            console.log(`❌ FAILED: "${message.substring(0, 50)}${message.length > 50 ? '...' : ''}"`);
            console.log(`   Error: ${result.error}${result.status ? ` (${result.status})` : ''}`);
            failed++;
        } else {
            console.log(`✓ SUCCESS: "${message.substring(0, 50)}${message.length > 50 ? '...' : ''}"`);
            console.log(`   Sentiment: ${result.sentiment} (confidence: ${result.confidence})`);
            passed++;
        }
        console.log();
    }

    console.log('='.repeat(80));
    console.log(`Test Summary: ${passed} passed, ${failed} failed out of ${messagesToTest.length} total`);
    console.log('='.repeat(80));
}

// Run if called directly
if (require.main === module) {
    runTests().catch(console.error);
}

module.exports = { analyzeSentiment, sampleMessages };
