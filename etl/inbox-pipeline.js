/**
 * Inbox ETL Pipeline
 * Extracts data from get_inbox API, transforms, and loads to CSV/PostgreSQL
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
require('dotenv').config();

// Configuration
const CONFIG = {
  api: {
    baseUrl: process.env.INBOX_API_URL || 'http://localhost:3000',
    endpoint: '/get_inbox',
    analyzeSentimentEndpoint: '/analyze_sentiment'
  },
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'inbox_db',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    table: process.env.DB_TABLE || 'inbox_messages'
  },
  output: {
    csvDir: path.join(__dirname, '..', 'exports'),
    csvFileName: `inbox_${new Date().toISOString().split('T')[0]}.csv`
  },
  cron: {
    enabled: process.env.CRON_ENABLED === 'true' || false,
    schedule: process.env.CRON_SCHEDULE || '0 * * * *'
  }
};

// Stats tracking
const stats = {
  rowsProcessed: 0,
  duplicatesRemoved: 0,
  errors: 0,
  sentimentAnalyzed: 0,
  phonesNormalized: 0,
  startTime: new Date(),
  endTime: null
};

/**
 * Normalize phone number to international format
 */
function normalizePhoneNumber(phone) {
  if (!phone) return phone;

  // Remove all non-digit characters
  let cleaned = phone.replace(/\D/g, '');

  // If starts with 0 (Thai number), convert to +66
  if (cleaned.startsWith('0') && cleaned.length === 10) {
    cleaned = '66' + cleaned.substring(1);
  }

  // If starts with 66, add +
  if (cleaned.startsWith('66') && cleaned.length === 11) {
    cleaned = '+' + cleaned;
  }

  // If already starts with +, keep it
  if (cleaned.startsWith('+')) {
    return cleaned;
  }

  // Return original if can't normalize
  return phone;
}

/**
 * Extract data from get_inbox API
 */
