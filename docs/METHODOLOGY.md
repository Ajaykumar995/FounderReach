# FounderReach - Methodology Document

## 1. Project Overview

FounderReach is a full-stack cold outreach platform designed for Indian startup opportunities, built as an internship assessment project. The platform helps students and fresh graduates discover relevant Indian startups, receive ranked recommendations with match reasons, explore founder profiles, generate personalized cold emails via local Ollama AI, send test emails only to themselves, and track outreach efforts.

**Key Constraints:**
- Use real, publicly sourced Indian startup data with traceable source URLs
- Deterministic matching algorithm with explainable scores
- Local AI (Ollama llama3.2:3b) for email generation with fallback templates
- Safe email sending: test emails ONLY to authenticated user's registered email (never to founders)
- Genuine data - no fabricated startup or founder information

## 2. Architecture Decisions

### 2.1 Technology Stack Selection

**Backend: Node.js/Express**
- Chosen for rapid development, extensive ecosystem, and team familiarity
- Express provides minimal, unopinionated foundation for REST APIs
- Native ES modules support for modern JavaScript

**Database: MongoDB Atlas with Mongoose**
- Document database fits naturally with variable startup/founder schemas
- Atlas provides managed hosting with connection pooling
- Mongoose offers schema validation, middleware, and population

**Authentication: JWT with HttpOnly Cookies**
- Stateless authentication suitable for horizontal scaling
- HttpOnly cookies prevent XSS token theft
- bcryptjs with 10 salt rounds for password hashing

**Frontend: React 18 + Vite + Tailwind CSS v4**
- Vite for fast development server and optimized builds
- Tailwind v4 for utility-first styling with modern CSS features
- React Router v6 for client-side routing
- Axios with interceptors for API communication

**AI: Local Ollama (llama3.2:3b)**
- Runs locally - no API costs or data privacy concerns
- 3B parameter model balances quality and resource usage
- Fallback template system ensures functionality without Ollama

**Email: Nodemailer with Gmail SMTP**
- Industry-standard email library for Node.js
- Gmail SMTP with App Passwords for reliability
- Strict backend enforcement of recipient restrictions

### 2.2 Architectural Patterns

**Layered Architecture:**
```
Routes → Controllers → Services → Models
```
- Clear separation of concerns
- Controllers handle HTTP concerns
- Services contain business logic
- Models handle data persistence

**Middleware Pipeline:**
- Error handling middleware (centralized)
- Authentication middleware (protect routes)
- Upload middleware (Multer for PDFs)

**Service Layer for Business Logic:**
- `matchingService.js` - Deterministic matching algorithm
- `ollamaService.js` - AI email generation with health checks
- `emailService.js` - SMTP sending with recipient validation

## 3. Data Modeling

### 3.1 User & Profile Models

**User Model (`server/models/User.js`)**
- Fields: name, email (unique), password (hashed, select: false), role
- Methods: password hashing/comparison, JWT generation
- Timestamps for audit trail

**UserProfile Model (`server/models/UserProfile.js`)**
- One-to-one with User (unique index on user field)
- Comprehensive fields:
  - Education: degree, college, year, CGPA
  - Skills: string array
  - Experience: role, company, duration, description
  - Projects: name, description, technologies[]
  - Interests: industry interest array
  - Preferred roles/locations: string arrays
  - Remote preference: enum (remote, hybrid, onsite, any)
  - Personal intro: text
  - Resume tracking: original filename, extracted text, extracted skills/education/experience
  - isComplete: computed flag

### 3.2 Startup & Founder Models

**Startup Model (`server/models/Startup.js`)**
- 25 real Indian startups seeded with verified data
- Core fields: name, website, industry, description, location
- Extended fields: products[], careersPage, foundedYear, teamSize, fundingStage
- Data integrity: sourceUrls[], emailDiscoveryStatus, emailVerificationStatus, dataQualityScore
- Indexes: name, industry, location, fundingStage for query performance

**Founder Model (`server/models/Founder.js`)**
- 28 founders linked to startups via startup reference
- Core fields: name, role, bio, background (education[], experience[])
- Professional links: linkedin, twitter, github, portfolio
- Contact email with source tracking: contactEmail, emailSource, emailDiscoveryStatus, emailVerificationStatus
- Data integrity: sourceUrls[], dataQualityScore
- Index: startup reference for efficient joins

### 3.3 Communication Models

**EmailDraft Model (`server/models/EmailDraft.js`)**
- References: user, founder, startup
- Content: subject, body
- Metadata: matchScore, matchReasons[], status (draft/testSent/approved/sent/archived)
- Generation tracking: generatedBy (ai/template/manual), usedFacts (Map)

**Outreach Model (`server/models/Outreach.js`)**
- References: user, startup, founder, emailDraft
- Denormalized fields: startupName, founderName, subject, body (for historical accuracy)
- Status: draft/testSent/planned/replied/archived
- Tracking: notes, followUpDate
- Timestamps for audit trail

## 4. Matching Algorithm

### 4.1 Design Principles

