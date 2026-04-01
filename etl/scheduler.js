/**
 * Scheduler for Inbox ETL Pipeline
 * Runs the pipeline on a schedule using node-cron
 */

const cron = require('node-cron');
const { runPipeline } = require('./inbox-pipeline');

const SCHEDULE = process.env.CRON_SCHEDULE || '0 * * * *'; // Hourly by default

console.log('\n' + '='.repeat(60));
console.log('Inbox ETL Pipeline Scheduler');
console.log('='.repeat(60));
console.log(`Schedule: ${SCHEDULE}`);
console.log('='.repeat(60));

// Start the cron job
const job = cron.schedule(SCHEDULE, async () => {
  console.log(`\n[${new Date().toISOString()}] Scheduled pipeline execution triggered`);
  await runPipeline().catch(error => {
    console.error(`[${new Date().toISOString()}] Scheduled execution failed:`, error);
  });
}, {
  scheduled: true
});

console.log(`[${new Date().toISOString()}] Scheduler started`);
console.log('Next run:', job.nextDates().toISOString());

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log(`\n[${new Date().toISOString()}] Shutting down scheduler...`);
  job.stop();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log(`\n[${new Date().toISOString()}] Received SIGTERM, stopping scheduler...`);
  job.stop();
  process.exit(0);
});

console.log('\nScheduler is running. Press Ctrl+C to stop.\n');
