# Database Schema — MERIDIAN AI

**Version:** 1.0.0  
**Database:** PostgreSQL 15+ via Supabase  
**Extensions Required:** `pgvector`, `uuid-ossp`, `unaccent`, `pg_trgm`  
**Last Updated:** 2026-11-19  

---

## 1. Design Principles

1. **Multilingual Architecture** — Canonical anatomical entities (`meridians`, `acupoints`) store language-neutral physical properties (codes, depths, angles). All textual names, descriptions, locations, and indications live in dedicated `_translations` tables.
2. **Clear Epistemic Hierarchy** — Strictly distinguishes `knowledge_type` (e.g., classical text, textbook, clinical study) from `evidence_level` (e.g., canonical classical authority, expert consensus, peer-reviewed RCT). Traditional authority is never treated as interchangeable with modern controlled clinical evidence.
3. **Database-Native Hybrid Retrieval** — Vector cosine similarity and full-text keyword ranking are computed and fused via Reciprocal Rank Fusion directly inside PostgreSQL via `match_chunks_hybrid`.
4. **Data Minimization & Privacy Separation** — User-facing chat is stateless on the server. Operational performance telemetry (`chat_audit_logs`) is completely isolated from subjective user reviews (`chat_feedback`). No patient identifiers or confidential health histories are stored.
5. **Traceable Source Provenance** — Every chunk and citation links back to an authoritative, verifiable source with explicit licensing and publication metadata.

---

## 2. Extensions & Locales Foundation

```sql
-- ============================================================
-- EXTENSIONS
-- ============================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";
CREATE EXTENSION IF NOT EXISTS "unaccent";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Vietnamese diacritic-insensitive search configuration
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_ts_config WHERE cfgname = 'vi_unaccent'
  ) THEN
    CREATE TEXT SEARCH CONFIGURATION vi_unaccent (COPY = simple);
    ALTER TEXT SEARCH CONFIGURATION vi_unaccent
      ALTER MAPPING FOR word, asciiword WITH unaccent, simple;
  END IF;
END $$;

-- ============================================================
-- LOCALES
-- ============================================================
CREATE TABLE locales (
  code        TEXT PRIMARY KEY,          -- 'vi', 'en', 'zh-CN'
  name        TEXT NOT NULL,             -- 'Tiếng Việt', 'English', '中文'
  is_default  BOOLEAN NOT NULL DEFAULT FALSE,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO locales (code, name, is_default, is_active) VALUES
  ('vi',    'Tiếng Việt', TRUE,  TRUE),
  ('en',    'English',    FALSE, FALSE),
  ('zh-CN', '中文',       FALSE, FALSE);
```

---

## 3. User Accounts & Access Control

```sql
-- ============================================================
-- USER PROFILES (extends Supabase auth.users)
-- ============================================================
CREATE TABLE user_profiles (
  id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name    TEXT,
  role            TEXT NOT NULL DEFAULT 'reader'
                  CHECK (role IN ('reader', 'editor', 'admin')),
  preferred_locale TEXT NOT NULL DEFAULT 'vi' REFERENCES locales(code),
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "user_profiles_self_read" ON user_profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "user_profiles_admin_all" ON user_profiles
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid() AND up.role = 'admin'
    )
  );
```

---

## 4. Meridians & Acupoints (Canonical Reference Models)

### 4.1 Authoritative Source Principles
Data seeded into these tables must be drawn from verifiable standard references:
- **WHO Standard Acupuncture Nomenclature (1993)**
- **WHO Standard Acupuncture Point Locations in the Western Pacific Region (2008)**
- **Tài Liệu Hướng Dẫn Chẩn Đoán & Điều Trị Bằng Y Học Cổ Truyền — Bộ Y Tế Việt Nam**
- **Nam Dược Thần Hiệu — Thiền sư Tuệ Tĩnh (Public Domain)**

No anatomical coordinates or needling depths may be fabricated.

