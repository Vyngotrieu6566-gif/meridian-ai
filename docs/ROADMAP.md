# Project Roadmap — MERIDIAN AI

**Version:** 1.0.0  
**Status:** Approved Roadmap  
**Last Updated:** 2026-11-19  

---

## 1. Delivery Strategy

MERIDIAN AI follows an **incremental delivery model** structured as a single modular Next.js application. Each milestone delivers an end-to-end testable capability. Milestones avoid premature complexity (no monorepos, no microservices, no distributed caches in early phases).

```
Phase 0: Foundation (Milestone 0)           ████░░░░░░░░░░░░░░░░░░░░
Phase 1: Canonical Content (Milestone 1)    ░░░░████████░░░░░░░░░░░░
Phase 2: Hybrid Search & AI (Milestone 2)   ░░░░░░░░████████░░░░░░░░
Phase 3: Python CLI Ingestion (Milestone 3) ░░░░░░░░░░░░████████░░░░
Phase 4: Launch Hardening (Milestone 4)     ░░░░░░░░░░░░░░░░████░░░░
Phase 5: Future AI Research Center & Scale  ░░░░░░░░░░░░░░░░░░░░████
```

---

## 2. Phase 0: Foundation (Milestone 0)

**Goal:** Clean development environment, single modular Next.js application, Supabase database foundation, and automated CI pipeline.

**Estimated Duration:** 1 week

### Deliverables & Tasks
- [ ] Initialize Next.js (App Router, TypeScript strict mode, Tailwind CSS v3.4.x, shadcn/ui base).
- [ ] Establish modular directory structure (`app/`, `components/`, `lib/`, `scripts/ingestion/`, `supabase/`).
- [ ] Setup Supabase Free Tier project (local dev + hosted).
- [ ] Apply initial database migrations:
  - [ ] Extensions: `uuid-ossp`, `vector`, `unaccent`, `pg_trgm`.
  - [ ] Locales (`vi` active default, `en` and `zh-CN` schema-ready).
  - [ ] Canonical tables: `meridians`, `meridian_translations`, `acupoints`, `acupoint_translations`.
  - [ ] Knowledge tables: `knowledge_documents`, `document_chunks` (with 768-dim vector & FTS).
  - [ ] Telemetry tables: `chat_audit_logs`, `chat_feedback`.
  - [ ] Stored procedure: `match_chunks_hybrid` (PostgreSQL RRF fusion).
  - [ ] Complete Row Level Security (RLS) policies.
- [ ] Configure GitHub repository with branch protection and GitHub Actions CI (lint, type-check).
- [ ] Setup Vercel project with preview deployment triggers.
- [ ] Seed canonical data:
  - [ ] 14 primary meridians (Vietnamese translations, WHO standard codes).
  - [ ] 60 high-priority clinical acupoints with authoritative source provenance.

### Exit Criteria
- `pnpm dev` or `npm run dev` starts cleanly without errors.
- Database migrations and stored procedures execute without syntax errors.
- Canonical seed script populates 14 meridians and 60 acupoints.
- GitHub Actions CI passes on push.

---

## 3. Phase 1: Canonical Content Pages (Milestone 1)

**Goal:** Public users can explore, search, and view authoritative meridian and acupoint data with evidence classifications.

**Estimated Duration:** 2 weeks  
**Prerequisite:** Milestone 0 approved

### Deliverables & Tasks
- [ ] Homepage (`/`) with hero search bar, meridian navigation cards, and featured clinical points.
- [ ] Meridian directory (`/meridians`) and detail view (`/meridians/[code]`).
- [ ] Acupoint directory (`/acupoints`) with filtering by meridian, element, and evidence level.
- [ ] Acupoint detail view (`/acupoints/[code]`):
  - [ ] Anatomical location and needling guidelines (depth/angle).
  - [ ] Indications, contraindications, and classical aphorisms.
  - [ ] Evidence level and knowledge type badges.
  - [ ] Direct references to authoritative source texts.
- [ ] Knowledge library browse view (`/library`) and document view (`/library/[id]`).
- [ ] Vietnamese diacritic-insensitive search bar in layout header.
- [ ] Hardcoded medical disclaimer banner in footer and detail pages.

### Exit Criteria
- All 60 seeded acupoints and 14 meridians render with responsive UI (mobile 375px to desktop 1440px).
- Lighthouse performance, accessibility, and SEO scores > 90.

---

## 4. Phase 2: Hybrid Retrieval & AI Knowledge Assistant (Milestone 2)

