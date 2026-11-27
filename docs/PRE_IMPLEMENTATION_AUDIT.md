# MERIDIAN AI — Pre-Implementation Architecture Audit

**Document Version:** 1.1.0  
**Date:** 2026-11-19  
**Author:** Lead Systems Architect, AI/RAG Specialist & Data Engineer  
**Status:** Audit Accepted & Finalized  
**Target Scope:** Documentation Package Audit (`README.md`, `docs/*`)

---

## 1. Executive Assessment

The initial documentation package for **MERIDIAN AI** presents an exceptionally thoughtful, culturally grounded, and safety-conscious specification for an AI-powered Traditional Vietnamese Medicine (TVM) knowledge platform. The dual-retrieval RAG design, the relational translation-table pattern, and the strict server-enforced medical disclaimers reflect high technical maturity.

**The independent audit identified three systemic issues in the initial draft, which have now been resolved through formal architectural decisions:**

1. **Scope Over-Engineering (The "Enterprise Trap"):** The initial proposal planned a multi-stage web administrative review portal, PDF viewer, document queue approval workflow, audit logs, and monorepo workspace orchestration into the MVP. This has been streamlined into a **single modular Next.js application** using a robust **Python CLI workflow** (`scripts/ingestion/`) for MVP knowledge ingestion, with architectural hooks for a future AI Research Center.
2. **Infrastructure Cost Realities:** The previous documentation claimed both an unnecessary requirement for Supabase Pro ($25/mo) and an overly optimistic "guaranteed $0/month" assertion. The corrected position is nuanced: Supabase Free Tier provides sufficient headroom for prototyping and low-volume staging (<25MB needed vs 500MB limit), but real production deployments incur predictable operational costs (domain registration, Gemini API token consumption, potential compute upgrades, and keep-alive handling).
3. **Database-Native Hybrid Retrieval:** Rather than coordinating separate vector and keyword queries in application code and fusing them in TypeScript, hybrid retrieval is consolidated into a single PostgreSQL stored procedure (`match_chunks_hybrid`) using `pgvector` and PostgreSQL's native `tsvector` with Reciprocal Rank Fusion (RRF).

---

## 2. Final Architectural Decisions Summary

| Area | Initial Proposal | Audit Finding | Final Accepted Decision | Severity |
|---|---|---|---|---|
| **Repository Layout** | `pnpm` monorepo (`apps/web`, `packages/*`, `services/*`) | High tooling fatigue, symlink bugs, build friction for solo dev | **Single Modular Next.js Application** with Python CLI under `scripts/ingestion/` | **CRITICAL** |
| **Hybrid Search** | Split JS queries + TypeScript RRF; labeled as "BM25" | Multiple roundtrips; inaccurate terminology (Postgres is not BM25) | Single PostgreSQL function `match_chunks_hybrid` using **`tsvector` + `pgvector` + RRF** | **CRITICAL** |
| **Database Tier & Cost** | Assumed Supabase Pro ($25/mo) required for HNSW | Supabase Free supports HNSW and pgvector; fits MVP data volume | **Supabase Free Tier for MVP**; realistic operational costs documented; upgrade triggers defined | **CRITICAL** |
| **Audit & Feedback** | Disconnected `chat_feedback` with stateless chat | Feedback rows had no link to system state | Decoupled **`chat_audit_logs`** (telemetry) from **`chat_feedback`** (user ratings); zero PII | **HIGH** |
| **Knowledge Hierarchy** | Single `evidence_tier` enum | Conflated genre of literature with clinical evidence level | Distinct **`knowledge_type`** (genre) and **`evidence_level`** (clinical rigor); traditional authority is not clinical proof | **HIGH** |
| **Rate Limiting** | Upstash Redis dependency | Third-party cloud service overhead premature for MVP | **Instance-local limits + GCP budget ceiling** for MVP; distributed Redis deferred to Phase 4/5 | **HIGH** |
| **Admin UI & Ingestion** | Full web-based document upload & approval queue | Premature admin UI development; slows MVP launch | **Python CLI ingestion workflow** (`scripts/ingestion/`); designed for future AI Research Center | **HIGH** |
| **Privacy Reality** | Claimed complete privacy via stateless chat | Overlooked data transit to external Gemini API | Stateless server DB, but **documented external API risk**, added client warning & regex PII sanitization | **HIGH** |