```sql
-- ============================================================
-- MERIDIANS
-- ============================================================
CREATE TABLE meridians (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code            TEXT NOT NULL UNIQUE,       -- 'LU', 'LI', 'ST', 'SP', 'HT', 'SI', 'BL', 'KI', 'PC', 'TE', 'GB', 'LR', 'GV', 'CV'
  element         TEXT,                       -- 'Metal', 'Earth', 'Wood', 'Fire', 'Water'
  yin_yang        TEXT CHECK (yin_yang IN ('yin', 'yang', NULL)),
  acupoint_count  INTEGER NOT NULL DEFAULT 0,
  ordering        INTEGER NOT NULL DEFAULT 0,
  knowledge_type  TEXT NOT NULL DEFAULT 'classical_text'
                  CHECK (knowledge_type IN ('classical_text', 'textbook_reference', 'clinical_guideline')),
  evidence_level  TEXT NOT NULL DEFAULT 'classical_canonical'
                  CHECK (evidence_level IN (
                    'classical_canonical',      -- Historical classical authority (Nội Kinh, Nan Kinh)
                    'expert_consensus',         -- Modern textbook / WHO standard consensus
                    'clinical_observational',   -- Clinical case series
                    'scientific_controlled'     -- Peer-reviewed RCT evidence
                  )),
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE meridian_translations (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  meridian_id     UUID NOT NULL REFERENCES meridians(id) ON DELETE CASCADE,
  locale          TEXT NOT NULL REFERENCES locales(code),
  name            TEXT NOT NULL,              -- 'Phế', 'Lung', '肺'
  description     TEXT,
  pathway_text    TEXT,
  fts_vector      TSVECTOR GENERATED ALWAYS AS (
    setweight(to_tsvector('vi_unaccent', coalesce(name, '')), 'A') ||
    setweight(to_tsvector('vi_unaccent', coalesce(description, '')), 'B')
  ) STORED,
  UNIQUE (meridian_id, locale)
);

CREATE INDEX idx_meridian_translations_fts ON meridian_translations USING GIN(fts_vector);
CREATE INDEX idx_meridian_translations_locale ON meridian_translations(locale);

-- ============================================================
-- ACUPOINTS
-- ============================================================
CREATE TABLE acupoints (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code                TEXT NOT NULL UNIQUE,   -- 'LU-9', 'LI-4', 'ST-36'
  meridian_id         UUID REFERENCES meridians(id),
  ordering            INTEGER NOT NULL DEFAULT 0,
  needling_depth_min  NUMERIC(4,1),           -- cm
  needling_depth_max  NUMERIC(4,1),           -- cm
  needling_angle      TEXT,                   -- 'perpendicular', 'oblique', 'transverse'
  knowledge_type      TEXT NOT NULL DEFAULT 'textbook_reference'
                      CHECK (knowledge_type IN ('classical_text', 'textbook_reference', 'clinical_guideline', 'research_article')),
  evidence_level      TEXT NOT NULL DEFAULT 'expert_consensus'
                      CHECK (evidence_level IN (
                        'classical_canonical',
                        'expert_consensus',
                        'clinical_observational',
                        'scientific_controlled',
                        'scientific_systematic_review'
                      )),
  source_reference    TEXT NOT NULL,          -- e.g., 'WHO Standard Acupuncture Point Locations (2008), p. 14'
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_acupoints_meridian ON acupoints(meridian_id);
CREATE INDEX idx_acupoints_code ON acupoints(code);

CREATE TABLE acupoint_translations (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  acupoint_id       UUID NOT NULL REFERENCES acupoints(id) ON DELETE CASCADE,
  locale            TEXT NOT NULL REFERENCES locales(code),
  name              TEXT NOT NULL,            -- 'Thái Uyên', 'Taiyuan', '太渊'
  alternate_names   TEXT[],                   -- Hán-Việt variants, historical names
  location_text     TEXT NOT NULL,            -- Anatomical landmark description
  indications       TEXT[] NOT NULL,          -- Symptoms / traditional patterns
  contraindications TEXT[],                   -- Pregnancy warnings, arterial proximity
  classical_notes   TEXT,
  moxibustion_notes TEXT,
  fts_vector        TSVECTOR GENERATED ALWAYS AS (
    setweight(to_tsvector('vi_unaccent', coalesce(name, '')), 'A') ||
    setweight(to_tsvector('vi_unaccent', array_to_string(coalesce(alternate_names, '{}'), ' ')), 'B') ||
    setweight(to_tsvector('vi_unaccent', array_to_string(coalesce(indications, '{}'), ' ')), 'B') ||
    setweight(to_tsvector('vi_unaccent', coalesce(location_text, '')), 'C')
  ) STORED,
  UNIQUE (acupoint_id, locale)
);

CREATE INDEX idx_acupoint_translations_fts ON acupoint_translations USING GIN(fts_vector);
CREATE INDEX idx_acupoint_translations_locale ON acupoint_translations(locale);
```

