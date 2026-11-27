# MERIDIAN AI — Traditional Medicine Knowledge Platform

> An AI-powered knowledge platform for acupoints, meridian systems, electrodiagnosis, and traditional medicine education.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Current Status](#current-status)
- [Technology Stack](#technology-stack)
- [Documentation Index](#documentation-index)
- [Quick Start (Development)](#quick-start-development)
- [Project Structure](#project-structure)
- [Contributing](#contributing)
- [Medical Disclaimer](#medical-disclaimer)
- [License](#license)

---

## Project Overview

**MERIDIAN AI** is a multilingual, AI-powered knowledge platform for traditional medicine practitioners, students, and researchers. The platform provides:

- 📍 **Acupoint Database** — searchable, referenced acupoint records with anatomical locations and clinical indications
- 🌊 **Meridian Explorer** — interactive and textual exploration of the 14 primary meridian systems
- ⚡ **Electrodiagnosis Library** — curated knowledge on electrical diagnostic methods used in integrative medicine
- 📚 **Knowledge Library** — verified, source-linked documents from classical and modern texts
- 🤖 **AI Knowledge Assistant** — RAG-powered chat that cites only approved sources, distinguishes classical from scientific evidence, and respects medical safety boundaries
- 🛡️ **Knowledge Verification** — verified provenance and evidence level tagging for all published items

The MVP defaults to **Vietnamese**. The architecture is fully multilingual-ready for English and Simplified Chinese without structural changes.

---

## Current Status

| Phase | Status |
|---|---|
| Documentation & Architecture Audit | ✅ Complete & Approved |
| Project Scaffolding (Milestone 0) | ⬜ Pending approval |
| Canonical Content Pages (Milestone 1) | ⬜ Pending |
| Hybrid Search & AI RAG (Milestone 2) | ⬜ Pending |
| Python CLI Ingestion (Milestone 3) | ⬜ Pending |
| Launch Hardening (Milestone 4) | ⬜ Pending |

---

## Technology Stack

| Layer | Technology | Rationale |
|---|---|---|
| Frontend Framework | Next.js 15 / 14 (App Router) | SSR, RSC, streaming, Vercel-native modular monolith |
| Language | TypeScript 5.x | Strict type safety across application and API layer |
| UI System | shadcn/ui + Tailwind CSS v3 | Accessible, composable, customisable |
| Backend API | Next.js Route Handlers | Collocated with frontend, serverless execution |
| Database | Supabase (PostgreSQL 15+) | Managed PostgreSQL, Auth, and Storage |
| Vector & Hybrid Search | pgvector + tsvector via `match_chunks_hybrid` | PostgreSQL-native Reciprocal Rank Fusion (RRF) |
| AI Provider | Google Gemini API | `text-embedding-004` (768-dim) + `gemini-1.5-flash` streaming |
| Document Ingestion | Python 3.11+ CLI (`scripts/ingestion/`) | PDF/text extraction, chunking, and embedding generation |
| Hosting | Vercel | Global edge delivery, serverless API execution |
| Repo | GitHub | CI/CD via GitHub Actions |

> See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/PRE_IMPLEMENTATION_AUDIT.md](docs/PRE_IMPLEMENTATION_AUDIT.md) for full architectural evaluations.

---

## Documentation Index

| Document | Description |
|---|---|
| [docs/PRE_IMPLEMENTATION_AUDIT.md](docs/PRE_IMPLEMENTATION_AUDIT.md) | **Critical architecture review, decisions, and feasibility audit** |
| [docs/PRODUCT_SPECIFICATION.md](docs/PRODUCT_SPECIFICATION.md) | Features, user personas, MVP scope, and acceptance criteria |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | System architecture, modular layout, deployment, risk analysis |
| [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md) | Full PostgreSQL schema, `match_chunks_hybrid` stored procedure |
| [docs/AI_RAG_DESIGN.md](docs/AI_RAG_DESIGN.md) | RAG pipeline, embedding strategy, guardrails, citation verification |
| [docs/USER_FLOWS.md](docs/USER_FLOWS.md) | User journey diagrams for all MVP features |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Milestone plan from MVP to v2.0 |
| [docs/SECURITY_AND_MEDICAL_SAFETY.md](docs/SECURITY_AND_MEDICAL_SAFETY.md) | Security controls, medical safety guardrails, legal considerations |
| [docs/MULTILINGUAL_STRATEGY.md](docs/MULTILINGUAL_STRATEGY.md) | i18n architecture, translation workflow, locale handling |

---

## Quick Start (Development)

> ⚠️ Do not run this until the project scaffolding milestone is approved.

```bash
# 1. Clone the repository
git clone https://github.com/your-org/meridian-ai.git
cd meridian-ai

# 2. Install dependencies
npm install  # or pnpm install

# 3. Configure environment variables
cp .env.example .env.local
# Fill in Supabase URL, Supabase anon key, Gemini API key

# 4. Apply database migrations
npx supabase db push

# 5. Start development server
npm run dev
```

---

## Project Structure

```text
meridian-ai/
├── app/                        # Next.js App Router (Public routes & APIs)
│   ├── (public)/               # Acupoints, meridians, library, landing page
│   ├── chat/                   # AI Knowledge Assistant interface
│   └── api/                    # Route Handlers (/api/chat, /api/search)
├── components/                 # React UI components (shadcn/ui + features)
├── lib/                        # Server libraries, Supabase clients, Gemini SDK, RAG
├── messages/                   # next-intl i18n dictionaries (vi.json default)
├── scripts/                    # Automation & Data Ingestion
│   └── ingestion/              # Python CLI for document extraction & embedding
├── supabase/                   # Migrations, seed data, match_chunks_hybrid SQL
├── public/                     # Static assets, anatomical diagrams, icons
├── docs/                       # Architecture, audit, and product specifications
├── package.json                # Single root package configuration
└── tsconfig.json               # TypeScript path mappings (@/*)
```

---

## Contributing

Contributions require source citations and domain expert verification. All data contributions must follow authoritative reference sources (WHO, standard Ministry of Health guidelines, public domain classical treatises).

---

## Medical Disclaimer

MERIDIAN AI provides educational and reference information only. This platform does **not** provide medical diagnoses, prescriptions, or treatment plans. All content is for educational purposes and must not replace consultation with a qualified healthcare professional.

The AI assistant is strictly source-bounded to the approved knowledge base and will explicitly state when information is unavailable or uncertain.

---

## License

Copyright © 2026 MERIDIAN AI Project. All rights reserved.
