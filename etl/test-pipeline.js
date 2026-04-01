/**
 * Test script for Inbox ETL Pipeline
 * This script simulates the API and runs the pipeline with sample data
 */

const { runPipeline, transformData } = require('./inbox-pipeline');
const fs = require('fs');
const path = require('path');

// Sample inbox data for testing
const SAMPLE_INBOX_DATA = [
  {
    sender_id: 'user_001',
    phone: '0812345678',
    text: 'I love this product! It works perfectly.',
    email: 'user1@example.com',
    received_at: '2025-03-27T08:00:00Z'
  },
  {
    sender_id: 'user_002',
    phone: '+66876543210',
    text: 'This is terrible. Worst experience ever.',
    email: 'user2@example.com',
    received_at: '2025-03-27T08:15:00Z'
  },
  {
    sender_id: 'user_003',
    phone: '0912345678',
    text: 'It\'s okay, not great but not bad either.',
    email: 'user3@example.com',
    received_at: '2025-03-27T08:30:00Z'
  },
  {
    sender_id: 'user_001', // Duplicate sender_id
    phone: '0812345678',
    text: 'Another message from same user',
    email: 'user1@example.com',
    received_at: '2025-03-27T08:45:00Z'
  },
  {
    sender_id: 'user_004',
    phone: '02-123-456', // Local number with dashes
    text: 'Thank you for your help!',
    email: 'user4@example.com',
    received_at: '2025-03-27T09:00:00Z'
  },
  {
    sender_id: 'user_005',
    phone: '6621234567', // Bangkok landline-like
    text: 'I need support with my order.',
    email: 'user5@example.com',
    received_at: '2025-03-27T09:15:00Z'
  },
  {
    sender_id: 'user_006',
    phone: null,
    text: 'No phone number provided but still a message',
    email: 'user6@example.com',
    received_at: '2025-03-27T09:30:00Z'
  }
];

async function runTestWithMockData() {
  console.log('\n' + '='.repeat(60));
  console.log('Running ETL Pipeline with Sample Data');
  console.log('='.repeat(60) + '\n');

  // Override the extract function to use sample data directly
  console.log('Step 1: Using sample data instead of API...');
  const rawData = SAMPLE_INBOX_DATA;
  console.log(`Loaded ${rawData.length} sample records`);

  // Step 2: Transform
  console.log('\nStep 2: Transforming data...');
  const transformedData = await transformData(rawData);

  // Show results
  console.log('\n' + '-'.repeat(60));
  console.log('Transformation Results:');
  console.log('-'.repeat(60));
  console.log(`Total records processed: ${rawData.length}`);
  console.log(`After deduplication: ${transformedData.length}`);
  console.log(`Duplicates removed: ${rawData.length - transformedData.length}`);
  console.log(`Sentiment analysis applied: ${transformedData.filter(r => r.sentiment).length}`);
  console.log(`Phone numbers normalized: ${transformedData.filter(r => r.phone_normalized).length}`);

  console.log('\nTransformed Records:');
  transformedData.forEach((record, idx) => {
    console.log(`\n[Record ${idx + 1}]`);
    console.log(`  Sender ID: ${record.sender_id}`);
    console.log(`  Phone: ${record.phone || record.phone_number || 'N/A'} -> ${record.phone_normalized || 'N/A'}`);
    console.log(`  Sentiment: ${record.sentiment}`);
    console.log(`  Text: ${record.text ? record.text.substring(0, 50) + '...' : 'N/A'}`);
  });

  // Save to CSV
  const csvDir = path.join(__dirname, '..', 'exports');
  if (!fs.existsSync(csvDir)) {
    fs.mkdirSync(csvDir, { recursive: true });
  }

  const csvPath = path.join(csvDir, `inbox_sample_${new Date().toISOString().split('T')[0]}.csv`);

  const fileStream = fs.createWriteStream(csvPath);
  const headers = Object.keys(transformedData[0]);
  fileStream.write(headers.join(',') + '\n');

  for (const record of transformedData) {
    const values = headers.map(header => {
      const val = record[header];
      if (val === null || val === undefined) return '';
      const str = String(val);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    });
    fileStream.write(values.join(',') + '\n');
  }

  fileStream.end();

  console.log('\n' + '-'.repeat(60));
  console.log(`Sample CSV saved to: ${csvPath}`);

  // Show CSV content
  console.log('\nCSV Content Preview:');
  const csvContent = fs.readFileSync(csvPath, 'utf8');
  console.log(csvContent.substring(0, 1000) + (csvContent.length > 1000 ? '\n...' : ''));

  console.log('\n' + '='.repeat(60));
  console.log('Test completed successfully!');
  console.log('='.repeat(60));

  return { csvPath, recordCount: transformedData.length };
}

// Run test
if (require.main === module) {
  runTestWithMockData().catch(console.error);
}

module.exports = { runTestWithMockData, SAMPLE_INBOX_DATA };
