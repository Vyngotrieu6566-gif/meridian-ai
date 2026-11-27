# Product Specification — MERIDIAN AI

**Version:** 1.0.0 (MVP)  
**Status:** Approved Specification  
**Language:** Vietnamese (default); multilingual-ready for English and Simplified Chinese  
**Last Updated:** 2026-11-19  

---

## 1. Vision and Goals

### 1.1 Product Vision
MERIDIAN AI is a trusted, AI-augmented knowledge platform for traditional medicine — serving practitioners, educators, students, and researchers who need fast access to verified, cited knowledge on acupoints, meridian systems, electrodiagnosis, and classical texts.

### 1.2 Core Design Principles

| Principle | Implementation |
|---|---|
| **Verified First** | All knowledge content is source-linked; unverified content cannot be published |
| **AI as Assistant, Not Authority** | AI cites only approved sources; refuses to speculate or diagnose |
| **Traditional & Scientific Epistemic Clarity** | Strictly separates genre of literature (`knowledge_type`) from clinical rigor (`evidence_level`); traditional authority is not treated as modern clinical proof |
| **Safety Before Completeness** | Missing citations → AI says "I don't know" rather than hallucinate |
| **Multilingual by Design** | Relational translation table pattern supports future English and Chinese without schema redesign |
| **Privacy Preserving & Data Minimization** | Stateless chat on server; no patient health data or PII collected |

---

## 2. User Personas

### 2.1 Thầy Thuốc & Thực Hành Viên (Clinical Practitioners & TCM Specialists)
- **Who:** Bác sĩ, y sĩ YHCT, thầy thuốc châm cứu, chuyên viên phục hồi chức năng đã có kiến thức và kinh nghiệm Đông y
- **Goal:** Tra cứu nhắc nhớ nhanh vị trí huyệt vị, thông số điện chẩn/điện châm, phối ngũ huyệt, liều lượng thuốc Nam (khô/tươi) và liệu trình điều trị chuẩn Bộ Y tế
- **Pain points:** Phải tra cứu nhiều tài liệu rời rạc; liều lượng thuốc Nam tươi/khô thiếu chuẩn hóa; không có trợ lý AI chuyên môn tóm tắt phác đồ 5 phần chuẩn tắc
- **Key features:** Clinical Reference Copilot (5 phần chuẩn mực), tra cứu huyệt đạo & kinh lạc, thư viện vị thuốc Nam (liều khô/tươi), phác đồ lâm sàng & dấu hiệu cờ đỏ

### 2.2 Sinh Viên Y Dược & Học Viên Sau Đại Học (TCM Students & Trainees)
- **Who:** Sinh viên đại học y dược chuyên ngành YHCT, học viên chuyên khoa
- **Goal:** Ôn luyện kinh lạc, nguyên lý phối huyệt, biện chứng luận trị và kỹ thuật điện châm
- **Pain points:** Thiếu các phác đồ mẫu chuẩn hóa có dẫn nguồn y văn và nghiên cứu đối chứng
- **Key features:** Meridian explorer, thư viện y văn có trích dẫn [C1], [C2], phân tầng chứng cứ

### 2.3 Nhà Nghiên Cứu & Bác Sĩ Đa Khoa (Integrative Medicine Researchers)
- **Who:** Bác sĩ Tây y quan tâm Đông y, nhà nghiên cứu điện sinh lý kinh lạc (Ryodoraku)
- **Goal:** Đối chiếu phác đồ YHCT với sinh lý học hiện đại và thông số điện sinh học
- **Key features:** Hybrid knowledge search, thông số điện châm (Hz, dạng sóng), liên kết DOI

---

## 3. MVP Feature Scope

### 3.1 Feature List (Revised Lean MVP)

| # | Feature | Priority | Implementation Method |
|---|---|---|---|
| F-01 | Homepage with platform overview and navigation | P0 | Next.js Server Components |
| F-02 | Acupoint search (name, code, indication, meridian) | P0 | PostgreSQL FTS (`vi_unaccent`) |
| F-03 | Acupoint detail page (location, indications, contraindications, sources) | P0 | SSR with direct reference citations |
| F-04 | Meridian list and detail page (14 primary systems) | P0 | SSR with linked acupoints |
| F-05 | Electrodiagnosis knowledge library (browse and read) | P0 | SSR + ISR library views |
| F-06 | Full-text knowledge search across content types | P0 | PostgreSQL text search (`tsvector`) |
| F-07 | AI Clinical Reference Copilot chat interface (5-part structure) | P0 | Streaming RAG with Gemini Flash |
| F-08 | AI suggested questions on context pages | P1 | Pre-computed context prompts |
| F-09 | AI response citations linking to source documents | P0 | Deterministic `[Cn]` verification |
| F-10 | Knowledge data seeding (canonical records & data_seed templates) | P0 | Structured SQL seed scripts (WHO standards) |
| F-11 | Document ingestion & embedding workflow | P0 | Standalone Python CLI (`scripts/ingestion/`) |
| F-12 | Responsive design (mobile-first academic palette) | P0 | Tailwind CSS + shadcn/ui |
| F-13 | Thuốc Nam (Nam Dược) database (khô/tươi, tính vị quy kinh, kiêng kỵ) | P0 | PostgreSQL `herbs_nam_duoc` |
| F-14 | Phác đồ lâm sàng chuẩn hóa (pháp trị, phối huyệt, điện châm, cờ đỏ) | P0 | PostgreSQL `clinical_protocols` |