- **Deterministic**: Same inputs always produce same outputs
- **Explainable**: Each dimension contributes visible reasons
- **Weighted**: Business-relevant weights based on hiring priorities
- **Graceful degradation**: Missing data reduces score but doesn't break

### 4.2 Weighted Dimensions

| Dimension | Weight | Rationale |
|-----------|--------|-----------|
| Skills | 35% | Most direct indicator of technical fit |
| Role | 25% | Role alignment predicts mutual interest |
| Industry | 20% | Domain passion drives engagement |
| Location | 10% | Practical consideration, flexible with remote |
| Experience | 10% | Keyword overlap indicates relevant background |

### 4.3 Implementation Details

**Skills Matching (35%)**
- Extracts skills from startup products, industry, and description
- Normalizes to lowercase for comparison
- Partial matching: user skill "React" matches startup "React Native"
- Score = (matched skills / total user skills) × 100

**Role Matching (25%)**
- Matches user preferred roles against founder role and startup industry
- "Software Engineer" matches "Co-founder & CEO" (founder role contains engineer)
- Industry "FinTech" matches "FinTech Engineer" preferred role

**Industry Matching (20%)**
- Matches user interests against startup industry and description
- Keyword extraction from description for broader matching

**Location Matching (10%)**
- Direct city/state matching
- Remote preference = 100% score (location flexible)

**Experience Matching (10%)**
- Keyword extraction from user experience/project descriptions
- Matches against founder background + startup description
- Filters keywords > 3 characters to reduce noise
- Score capped at 100, minimum 5 keywords for full denominator

### 4.4 Ranking & Output

`rankRecommendations()` combines startup data with founder data:
1. Builds founder lookup map by startup ID
2. Calculates match score for each startup
3. Returns enriched objects with matchScore, matchReasons, matchBreakdown
4. Sorts descending by matchScore

## 5. AI Email Generation

### 5.1 Ollama Integration (`server/services/ollamaService.js`)

**Health Check:**
- `checkOllamaHealth()` - Verifies Ollama server and model availability
- Caches result for 30 seconds to avoid repeated calls
- Graceful degradation if Ollama unavailable

**Prompt Engineering (`buildEmailPrompt`):**
- Context injection: user profile, founder bio, startup details, match reasons
- Structured prompt with clear instructions
- Constraints: professional tone, 150-250 words, specific call-to-action
- References actual startup/founder facts (not hallucinated)

**Generation (`generatePersonalizedEmail`):**
- Calls Ollama `/api/generate` endpoint with streaming disabled
- Temperature 0.7 for balanced creativity/consistency
- Timeout: 30 seconds
- Fallback to template on any failure

**Fallback Template:**
- Structured template using same context variables
- Includes match reasons, user skills, founder/startup facts
- Ensures system works without Ollama

### 5.2 Email Controller (`server/controllers/emailController.js`)

**Generate Endpoint:**
- Validates user profile completeness
- Fetches founder + startup data
- Calls `calculateMatchScore` for match context
- Generates email via Ollama service
- Returns subject, body, matchScore, matchReasons, usedFacts

**Draft Management:**
- Full CRUD for email drafts
- Ownership validation on all operations
- Status tracking (draft → testSent → approved → sent → archived)

## 6. Email Security Implementation

### 6.1 Threat Model

**Primary Risk**: Accidental or malicious sending to real founder emails
**Mitigation**: Backend-enforced recipient restriction

### 6.2 Implementation (`server/services/emailService.js`)

**`sendTestEmail()` Function:**
```javascript
// ONLY sends to authenticated user's registered email
const recipientEmail = user.email; // From JWT-decoded user, NOT request body
```

**Validation Chain:**
1. Authentication middleware extracts user from JWT
2. Draft ownership verified (draft.user === req.user._id)
3. Recipient email sourced from draft.user.email (database)
4. No user input for recipient address accepted
5. Nodemailer sends only to this validated address

### 6.3 Security Controls

| Control | Implementation |
|---------|----------------|
| Authentication required | `protect` middleware on all email routes |
| Authorization | Draft ownership checked before send |
| Recipient validation | Email from user document, not request |
| No founder emails | Founder contactEmail stored for display only |
| Audit trail | Draft status updated to 'testSent' on send |

### 6.4 Testing Verification (`server/tests/email.test.js`)

Tests verify:
- Email sent ONLY to authenticated user's email
- Cross-user draft access rejected (403)
- Unauthenticated requests rejected (401)
- Invalid tokens rejected (401)
- Draft status updated correctly
- Non-existent drafts handled (404)

## 7. Frontend Architecture

### 7.1 State Management

**Authentication Context (`AuthContext.jsx`):**
- Global user state with localStorage persistence
- Auto-refresh on app load via `/api/auth/me`
- Login/logout/register methods

**API Layer (`lib/api.js`):**
- Axios instance with baseURL, withCredentials
- Request interceptor: no manual token attachment (cookies)
- Response interceptor: 401 → logout redirect
- Modular API namespaces: auth, profile, startup, matching, email, outreach, dashboard

