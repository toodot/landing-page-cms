# Inbox ETL Pipeline

ETL pipeline for processing inbox data with deduplication, sentiment analysis, and phone normalization.

## Features

- **Extract**: Fetches data from `get_inbox` API
- **Transform**:
  - Deduplicate by `sender_id`
  - Add sentiment analysis via `/analyze_sentiment` endpoint
  - Normalize phone numbers to international format (+66 for Thai numbers)
- **Load**: Exports to CSV (default) and optionally PostgreSQL
- **Schedule**: Run hourly via node-cron
- **Stats**: Logs detailed statistics with each run

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

```bash
cp etl/.env.example etl/.env
```

Edit `etl/.env` with your settings:

```env
# Inbox API URL
INBOX_API_URL=http://localhost:3000

# Enable PostgreSQL (optional)
ENABLE_POSTGRES=false
DB_HOST=localhost
DB_PORT=5432
DB_NAME=inbox_db
DB_USER=postgres
DB_PASSWORD=your_password
DB_TABLE=inbox_messages

# Scheduler (optional)
CRON_ENABLED=false
CRON_SCHEDULE=0 * * * *  # Every hour
```

### 3. Run Manually

```bash
npm start
```

### 4. Enable Scheduling

Set `CRON_ENABLED=true` in `.env`:

```bash
npm run schedule
```

Or with environment variable:

```bash
CRON_ENABLED=true node etl/inbox-pipeline.js
```

## API Requirements

### GET `/get_inbox`

Returns array of inbox messages. Expected fields:

```json
[
  {
    "sender_id": "user_001",
    "phone": "0812345678",
    "text": "Message content",
    "email": "user@example.com",
    "received_at": "2025-03-27T08:00:00Z"
  }
]
```

### POST `/analyze_sentiment`

Endpoint to analyze sentiment of text. Request:

```json
{
  "text": "I love this product!"
}
```

Response:

```json
{
  "sentiment": "positive"
}
```

## Output

### CSV Export

Location: `exports/inbox_YYYY-MM-DD.csv`

Example content:

```csv
sender_id,phone,phone_normalized,text,email,received_at,sentiment,processed_at
user_001,+66812345678,+66812345678,I love this!,user1@example.com,2025-03-27T08:00:00Z,positive,2025-03-27T10:00:00Z
```

### PostgreSQL Table

If `ENABLE_POSTGRES=true`, data is inserted into `inbox_messages` table (auto-created).

### Stats Log

Location: `exports/stats.json`

```json
{
  "rowsProcessed": 7,
  "duplicatesRemoved": 1,
  "phonesNormalized": 5,
  "sentimentAnalyzed": 7,
  "errors": 0,
  "startTime": "2025-03-27T10:00:00.000Z",
  "endTime": "2025-03-27T10:00:15.000Z",
  "duration": 15
}
```

## Phone Number Normalization

- Thai mobile: `0812345678` → `+66812345678`
- Thai with country code: `66876543210` → `+66876543210`
- Local Bangkok landline: `02-123-456` → `+662123456` (after removing non-digits)
- Already international: `+1234567890` → unchanged
- Unrecognized formats: kept as-is

## Testing

Run test with sample data:

```bash
npm test
```

This creates a sample CSV with test records in `exports/`.

## Logs

Pipeline logs include timestamps for each step:

```
[2025-03-27T10:00:00.000Z] Extracting data from http://localhost:3000/get_inbox...
[2025-03-27T10:00:05.000Z] Extracted 100 records
[2025-03-27T10:00:06.000Z] Transforming 100 records...
[2025-03-27T10:00:12.000Z] Transformed 95 records after deduplication
[2025-03-27T10:00:13.000Z] Loaded 95 records to CSV: exports/inbox_2025-03-27.csv
```

## Error Handling

- API connection failures are logged and counted in `stats.errors`
- Sentiment analysis failures default to "neutral"
- Invalid records are skipped but counted as errors
- Pipeline exits with code 1 on fatal errors

## Scheduling

Uses `node-cron` syntax. Common schedules:

```env
# Every hour at minute 0
CRON_SCHEDULE=0 * * * *

# Every 30 minutes
CRON_SCHEDULE=*/30 * * * *

# Every day at 9 AM
CRON_SCHEDULE=0 9 * * *

# Every Monday at midnight
CRON_SCHEDULE=0 0 * * 1
```

## Project Structure

```
./
├── etl/
│   ├── inbox-pipeline.js   # Main ETL script
│   ├── scheduler.js        # Scheduler with cron
│   ├── test-pipeline.js    # Test with sample data
│   └── .env.example        # Config template
├── exports/                # Output directory (CSV + stats)
│   ├── inbox_YYYY-MM-DD.csv
│   └── stats.json
├── package.json
└── README.md
```

## Requirements

- Node.js 18+
- Inbox API running (for production use)
- PostgreSQL (optional, for DB output)

## License

MIT
