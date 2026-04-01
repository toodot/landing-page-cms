# Sentiment Analysis API

A simple endpoint for classifying text sentiment using OpenRouter's step-3.5-flash model.

## Endpoint

**POST** `/api_new/analyze_sentiment`

## Request

### Input
```json
{
  "text": "some text to analyze"
}
```

### Required Fields
- `text` (string): The text to analyze. Must be non-empty.

### Example Request (cURL)
```bash
curl -X POST http://localhost:3000/api_new/analyze_sentiment \
  -H "Content-Type: application/json" \
  -d '{"text": "I love this product!"}'
```

## Response

### Success Response (200 OK)
```json
{
  "success": true,
  "sentiment": "positive|negative|neutral",
  "confidence": 0.87,
  "processed_at": "2026-03-27T10:30:00.000Z",
  "model_used": "step-3.5-flash"
}
```

### Error Responses

**400 Bad Request**
```json
{
  "success": false,
  "message": "Text is required and must be a non-empty string"
}
```

**500 Internal Server Error (API Key Missing)**
```json
{
  "success": false,
  "message": "API configuration error: OpenRouter API key missing",
  "error_type": "config_error"
}
```

**429 Too Many Requests (OpenRouter Rate Limit)**
```json
{
  "success": false,
  "message": "Rate limit exceeded from OpenRouter. Please try again later.",
  "retry_after": 60,
  "error_type": "rate_limit"
}
```

**502 Bad Gateway (OpenRouter Service Issues)**
```json
{
  "success": false,
  "message": "OpenRouter service is currently unavailable. Please try again later.",
  "error_type": "service_unavailable"
}
```

## Setup

### 1. Install Dependencies
```bash
cd backend
npm install express dotenv
```

### 2. Configure Environment Variables
Create a `.env` file in the `backend/` directory:
```bash
OPENROUTER_API_KEY=your_actual_api_key_here
APP_URL=https://yourdomain.com
```

Or copy the example and edit:
```bash
copy .env.example .env
# Edit .env with your actual values
```

### 3. Start the Server
```bash
node server.js
```

The server will start on `http://localhost:3000` (or the port specified in `PORT` env variable).

## Testing

Run the included test script:
```bash
node test-sentiment.js
```

This will analyze 10 sample messages and display results.

### Example Programmatic Usage

```javascript
const fetch = require('node:fetch');

async function analyze(text) {
  const response = await fetch('http://localhost:3000/api_new/analyze_sentiment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text })
  });

  const result = await response.json();
  console.log(result);
}

analyze("I'm really happy with this service!");
```

## Rate Limiting

The endpoint is protected by the existing rate limiting middleware (100 requests per hour per IP). OpenRouter may also enforce its own rate limits depending on your API plan.

## Security Notes

- API key is stored server-side in environment variables
- The endpoint has CORS enabled (modify in server.js for production)
- Rate limiting enabled at the application level
- Consider adding authentication for production use
- Input is sanitized (checked for valid non-empty strings)

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `OPENROUTER_API_KEY is not set` | Set the environment variable in `.env` and restart server |
| `401 Unauthorized` from OpenRouter | Verify your API key is correct and has credits |
| `429 Too Many Requests` | Wait for rate limit to reset or upgrade OpenRouter plan |
| `502 Bad Gateway` | OpenRouter service may be down; check https://openrouter.ai/status |
| Server won't start | Ensure dependencies are installed (`npm install express dotenv`) |
| Cannot connect | Verify server is running and port is accessible |

## Performance

- Typical response time: 1-3 seconds depending on OpenRouter latency
- Model: step-3.5-flash (free tier)
- Recommended text length: 1-500 characters for best results

## About OpenRouter

OpenRouter provides unified API access to multiple LLM providers. Sign up at https://openrouter.ai to get your API key. The free tier includes step-3.5-flash which is sufficient for basic sentiment analysis.