---

## 5. Knowledge Documents & Chunk Embeddings

```sql
-- ============================================================
-- KNOWLEDGE DOCUMENTS
-- ============================================================
CREATE TABLE knowledge_documents (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title           TEXT NOT NULL,
  author          TEXT,
  publisher       TEXT,
  publication_year INTEGER CHECK (publication_year BETWEEN 100 AND 2100),
  source_locale   TEXT NOT NULL REFERENCES locales(code),
  
  -- Distinct Knowledge Classification
  knowledge_type  TEXT NOT NULL
                  CHECK (knowledge_type IN (
                    'classical_text',         -- Historical texts (Tuệ Tĩnh, Hải Thượng Lãn Ông, Nội Kinh)
                    'textbook_reference',     -- University curriculum & reference manuals
                    'clinical_guideline',     -- Ministry of Health / institutional protocols
                    'clinical_study',         -- Empirical observational studies / trials
                    'review_paper'            -- Systematic reviews / meta-analyses
                  )),
  evidence_level  TEXT NOT NULL
                  CHECK (evidence_level IN (
                    'classical_canonical',    -- Traditional authoritative text (not an RCT)
                    'expert_consensus',       -- Standard modern clinical consensus
                    'clinical_observational', -- Uncontrolled observational series / case reports
                    'scientific_controlled',  -- Randomized controlled trials / experimental research
                    'scientific_systematic_review' -- High-level Cochrane/systematic review
                  )),
  
  -- Provenance & Licensing
  doi             TEXT,
  isbn            TEXT,
  external_url    TEXT,
  license_type    TEXT NOT NULL DEFAULT 'copyright_fair_use'
                  CHECK (license_type IN ('public_domain', 'cc_by', 'institutional_permission', 'copyright_fair_use')),
  storage_path    TEXT,
  status          TEXT NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending', 'approved', 'rejected', 'indexed', 'archived')),
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  approved_at     TIMESTAMPTZ,
  approved_by     UUID REFERENCES auth.users(id),
  indexed_at      TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_knowledge_documents_status ON knowledge_documents(status);
CREATE INDEX idx_knowledge_documents_type ON knowledge_documents(knowledge_type, evidence_level);

-- ============================================================
-- DOCUMENT CHUNKS (RAG Vector & Keyword Storage)
-- ============================================================
CREATE TABLE document_chunks (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  document_id     UUID NOT NULL REFERENCES knowledge_documents(id) ON DELETE CASCADE,
  chunk_index     INTEGER NOT NULL,
  chunk_text      TEXT NOT NULL,
  locale          TEXT NOT NULL REFERENCES locales(code),
  embedding       VECTOR(768),               -- Gemini text-embedding-004
  token_count     INTEGER,
  page_number     INTEGER,
  section_title   TEXT,
  metadata        JSONB DEFAULT '{}',
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Native PostgreSQL FTS vector for hybrid keyword search
  fts_vector      TSVECTOR GENERATED ALWAYS AS (
    setweight(to_tsvector('vi_unaccent', coalesce(section_title, '')), 'A') ||
    setweight(to_tsvector('vi_unaccent', coalesce(chunk_text, '')), 'B')
  ) STORED,

  UNIQUE (document_id, chunk_index)
);

-- Approximate Nearest Neighbor Index (HNSW)
CREATE INDEX idx_document_chunks_embedding
  ON document_chunks
  USING hnsw (embedding vector_cosine_ops)
  WITH (m = 16, ef_construction = 64);

CREATE INDEX idx_document_chunks_fts ON document_chunks USING GIN(fts_vector);
CREATE INDEX idx_document_chunks_doc_idx ON document_chunks(document_id, is_active);

-- ============================================================
-- ACUPOINT ↔ DOCUMENT CITATIONS
-- ============================================================
CREATE TABLE acupoint_citations (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  acupoint_id     UUID NOT NULL REFERENCES acupoints(id) ON DELETE CASCADE,
  document_id     UUID NOT NULL REFERENCES knowledge_documents(id) ON DELETE CASCADE,
  page_reference  TEXT,
  citation_note   TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (acupoint_id, document_id)
);
```