**Goal:** Grounded RAG assistant with streaming responses, verifiable citations, and strict medical guardrails.

**Estimated Duration:** 2 weeks  
**Prerequisite:** Milestone 1 approved

### Deliverables & Tasks
- [ ] Gemini API integration (`lib/gemini/`) utilizing official Google GenAI SDK.
- [ ] Implement hybrid retrieval caller (`lib/rag/hybrid-retrieval.ts`) invoking `match_chunks_hybrid`.
- [ ] Build context assembler and system prompt builder with evidence level tags.
- [ ] Streaming AI chat endpoint (`POST /api/chat`) with Server-Sent Events (SSE).
- [ ] Deterministic citation verification pipeline (extracts `[Cn]`, validates against context, strips invalid citations).
- [ ] Medical guardrail interceptor (detects acute emergency terms, strips autonomous diagnosis).
- [ ] Server-side hardcoded medical disclaimer injection.
- [ ] Chat UI (`/chat`):
  - [ ] Streaming markdown rendering.
  - [ ] Interactive citation badges with popover source previews.
  - [ ] Ephemeral session management (cleared on tab close).
  - [ ] User feedback buttons (Thumbs Up / Down) recording to `chat_feedback`.
- [ ] Asynchronous operational telemetry logger (`chat_audit_logs`).

### Exit Criteria
- AI assistant responds in under 3 seconds with streaming output.
- Responses accurately cite knowledge chunks without fabricating citations.
- System correctly triggers fallback message when asked out-of-scope medical questions.

---

## 5. Phase 3: Python Ingestion Workflow (Milestone 3)

**Goal:** Reliable, reproducible Python CLI workflow for parsing, chunking, embedding, and indexing documents into the approved knowledge base.

**Estimated Duration:** 1.5 weeks  
**Prerequisite:** Milestone 2 approved

### Deliverables & Tasks
- [ ] Establish standalone Python module under `scripts/ingestion/`.
- [ ] PDF and text extractors using `pdfplumber` with section and page header preservation.
- [ ] Sentence-aware chunker with metadata injection (`knowledge_type`, `evidence_level`, `source_reference`).
- [ ] Batch embedding generator using Gemini `text-embedding-004` with rate-limit backoff.
- [ ] Supabase upsert script inserting records into `knowledge_documents` and `document_chunks`.
- [ ] CLI runner (`python scripts/ingestion/ingest.py --file doc.pdf --type textbook --evidence expert_consensus`).
- [ ] Ingest 5–10 curated, legally verified TVM reference texts.

### Exit Criteria
- Admin can ingest a complete reference PDF from the CLI in one command.
- Newly indexed document chunks are immediately searchable in RAG chat.

---

## 6. Phase 4: Launch Hardening & Production Operations (Milestone 4)

**Goal:** Security validation, operational monitoring, and deployment of the public MVP.

**Estimated Duration:** 1 week  
**Prerequisite:** Milestone 3 approved

### Deliverables & Tasks
- [ ] Security audit: verify zero client-side leakage of server API keys.
- [ ] Apply payload size validation and instance-local rate limiting.
- [ ] Configure Google Cloud budget limits ($5/month ceiling) and usage alerts.
- [ ] Publish mandatory legal pages: Terms of Service, Privacy Notice, Medical Disclaimers.
- [ ] Verify Supabase automated backup and inactivity keep-alive strategy.
- [ ] Execute 50-query Vietnamese benchmark test suite assessing retrieval recall and citation precision.
- [ ] Deploy to production Vercel + production Supabase instances.

---

## 7. Phase 5: Future AI Research Center & Enhancements (Post-MVP)

**Goal:** Advanced academic research capabilities, automated discovery, and multimodal features.

### Enhancements
- [ ] **AI Research Center:**
  - Automated open-access literature crawler (PubMed / Europe PMC for acupuncture and electrodiagnosis).
  - Structured knowledge extraction pipeline converting research papers into entity graphs.
  - Contradiction and discrepancy detection between classical texts and clinical trials.
  - Web-based peer-review and curator approval interface.
- [ ] **Multilingual Expansion (v2.0):** Activate English (`en`) and Simplified Chinese (`zh-CN`).
- [ ] **Interactive 3D/SVG Body Map:** Anatomical visualization linking acupoints and meridian flows.
- [ ] **Distributed Infrastructure:** Introduce Upstash Redis if high concurrent multi-instance traffic emerges.