### 7.2 Component Structure

**Layout Components:**
- `MainLayout.jsx` - Wrapper with Sidebar + Header + Outlet
- `Sidebar.jsx` - Collapsible navigation with active states
- `Header.jsx` - User greeting, notifications, theme toggle

**Pages (6 core + Auth):**
1. `Dashboard.jsx` - Stats cards, outreach breakdown, quick actions
2. `Profile.jsx` - Comprehensive form with resume upload, extracted data review
3. `Discover.jsx` - Search, multi-select filters, sort, paginated cards with match scores
4. `Emails.jsx` - Founder selection, AI generation, draft management
5. `Outreach.jsx` - Searchable table, status filters, expandable rows, inline editing
5. `Settings.jsx` - Tabbed: Account, Notifications, Security, Appearance, Data

**Utility Components:**
- `AuthForm.jsx` - LoginForm/RegisterForm with validation, password visibility
- `utils.js` - cn(), formatDate, truncate, getMatchColor/Label

### 7.3 Design System (Tailwind v4)

**Color Palette:**
- Primary: #2563EB (blue-600) with hover/active states
- Navy: #0F172A (slate-900) for dark elements
- Semantic colors: success, warning, error, info

**Component Classes:**
- `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-ghost`, `.btn-danger`
- `.input`, `.label`, `.card`, `.badge`
- `.sidebar-link` for navigation

**Responsive Breakpoints:**
- Mobile-first: < 640px, 640px+, 768px+, 1024px+
- Collapsible sidebar on mobile

## 8. Data Sourcing & Quality

### 8.1 Startup Data Sources

All 25 startups sourced from publicly available information:
- Company websites (about, careers, press pages)
- LinkedIn company pages
- Crunchbase/Tracxn profiles
- News articles (Economic Times, YourStory, Inc42, TechCrunch)
- Founder interviews and podcasts

**Source URLs documented per startup** in `sourceUrls` array.

### 8.2 Founder Data Sources

All 28 founders sourced from:
- LinkedIn profiles (primary source)
- Company leadership pages
- Conference talks (YouTube, conference websites)
- Podcast appearances (The Ranveer Show, etc.)
- Twitter/X profiles
- Published interviews

**Data Quality Fields:**
- `dataQualityScore` (0-100): Completeness of profile
- `emailDiscoveryStatus`: 'public'/'private'/'not_found'
- `emailVerificationStatus`: 'verified'/'unverified'/'bounced'
- `sourceUrls`: Array of source URLs for auditability

### 8.3 Seed Script (`server/scripts/seed.js`)

- Idempotent: Uses upsert (findOneAndUpdate with upsert: true)
- Clears existing data before seeding in development
- Inserts startups first, then founders with startup references
- Logs progress and summary statistics

## 9. Testing Strategy

### 9.1 Test Pyramid

**Unit Tests (Services):**
- `matchingService.js`: calculateMatchScore, rankRecommendations
- 11 test cases covering weights, edge cases, empty profiles

**Integration Tests (API):**
- `auth.test.js`: Register, login, logout, getMe (8 tests)
- `email.test.js`: Recipient restriction enforcement (7 tests)

**Test Infrastructure:**
- `mongodb-memory-server` for isolated test databases
- Jest with ES modules support (`--experimental-vm-modules`)
- Supertest for HTTP endpoint testing
- Coverage reporting built-in

### 9.2 Key Test Scenarios

**Authentication:**
- Duplicate email rejection
- Invalid credentials handling
- Token validation and expiration

**Matching:**
- Weight validation (sum = 1.0)
- Empty profile handling (returns 0 with reason)
- Missing startup data graceful handling
- Ranking order verification

**Email Security:**
- Recipient = authenticated user's email ONLY
- Cross-user draft access = 403
- Unauthenticated = 401
- Invalid token = 401
- Draft status transition verified

### 9.3 Running Tests

```bash
cd server
npm test
```

Expected: All 24 tests passing with >97% statement coverage on matching service.

## 10. Deployment Considerations

### 10.1 Environment Configuration

- All secrets in `.env` (never committed)
- `.env.example` documents required variables
- Different configs for development/production

### 10.2 Production Checklist

- [ ] Strong JWT_SECRET (64+ random chars)
- [ ] MongoDB Atlas with IP whitelist
- [ ] Gmail App Password (not account password)
- [ ] Ollama running as systemd service
- [ ] CORS origin set to production frontend URL
- [ ] HTTPS enforced (reverse proxy with SSL)
- [ ] Rate limiting on auth endpoints
- [ ] Logging aggregation (Winston + log rotation)
- [ ] Health check endpoint for load balancer

### 10.3 Scaling Considerations

- Stateless backend → horizontal scaling
- MongoDB connection pooling (default 100)
- Redis for session caching (future)
- CDN for static assets
- Database indexes on query fields

---

*Document Version: 1.0*
*Last Updated: December 2026*
*Project: FounderReach - Internship Assessment*