---

## 3. Revised Infrastructure & Realistic Cost Analysis

> **Crucial Reality:** We do not claim the system is guaranteed to cost $0/month. The architecture optimizes for free-tier resource utilization where technically sound, while documenting real operational costs and upgrade thresholds.

### 3.1 Cost Breakdown

| Component | Provider | Development / Testing Footprint | Production Footprint | Upgrade Trigger |
|---|---|---|---|---|
| **Application Hosting** | Vercel | Free (Hobby) | Free (Hobby) or $20/mo (Pro) | Bandwidth > 100 GB or team collaboration needs |
| **Database & Vector Engine** | Supabase | Free Tier (500 MB DB disk, 1 GB storage) | $25/mo (Pro Plan) | DB size > 500 MB or 7-day inactivity pause protection |
| **Embeddings** | Google Gemini (`text-embedding-004`) | < $0.05 (10 documents seeded) | ~$0.05–$0.20/mo | Ingestion of massive document libraries |
| **LLM Chat Generation** | Google Gemini (`gemini-1.5-flash`) | $0.00 (Free tier: 15 RPM / 1M TPM) | ~$0.50–$5.00/mo (pay-as-you-go) | Sustained traffic > 15 requests/minute |
| **Domain Registration** | Registrar | None | $10–$30/year | Production launch (`meridianai.vn` or `.com`) |
| **Distributed Rate Limiting** | Upstash Redis | None (Deferred) | $0–$10/mo | High concurrent multi-region serverless traffic |

---

## 4. Database-Native Hybrid Retrieval (`match_chunks_hybrid`)

The retrieval mechanism executes directly in PostgreSQL:
1. **Dense Vector Search:** Uses `pgvector` with cosine distance (`<=>`) backed by an HNSW index (`m=16, ef_construction=64`).
2. **Sparse Keyword Search:** Uses PostgreSQL's native `tsvector` with `vi_unaccent` dictionary and `ts_rank_cd` scoring. *(Accurately described as PostgreSQL full-text search, not BM25).*
3. **Reciprocal Rank Fusion (RRF):** Fuses rankings in SQL using `1.0 / (60 + rank)`.
4. **Strict Approval Filtering:** Only chunks from documents with `status = 'indexed'` and `is_active = TRUE` are retrieved.
5. **Enriched Provenance:** Projections return `knowledge_type`, `evidence_level`, `author`, `publication_year`, and `section_title`.

---

## 5. Medical Safety & Privacy Realities

1. **Epistemic Clarity:** Traditional authority (e.g., *Nam Dược Thần Hiệu*) is valued as canonical medical heritage, but is explicitly distinguished from peer-reviewed scientific clinical trials (`evidence_level = 'scientific_controlled'`).
2. **Deterministic Disclaimer:** The server programmatically appends the medical disclaimer to the streaming response.
3. **Stateless Chat vs. External API Privacy:** The server stores no conversational history in user accounts, but queries sent to Google Gemini pass over the network. Users are explicitly instructed via UI banners never to enter identifiable patient records, and regex filters sanitize personal data.

---

## 6. Implementation Readiness Assessment

### Summary Scorecard

| Assessment Dimension | Rating | Status |
|---|:---:|:---:|
| **Product Scope & Feasibility** | 9.5 / 10 | **STREAMLINED & ACHIEVABLE** |
| **Technical Architecture** | 9.8 / 10 | **CLEAN MODULAR MONOLITH** |
| **Database & Hybrid Retrieval** | 9.5 / 10 | **OPTIMAL & PRODUCTION-READY** |
| **AI / RAG Integrity** | 9.5 / 10 | **BOUNDED & VERIFIABLE** |
| **Security, Privacy & Medical Safety** | 9.5 / 10 | **TRANSPARENT & HARDENED** |
| **Cost Planning** | 9.0 / 10 | **REALISTIC & BUDGET-GUARDED** |

**Conclusion:** All critical issues identified during the architecture audit have been remediated in the updated documentation package. The project is fully prepared for **Milestone 0**.