### 3.2 Out of Scope for MVP (Postponed to Phase 5 / v2.0)

| Feature | Target Phase | Rationale for Postponement |
|---|---|---|
| Web Admin Review Portal (`/admin/review`) | Phase 5 | Ingestion handled cleanly via Python CLI for solo developer |
| Web Acupoint CRUD UI (`/admin/acupoints/*`) | Phase 5 | Canonical data populated via authoritative SQL seed files |
| Interactive SVG/3D body map | Phase 5 | High frontend complexity; requires stable content baseline |
| Learning paths, Flashcards, Quizzes | Phase 5 | Secondary educational features; test RAG accuracy first |
| User bookmarks and persistent reading history | Phase 5 | Requires user authentication and state storage |
| English and Chinese UI active locales | v2.0 | Schema is multilingual-ready; activate when translated content exists |
| AI Research Center (automated crawling/extraction)| Phase 5 | Ingestion CLI serves as foundational prototype |

---

## 4. Acceptance Criteria (MVP)

### F-02 / F-03: Acupoint Search & Detail
- [ ] User can search acupoints by Vietnamese name, non-diacritic query, standard code (e.g., LU-9, LI-4), or indication.
- [ ] Search returns results within 2 seconds.
- [ ] Detail page displays: standard code, Vietnamese name, meridian, anatomical landmark description, needling depth/angle, indications, contraindications, and authoritative source reference.
- [ ] Evidence classification (`knowledge_type` and `evidence_level`) is clearly displayed on every record.

### F-07 / F-09: AI Chat with Citations
- [ ] AI responds strictly from approved knowledge base chunks.
- [ ] All factual claims include verified inline citation markers (`[C1]`, `[C2]`).
- [ ] Citations are clickable, previewing document metadata and page references.
- [ ] If knowledge base lacks sufficient evidence, AI explicitly returns the verified uncertainty message.
- [ ] Server deterministically appends the hardcoded medical disclaimer on every response.
- [ ] Streaming response begins within 3 seconds.

### F-10 / F-11: Data Seeding & Ingestion Workflow
- [ ] Initial canonical seed loads 14 primary meridians and 60 priority clinical acupoints based on WHO and Vietnamese Ministry of Health standards.
- [ ] Python CLI workflow extracts, chunks, embeds, and indexes approved reference documents into Supabase.

---

## 5. Non-Functional Requirements

| Category | Requirement |
|---|---|
| **Performance** | Initial page load < 3s on 4G; AI streaming starts within 3s |
| **Availability** | High availability via Vercel edge and Supabase managed PostgreSQL |
| **Security** | Zero server API key leakage to client; strict Row Level Security (RLS) |
| **Accessibility** | WCAG 2.1 AA compliance for public-facing components |
| **SEO** | Server-side rendering for content pages with structured JSON-LD metadata |
| **Medical Safety** | Strict prohibition on autonomous diagnosis, prescription, or dosage advice |

---

## 6. Content Types & Evidence Classification

### 6.1 Knowledge Types (Source Genre)
- `classical_text`: Historical treatises (*Nam Dược Thần Hiệu*, *Hoàng Đế Nội Kinh*).
- `textbook_reference`: Standard medical university curricula and WHO references.
- `clinical_guideline`: Official protocols issued by Ministries of Health.
- `clinical_study`: Modern empirical trials or observational clinical investigations.
- `review_paper`: Systematic literature reviews and meta-analyses.

### 6.2 Evidence Levels (Clinical Rigor)
- `classical_canonical`: Traditional authoritative heritage; philosophical and historical consensus.
- `expert_consensus`: Standard modern textbook and expert panel consensus.
- `clinical_observational`: Case reports, case series, or uncontrolled observations.
- `scientific_controlled`: Randomized controlled clinical trials (RCTs).
- `scientific_systematic_review`: High-level systematic reviews or Cochrane analyses.

> **Epistemic Principle:** Classical authority represents traditional heritage and is never equated with modern scientific controlled evidence.