---

## 6. Schema: Herbs (Thuốc Nam) & Clinical Protocols (Phác Đồ Lâm Sàng)

### 6.1 Bảng Vị Thuốc Nam (`herbs_nam_duoc`)
Phục vụ nhu cầu tra cứu nhanh về tính vị, quy kinh, liều lượng khô/tươi và kiêng kỵ khi phối hợp trong uống ngoài chườm.

```sql
CREATE TABLE herbs_nam_duoc (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code                TEXT NOT NULL UNIQUE,       -- Slug định danh: 'ngai-cuu', 'la-lot'
  name                TEXT NOT NULL,              -- Tên chính: 'Ngải Cứu', 'Lá Lốt'
  scientific_name     TEXT,                       -- Tên khoa học: 'Artemisia vulgaris L.'
  family              TEXT,                       -- Họ thực vật: 'Họ Cúc (Asteraceae)'
  alternate_names     TEXT[] DEFAULT '{}',        -- Tên khác/dân gian: 'Ngải diệp', 'Thuốc cứu'
  part_used           TEXT[] DEFAULT '{}',        -- Bộ phận dùng: 'Lá', 'Ngọn non'
  taste_property      TEXT NOT NULL,              -- Tính vị: 'Vị đắng, cay, tính ấm'
  meridian_tropism    TEXT[] DEFAULT '{}',        -- Quy kinh: ARRAY['Can', 'Tỳ', 'Thận']
  effects_actions     TEXT[] DEFAULT '{}',        -- Công năng: 'Ôn kinh chỉ huyết', 'Tán hàn chỉ thống'
  indications         TEXT[] DEFAULT '{}',        -- Chủ trị lâm sàng
  dosage_dry          TEXT NOT NULL,              -- Liều khô chuẩn: '6 - 12g / ngày'
  dosage_fresh        TEXT NOT NULL,              -- Liều tươi chuẩn: '20 - 40g / ngày'
  processing_methods  TEXT,                       -- Sơ chế, sao vàng, sao cháy, ngâm giấm
  external_use        TEXT,                       -- Dùng ngoài: điếu ngải, chườm muối nóng, ngâm rửa
  contraindications   TEXT NOT NULL,              -- Kiêng kỵ & chống chỉ định bắt buộc
  cautions_toxicity   TEXT,                       -- Lưu ý hàm lượng tinh dầu, độc tính nhẹ nếu có
  evidence_level      TEXT NOT NULL DEFAULT 'classical_canonical'
                      CHECK (evidence_level IN (
                        'classical_canonical',
                        'expert_consensus',
                        'clinical_observational',
                        'scientific_controlled',
                        'scientific_systematic_review'
                      )),
  source_reference    TEXT NOT NULL,              -- Nam Dược Thần Hiệu, Dược Điển VN V
  fts_vector          TSVECTOR GENERATED ALWAYS AS (
    setweight(to_tsvector('vi_unaccent', coalesce(name, '')), 'A') ||
    setweight(to_tsvector('vi_unaccent', array_to_string(coalesce(alternate_names, '{}'), ' ')), 'B') ||
    setweight(to_tsvector('vi_unaccent', array_to_string(coalesce(effects_actions, '{}'), ' ')), 'B') ||
    setweight(to_tsvector('vi_unaccent', array_to_string(coalesce(indications, '{}'), ' ')), 'C') ||
    setweight(to_tsvector('vi_unaccent', coalesce(taste_property, '')), 'D')
  ) STORED,
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_herbs_code ON herbs_nam_duoc(code);
CREATE INDEX idx_herbs_fts ON herbs_nam_duoc USING GIN(fts_vector);
CREATE INDEX idx_herbs_evidence ON herbs_nam_duoc(evidence_level);
```

### 6.2 Bảng Phác Đồ Điều Trị Lâm Sàng (`clinical_protocols`)
Cung cấp khung tham vấn lâm sàng toàn diện cho người có kiến thức Đông y: Biện chứng pháp trị, phối ngũ huyệt vị, thông số điện chẩn/điện châm, bài thuốc Nam và liệu trình chuẩn với mốc đánh giá cùng dấu hiệu cờ đỏ.

