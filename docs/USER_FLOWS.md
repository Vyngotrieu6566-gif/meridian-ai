# User Flows — MERIDIAN AI

**Version:** 0.1.0
**Status:** Draft — Pending Review
**Last Updated:** 2026-11-19

---

## 1. Flow Map Overview

```
PUBLIC USERS                    ADMIN / CURATOR (CLI MVP)     FUTURE PHASE 5
     │                                   │                        │
     ├─ Homepage                         ├─ Canonical Data Seeding├─ Web Document Upload
     ├─ Acupoint Search                  │  (WHO / MoH standards) ├─ Web Document Review
     ├─ Acupoint Detail                  └─ Document Ingestion    ├─ Acupoint / Meridian CRUD
     ├─ Meridian Explorer                   (Python CLI workflow) └─ AI Research Center
     ├─ Knowledge Library
     ├─ Knowledge Search
     └─ AI Chat Assistant
```

---

## 2. F-01: Homepage

```
User arrives at meridianai.vn
        │
        ▼
Homepage renders (SSR)
  ├─ Hero section: search bar + tagline
  ├─ Quick navigation cards:
  │     [Huyệt Đạo] [Kinh Mạch] [Chẩn Đoán Điện] [Thư Viện]
  ├─ Featured acupoints (ISR, refreshed daily)
  ├─ Recent knowledge additions (ISR)
  └─ "Hỏi AI" (Ask AI) call-to-action button
        │
        ├─ User clicks search bar → Focus activates search overlay → [Go to F-06]
        ├─ User clicks quick nav card → Navigates to respective section → [Go to F-02/F-04/F-05]
        └─ User clicks "Hỏi AI" → Navigates to /chat → [Go to F-07]
```

**Key UI Elements:**
- Global search bar in header (persistent across all pages)
- Clear navigation to all MVP sections
- No login required for any public content

---

## 3. F-02 / F-03: Acupoint Search and Detail

### 3.1 Search Flow

```
User enters query in search bar
  "Hợp Cốc" | "LI-4" | "đau đầu" | "headache"
        │
        ▼
Debounced search request (300ms) → GET /api/search?q={query}&type=acupoint&locale=vi
        │
        ▼
Server: PostgreSQL full-text search (tsvector) on acupoint_translations
  + optional pgvector similarity for semantic matches
        │
        ▼
Results page: /acupoints?q={query}
  ├─ Result count + search term displayed
  ├─ Acupoint cards (code, name, meridian, top 2 indications)
  ├─ Filter sidebar: [By Meridian] [By Evidence Tier]
  ├─ Pagination (20 per page)
  └─ No results state: "Không tìm thấy huyệt. Thử hỏi AI →"
        │
        └─ User clicks acupoint card → [Go to Detail Flow]
```

### 3.2 Detail Flow

```
User navigates to /acupoints/[code]  (e.g., /acupoints/LI-4)
        │
        ▼
Server: Fetch acupoint by code
  + acupoint_translations (locale: vi)
  + meridian + meridian_translations
  + acupoint_citations + knowledge_documents
        │
        ▼
Acupoint Detail Page (SSR)
  ├─ Header: Code badge (LI-4), Vietnamese name (Hợp Cốc), Meridian link
  ├─ Evidence Tier badge [Cổ Điển / Thực Nghiệm / Khoa Học]
  ├─ Tabs:
  │   ├─ [Vị Trí] Location: anatomy text, needling depth/angle
  │   ├─ [Chủ Trị] Indications: bulleted list
  │   ├─ [Chống Chỉ Định] Contraindications
  │   ├─ [Cứu Pháp] Moxibustion notes
  │   └─ [Nguồn Tham Chiếu] Citations: linked document list
  ├─ AI Suggested Questions panel (3-5 questions pre-generated)
  └─ "Hỏi thêm về huyệt này" → opens chat pre-seeded with acupoint context
```

