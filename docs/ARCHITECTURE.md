# Architecture — MERIDIAN AI

**Version:** 1.0.0  
**Status:** Approved Architecture Specification  
**Last Updated:** 2026-11-19  

---

## 1. Architecture Overview

MERIDIAN AI is a **single modular full-stack application** built on the Next.js App Router with a managed Supabase PostgreSQL backend. The system avoids unnecessary monorepos, microservices, or distributed caches in the MVP, adhering to a **disciplined modular monolith** structure with strict boundaries between presentation, server services, database logic, AI orchestration, and data ingestion.

```
┌────────────────────────────────────────────────────────────────────────┐
│                            CLIENT BROWSER                              │
│              React 19 / Server Components + Client Islands             │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ HTTPS (Streaming)
┌───────────────────────────────────▼────────────────────────────────────┐
│                          VERCEL EDGE / HOSTING                         │
│               Static Assets, ISR Pages, Edge Route Handlers            │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
┌───────────────────────────────────▼────────────────────────────────────┐
│                      NEXT.JS APPLICATION SERVER                        │
│  ┌─────────────────────────┐  ┌─────────────────────────────────────┐  │
│  │   App Router (Pages)    │  │       Route Handlers (APIs)         │  │
│  │   /acupoints, /meridians│  │       /api/chat, /api/search        │  │
│  │   /library, /chat       │  │       (Input validation, Zod)       │  │
│  └─────────────────────────┘  └──────────────────┬──────────────────┘  │
│                                                  │                     │
│  ┌───────────────────────────────────────────────▼──────────────────┐  │
│  │                      Service Layer (lib/)                        │  │
│  │  ┌───────────────┐  ┌──────────────────┐  ┌───────────────────┐  │  │
│  │  │   Supabase    │  │    Gemini API    │  │   RAG Pipeline    │  │  │
│  │  │  Server Client│  │   GenAI Client   │  │   Orchestrator    │  │  │
│  │  └───────┬───────┘  └─────────┬────────┘  └─────────┬─────────┘  │  │
│  └──────────┼────────────────────┼─────────────────────┼────────────┘  │
└─────────────┼────────────────────┼─────────────────────┼───────────────┘
              │                    │                     │
  ┌───────────▼───────────┐        │           ┌─────────▼─────────────┐
  │   SUPABASE (Free Tier)│        │           │   GOOGLE GEMINI API   │
  │  ┌─────────────────┐  │        │           │  ┌─────────────────┐  │
  │  │ PostgreSQL 15+  │  │        │           │  │text-embedding-  │  │
  │  │ + pgvector      │  │        │           │  │004 (768-dim)    │  │
  │  │ match_chunks_   │  │        │           │  └─────────────────┘  │
  │  │ hybrid (RRF)    │  │        │           │  ┌─────────────────┐  │
  │  └─────────────────┘  │        │           │  │gemini-1.5-flash │  │
  │  ┌─────────────────┐  │        │           │  │(Streaming LLM)  │  │
  │  │ Supabase Auth   │  │        │           │  └─────────────────┘  │
  │  │ (Admin JWT)     │  │        │           └───────────────────────┘
  │  └─────────────────┘  │        │
  │  ┌─────────────────┐  │        │
  │  │ Storage (PDFs)  │  │        │
  │  └─────────────────┘  │        │
  └───────────▲───────────┘        │
              │                    │
              │ Database Insert    │ Embeddings
  ┌───────────┴────────────────────┴──┐
  │     PYTHON INGESTION WORKFLOW     │
  │      scripts/ingestion/           │
  │  Parse → Chunk → Embed → Upsert   │
  │  (CLI for MVP; Future AI Research)│
  └───────────────────────────────────┘
```

---

## 2. Directory Layout & Module Boundaries

The project uses a **single package, modular layout** (no `pnpm` workspace complexity):

