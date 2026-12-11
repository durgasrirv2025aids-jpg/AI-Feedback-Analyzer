# AI Feedback Analyzer
Winter Internship 2026 – Capstone option 11. Collect, filter and analyze synthetic customer feedback. React + Express + MongoDB Atlas + Gemini; optional Upstash Redis cache (no local Redis installation).

## Quick start (Windows / VS Code)
1. Extract ZIP, open `AI-Feedback-Analyzer` in VS Code. Use Node.js 22.12+ (22 LTS), npm and Git. Stop any older backend occupying port 5000.
2. Open terminal at project root. Run:
   ```powershell
   cd backend
   npm install
   Copy-Item .env.example .env
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
3. Open `backend/.env` and replace `MONGO_URI` with your actual Atlas URI, including `/feedback_analyzer` before the question mark. Set `JWT_SECRET` to the generated value. Set `GEMINI_API_KEY` using https://aistudio.google.com/apikey (select an available model in `GEMINI_MODEL` if default unavailable). Keep `FRONTEND_URL=http://localhost:5173`. Atlas must allow your network IP, and the database user must have write permissions. Never commit secrets.
4. Run `npm run dev` in backend. Expect `MongoDB Connected Successfully` and `Server running on port 5000`. Open http://localhost:5000/health.
5. Open a second terminal at project root:
   ```powershell
   cd frontend
   npm install
   Copy-Item .env.example .env
   npm run dev
   ```
6. Open http://localhost:5173. Register, add synthetic feedback, filter, edit, delete, click Analyze AI and Generate summary. AI is explicitly Pending until analyzed. AI errors are handled without losing feedback. No Gemini key is needed for basic CRUD.

## Environment variables
Backend: `PORT` (local 5000, Render sets automatically), `MONGO_URI`, `JWT_SECRET` (random >=32 characters), `FRONTEND_URL` (allowed origins, comma-separated), `GEMINI_API_KEY`, `GEMINI_MODEL`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`.
Frontend: `VITE_API_URL` (backend origin, no `/api` suffix).

## Architecture, database schema and API flow
See [architecture documentation](docs/architecture.md). Modular monolith. No RAG/vector database required for this LLM-only project.

## Redis (no local installation)
Optional during development. To satisfy the capstone requirement, create a Redis database at https://console.upstash.com/ and fill the two REST variables in backend `.env` and Render. No Memurai installation. AI summary cache uses a SHA-256 digest of owner, selected model and feedback contents, expires in 300 seconds. Changed feedback changes the key; old entries expire. Cache outage falls back to Gemini. If Redis variables are blank, Redis is disabled and the assignment caching requirement remains incomplete. To demonstrate: generate the same summary twice; second response should show `Redis cache hit`.

## Tests, audit and Docker
From backend: `npm test`, `npm audit --audit-level=high`. Tests use an injected in-memory repository and mocked AI/cache; no real database or API key required. From frontend: `npm run build`, `npm audit --audit-level=high`. Commit both generated package-lock.json files after npm install. From root: `docker build -t feedback-backend ./backend` then `docker run --rm -p 5000:5000 --env-file backend/.env feedback-backend`. Stop local backend first.

## Deploy (GitHub, Render, Vercel)
1. Create GitHub repository and push all source (including hidden .github folder); never push .env files. Run the CI workflow and resolve any failures.
2. Render: create Web Service from GitHub repo; root directory `backend`, Node runtime, build `npm install`, start `npm start`, health path `/health`. Select a suitable plan. Set backend env variables in dashboard; omit PORT. Set FRONTEND_URL to your final Vercel origin; temporarily use localhost until known. Allow Render outbound IP ranges in Atlas (prefer restricted access). Disable automatic deploys. Copy service URL and deploy hook. Initial provisioning should use a commit with passing CI.
3. Vercel: import GitHub repository, root `frontend`, framework Vite, build `npm run build`, output `dist`, install `npm install`. Add `VITE_API_URL` = Render HTTPS origin. Deploy a checked commit; copy Vercel production origin. Update Render `FRONTEND_URL` to that exact origin, without trailing slash. Check frontend and backend together.
4. Set Vercel Git auto deployments off (for example set `git.deploymentEnabled` to false in vercel.json; see your project Git settings); create Vercel deploy hook for main. Set GitHub production environment or repo Actions secrets `RENDER_DEPLOY_HOOK` and `VERCEL_DEPLOY_HOOK`. Workflow deploy job only triggers both hooks after checks pass on main. Verify auto deploys are disabled and hook deployments work. Initial platform setup/deployments are manual, and hooks trigger deployment asynchronously; verify the platform deployment logs separately.
5. Update live URLs below with actual values. Verify registration, CRUD, filters, AI analysis, Redis cache and health endpoint on deployed application. Submit only repository URL; grant instructor access.

Frontend live URL: https://ai-feedback-analyzer-frontend-theta.vercel.app

Backend live URL: https://ai-feedback-analyzer-9mzy.onrender.com

## Security and limitations
JWT expires after two hours, password hashed with bcrypt, owner-scoped private routes, request validation, rate limiting for auth and AI, CORS and Helmet. Use synthetic records only; Gemini receives feedback content for analysis. List/dashboard counts cover latest 500 matching records; summary covers latest 50. AI may be inaccurate; review output. This source package is not already deployed. Install dependencies, run tests and configure real credentials before submission.
