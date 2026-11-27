-- ==============================================================================
-- MERIDIAN AI — Migration: Herbs (Nam Dược) & Clinical Protocols
-- Version: 1.1.0
-- Created: 2026-11-21
-- Purpose: Support Clinical Reference Copilot for Traditional Medicine Practitioners
-- ==============================================================================

-- 1. BẢNG VỊ THUỐC NAM (Nam Dược & Dược Liệu Dân Tộc)
CREATE TABLE IF NOT EXISTS herbs_nam_duoc (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code                TEXT NOT NULL UNIQUE,       -- Slug chuẩn, vd: 'ngai-cuu', 'la-lot', 'dinh-lang'
  name                TEXT NOT NULL,              -- Tên thông dụng: 'Ngải Cứu', 'Lá Lốt'
  scientific_name     TEXT,                       -- Tên khoa học danh pháp: 'Artemisia vulgaris L.'
  family              TEXT,                       -- Họ thực vật: 'Họ Cúc (Asteraceae)'
  alternate_names     TEXT[] DEFAULT '{}',        -- Tên khác/tên địa phương: 'Ngải diệp', 'Thuốc cứu'
  part_used           TEXT[] DEFAULT '{}',        -- Bộ phận dùng: 'Lá', 'Ngọn mang hoa'
  taste_property      TEXT NOT NULL,              -- Tính vị: 'Vị đắng, cay, tính ấm'
  meridian_tropism    TEXT[] DEFAULT '{}',        -- Quy kinh: ARRAY['Can', 'Tỳ', 'Thận']
  effects_actions     TEXT[] DEFAULT '{}',        -- Công năng: ARRAY['Ôn kinh chỉ huyết', 'Tán hàn chỉ thống']
  indications         TEXT[] DEFAULT '{}',        -- Chủ trị lâm sàng
  dosage_dry          TEXT NOT NULL,              -- Liều khô chuẩn: '6 - 12g / ngày (sắc uống hoặc tán bột)'
  dosage_fresh        TEXT NOT NULL,              -- Liều tươi chuẩn: '20 - 40g / ngày (giã nát, vắt nước hoặc chườm)'
  processing_methods  TEXT,                       -- Cách sơ chế, bào chế (sao vàng, sao cháy, ngâm giấm/rượu)
  external_use        TEXT,                       -- Dùng ngoài: ngải nhung làm điếu ngải, chườm nóng, ngâm rửa
  contraindications   TEXT NOT NULL,              -- Kiêng kỵ & chống chỉ định bắt buộc
  cautions_toxicity   TEXT,                       -- Lưu ý tác dụng phụ / hàm lượng tinh dầu
  evidence_level      TEXT NOT NULL DEFAULT 'classical_canonical'
                      CHECK (evidence_level IN (
                        'classical_canonical',
                        'expert_consensus',
                        'clinical_observational',
                        'scientific_controlled',
                        'scientific_systematic_review'
                      )),
  source_reference    TEXT NOT NULL,              -- Nam Dược Thần Hiệu, Dược Điển Việt Nam V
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

CREATE INDEX IF NOT EXISTS idx_herbs_code ON herbs_nam_duoc(code);
CREATE INDEX IF NOT EXISTS idx_herbs_fts ON herbs_nam_duoc USING GIN(fts_vector);
CREATE INDEX IF NOT EXISTS idx_herbs_evidence ON herbs_nam_duoc(evidence_level);

-- 2. BẢNG PHÁC ĐỒ ĐIỀU TRỊ LÂM SÀNG (Clinical Treatment Protocols)
CREATE TABLE IF NOT EXISTS clinical_protocols (
  id                          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code                        TEXT NOT NULL UNIQUE,       -- Slug chuẩn: 'dau-than-kinh-toa-phong-han-thap'
  tcm_syndrome                TEXT NOT NULL,              -- Chứng bệnh YHCT: 'Tọa cốt phong (Thể Hàn thấp tý)'
  modern_disease_name         TEXT NOT NULL,              -- Bệnh danh YHHĐ: 'Đau dây thần kinh tọa (Hội chứng thắt lưng hông)'
  pathology_differentiation   TEXT NOT NULL,              -- Biện chứng thể bệnh & cơ chế bệnh sinh YHCT
  treatment_principle         TEXT NOT NULL,              -- Pháp trị: 'Khu phong tán hàn, trừ thấp, thông kinh hoạt lạc'
  primary_acupoints           TEXT[] NOT NULL,            -- Danh sách huyệt chủ đạo (vd: ['GB-30', 'BL-40', 'BL-60'])
  secondary_acupoints         TEXT[] DEFAULT '{}',        -- Huyệt gia giảm theo triệu chứng kèm theo
  point_combination_rationale TEXT NOT NULL,              -- Lý giải cơ chế phối ngũ huyệt vị
  electro_parameters          JSONB NOT NULL DEFAULT '{}',-- Thông số điện châm / điện chẩn (Hz, dạng sóng, thời gian, cứu ngải)
  ryodoraku_indicators        JSONB DEFAULT '{}',         -- Chỉ số trở kháng kinh lạc Ryodoraku
  herbal_remedies             JSONB NOT NULL DEFAULT '{}',-- Bài thuốc Nam phối hợp (uống trong, đắp chườm ngoài)
  treatment_course            JSONB NOT NULL DEFAULT '{}',-- Liệu trình chuẩn (10-15 buổi, mốc đánh giá buổi 3-5)
  prognosis_statement         TEXT NOT NULL,              -- Tiên lượng hồi phục (tuyệt đối không cam kết 100%)
  red_flags                   TEXT[] NOT NULL,            -- Dấu hiệu cờ đỏ / chuyển viện Tây y khẩn cấp
  evidence_level              TEXT NOT NULL DEFAULT 'expert_consensus'
                              CHECK (evidence_level IN (
                                'classical_canonical',
                                'expert_consensus',
                                'clinical_observational',
                                'scientific_controlled',
                                'scientific_systematic_review'
                              )),
  source_reference            TEXT NOT NULL,              -- Văn bản BYT hoặc y văn chuẩn hóa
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

CREATE INDEX IF NOT EXISTS idx_protocols_code ON clinical_protocols(code);
CREATE INDEX IF NOT EXISTS idx_protocols_fts ON clinical_protocols USING GIN(fts_vector);
CREATE INDEX IF NOT EXISTS idx_protocols_syndrome ON clinical_protocols(tcm_syndrome);

-- 3. ROW-LEVEL SECURITY (RLS) POLICIES
ALTER TABLE herbs_nam_duoc ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinical_protocols ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_read_herbs" ON herbs_nam_duoc FOR SELECT USING (is_active = TRUE);
CREATE POLICY "public_read_protocols" ON clinical_protocols FOR SELECT USING (is_active = TRUE);

CREATE POLICY "admin_all_herbs" ON herbs_nam_duoc FOR ALL TO authenticated 
  USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "admin_all_protocols" ON clinical_protocols FOR ALL TO authenticated 
  USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));