```sql
CREATE TABLE clinical_protocols (
  id                          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code                        TEXT NOT NULL UNIQUE,       -- Slug: 'dau-than-kinh-toa-phong-han-thap'
  tcm_syndrome                TEXT NOT NULL,              -- Chứng bệnh YHCT: 'Tọa cốt phong (Thể Hàn thấp tý)'
  modern_disease_name         TEXT NOT NULL,              -- Bệnh danh YHHĐ: 'Đau dây thần kinh tọa do thoái hóa/lạnh'
  pathology_differentiation   TEXT NOT NULL,              -- Thể bệnh & Biện chứng cơ chế YHCT
  treatment_principle         TEXT NOT NULL,              -- Pháp trị: 'Khu phong tán hàn, trừ thấp, thông lạc'
  primary_acupoints           TEXT[] NOT NULL,            -- Huyệt chính: ARRAY['GB-30', 'BL-40', 'BL-60', 'GB-34']
  secondary_acupoints         TEXT[] DEFAULT '{}',        -- Huyệt gia giảm theo triệu chứng kèm theo
  point_combination_rationale TEXT NOT NULL,              -- Lý giải nguyên lý phối huyệt (Nguyên-Lạc, Du-Mộ, Bát mạch)
  electro_parameters          JSONB NOT NULL DEFAULT '{}',-- Thông số điện châm (Hz, dạng sóng, thời gian, cứu ngải)
  ryodoraku_indicators        JSONB DEFAULT '{}',         -- Chỉ số trở kháng kinh lạc Ryodoraku
  herbal_remedies             JSONB NOT NULL DEFAULT '{}',-- Bài thuốc Nam phối hợp (uống trong, chườm ngoài)
  treatment_course            JSONB NOT NULL DEFAULT '{}',-- Liệu trình chuẩn (10-15 buổi, mốc đánh giá buổi 3-5)
  prognosis_statement         TEXT NOT NULL,              -- Tiên lượng (tuyệt đối không cam kết khỏi 100%)
  red_flags                   TEXT[] NOT NULL,            -- Dấu hiệu cờ đỏ / Chuyển viện Tây y khẩn cấp
  evidence_level              TEXT NOT NULL DEFAULT 'expert_consensus'
                              CHECK (evidence_level IN (
                                'classical_canonical',
                                'expert_consensus',
                                'clinical_observational',
                                'scientific_controlled',
                                'scientific_systematic_review'
                              )),
  source_reference            TEXT NOT NULL,              -- Phác đồ Bộ Y tế (QĐ số 792/QĐ-BYT)
  fts_vector                  TSVECTOR GENERATED ALWAYS AS (
    setweight(to_tsvector('vi_unaccent', coalesce(tcm_syndrome, '')), 'A') ||
    setweight(to_tsvector('vi_unaccent', coalesce(modern_disease_name, '')), 'A') ||
    setweight(to_tsvector('vi_unaccent', coalesce(pathology_differentiation, '')), 'B') ||
    setweight(to_tsvector('vi_unaccent', coalesce(treatment_principle, '')), 'B')
  ) STORED,
  is_active                   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_protocols_code ON clinical_protocols(code);
CREATE INDEX idx_protocols_fts ON clinical_protocols USING GIN(fts_vector);
CREATE INDEX idx_protocols_syndrome ON clinical_protocols(tcm_syndrome);
```

---

## 7. Stored Function: Database-Native Hybrid Retrieval (`match_chunks_hybrid`)

This procedure executes dense vector search and full-text keyword retrieval inside PostgreSQL, combining them using **Reciprocal Rank Fusion (RRF)** in a single roundtrip.