**Error States:**
- Acupoint code not found → 404 page with search suggestion
- Database error → error boundary with retry

---

## 4. F-04: Meridian Explorer

```
User navigates to /meridians
        │
        ▼
Meridian List Page (SSR + ISR)
  ├─ 14 meridian cards (12 primary + GV + CV)
  ├─ Each card: code, Vietnamese name, element, yin/yang, acupoint count
  └─ User clicks meridian → /meridians/[code]
        │
        ▼
Meridian Detail Page
  ├─ Name, code, element, yin/yang badge
  ├─ Pathway description text
  ├─ Acupoint table: code | name | primary indication (paginated)
  │   └─ Each row is clickable → acupoint detail
  ├─ AI Suggested Questions
  └─ Related knowledge documents
```

---

## 5. F-05: Electrodiagnosis Knowledge Library

```
User navigates to /library or /library/electrodiagnosis
        │
        ▼
Library Browse Page (SSR + ISR)
  ├─ Category filters: [All] [Điện Chẩn Đạo] [Nghiên Cứu] [Hướng Dẫn Lâm Sàng]
  ├─ Sort: [Mới nhất] [A-Z] [Tầng bằng chứng]
  ├─ Document cards: title, type badge, evidence tier, author, year
  ├─ Pagination (20 per page)
  └─ User clicks document → /library/[documentId]
        │
        ▼
Document Detail Page
  ├─ Full metadata: title, author, publisher, year, evidence tier
  ├─ Abstract / summary (if available)
  ├─ Link to download original file (if public) or external URL
  ├─ Related acupoints (from acupoint_citations)
  └─ AI Suggested Questions based on document content
```

---

## 6. F-06: Knowledge Search

```
User enters query in global search bar
        │
        ▼
Search overlay appears (instant, client-side)
  ├─ Top results preview (up to 5):
  │   ├─ Acupoints matching name/code
  │   ├─ Documents matching title
  │   └─ "See all results" link
        │
User presses Enter or clicks "See all"
        │
        ▼
Search Results Page /search?q={query}
  ├─ Tabs: [Tất Cả] [Huyệt Đạo] [Tài Liệu] [Kinh Mạch]
  ├─ Results with highlighted match snippets
  ├─ Evidence tier badges on all results
  ├─ Pagination
  └─ No results → "Thử đặt câu hỏi cho AI →"
```

**Search Logic:**
- Priority 1: Exact code match (LI-4, ST-36)
- Priority 2: Full-text match on names and indications
- Priority 3: Semantic similarity (vector search, top-5 results blended)

---

## 7. F-07 / F-08 / F-09: AI Chat with Suggested Questions and Citations

```
User navigates to /chat
(or clicks "Hỏi thêm" from any content page)
        │
        ▼
Chat Interface loads
  ├─ Welcome message in Vietnamese
  ├─ Suggested starter questions (from server: pre-generated for general chat)
  └─ Chat input box
        │
User types or clicks a suggested question
        │
        ▼
POST /api/chat
  │
  ├─ Input validation
  ├─ [If context-seeded from acupoint/meridian page]:
  │     Inject entity context as pinned C0 source
  ├─ Embed query → pgvector similarity search → BM25 search → RRF fusion
  ├─ Assemble context (top-8 chunks with citation IDs)
  ├─ Stream response from Gemini Flash
  │
  ▼
Streaming response renders in chat bubble
  ├─ Inline citations [C1], [C2] render as clickable badges
  │   └─ Click citation → opens source document detail panel
  ├─ Evidence tier labels visible on each citation
  ├─ Medical disclaimer appended below response
  └─ Thumbs up/down feedback buttons
        │
        ├─ User follows up → conversation continues (up to 10 turns)
        └─ AI cannot answer → "Tôi không tìm thấy thông tin về điều này trong cơ sở tri thức. 
                               Bạn có thể thử tìm kiếm hoặc liên hệ quản trị viên để bổ sung tài liệu."
```