async function extractInboxData() {
  try {
    console.log(`[${new Date().toISOString()}] Extracting data from ${CONFIG.api.baseUrl}${CONFIG.api.endpoint}...`);

    const response = await axios.get(`${CONFIG.api.baseUrl}${CONFIG.api.endpoint}`, {
      timeout: 30000
    });

    if (!response.data || !Array.isArray(response.data)) {
      throw new Error('Invalid response format: expected array');
    }

    console.log(`[${new Date().toISOString()}] Extracted ${response.data.length} records`);
    return response.data;
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Extract error:`, error.message);
    stats.errors++;
    throw error;
  }
}

/**
 * Analyze sentiment for a single message
 */
async function analyzeSentiment(text) {
  try {
    const response = await axios.post(`${CONFIG.api.baseUrl}${CONFIG.api.analyzeSentimentEndpoint}`, {
      text: text
    }, {
      timeout: 10000
    });

    return response.data.sentiment || 'neutral';
  } catch (error) {
    console.warn(`[${new Date().toISOString()}] Sentiment analysis failed:`, error.message);
    return 'neutral'; // Default to neutral on error
  }
}

/**
 * Transform data: deduplicate, add sentiment, normalize phones
 */
async function transformData(records) {
  console.log(`[${new Date().toISOString()}] Transforming ${records.length} records...`);

  const seenSenderIds = new Set();
  const transformedRecords = [];

  // Process each record
  for (const record of records) {
    try {
      // Skip if sender_id already seen (deduplication)
      if (record.sender_id && seenSenderIds.has(record.sender_id)) {
        console.log(`[${new Date().toISOString()}] Duplicate sender_id: ${record.sender_id}`);
        stats.duplicatesRemoved++;
        continue;
      }

      if (record.sender_id) {
        seenSenderIds.add(record.sender_id);
      }

      const transformed = { ...record };

      // Normalize phone number if present
      if (record.phone || record.phone_number) {
        const phoneField = record.phone || record.phone_number;
        transformed.phone_normalized = normalizePhoneNumber(phoneField);
        if (record.phone) transformed.phone = transformed.phone_normalized;
        if (record.phone_number) transformed.phone_number = transformed.phone_normalized;
        stats.phonesNormalized++;
      }

      // Add sentiment analysis if text field exists
      const textField = record.text || record.message || record.content || record.body;
      if (textField) {
        transformed.sentiment = await analyzeSentiment(textField);
        stats.sentimentAnalyzed++;
      } else {
        transformed.sentiment = 'neutral';
      }

      // Add processing timestamp
      transformed.processed_at = new Date().toISOString();

      transformedRecords.push(transformed);
      stats.rowsProcessed++;

    } catch (error) {
      console.error(`[${new Date().toISOString()}] Transform error for record:`, error.message);
      stats.errors++;
    }
  }

  console.log(`[${new Date().toISOString()}] Transformed ${transformedRecords.length} records after deduplication`);
  return transformedRecords;
}

/**
 * Load data to CSV file
 */
async function loadToCSV(records) {
  try {
    const csvDir = CONFIG.output.csvDir;
    const csvPath = path.join(csvDir, CONFIG.output.csvFileName);

    // Ensure directory exists
    if (!fs.existsSync(csvDir)) {
      fs.mkdirSync(csvDir, { recursive: true });
    }

    // If file exists, append; otherwise create with headers
    const isExisting = fs.existsSync(csvPath);
    const fileStream = fs.createWriteStream(csvPath, { flags: isExisting ? 'a' : 'w' });

    // Write headers if new file
    if (!isExisting && records.length > 0) {
      const headers = Object.keys(records[0]);
      fileStream.write(headers.join(',') + '\n');
    }

    // Write records
    for (const record of records) {
      const values = Object.values(record).map(val => {
        if (val === null || val === undefined) return '';
        // Escape quotes and wrap in quotes if contains comma or quote
        const str = String(val);
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      });
      fileStream.write(values.join(',') + '\n');
    }

    fileStream.end();

    console.log(`[${new Date().toISOString()}] Loaded ${records.length} records to CSV: ${csvPath}`);
    return csvPath;
  } catch (error) {
    console.error(`[${new Date().toISOString()}] CSV load error:`, error.message);
    stats.errors++;
    throw error;
  }
}

/**
 * Load data to PostgreSQL
 */
async function loadToPostgreSQL(records) {
  try {
    const client = new Client(CONFIG.database);

    console.log(`[${new Date().toISOString()}] Connecting to PostgreSQL...`);
    await client.connect();

    // Create table if not exists (using first record to infer columns)
    if (records.length > 0) {
      const sampleRecord = records[0];
      const columns = Object.keys(sampleRecord);

      // Map JS types to PostgreSQL types
      const columnDefs = columns.map(col => {
        const val = sampleRecord[col];
        let pgType = 'TEXT';
        if (typeof val === 'number') pgType = 'NUMERIC';
        if (val instanceof Date) pgType = 'TIMESTAMP';
        return `\`${col}\` ${pgType}`;
      }).join(', ');

      const createTableSQL = `
        CREATE TABLE IF NOT EXISTS ${CONFIG.database.table} (
          id SERIAL PRIMARY KEY,
          ${columnDefs},
          created_at TIMESTAMP DEFAULT NOW()
        )
      `;

      await client.query(createTableSQL);
      console.log(`[${new Date().toISOString()}] Table ensured: ${CONFIG.database.table}`);
    }

    // Insert records
    if (records.length > 0) {
      const columns = Object.keys(records[0]);
      const placeholders = columns.map((_, i) => `$${i + 1}`).join(', ');
      const values = records.map(record =>
        columns.map(col => record[col] === undefined ? null : record[col])
      ).flat();

      const insertSQL = `
        INSERT INTO ${CONFIG.database.table} (${columns.join(', ')})
        VALUES (${placeholders})
      `;

      await client.query(insertSQL, values);
      console.log(`[${new Date().toISOString()}] Inserted ${records.length} records to PostgreSQL`);
    }

    await client.end();
    return true;
  } catch (error) {
    console.error(`[${new Date().toISOString()}] PostgreSQL load error:`, error.message);
    stats.errors++;
    throw error;
  }
}