```text
meridian-ai/
├── app/                              # Next.js App Router (Routes & Layouts)
│   ├── (public)/                     # Public exploration routes
│   │   ├── acupoints/                # Acupoint directory & [code] detail
│   │   ├── meridians/                # Meridian overview & [code] detail
│   │   ├── library/                  # Knowledge library & [id] detail
│   │   └── page.tsx                  # Landing homepage
│   ├── chat/                         # AI Knowledge Assistant interface
│   ├── api/                          # Route Handlers (Server-only APIs)
│   │   ├── chat/route.ts             # Streaming RAG chat endpoint
│   │   ├── search/route.ts           # Hybrid search endpoint
│   │   └── feedback/route.ts         # User feedback submission
│   ├── layout.tsx                    # Root layout with navigation & providers
│   └── globals.css                   # Global styles & Tailwind directives
├── components/                       # React Components
│   ├── ui/                           # Base design primitives (shadcn/ui + Radix)
│   ├── features/                     # Domain modules (AcupointCard, CitationBadge)
│   └── layout/                       # Header, Footer, DisclaimerBanner
├── lib/                              # Server and Shared Library Layer
│   ├── supabase/                     # Supabase client configurations (server, client)
│   ├── gemini/                       # Gemini SDK wrapper, model abstractions
│   ├── rag/                          # Retrieval orchestrator, context assembler, prompts
│   │   ├── hybrid-retrieval.ts       # Calls match_chunks_hybrid stored procedure
│   │   ├── prompt-builder.ts         # Assembles bounded context + evidence tags
│   │   ├── citation-validator.ts     # Deterministic [Cn] citation verification
│   │   └── guardrails.ts             # Prohibited medical intent detection
│   └── utils/                        # Formatting, diacritic stripping, validation helpers
├── messages/                         # Internationalization dictionaries
│   └── vi.json                       # Vietnamese translations (default)
├── scripts/                          # Automation & Data Ingestion
│   └── ingestion/                    # Python Ingestion Pipeline
│       ├── ingest.py                 # Main CLI runner
│       ├── chunker.py                # Semantic & sentence-aware chunker
│       ├── embedder.py               # Gemini text-embedding-004 wrapper
│       ├── extractors/               # Text/PDF extraction (pdfplumber)
│       └── requirements.txt          # Python dependencies
├── supabase/                         # Database migrations, seed data, and schema
│   ├── migrations/                   # Sequential SQL migrations
│   │   ├── 20261119000000_schema.sql # Core tables & translation pattern
│   │   └── 20261119000001_search.sql # match_chunks_hybrid stored procedure
│   └── seed/                         # Canonical seed data (WHO, Tuệ Tĩnh)
│       ├── meridians.sql             # 14 primary meridians
│       └── acupoints.sql             # Priority clinical acupoints
├── public/                           # Static assets, diagrams, fonts
├── package.json                      # Single project dependencies
└── tsconfig.json                     # Strict TypeScript path mapping (@/*)
```

---

## 3. Infrastructure, Services & Realistic Cost Analysis

The MVP is engineered to operate efficiently using free tiers where technically sufficient, while candidly documenting constraints, operational costs, and scaling triggers.

### 3.1 Service Role and Free-Tier Suitability

| Service | Role in MVP | Free-Tier Limits | Suitability for MVP | Upgrade Trigger |
|---|---|---|---|---|
| **Supabase** | PostgreSQL 15+, pgvector, Auth, Storage | 500 MB DB disk, 1 GB file storage, 50,000 MAU, auto-pause after 7 days inactivity | **Fully Sufficient for MVP:** 400 acupoints + 10 documents consume < 25 MB. | When database exceeds 500 MB or continuous production uptime without auto-pause is required ($25/mo Pro). |
| **Vercel** | Web hosting, SSR, Edge Middleware | 100 GB bandwidth, 6,000 compute minutes, 60s function timeout | **Fully Sufficient for MVP:** Educational traffic fits comfortably in Hobby tier. | Custom team domains, team collaboration, or SLA requirements ($20/seat/mo). |
| **Google Gemini API** | Embeddings (`text-embedding-004`) & LLM (`gemini-1.5-flash`) | Free tier has rate limits (15 RPM / 1M TPM for Flash; 1,500 RPM for embeddings) | **Sufficient with Quota Guards:** Development & low-volume testing fit free tier. | When sustained traffic exceeds 15 requests/minute or enterprise privacy guarantees are needed. |

### 3.2 Expected Operating Cost Breakdown

> **Important Principle:** The system is **not guaranteed to cost $0/month indefinitely**. While prototyping and low-volume staging can operate at $0 on promotional free tiers, production deployments incur practical costs:

1. **Domain Name Registration:** ~$10–$30/year (e.g., `meridianai.vn` or `.com`).
2. **Gemini API Token Consumption:**
   - Embeddings (`text-embedding-004`): ~$0.025 per 1,000,000 tokens. Ingesting 10 documents (~100,000 words) costs **< $0.05**.
   - Generation (`gemini-1.5-flash`): ~$0.075 per 1,000,000 input tokens / $0.30 per 1,000,000 output tokens. 1,000 typical RAG queries (~2,000 tokens context each) cost **~$0.20 to $0.50**.
   - **GCP Budget Alerts:** A hard spending cap of $5.00/month must be configured in Google Cloud Console from day one.
3. **Supabase Inactivity Management:** On the free tier, Supabase pauses projects inactive for 7 consecutive days. During active testing, this is not an issue, but production environments require either regular health-check pings or an upgrade to the $25/mo Pro plan.

---

## 4. Database & Hybrid Retrieval Architecture

### 4.1 Hybrid Retrieval via `match_chunks_hybrid`

Retrieval does not rely on multiple application-level roundtrips or client-side ranking. Instead, a single stored procedure in PostgreSQL executes dense vector cosine similarity and full-text keyword ranking in parallel, combining results via **Reciprocal Rank Fusion (RRF)**:

```
User Query: "Châm huyệt Hợp Cốc trị đau đầu"
                        │
                        ▼
Next.js Server: Generates 768-dim vector via Gemini API
                        │
                        ▼
Supabase RPC: match_chunks_hybrid(query_text, query_embedding, match_count, rrf_k)
 ┌──────────────────────────────────────┬──────────────────────────────────────┐
 │ Dense Retrieval (pgvector)           │ Sparse Keyword Retrieval (tsvector)  │
 │ - Embedding <=> query_embedding      │ - fts_vector @@ websearch_to_tsquery │
 │ - Top-25 candidates by cosine dist.  │ - Top-25 candidates by ts_rank       │
 └──────────────────┬───────────────────┴──────────────────┬───────────────────┘
                    │                                      │
                    └──────────────────┬───────────────────┘
                                       ▼
                       Reciprocal Rank Fusion (RRF)
                  Score = 1/(k + Rank_dense) + 1/(k + Rank_sparse)
                                       │
                                       ▼
                 Filter: kd.status = 'indexed' AND kd.is_active = true
                 Filter: Minimum Similarity Score >= Threshold
                                       │
                                       ▼
                     Top-8 Fused Chunks with Metadata
```

- **Vector Search:** Uses `pgvector` with HNSW index (`m=16, ef_construction=64`) if supported by the environment, or IVFFlat / exact scan as fallback.
- **Keyword Search:** PostgreSQL full-text search with `tsvector` and `unaccent` dictionary configuration (handling Vietnamese diacritic and non-diacritic matches).
- **Accurate Description:** Full-text search is driven by PostgreSQL's native `tsvector` and `ts_rank_cd`, **not BM25**.

---

## 5. Security, Privacy & Medical Safety Architecture

### 5.1 Server-Only Secret Isolation
- `GEMINI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are strictly server-side environment variables.
- Client components only ever receive public tokens via `@supabase/ssr` with Row Level Security (RLS) enforcement.
- Automated Husky pre-commit hooks scan for secret leakage.

### 5.2 Stateless Chat vs. External API Privacy Reality
- **Stateless Server Architecture:** The application does not persist user chat sessions, user prompts, or conversational dialogue in relational user profiles.
- **External AI Boundary:** Sending queries to external LLM providers (Google Gemini) inherently transmits query content over the network to Google servers. To manage this:
  - System prompts and UI banners advise users: *"Không nhập thông tin bệnh nhân, tên tuổi hoặc bệnh án cá nhân."*
  - Pre-processing sanitizes query strings, stripping potential identification patterns (phone numbers, emails) before transmission.

### 5.3 Audit Logging vs. User Feedback
The database strictly decouples operational quality logs from user evaluations:
1. `chat_audit_logs`: Records latency, chunk IDs, query text, fallback flags, and token counts for retrieval optimization. Contains no user account links.
2. `chat_feedback`: Stores thumbs up/down, error reports, and user-provided commentary linked optionally to audit log IDs.

### 5.4 Hardcoded Medical Disclaimers
Medical safety disclaimers are **never generated by the LLM**. They are hard-coded into the API response stream at the server boundary:
> *⚠️ Thông tin chỉ mang tính giáo dục và tra cứu tri thức y học cổ truyền. Tuyệt đối không thay thế chỉ định của bác sĩ hoặc chuyên gia y tế.*

---

## 6. Rate Limiting Strategy

For the MVP, MERIDIAN AI avoids the operational overhead of a dedicated Redis cluster, adopting a defense-in-depth approach:

1. **Payload & Input Limits:** Route handlers strictly enforce Zod validation (queries limited to 1–1,000 characters).
2. **Instance-Local Rate Limiting:** In-memory token bucket limits requests per IP (e.g., 15 chat queries/minute).
3. **Limitations of Instance-Local Limits:** In serverless environments (Vercel), instances scale dynamically. An attacker distributing requests across multiple edge regions can partially bypass memory-bound rate limiters.
4. **Upstream Quotas & Budgets:** Hard budget caps and rate limits configured in Google Cloud Console ensure billing cannot run away.
5. **Distributed Redis Trigger:** A distributed Redis cache (e.g., Upstash) will be introduced only when public traffic justifies multi-instance coordinated throttling (Phase 4/5).

---

## 7. Evolution Path: Future AI Research Center

While the MVP utilizes a direct Python CLI (`scripts/ingestion/ingest.py`) for data loading, the system design lays the architectural groundwork for a comprehensive **AI Research Center**:

```
[Phase 0–3: MVP]           [Phase 5: Future AI Research Center]
Python CLI Ingestion   ──►  Automated PubMed / Classical Text Crawler
Local validation            Document Layout Extraction (OCR, Tables)
Single-doc embedding        AI Structured Knowledge Extraction (Acupoint, Herbs)
CLI metadata tagging        Contradiction & Duplicate Detection
Manual database seed        Web Admin Review Portal & Provenance Tracker
                            Scheduled Automated Knowledge Refresh
```

The data models (`knowledge_documents`, `document_chunks`, `evidence_level`) explicitly include provenance fields (`doi`, `isbn`, `license_type`, `peer_reviewed`, `contradiction_notes`) to support this automation without schema migration.