**Suggested Questions Behaviour:**
- On acupoint pages: 4 questions pre-generated for that specific acupoint
- On meridian pages: 4 questions pre-generated for that meridian
- In open chat: 5 general starter questions (rotating)
- Clicking a suggestion populates the input box; user can edit before sending

---

## 8. F-10 / F-11 / F-12: Knowledge Administration

### 8.1 Document Upload Flow

```
Admin logs in → /admin/documents/new
        │
        ▼
Document upload form:
  ├─ File upload (PDF, DOCX, TXT, max 50MB)
  ├─ Required fields:
  │   ├─ Title
  │   ├─ Author(s)
  │   ├─ Publisher
  │   ├─ Publication year
  │   ├─ Content type (dropdown)
  │   ├─ Evidence tier (dropdown)
  │   ├─ Source language (locale selector)
  │   └─ DOI / ISBN / External URL (optional)
  └─ Submit
        │
        ▼
Server: File → Supabase Storage
  knowledge_document record created (status: 'pending')
  Admin redirected to document detail page
```

### 8.2 Document Review Flow

```
Admin navigates to /admin/review
        │
        ▼
Review Queue (filterable by content_type, evidence_tier, submitter)
  └─ Admin selects a pending document
        │
        ▼
Document Review Page
  ├─ Document metadata display
  ├─ Inline document viewer (PDF viewer or text preview)
  ├─ Review checklist:
  │   ├─ [ ] Source citation is verifiable
  │   ├─ [ ] Content is consistent with stated evidence tier
  │   ├─ [ ] No unsafe medical advice in content
  │   └─ [ ] Language and locale are correctly set
  ├─ [Duyệt] Approve → status: 'approved'
  │     → Trigger ingestion pipeline notification
  └─ [Từ Chối] Reject → require rejection reason → status: 'rejected'
        │
        ▼
After approval: Python ingestion pipeline processes document
  Document status: 'approved' → (ingestion completes) → 'indexed'
```

### 8.3 Acupoint CRUD Flow

```
Admin navigates to /admin/acupoints
  ├─ List view with search
  ├─ [Thêm Huyệt] → /admin/acupoints/new
  │     ├─ Code (unique), Meridian (dropdown)
  │     ├─ Needling depth (min/max), angle
  │     ├─ Evidence tier
  │     ├─ [Translations section]:
  │     │     ├─ Vietnamese (required): name, location, indications, contraindications
  │     │     ├─ English (optional, grayed if locale inactive)
  │     │     └─ Chinese (optional, grayed if locale inactive)
  │     └─ Save → returns to list
  └─ Edit existing → same form pre-populated
                   → all changes logged in audit_log
```

---

## 9. F-13: Authentication

```
User clicks [Đăng Nhập] in header
        │
        ▼
/auth/login
  ├─ Email + password form (Supabase Auth)
  ├─ Supabase returns JWT
  └─ Redirect:
      ├─ role='admin' or role='editor' → /admin/dashboard
      └─ role='reader' → previous page or homepage

Unauthenticated user tries to access /admin/*
  → Middleware redirects to /auth/login

Admin accesses /admin/*
  → Middleware validates JWT + role claim
  → role not 'admin'/'editor' → 403 page
```

---

## 10. Error States and Edge Cases

| Scenario | Handling |
|---|---|
| AI returns no retrievable chunks | Display: "Không tìm thấy thông tin trong cơ sở tri thức" |
| Gemini API timeout | Retry once; show error with retry button |
| User asks for medical diagnosis | AI response: explain scope limits + disclaimer |
| User submits unsafe content | Input filter blocks; log the attempt |
| Search returns 0 results | Suggest AI chat; suggest alternative search terms |
| Document ingestion fails | Mark document status 'ingestion_failed'; alert admin |
| Session expired mid-chat | Preserve chat history in localStorage; re-auth modal |
