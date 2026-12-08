# FounderReach

A full-stack cold outreach platform for Indian startup opportunities — built as an internship assessment project.

## 🌐 Live Links
Link

Live Application
https://founderreachh.netlify.app/

Backend API
https://founderreach-61l9.onrender.com/api

GitHub Repository
https://github.com/Ajaykumar995/FounderReach

Note: The AI email generation feature uses a locally hosted Ollama model (llama3.2:3b). It requires Ollama to be running locally and may not be available in the deployed version. Test email sending is restricted to the authenticated user's registered email address.

## Overview

FounderReach helps students and fresh graduates discover relevant Indian startups, get ranked recommendations with match reasons, explore founder profiles, generate personalized cold emails via local Ollama (llama3.2:3b), send test emails only to themselves, and track outreach efforts.

## Features

- **Authentication**: JWT-based auth with secure password hashing (bcrypt), cookie-based token storage
- **User Profiles**: Comprehensive profiles with education, skills, experience, projects, interests, preferred roles/locations, and resume upload (PDF parsing)
- **Indian Startup Database**: 25 real Indian startups (Razorpay, CRED, Zerodha, Groww, PhonePe, Freshworks, Postman, BrowserStack, Hasura, Meesho, Swiggy, Zomato, Unacademy, PhysicsWallah, Zepto, Blinkit, Cure.fit, Practo, Slice, Jupiter, Fi Money, RazorpayX, Dunzo, Shiprocket, Chargebee, Gupshup, Darwinbox) with 28 founders
- **Deterministic Matching Engine**: Weighted algorithm (skills 35%, role 25%, industry 20%, location 10%, experience 10%) with explainable match reasons
- **AI Email Generation**: Local Ollama integration (llama3.2:3b) with fallback templates
- **Safe Email Sending**: Gmail SMTP with strict backend enforcement — test emails only sent to authenticated user's registered email
- **Outreach Tracking**: Full CRUD for tracking outreach status (draft, testSent, planned, replied, archived)
- **Dashboard**: Aggregated stats including profile completion %, recommendations generated, emails sent, outreach by status

## Tech Stack

### Backend
- Node.js / Express
- MongoDB / Mongoose (Atlas)
- JWT Authentication
- bcryptjs for password hashing
- Multer for PDF uploads
- pdf-parse for resume text extraction
- Nodemailer for Gmail SMTP
- Jest + Supertest for testing
- mongodb-memory-server for test isolation

### Frontend
- React 18 + Vite
- Tailwind CSS v4
- React Router v6
- Axios for API calls
- Lucide React for icons

### AI/ML
- Local Ollama (llama3.2:3b) for email generation

## Prerequisites

- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- Gmail account with App Password for SMTP
- Ollama installed locally with llama3.2:3b model

## Installation

### 1. Clone and install dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 2. Configure environment variables

Copy the example env file and fill in your values:

```bash
cd server
cp .env.example .env
```

Required environment variables:

```env
# Server
NODE_ENV=development
PORT=5000

# MongoDB
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/founderreach

# JWT
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_EXPIRE=30d

# Gmail SMTP (for test emails only)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-gmail-app-password

# Frontend URL (for CORS)
CLIENT_URL=http://localhost:5173

# Ollama (local AI)
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2:3b
```

### 3. Start services

**Start Ollama** (in a separate terminal):
```bash
ollama serve
ollama pull llama3.2:3b
```

**Start MongoDB** (if local) or ensure Atlas connection is working.

**Seed the database** (populates startups and founders):
```bash
cd server
npm run seed
```

**Start backend** (from server directory):
```bash
npm run dev
```

**Start frontend** (from client directory):
```bash
npm run dev
```

The app will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

## Project Structure

```
FounderReach/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # React context (Auth)
│   │   ├── lib/            # Utilities (API client, helpers)
│   │   ├── pages/          # Page components
│   │   ├── App.jsx         # Main app with routing
│   │   └── main.jsx        # Entry point
│   └── index.html
├── server/                 # Express backend
│   ├── config/             # Configuration (env, db)
│   ├── controllers/        # Route controllers
│   ├── middleware/         # Express middleware
│   ├── models/             # Mongoose models
│   ├── routes/             # API routes
│   ├── scripts/            # Seed scripts
│   ├── services/           # Business logic (matching, Ollama, email)
│   ├── tests/              # Jest tests
│   └── server.js           # Entry point
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Profile
- `GET /api/profile` - Get user profile
- `POST /api/profile` - Create/update profile
- `POST /api/profile/resume` - Upload resume (PDF)
- `DELETE /api/profile` - Delete profile

### Startups & Matching
- `GET /api/startups` - Search startups (with filters, pagination, matching)
- `GET /api/startups/recommendations` - Personalized ranked recommendations
- `GET /api/startups/:id` - Get startup by ID
- `GET /api/founder/:id` - Get founder by ID

### Emails
- `POST /api/emails/generate` - Generate personalized email via Ollama
- `POST /api/emails/drafts` - Save email draft
- `GET /api/emails/drafts` - List user's drafts
- `GET /api/emails/drafts/:id` - Get draft by ID
- `PUT /api/emails/drafts/:id` - Update draft
- `DELETE /api/emails/drafts/:id` - Delete draft
- `POST /api/emails/send-test` - Send test email (ONLY to authenticated user's email)
- `GET /api/emails/status` - Check Ollama/SMTP status

### Outreach
- `GET /api/outreach` - List outreach records (with search, filters, pagination)
- `POST /api/outreach` - Create outreach record
- `PUT /api/outreach/:id` - Update outreach record
- `DELETE /api/outreach/:id` - Delete outreach record
- `GET /api/outreach/stats` - Get outreach statistics

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics

## Security Notes

- **Email Recipient Restriction**: The backend strictly enforces that test emails can ONLY be sent to the authenticated user's registered email address. The `send-test` endpoint validates that the draft belongs to the current user and uses their email from the database — no user input for recipient.
- **No Founder Emails**: Founder contact emails are stored for display only. The system never sends emails to actual founders.
- **Real Data**: All startup and founder data is sourced from publicly available sources (company websites, LinkedIn, Crunchbase, news articles) with source URLs documented in the database.
- **JWT in Cookies**: Tokens stored in HttpOnly cookies, not localStorage.
- **Password Hashing**: bcrypt with salt rounds = 10.

## Testing

```bash
cd server
npm test
```

Test coverage includes:
- Authentication (register, login, logout, getMe)
- Matching engine (calculateMatchScore, rankRecommendations)
- Email recipient restriction enforcement

## Frontend Pages

1. **Login/Register** - Authentication forms with validation
2. **Dashboard** - Stats cards, outreach status breakdown, quick actions
3. **Profile** - Comprehensive profile form with resume upload, extracted data review
4. **Discover** - Search, multi-select filters (industry, location, role), sort, paginated startup cards with match scores
5. **Email Studio** - Founder selection, AI email generation, draft management (edit, test send, delete)
6. **Outreach Tracker** - Table with search, status filter, sort, expandable rows, inline editing
7. **Settings** - Tabbed settings (Account, Notifications, Security, Appearance, Data)

## License

MIT License - Built for internship assessment purposes.