/**
 * Log statistics
 */
function logStats() {
  stats.endTime = new Date();
  const duration = (stats.endTime - stats.startTime) / 1000;

  console.log('\n' + '='.repeat(60));
  console.log(`ETL Pipeline Statistics`);
  console.log('='.repeat(60));
  console.log(`Start Time: ${stats.startTime.toISOString()}`);
  console.log(`End Time: ${stats.endTime.toISOString()}`);
  console.log(`Duration: ${duration.toFixed(2)} seconds`);
  console.log(`Rows Processed: ${stats.rowsProcessed}`);
  console.log(`Duplicates Removed: ${stats.duplicatesRemoved}`);
  console.log(`Phones Normalized: ${stats.phonesNormalized}`);
  console.log(`Sentiment Analyzed: ${stats.sentimentAnalyzed}`);
  console.log(`Errors: ${stats.errors}`);
  console.log('='.repeat(60) + '\n');

  // Write stats to file
  const statsFile = path.join(__dirname, '..', 'exports', 'stats.json');
  fs.writeFileSync(statsFile, JSON.stringify({
    ...stats,
    startTime: stats.startTime.toISOString(),
    endTime: stats.endTime.toISOString(),
    duration
  }, null, 2));
}

/**
 * Main ETL Pipeline
 */
async function runPipeline() {
  console.log('\n' + '='.repeat(60));
  console.log(`Inbox ETL Pipeline Started - ${new Date().toISOString()}`);
  console.log('='.repeat(60));

  try {
    // EXTRACT
    const rawData = await extractInboxData();

    if (!rawData || rawData.length === 0) {
      console.log(`[${new Date().toISOString()}] No data to process. Exiting.`);
      logStats();
      return;
    }

    // TRANSFORM
    const transformedData = await transformData(rawData);

    if (transformedData.length === 0) {
      console.log(`[${new Date().toISOString()}] No valid records after transformation. Exiting.`);
      logStats();
      return;
    }

    // LOAD - CSV
    const csvPath = await loadToCSV(transformedData);
    console.log(`CSV saved to: ${csvPath}`);

    // LOAD - PostgreSQL (if configured)
    if (process.env.ENABLE_POSTGRES === 'true') {
      await loadToPostgreSQL(transformedData);
    } else {
      console.log(`[${new Date().toISOString()}] PostgreSQL loading disabled (set ENABLE_POSTGRES=true to enable)`);
    }

    logStats();

  } catch (error) {
    console.error(`[${new Date().toISOString()}] Pipeline failed:`, error);
    stats.errors++;
    logStats();
    process.exit(1);
  }
}

/**
 * Scheduler - run with node-cron
 */
function startScheduler() {
  if (!CONFIG.cron.enabled) {
    console.log(`[${new Date().toISOString()}] Scheduler disabled. Run manually with 'npm start'`);
    return;
  }

  const cron = require('node-cron');
  console.log(`[${new Date().toISOString()}] Starting scheduler (${CONFIG.cron.schedule})...`);

  cron.schedule(CONFIG.cron.schedule, () => {
    runPipeline().catch(console.error);
  });

  console.log(`[${new Date().toISOString()}] Scheduler started. Next run: ${cron.getDates().next.toISOString()}`);
}

// Entry point
if (require.main === module) {
  // Check if scheduler should start
  if (process.env.CRON_ENABLED === 'true') {
    startScheduler();
  } else {
    runPipeline();
  }
}

module.exports = { runPipeline, normalizePhoneNumber, transformData };