```sql
CREATE OR REPLACE FUNCTION match_chunks_hybrid(
  query_text TEXT,
  query_embedding VECTOR(768),
  match_count INT DEFAULT 8,
  rrf_k INT DEFAULT 60,
  min_similarity FLOAT DEFAULT 0.50
)
RETURNS TABLE (
  chunk_id UUID,
  document_id UUID,
  document_title TEXT,
  author TEXT,
  publication_year INT,
  knowledge_type TEXT,
  evidence_level TEXT,
  chunk_text TEXT,
  chunk_index INT,
  page_number INT,
  section_title TEXT,
  dense_rank BIGINT,
  sparse_rank BIGINT,
  combined_score FLOAT
)
LANGUAGE sql STABLE AS $$
  WITH 
  -- 1. Dense Semantic Retrieval
  vector_candidates AS (
    SELECT 
      dc.id,
      ROW_NUMBER() OVER (ORDER BY dc.embedding <=> query_embedding) AS v_rank,
      (1 - (dc.embedding <=> query_embedding)) AS similarity
    FROM document_chunks dc
    JOIN knowledge_documents kd ON dc.document_id = kd.id
    WHERE dc.is_active = TRUE 
      AND kd.is_active = TRUE 
      AND kd.status = 'indexed'
      AND dc.embedding IS NOT NULL
    ORDER BY dc.embedding <=> query_embedding
    LIMIT 25
  ),
  
  -- 2. Sparse Keyword Retrieval (PostgreSQL tsvector / ts_rank, not BM25)
  keyword_candidates AS (
    SELECT 
      dc.id,
      ROW_NUMBER() OVER (ORDER BY ts_rank_cd(dc.fts_vector, plainto_tsquery('vi_unaccent', query_text)) DESC) AS k_rank
    FROM document_chunks dc
    JOIN knowledge_documents kd ON dc.document_id = kd.id
    WHERE dc.is_active = TRUE 
      AND kd.is_active = TRUE 
      AND kd.status = 'indexed'
      AND dc.fts_vector @@ plainto_tsquery('vi_unaccent', query_text)
    ORDER BY ts_rank_cd(dc.fts_vector, plainto_tsquery('vi_unaccent', query_text)) DESC
    LIMIT 25
  ),

  -- 3. Candidate Union & RRF Score Calculation
  combined_candidates AS (
    SELECT 
      COALESCE(vc.id, kc.id) AS id,
      vc.v_rank,
      kc.k_rank,
      vc.similarity,
      COALESCE(1.0 / (rrf_k + vc.v_rank), 0.0) + 
      COALESCE(1.0 / (rrf_k + kc.k_rank), 0.0) AS rrf_score
    FROM vector_candidates vc
    FULL OUTER JOIN keyword_candidates kc ON vc.id = kc.id
  )

  -- 4. Final Projection with Enriched Provenance Metadata
  SELECT 
    dc.id AS chunk_id,
    kd.id AS document_id,
    kd.title AS document_title,
    kd.author,
    kd.publication_year,
    kd.knowledge_type,
    kd.evidence_level,
    dc.chunk_text,
    dc.chunk_index,
    dc.page_number,
    dc.section_title,
    cc.v_rank AS dense_rank,
    cc.k_rank AS sparse_rank,
    cc.rrf_score AS combined_score
  FROM combined_candidates cc
  JOIN document_chunks dc ON cc.id = dc.id
  JOIN knowledge_documents kd ON dc.document_id = kd.id
  WHERE (cc.similarity IS NULL OR cc.similarity >= min_similarity)
  ORDER BY cc.rrf_score DESC
  LIMIT match_count;
$$;
```

---

## 8. Operational Audit Logging vs. User Feedback

### 7.1 Principles
- **No Personal Health Data:** Chat logs never record user account IDs, patient health histories, or un-sanitized PII.
- **Data Minimization:** Operational logs store technical retrieval parameters for system tuning.
- **Retention Policy:** Operational logs are retained for 90 days, then pruned or aggregated.

