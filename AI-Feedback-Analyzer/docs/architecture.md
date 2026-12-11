# System architecture
```mermaid
flowchart TD
  U[User browser] --> F[React Vite / Vercel]
  F -->|HTTPS REST + JWT| B[Express modular backend / Render]
  B --> M[MongoDB Atlas]
  B --> A[Gemini LLM]
  B --> R[Upstash Redis optional]
  G[GitHub Actions checks] -->|Successful checks only| D[Deployment hooks]
  D --> F
  D --> B
```
## Database schema
```mermaid
erDiagram
  USER ||--o{ FEEDBACK : owns
  USER {
    ObjectId _id PK
    string name
    string email UK
    string password "bcrypt hash"
    date createdAt
    date updatedAt
  }
  FEEDBACK {
    ObjectId _id PK
    ObjectId owner FK
    string customer
    string product
    string category
    string comment
    number rating
    string sentiment
    date createdAt
    date updatedAt
  }
```
## API flow
```mermaid
sequenceDiagram
  participant U as React
  participant A as Express API
  participant M as MongoDB
  participant R as Redis
  participant L as Gemini
  U->>A: Register or login
  A->>M: Store hash or verify user
  A-->>U: JWT and user
  U->>A: Feedback request with Bearer JWT
  A->>A: Authenticate and validate
  A->>M: Owner-scoped CRUD or query
  A-->>U: Feedback data
  U->>A: Analyze feedback or summarize
  A->>M: Read owned feedback
  A->>R: Summary cache lookup (summary only)
  alt Cache hit
    A-->>U: Cached summary
  else Cache miss or classify
    A->>L: Request AI analysis
    L-->>A: Structured output
    A->>M: Save sentiment when classifying
    A->>R: Cache summary when summarizing
    A-->>U: AI results
  end
```
| Method | Route | Purpose |
|---|---|---|
| GET | /health | Health |
| POST | /api/auth/register | Register |
| POST | /api/auth/login | Login |
| GET | /api/feedback | List + filters + stats |
| POST | /api/feedback | Add |
| PUT | /api/feedback/:id | Edit and reset sentiment |
| DELETE | /api/feedback/:id | Delete |
| POST | /api/feedback/:id/analyze | AI sentiment |
| GET | /api/feedback/summary | AI summary |
All feedback endpoints require Bearer JWT. Filters: product, category, sentiment. Responses use 400 for bad inputs, 401 invalid token, 404 missing owned record, 429 rate limit, 503 AI unavailable.
