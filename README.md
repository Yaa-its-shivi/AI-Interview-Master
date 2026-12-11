# InterviewAI: AI Interview Preparation Planner

Paste a job description, upload your resume (PDF) and/or write a short self-description, and a local LLM (Ollama) builds a personalised interview plan:

- a match score (0-100) for the role
- technical and behavioral questions, each with the interviewer's intention and a model answer
- skill gaps with severity
- a 7-day preparation road map

## Tech stack

| Part | Stack |
|---|---|
| Frontend | React 19, React Router 7, Vite 8, Sass, Axios |
| Backend | Node.js, Express 5, MongoDB (Mongoose 9), JWT in httpOnly cookies, Multer, pdf-parse |
| AI | Ollama (default model `llama3`) with JSON-schema structured output, validated with Zod |

## Prerequisites

- Node.js **20.19 or newer** (Vite 8 and Mongoose 9 need it)
- MongoDB (local or Atlas)
- [Ollama](https://ollama.com) running locally, with the model pulled: `ollama pull llama3`

## Setup

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

```bash
cd Frontend
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:5173.

### Backend environment variables (`backend/.env`)

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `MONGO_URL` | yes | | MongoDB connection string |
| `JWT_SECRET` | yes | | Long random string used to sign login tokens |
| `PORT` | no | `3000` | API port |
| `NODE_ENV` | no | `development` | Set to `production` to send cookies only over HTTPS |
| `CLIENT_URL` | no | `http://localhost:5173` | Frontend origin allowed by CORS |
| `OLLAMA_HOST` | no | `http://127.0.0.1:11434` | Ollama server |
| `OLLAMA_MODEL` | no | `llama3` | Model used to generate reports. On a laptop or a small GPU, `llama3.2:3b` is much faster |
| `AI_TIMEOUT_MINUTES` | no | `10` | Stop a generation that runs longer than this |

A quick way to make a JWT secret: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

### Frontend environment variables (`Frontend/.env`)

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_URL` | `http://localhost:3000` | Backend base URL |

## Scripts

| Folder | Command | What it does |
|---|---|---|
| backend | `npm run dev` | Start the API and restart it on file changes |
| backend | `npm start` | Start the API |
| backend | `npm test` | Run unit and API tests (uses an in-memory MongoDB and a mocked AI, so Ollama isn't needed) |
| Frontend | `npm run dev` | Start the Vite dev server |
| Frontend | `npm run build` | Production build into `dist/` |
| Frontend | `npm run lint` | ESLint |

## API

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | no | Health check |
| POST | `/api/auth/register` | no | Register and log in (`username`, `email`, `password`) |
| POST | `/api/auth/login` | no | Log in (`email`, `password`) |
| POST | `/api/auth/logout` | no | Log out and blocklist the token |
| GET | `/api/auth/get-me` | yes | Current user |
| POST | `/api/interview` | yes | Generate a report. Multipart: `jobDescription` (required), `resumeFile` (PDF, max 3 MB) and/or `selfDescription` |
| GET | `/api/interview/report` | yes | List your reports (title, score, date) |
| GET | `/api/interview/report/:interviewId` | yes | One report |

Limits: 20 login/register attempts per 15 minutes per IP, and 10 report generations per hour per user.

## Project structure

```
backend/
  server.js                  start-up, DB connection, graceful shutdown
  src/app.js                 Express app: helmet, CORS, JSON, routes, error handler
  src/config/                env validation, MongoDB connection
  src/controllers/           auth and interview request handlers
  src/middleware/            auth, file upload, rate limits, errors
  src/models/                User, InterviewReport, BlocklistToken
  src/routes/                /api/auth and /api/interview
  src/services/              ai.service (Ollama + Zod), resume.service (PDF text)
  src/utils/                 AppError, JWT and cookie helpers
  test/                      node:test suites
Frontend/src/
  lib/api.js                 shared Axios client and error messages
  components/                AppHeader, FullPageLoader
  features/auth/             AuthProvider, Protected/PublicOnly routes, Login, Register
  features/interview/        Home (generate + list), Interview (report view), hooks, API
  styles/                    shared Sass variables and buttons
```

## Speed tips

- Run `ollama ps` while a report is generating. `100% GPU` is fast; any CPU share is several times slower.
- If the model doesn't fit on your GPU, use a smaller one: `ollama pull llama3.2:3b` and set `OLLAMA_MODEL=llama3.2:3b`.
- The backend streams the response from Ollama, so long generations don't hit Node's 5-minute fetch timeout, and it stops the generation if the user closes the tab.

## Deploying

- Set `NODE_ENV=production` so the auth cookie is `Secure` (HTTPS only).
- The cookie uses `SameSite=Lax`, which works when the frontend and API are on the same site (for example `app.example.com` and `api.example.com`). Hosting them on unrelated domains would need `SameSite=None`.
- If the API runs behind a proxy or load balancer, add `app.set("trust proxy", 1)` in `src/app.js` so rate limits see the real client IP.

## Upgrading an existing database

Older versions saved questions under `technicalQuestion` and `behavioralQuestion`. To keep old reports, rename the fields once in `mongosh`:

```js
db.interviewreports.updateMany({}, { $rename: { technicalQuestion: "technicalQuestions", behavioralQuestion: "behavioralQuestions" } })
```