```sql
-- ============================================================
-- OPERATIONAL CHAT AUDIT LOGS (System Quality & RAG Telemetry)
-- ============================================================
CREATE TABLE chat_audit_logs (
  id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  query_text              TEXT NOT NULL,
  retrieved_chunk_ids     UUID[] DEFAULT '{}',
  citation_count          INTEGER NOT NULL DEFAULT 0,
  latency_ms              INTEGER,
  fallback_triggered      BOOLEAN NOT NULL DEFAULT FALSE,
  safety_flag_triggered   BOOLEAN NOT NULL DEFAULT FALSE,
  client_locale           TEXT NOT NULL DEFAULT 'vi'
);

CREATE INDEX idx_chat_audit_created ON chat_audit_logs(created_at DESC);
CREATE INDEX idx_chat_audit_flags ON chat_audit_logs(fallback_triggered, safety_flag_triggered);

-- ============================================================
-- USER CHAT FEEDBACK (User Ratings & Voluntary Error Reports)
-- ============================================================
CREATE TABLE chat_feedback (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  audit_log_id    UUID REFERENCES chat_audit_logs(id) ON DELETE SET NULL,
  rating          SMALLINT NOT NULL CHECK (rating IN (-1, 1)), -- -1 = Thumbs Down, 1 = Thumbs Up
  feedback_tag    TEXT CHECK (feedback_tag IN ('incorrect_citation', 'inaccurate_location', 'unsafe_medical_advice', 'incomplete', 'helpful')),
  user_comment    TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_chat_feedback_rating ON chat_feedback(rating, feedback_tag);
```

---

## 9. Row-Level Security (RLS) Policies

All tables enforce strict RLS policies:

