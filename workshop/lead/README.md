# Landing Page CMS MVP

A lightweight CMS for managing landing pages with authentication features.

## Tech Stack

- **Backend**: Node.js + Express
- **Frontend**: React
- **Database**: MongoDB (with mongoose)
- **Auth**: JWT-based authentication

## Project Structure

```
landing-page-cms/
├── backend/          # Express API server
│   ├── server.js
│   ├── models/      # Mongoose models
│   ├── routes/      # API routes
│   ├── middleware/  # Auth middleware, rate limiting
│   └── config/      # Database config, env variables
└── frontend/        # React application
    └── src/
        ├── components/
        ├── pages/
        └── services/
```

## Quick Start

### Backend

```bash
cd backend
npm init -y
npm install express mongoose jsonwebtoken bcryptjs cors dotenv redis ioredis
# Copy .env.example to .env and adjust settings
node server.js
# Server runs on http://localhost:3001 by default
```

### Frontend

```bash
cd frontend
npx create-react-app .
npm install axios react-router-dom
npm start
```

## Environment Variables

Create `.env` in backend:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/landing_page
JWT_SECRET=your_secret_key
```

## API Endpoints

- `POST /api/register` - User registration (email + password)
- `POST /api/login` - User login (JWT)
- `GET /api/profile` - User profile (protected)
- `POST /api/logout` - Logout (optional)

## Status

🚧 MVP Development in Progress - Target: 75% Demo by 12:30