```sql
ALTER TABLE locales ENABLE ROW LEVEL SECURITY;
ALTER TABLE meridians ENABLE ROW LEVEL SECURITY;
ALTER TABLE meridian_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE acupoints ENABLE ROW LEVEL SECURITY;
ALTER TABLE acupoint_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_chunks ENABLE ROW LEVEL SECURITY;
ALTER TABLE acupoint_citations ENABLE ROW LEVEL SECURITY;
ALTER TABLE herbs_nam_duoc ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinical_protocols ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_feedback ENABLE ROW LEVEL SECURITY;

-- Public can read active entities
CREATE POLICY "public_read_locales" ON locales FOR SELECT USING (is_active = TRUE);
CREATE POLICY "public_read_meridians" ON meridians FOR SELECT USING (is_active = TRUE);
CREATE POLICY "public_read_meridian_translations" ON meridian_translations FOR SELECT USING (TRUE);
CREATE POLICY "public_read_acupoints" ON acupoints FOR SELECT USING (is_active = TRUE);
CREATE POLICY "public_read_acupoint_translations" ON acupoint_translations FOR SELECT USING (TRUE);
CREATE POLICY "public_read_herbs" ON herbs_nam_duoc FOR SELECT USING (is_active = TRUE);
CREATE POLICY "public_read_protocols" ON clinical_protocols FOR SELECT USING (is_active = TRUE);

-- Public can only read approved and indexed knowledge chunks
CREATE POLICY "public_read_indexed_docs" ON knowledge_documents 
  FOR SELECT USING (status = 'indexed' AND is_active = TRUE);

CREATE POLICY "public_read_indexed_chunks" ON document_chunks 
  FOR SELECT USING (
    is_active = TRUE AND 
    EXISTS (SELECT 1 FROM knowledge_documents kd WHERE kd.id = document_id AND kd.status = 'indexed' AND kd.is_active = TRUE)
  );

-- Chat Telemetry: Server-side insertion permitted
CREATE POLICY "server_insert_audit_logs" ON chat_audit_logs FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "public_insert_feedback" ON chat_feedback FOR INSERT WITH CHECK (TRUE);

-- Admin Full Access Policy Helper
CREATE POLICY "admin_all_meridians" ON meridians FOR ALL TO authenticated 
  USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "admin_all_acupoints" ON acupoints FOR ALL TO authenticated 
  USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "admin_all_docs" ON knowledge_documents FOR ALL TO authenticated 
  USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "admin_all_herbs" ON herbs_nam_duoc FOR ALL TO authenticated 
  USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "admin_all_protocols" ON clinical_protocols FOR ALL TO authenticated 
  USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

---

## 10. Whole-Body Anatomy & MOH Standardized Formulary Extension

### 10.1 Body Regions (`body_regions`)
Phân khu giải phẫu 7 vùng cơ thể chuẩn hóa (Đầu mặt cổ, Ngực sườn, Bụng tiêu hóa, Lưng thắt lưng, Chi trên, Chi dưới, Toàn thân).

```sql
CREATE TABLE body_regions (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code            TEXT NOT NULL UNIQUE, -- 'head_neck', 'chest_hypochondrium', 'abdomen', 'back_lumbar', 'upper_extremity', 'lower_extremity', 'systemic'
  name_vi         TEXT NOT NULL,
  name_en         TEXT NOT NULL,
  name_zh         TEXT,
  description_vi  TEXT NOT NULL,
  anatomical_boundaries TEXT NOT NULL,
  clinical_notes  TEXT,
  ordering        INTEGER NOT NULL DEFAULT 0,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### 10.2 Acupoints Whole-Body Fields
Cập nhật bảng `acupoints` với:
- `body_region_id UUID REFERENCES body_regions(id)`
- `special_category TEXT[] DEFAULT '{}'` (Ngũ du, Nguyên, Lạc, Khích, Du, Mộ, Bát hội, Lục tổng)
- `safe_needling_depth JSONB` (độ sâu thốn, góc châm 15°/45°/90°, kỹ thuật vê kim)
- `underlying_anatomy_risk TEXT` (nguy cơ màng phổi, động mạch, tạng phủ, tủy sống)

### 10.3 Herbs Formulary (`herbs_formulary`)
Kho Dược liệu & Thuốc Nam theo tiêu chuẩn Dược điển Việt Nam V.

```sql
CREATE TABLE herbs_formulary (
  id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code                    TEXT NOT NULL UNIQUE,
  name_vietnamese         TEXT NOT NULL,
  name_science            TEXT NOT NULL,
  botanical_family        TEXT NOT NULL,
  part_used               TEXT[] NOT NULL,
  taste_property          TEXT NOT NULL,
  meridian_tropism        TEXT[] NOT NULL,
  traditional_actions     TEXT[] NOT NULL,
  clinical_indications    TEXT[] NOT NULL,
  dosage_dry_max_daily    TEXT NOT NULL,
  dosage_fresh_max_daily  TEXT,
  processing_methods      TEXT NOT NULL,
  toxicity_warning        TEXT,
  pregnancy_contraindication TEXT NOT NULL,
  modern_pharmacology     TEXT,
  pharmacopoeia_v_standard TEXT NOT NULL DEFAULT 'Đạt tiêu chuẩn Dược điển Việt Nam V',
  is_active               BOOLEAN NOT NULL DEFAULT TRUE,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### 10.4 Herb Incompatibilities (`herb_incompatibilities`)
Hệ thống giám sát tương kỵ Thập Bát Phản & Thập Cửu Úy (Dược tính phú).

```sql
CREATE TABLE herb_incompatibilities (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  herb_a          TEXT NOT NULL,
  herb_b          TEXT NOT NULL,
  rule_type       TEXT NOT NULL CHECK (rule_type IN ('thap_bat_phan', 'thap_cuu_uy', 'special_contraindication')),
  clinical_risk   TEXT NOT NULL,
  classical_source TEXT NOT NULL,
  mechanism       TEXT,
  severity        TEXT NOT NULL DEFAULT 'CRITICAL' CHECK (severity IN ('WARNING', 'CRITICAL', 'FATAL')),
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### 10.5 MOH Standardized Clinical Protocols (`moh_clinical_protocols`)
Phác đồ chuẩn 5 phần theo Quyết định 5013/QĐ-BYT (2020) & Quyết định 792/QĐ-BYT (2013).

```sql
CREATE TABLE moh_clinical_protocols (
  id                          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  decision_ref                TEXT NOT NULL, -- 'Quyết định số 5013/QĐ-BYT (2020)'
  disease_title               TEXT NOT NULL,
  modern_icd10                TEXT NOT NULL,
  tcm_syndrome                TEXT NOT NULL,
  body_region_code            TEXT NOT NULL,
  four_examinations           JSONB NOT NULL, -- { "vong", "van", "van_ask", "thiet" }
  syndrome_differentiation    TEXT NOT NULL,
  treatment_principle         TEXT NOT NULL,
  acupoints_formula           JSONB NOT NULL,
  electro_therapy             JSONB NOT NULL, -- { "frequency_hz", "wave_type", "duration_minutes", "notes" }
  moxibustion_therapy         TEXT,
  herbal_formula              JSONB NOT NULL,
  standard_course             JSONB NOT NULL, -- { "sessions_min", "sessions_max", "milestone_evaluation_days", "expected_progress" }
  prognosis_statement         TEXT NOT NULL,
  red_flags                   TEXT[] NOT NULL,
  legal_disclaimer            TEXT NOT NULL,
  is_active                   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```
```
