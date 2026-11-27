-- ==============================================================================
-- MERIDIAN AI — Migration: Full Body Anatomy, Herb Incompatibilities & MOH Clinical Protocols
-- Version: 1.2.0
-- Created: 2026-11-21
-- Standards:
--   - Luật Khám bệnh, chữa bệnh 2023 (Luật số 15/2023/QH15)
--   - Dược điển Việt Nam V (Bộ Y tế)
--   - Quyết định số 5013/QĐ-BYT (2020) & Quyết định số 792/QĐ-BYT (2013)
--   - WHO Standard Acupuncture Point Locations (WPRO 2008)
-- ==============================================================================

-- 1. BẢNG PHÂN KHU GIẢI PHẪU TOÀN THÂN (Body Regions)
CREATE TABLE IF NOT EXISTS body_regions (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code            TEXT NOT NULL UNIQUE,       -- 'head_neck', 'chest_hypochondrium', 'abdomen', 'back_lumbar', 'upper_extremity', 'lower_extremity', 'systemic'
  name_vi         TEXT NOT NULL,              -- 'Đầu - Mặt - Cổ'
  name_en         TEXT NOT NULL,              -- 'Head, Face & Neck'
  name_zh         TEXT NOT NULL,              -- '头面颈部'
  description_vi  TEXT NOT NULL,              -- Mô tả lâm sàng phân khu
  anatomical_boundaries TEXT NOT NULL,        -- Giới hạn giải phẫu
  clinical_notes  TEXT,                       -- Lưu ý châm cứu đặc thù vùng
  ordering        INTEGER NOT NULL DEFAULT 0,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed dữ liệu 7 phân khu giải phẫu chuẩn
INSERT INTO body_regions (code, name_vi, name_en, name_zh, description_vi, anatomical_boundaries, clinical_notes, ordering) VALUES
  ('head_neck', 'Đầu - Mặt - Cổ', 'Head, Face & Neck', '头面颈部', 
   'Khu vực tập trung các giác quan, não bộ và các kinh dương (Tam dương kinh thủ/túc và Đốc mạch).',
   'Từ đỉnh sọ (Bách hội) đến nền cổ (Đại chùy - xương đòn)',
   'Cực kỳ thận trọng vùng chẩm gáy (Á môn, Phong phủ không châm sâu quá 0.5-0.8 thốn tránh chạm hành tủy/tủy sống), hốc mắt (Tình minh, Thừa khấp châm thẳng nhẹ nhàng, không vê kim).', 1),
  
  ('chest_hypochondrium', 'Ngực - Sườn', 'Chest & Hypochondrium', '胸胁部',
   'Vùng tuần hoàn và hô hấp (Tâm, Phế), liên sườn và hạ sườn (Can, Đởm).',
   'Từ xương đòn đến bờ sườn 12 phía trước và bên',
   'Tuyệt đối không châm thẳng/sâu các huyệt vùng ngực liên sườn (Khuyết bồn, Trung phủ, Khí hộ, v.v.) nguy cơ đâm thủng màng phổi gây tràn khí màng phổi nguy kịch. Hướng kim châm xiên hoặc luồn kim dưới da.', 2),
  
  ('abdomen', 'Bụng - Tiêu hóa', 'Abdomen', '腹部',
   'Vùng tập trung các tạng phủ tiêu hóa, tiết niệu, sinh dục (Tỳ, Vị, Đại trường, Tiểu trường, Bàng quang, Bào cung).',
   'Từ mũi ức (Cưu vĩ) đến bờ trên khớp mu',
   'Yêu cầu bệnh nhân đi tiểu trước khi châm các huyệt bụng dưới (Khí hải, Quan nguyên, Trung cực) tránh chọc thủng bàng quang căng phồng. Bụng chướng khí hoặc có thai kiêng châm sâu.', 3),
  
  ('back_lumbar', 'Lưng - Thắt lưng', 'Back & Lumbar Region', '背腰部',
   'Nơi phân bố Đốc mạch và hệ thống huyệt Du tạng phủ thuộc Bàng quang kinh; vùng thận và tủy sống.',
   'Từ mỏm gai đốt sống cổ C7 (Đại chùy) đến xương cùng cụt',
   'Vùng lưng trên hướng kim xiên chếch vào mỏm gai hoặc dọc cơ dựng sống, không châm thẳng vuông góc sâu chạm màng phổi. Vùng thắt lưng lưu ý châm sâu ở người gầy có thể phạm nhu mô thận.', 4),
  
  ('upper_extremity', 'Chi trên (Tay)', 'Upper Extremities', '上肢部',
   'Đường đi của 6 kinh mạch tay (3 kinh âm mặt trong: Phế, Tâm bào, Tâm; 3 kinh dương mặt ngoài: Đại trường, Tam tiêu, Tiểu trường).',
   'Từ đai vai, nách đến các đầu ngón tay',
   'Chứa nhiều huyệt Ngũ du, Nguyên - Lạc, Khích huyệt quan trọng (Hợp cốc, Khúc trì, Nội quan, Thần môn). Lưu ý tránh động mạch quay (Thái uyên), bó mạch cánh tay (Xích trạch).', 5),
  
  ('lower_extremity', 'Chi dưới (Chân)', 'Lower Extremities', '下肢部',
   'Đường đi của 6 kinh mạch chân (3 kinh âm mặt trong: Tỳ, Can, Thận; 3 kinh dương mặt ngoài: Vị, Đởm, Bàng quang).',
   'Từ nếp lằn bẹn và ụ ngồi xuống bàn chân, ngón chân',
   'Vùng chứa các đại huyệt hồi sinh, kiện tỳ, bổ thận, sơ can (Túc tam lý, Tam âm giao, Thái xung, Dũng tuyền, Côn lôn). Lưu ý cấm châm Tam âm giao ở phụ nữ mang thai.', 6),
  
  ('systemic', 'Toàn thân & Huyệt đặc hiệu', 'Systemic & Special Points', '全身与特定穴',
   'Hệ thống kinh lạc toàn thân, hội tụ khí huyết và các huyệt kinh ngoại kỳ huyệt tác dụng toàn thân.',
   'Phân bố đa khu vực hoặc huyệt ngoài đường kinh chính',
   'Phối huyệt theo cơ chế Bát hội huyệt, Tổng huyệt Lục tổng, Khí huyết điều hòa.', 7)
ON CONFLICT (code) DO NOTHING;

-- 2. CẬP NHẬT BẢNG ACUPOINTS (Bổ sung trường phân khu, nhóm huyệt đặc hiệu, độ sâu an toàn, nguy cơ giải phẫu)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'acupoints' AND column_name = 'body_region_id') THEN
    ALTER TABLE acupoints ADD COLUMN body_region_id UUID REFERENCES body_regions(id);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'acupoints' AND column_name = 'special_category') THEN
    ALTER TABLE acupoints ADD COLUMN special_category TEXT[] DEFAULT '{}';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'acupoints' AND column_name = 'safe_needling_depth') THEN
    ALTER TABLE acupoints ADD COLUMN safe_needling_depth JSONB DEFAULT '{"depth_cun": "0.5 - 1.0", "angle": "Vuông góc", "cautions": "Châm đắc khí rút nhẹ"}'::jsonb;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'acupoints' AND column_name = 'underlying_anatomy_risk') THEN
    ALTER TABLE acupoints ADD COLUMN underlying_anatomy_risk TEXT DEFAULT '';
  END IF;
END $$;

-- 3. BẢNG DƯỢC LIỆU & THUỐC NAM CHUẨN DƯỢC ĐIỂN V (Herbs Formulary)
CREATE TABLE IF NOT EXISTS herbs_formulary (
  id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code                    TEXT NOT NULL UNIQUE,       -- Slug: 'ngai-cuu', 'thao-quyet-minh', 'xuyen-khung'
  name_vietnamese         TEXT NOT NULL,              -- 'Ngải Cứu', 'Xuyên Khung'
  name_science            TEXT NOT NULL,              -- 'Artemisia vulgaris L.'
  botanical_family        TEXT NOT NULL,              -- 'Họ Cúc (Asteraceae)'
  part_used               TEXT[] NOT NULL,            -- ARRAY['Lá', 'Ngọn non phơi khô']
  taste_property          TEXT NOT NULL,              -- 'Vị đắng, cay, tính ấm'
  meridian_tropism        TEXT[] NOT NULL,            -- ARRAY['Can', 'Tỳ', 'Thận']
  traditional_actions     TEXT[] NOT NULL,            -- ARRAY['Ôn kinh chỉ huyết', 'Tán hàn chỉ thống', 'An thai']
  clinical_indications    TEXT[] NOT NULL,            -- ARRAY['Kinh nguyệt không đều', 'Đau bụng do hàn', 'Động thai xuất huyết']
  dosage_dry_max_daily    TEXT NOT NULL,              -- '3 - 10g / ngày'
  dosage_fresh_max_daily  TEXT,                       -- '20 - 40g / ngày'
  processing_methods      TEXT NOT NULL,              -- 'Sao thơm, sao cháy (chỉ huyết), làm ngải nhung (moxibustion)'
  toxicity_warning        TEXT,                       -- Cảnh báo độc tính hoặc tác dụng phụ nếu có
  pregnancy_contraindication TEXT NOT NULL,           -- 'Dùng thận trọng/cấm kỵ với phụ nữ mang thai'
  modern_pharmacology     TEXT,                       -- Dược lý hiện đại (tinh dầu cineol, borneol, kháng viêm, kích thích co bóp cơ trơn...)
  pharmacopoeia_v_standard TEXT NOT NULL DEFAULT 'Đạt tiêu chuẩn Dược điển Việt Nam V',
  is_active               BOOLEAN NOT NULL DEFAULT TRUE,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. BẢNG TƯƠNG KỴ DƯỢC LIỆU YHCT (Herb Incompatibilities: Thập Bát Phản & Thập Cửu Úy)
CREATE TABLE IF NOT EXISTS herb_incompatibilities (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  herb_a          TEXT NOT NULL,              -- 'Cam thảo'
  herb_b          TEXT NOT NULL,              -- 'Hải tảo'
  rule_type       TEXT NOT NULL CHECK (rule_type IN ('thap_bat_phan', 'thap_cuu_uy', 'special_contraindication')),
  clinical_risk   TEXT NOT NULL,              -- 'Phản nhau làm tăng độc tính nguy hiểm, gây độc tim, ngộ độc cấp'
  classical_source TEXT NOT NULL,             -- 'Dược tính phú - Thập bát phản ca'
  mechanism       TEXT,                       -- Cơ chế tương tác hóa sinh/dược động học
  severity        TEXT NOT NULL DEFAULT 'CRITICAL' CHECK (severity IN ('WARNING', 'CRITICAL', 'FATAL')),
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed Thập bát phản chuẩn YHCT (18 vị tương phản tuyệt đối)
INSERT INTO herb_incompatibilities (herb_a, herb_b, rule_type, clinical_risk, classical_source, mechanism, severity) VALUES
  ('Ô đầu', 'Bán hạ', 'thap_bat_phan', 'Độc tính thần kinh và tim mạch tăng mạnh, kích ứng niêm mạc dữ dội', 'Thập bát phản ca', 'Aconitine tương tác làm tăng độc tính', 'CRITICAL'),
  ('Ô đầu', 'Qua lâu', 'thap_bat_phan', 'Phản nhau sinh phản ứng độc tính cấp tính', 'Thập bát phản ca', 'Tương kỵ hoạt chất ancaloit', 'CRITICAL'),
  ('Ô đầu', 'Bối mẫu', 'thap_bat_phan', 'Gây ngộ độc tuần hoàn và hô hấp', 'Thập bát phản ca', 'Tăng độc tính Aconitum', 'CRITICAL'),
  ('Ô đầu', 'Bạch liễm', 'thap_bat_phan', 'Phản nhau gia tăng độc tính', 'Thập bát phản ca', 'Tương kỵ dược vật học', 'CRITICAL'),
  ('Ô đầu', 'Bạch cập', 'thap_bat_phan', 'Gây phản ứng xung khắc độc hại, tổn thương tạng phủ', 'Thập bát phản ca', 'Tương kỵ dược lý', 'CRITICAL'),
  
  ('Phụ tử', 'Bán hạ', 'thap_bat_phan', 'Phụ tử là rễ con của Ô đầu, tương tự Ô đầu phản Bán hạ sinh độc', 'Thập bát phản ca', 'Aconitine tương kỵ', 'CRITICAL'),
  ('Phụ tử', 'Bối mẫu', 'thap_bat_phan', 'Phụ tử kỵ Bối mẫu gây ngộ độc', 'Thập bát phản ca', 'Tăng độc tính alkaloid', 'CRITICAL'),
  ('Phụ tử', 'Qua lâu', 'thap_bat_phan', 'Tương phản sinh độc tính', 'Thập bát phản ca', 'Tương kỵ cổ truyền', 'CRITICAL'),
  ('Phụ tử', 'Bạch liễm', 'thap_bat_phan', 'Tương phản sinh độc tính nguy hại', 'Thập bát phản ca', 'Tương kỵ cổ truyền', 'CRITICAL'),
  ('Phụ tử', 'Bạch cập', 'thap_bat_phan', 'Tương phản sinh độc tính', 'Thập bát phản ca', 'Tương kỵ cổ truyền', 'CRITICAL'),

  ('Cam thảo', 'Cam toại', 'thap_bat_phan', 'Gây tiêu chảy dữ dội, tụt huyết áp, trụy mạch, phù nề độc tính', 'Thập bát phản ca', 'Glycyrrhizin làm tăng độc tính diterpene của Cam toại', 'FATAL'),
  ('Cam thảo', 'Đại kích', 'thap_bat_phan', 'Gây tiêu chảy nặng, độc tính trên thận và gan', 'Thập bát phản ca', 'Tương kỵ saponin & alkaloid độc', 'CRITICAL'),
  ('Cam thảo', 'Hải tảo', 'thap_bat_phan', 'Giảm hấp thu, gây độc giáp trạng và ức chế tuần hoàn', 'Thập bát phản ca', 'Iodine hữu cơ kết hợp acid glycyrrhizic gây phản ứng bất lợi', 'CRITICAL'),
  ('Cam thảo', 'Nguyên hoa', 'thap_bat_phan', 'Gây nôn mửa, tiêu chảy cấp, xuất huyết tiêu hóa', 'Thập bát phản ca', 'Tăng độc tính tinh dầu và flavonoid độc của Nguyên hoa', 'CRITICAL'),

  ('Lê lô', 'Nhân sâm', 'thap_bat_phan', 'Lê lô kích nôn mạnh phản lại bổ khí của Nhân sâm, gây trụy mạch', 'Thập bát phản ca', 'Alkaloid Lê lô đối kháng gay gắt Ginsenoside', 'CRITICAL'),
  ('Lê lô', 'Sa sâm', 'thap_bat_phan', 'Triệt tiêu dưỡng âm sinh tân dịch, gây nôn mửa độc tính', 'Thập bát phản ca', 'Tương kỵ hóa học', 'CRITICAL'),
  ('Lê lô', 'Đan sâm', 'thap_bat_phan', 'Phản huyết ứ sinh độc, tổn thương tim', 'Thập bát phản ca', 'Đối kháng cơ chế dược lý', 'CRITICAL'),
  ('Lê lô', 'Huyền sâm', 'thap_bat_phan', 'Gây ngộ độc cấp tiêu hóa và tuần hoàn', 'Thập bát phản ca', 'Tương kỵ dược vật học', 'CRITICAL'),
  ('Lê lô', 'Khổ sâm', 'thap_bat_phan', 'Gây tổn thương dạ dày ruột, loạn nhịp tim', 'Thập bát phản ca', 'Tích lũy alkaloid đắng quá liều', 'CRITICAL'),
  ('Lê lô', 'Tế tân', 'thap_bat_phan', 'Độc tính tăng vọt lên hệ thần kinh trung ương và hô hấp', 'Thập bát phản ca', 'Tinh dầu tế tân + alkaloid lê lô gây ức chế thần kinh', 'CRITICAL'),
  ('Lê lô', 'Bạch thược', 'thap_bat_phan', 'Phản nhu can dưỡng huyết, gây đau quặn bụng, độc gan', 'Thập bát phản ca', 'Tương kỵ cổ điển', 'CRITICAL')
ON CONFLICT DO NOTHING;

-- Seed Thập cửu úy chuẩn YHCT (19 vị tương úy / kiềm chế hủy hoại dược tính)
INSERT INTO herb_incompatibilities (herb_a, herb_b, rule_type, clinical_risk, classical_source, mechanism, severity) VALUES
  ('Lưu hoàng', 'Phác tiêu', 'thap_cuu_uy', 'Hai chất xung khắc làm mất dược tính và sinh đầy bụng trướng khí độc', 'Thập cửu úy ca', 'Tương tác muối khoáng sunfat', 'WARNING'),
  ('Thủy ngân', 'Tỳ sương', 'thap_cuu_uy', 'Kim loại nặng kết hợp thạch tín cực độc, tuyệt đối cấm dùng trong y học hiện đại', 'Thập cửu úy ca', 'Ngộ độc thạch tín và thủy ngân cấp tính', 'FATAL'),
  ('Lang độc', 'Mật đà tăng', 'thap_cuu_uy', 'Gia tăng độc tính trên gan thận cấp', 'Thập cửu úy ca', 'Hợp chất chì trong mật đà tăng kết hợp độc tính rễ cây', 'FATAL'),
  ('Ba đậu', 'Khiên ngưu tử', 'thap_cuu_uy', 'Xổ mạnh gây trụy tim mạch, mất nước điện giải nặng', 'Thập cửu úy ca', 'Dầu ba đậu và nhựa khiên ngưu kích thích đường ruột quá phát', 'CRITICAL'),
  ('Đinh hương', 'Uất kim', 'thap_cuu_uy', 'Hạ bớt tính ôn ấm của Đinh hương, gây trướng bụng và cản trở lưu thông khí huyết', 'Thập cửu úy ca', 'Đối kháng tinh dầu', 'WARNING'),
  ('Nha tiêu', 'Tam lăng', 'thap_cuu_uy', 'Phá huyết quá mạnh gây chảy máu khó cầm', 'Thập cửu úy ca', 'Tương tác hoạt huyết phá huyết', 'WARNING'),
  ('Nhục quế', 'Xích thạch chi', 'thap_cuu_uy', 'Xích thạch chi hút tinh dầu quế làm mất tác dụng trợ hỏa, sinh phản ứng nhiệt độc', 'Thập cửu úy ca', 'Khoáng silicat hấp phụ tinh dầu cinnamaldehyde', 'WARNING'),
  ('Nhân sâm', 'Ngũ linh chi', 'thap_cuu_uy', 'Ngũ linh chi thông ứ phá huyết làm tiêu tán tác dụng đại bổ nguyên khí của Nhân sâm', 'Thập cửu úy ca', 'Đối kháng dược động học bổ - tả', 'WARNING')
ON CONFLICT DO NOTHING;

-- 5. BẢNG PHÁC ĐỒ CHUẨN BỘ Y TẾ (MOH Clinical Protocols)
CREATE TABLE IF NOT EXISTS moh_clinical_protocols (
  id                          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  decision_ref                TEXT NOT NULL,              -- 'Quyết định số 5013/QĐ-BYT (2020)' hoặc 'Quyết định số 792/QĐ-BYT (2013)'
  disease_title               TEXT NOT NULL,              -- 'Liệt Dây Thần Kinh VII Ngoại Biên (Liệt Mặt Ngoại Biên)'
  modern_icd10                TEXT NOT NULL,              -- 'G51.0 - Liệt Bell'
  tcm_syndrome                TEXT NOT NULL,              -- 'Khẩu nhãn oa tà (Thể Phong hàn tý phạm lạc mạch)'
  body_region_code            TEXT NOT NULL,              -- 'head_neck'
  four_examinations           JSONB NOT NULL,             -- Tứ chẩn: { "vong": "...", "van": "...", "van_ask": "...", "thiet": "..." }
  syndrome_differentiation    TEXT NOT NULL,              -- Biện chứng luận trị
  treatment_principle         TEXT NOT NULL,              -- Pháp trị: 'Khu phong, tán hàn, hoạt huyết, thông kinh hoạt lạc'
  acupoints_formula           JSONB NOT NULL,             -- { "primary": ["ST-4", "ST-6", "GB-14", "TE-17"], "secondary": ["LI-4", "ST-36"], "technique": "Châm tả bên liệt..." }
  electro_therapy             JSONB NOT NULL,             -- { "frequency_hz": "1 - 5 Hz (hoặc sóng gián đoạn)", "wave_type": "Sóng thưa - mau hoặc xung ngắt quãng", "duration_minutes": 20, "notes": "Cường độ dòng điện vừa phải đến khi cơ rung nhẹ, không kích thích co rút quá mạnh" }
  moxibustion_therapy         TEXT,                       -- Cứu ngải nóng huyệt Ế phong, Giáp xa (thể phong hàn)
  herbal_formula              JSONB NOT NULL,             -- { "classic_remedy": "Đại tần giao thang gia giảm", "vietnamese_herbs": ["Ngải diệp 12g", "Lá lốt 12g", "Kê huyết đằng 16g", "Đinh lăng 16g"], "usage": "Sắc uống 1 thang/ngày chia 2 lần" }
  standard_course             JSONB NOT NULL,             -- { "sessions_min": 10, "sessions_max": 15, "milestone_evaluation_days": "Đánh giá ngày 3-5 (nếu mắt không nhắm kín hơn hoặc liệt mềm nặng chuyển BV)", "expected_progress": "Cải thiện trương lực cơ sau 7 ngày" }
  prognosis_statement         TEXT NOT NULL,              -- 'Tiên lượng phục hồi tốt 80-90% trong 2-4 tuần nếu điều trị sớm trong 72 giờ đầu. Không cam kết khỏi 100% nếu có thoái hóa thần kinh.'
  red_flags                   TEXT[] NOT NULL,            -- ARRAY['Liệt kèm yếu nửa người hoặc méo tiếng (nghi ngờ đột quỵ não - chuyển cấp cứu ngay)', 'Đau rát nổi mụn nước vùng tai (Hội chứng Ramsay Hunt do Zona - cần dùng kháng virus sớm)', 'Sốt cao, đau đầu dữ dội, cứng gáy']
  legal_disclaimer            TEXT NOT NULL DEFAULT 'Tài liệu tham khảo theo Hướng dẫn chẩn đoán và điều trị của Bộ Y tế Việt Nam. Bác sĩ/y sĩ YHCT chịu trách nhiệm đánh giá thể trạng bệnh nhân trước khi ra y lệnh.',
  is_active                   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed một số phác đồ mẫu chuẩn Bộ Y tế
INSERT INTO moh_clinical_protocols (
  decision_ref, disease_title, modern_icd10, tcm_syndrome, body_region_code,
  four_examinations, syndrome_differentiation, treatment_principle,
  acupoints_formula, electro_therapy, moxibustion_therapy, herbal_formula,
  standard_course, prognosis_statement, red_flags
) VALUES
(
  'Quyết định số 5013/QĐ-BYT (2020)',
  'Liệt Dây Thần Kinh VII Ngoại Biên (Liệt Mặt Ngoại Biên)',
  'G51.0 - Bell''s Palsy',
  'Khẩu nhãn oa tà (Thể Phong hàn phạm lạc mạch)',
  'head_neck',
  '{
    "vong": "Mắt nhắm không kín, rãnh mũi má mờ hoặc mất, nhân trung lệch sang bên lành, khó huýt sáo, đọng thức ăn ở ngách má bên liệt.",
    "van": "Nói chuyện hơi ngọng gió, không nghe thấy tiếng thở bất thường.",
    "van_ask": "Khởi phát đột ngột sau khi ngủ dậy gặp gió lạnh hoặc rửa mặt nước lạnh. Không sốt, không đau nhức sâu trong tai.",
    "thiet": "Mạch Phù khẩn hoặc Phù hoãn, rêu lưỡi trắng mỏng."
  }'::jsonb,
  'Do chính khí hư tổn, vệ ngoại bất cố, tấu lý sơ hở, phong hàn tà thừa hư xâm phạm vào các lạc mạch của kinh Dương minh và Thiếu dương ở mặt làm cho khí huyết ngưng trệ, kinh cân không được nuôi dưỡng gây liệt mặt.',
  'Khu phong tán hàn, hoạt huyết thông lạc, điều hòa khí huyết kinh cân.',
  '{
    "primary": ["ST-4 (Địa thương)", "ST-6 (Giáp xa)", "GB-14 (Dương bạch)", "TE-17 (Ế phong)", "EX-HN5 (Thái dương)", "BL-2 (Toản trúc)"],
    "secondary": ["LI-4 (Hợp cốc bên đối diện)", "ST-36 (Túc tam lý)"],
    "technique": "Châm kim hướng kim xiên hoặc luồn kim (thấu châm): Dương bạch thấu Ngư yêu, Toản trúc thấu Ty trúc không, Địa thương thấu Giáp xa. Châm bổ bên liệt, châm tả hoặc bình châm huyệt toàn thân."
  }'::jsonb,
  '{
    "frequency_hz": "1 - 3 Hz (Sóng thưa)",
    "wave_type": "Xung liên tục ngắt quãng hoặc sóng thưa nhằm tránh kích thích cơ gây co thắt nửa mặt",
    "duration_minutes": 20,
    "notes": "Cường độ dòng điện nhỏ vừa đủ thấy cơ mặt hơi rung nhẹ, tuyệt đối không tăng cường độ mạnh."
  }'::jsonb,
  'Cứu ấm huyệt Ế phong và Giáp xa bằng điếu ngải cứu 10-15 phút để ôn tán phong hàn.',
  '{
    "classic_remedy": "Đại tần giao thang phối hợp bài thuốc Nam thông lạc",
    "vietnamese_herbs": ["Ngải diệp 12g", "Lá lốt 12g", "Kê huyết đằng 16g", "Đinh lăng 16g", "Gừng tươi (Sinh khương) 6g", "Cam thảo Nam 8g"],
    "usage": "Sắc với 800ml nước còn 300ml, uống ấm chia làm 2 lần sáng và chiều sau ăn."
  }'::jsonb,
  '{
    "sessions_min": 10,
    "sessions_max": 15,
    "milestone_evaluation_days": "Mốc đánh giá ngày 3 - 5: Nếu dấu hiệu Charles-Bell cải thiện rõ tiếp tục liệu trình; nếu mắt nhắm hở tăng hoặc có triệu chứng tổn thương thần kinh sọ khác cần hội chẩn Thần kinh YHHĐ.",
    "expected_progress": "Khả năng khép kín mắt sau 7-10 ngày, phục hồi cơ miệng sau 14-21 ngày."
  }'::jsonb,
  'Tiên lượng phục hồi hoàn toàn đạt khoảng 85% nếu can thiệp sớm trong 72 giờ đầu. Không cam kết khỏi 100% nếu bệnh nhân cao tuổi kèm đái tháo biểu hiện thoái hóa sợi trục.',
  ARRAY[
    'Yếu liệt kèm liệt nửa người, nói ngọng, chóng mặt thất điều (Nghi ngờ Đột quỵ / Tai biến mạch máu não cấp - Chuyển viện cấp cứu lập tức)',
    'Nổi bọng nước đau rát vùng tai, ống tai ngoài (Hội chứng Ramsay Hunt do Virus Herpes Zoster - Cần kháng virus khẩn)',
    'Sốt cao, cứng gáy, nhìn đôi (Song thị), liệt thêm các dây thần kinh sọ khác (III, VI, V) - Chuyển Chuyên khoa Thần kinh khẩn cấp'
  ]
),
(
  'Quyết định số 5013/QĐ-BYT (2020)',
  'Đau Dây Thần Kinh Tọa (Hội Chứng Thắt Lưng Hông)',
  'M54.3 - Sciatica',
  'Tọa cốt phong (Thể Hàn thấp tý)',
  'lower_extremity',
  '{
    "vong": "Dáng đi nghiêng lệch người về bên lành để giảm đau, cột sống thắt lưng mất đường cong sinh lý, co cứng cơ cạnh sống.",
    "van": "Tiếng thở bình thường, thở dài khi thay đổi tư thế.",
    "van_ask": "Đau nhức lan từ mông dọc mặt sau ngoài đùi xuống cẳng chân và bàn chân. Đau tăng khi lạnh, ho, hắt hơi hoặc vận động, giảm khi nghỉ ngơi ấm áp.",
    "thiet": "Nắn ấn tìm điểm đau Valleix dương tính, nghiệm pháp Lasegue (+), mạch Trầm khẩn hoặc Nhu hoãn, chất lưỡi nhợt, rêu trắng nhờn."
  }'::jsonb,
  'Do phong hàn thấp tà nhân lúc cơ thể vệ khí suy yếu xâm nhập kinh Thái dương bàng quang và Thiếu dương đởm, khí huyết ứ trệ, kinh lạc bế tắc gây đau dữ dội.',
  'Khu phong tán hàn, trừ thấp, thông kinh hoạt lạc, chỉ thống.',
  '{
    "primary": ["GB-30 (Hoàn khiêu)", "BL-40 (Ủy trung)", "BL-23 (Thận du)", "BL-25 (Đại trường du)", "BL-60 (Côn lôn)", "GB-34 (Dương lăng tuyền)"],
    "secondary": ["BL-57 (Thừa sơn)", "GB-31 (Phong thị)", "KI-3 (Thái khê)"],
    "technique": "Huyệt Hoàn khiêu châm kim dài 3-3.5 thốn chếch về phía khớp mu cho cảm giác đắc khí phóng điện xuống bàn chân. Các huyệt khác châm tả hoặc bình hòa."
  }'::jsonb,
  '{
    "frequency_hz": "2 - 5 Hz (Sóng thưa giảm đau) phối hợp 80-100 Hz (ức chế dẫn truyền)",
    "wave_type": "Sóng thưa - mau (Dense-Disperse Wave) nhằm giải phóng endorphin nội sinh",
    "duration_minutes": 25,
    "notes": "Mắc điện cực theo cặp huyệt cùng đường kinh: Đại trường du - Hoàn khiêu, Hoàn khiêu - Ủy trung."
  }'::jsonb,
  'Cứu ấm huyệt Thận du, Đại trường du, Hoàn khiêu 15 phút kết hợp chiếu đèn hồng ngoại.',
  '{
    "classic_remedy": "Độc hoạt tang ký sinh gia giảm kết hợp Nam dược",
    "vietnamese_herbs": ["Lá lốt 16g", "Ngải cứu 12g", "Rễ cây cỏ xước 16g", "Thiên niên kiện 12g", "Cẩu tích 16g", "Huyết đằng 16g"],
    "usage": "Sắc uống ngày 1 thang, chia 2 lần uống ấm sau bữa ăn 30 phút."
  }'::jsonb,
  '{
    "sessions_min": 10,
    "sessions_max": 15,
    "milestone_evaluation_days": "Đánh giá ngày thứ 5: Giảm đau tối thiểu 30-50% thang VAS, tầm vận động cột sống cải thiện. Nếu không cải thiện cần chụp MRI cột sống thắt lưng.",
    "expected_progress": "Hết đau nhức khi đi lại sau 2 tuần điều trị tích cực."
  }'::jsonb,
  'Tiên lượng điều trị bảo tồn đáp ứng tốt với các trường hợp thoát vị đĩa đệm nhẹ hoặc thoái hóa cột sống. Không cam kết khỏi 100% nếu có hẹp ống sống nặng hoặc thoát vị di trú.',
  ARRAY[
    'Hội chứng đuôi ngựa (Cauda Equina): Bí tiểu, mất tự chủ cơ tròn bàng quang/hậu môn, tê vùng yên ngựa (Chỉ định mổ cấp cứu ngoại khoa ngay)',
    'Bệnh nhân xuất hiện liệt bàn chân (Bàn chân rủ - Foot Drop, không đi được bằng gót chân)',
    'Đau dữ dội liên tục không giảm khi nằm nghỉ, kèm sốt cao, sụt cân nhanh không rõ nguyên nhân (Nghi ngờ áp xe ngoài màng cứng hoặc u tủy/di căn xương)'
  ]
)
ON CONFLICT DO NOTHING;

-- 6. POLICIES VÀ QUYỀN TRUY CẬP
ALTER TABLE body_regions ENABLE ROW LEVEL SECURITY;
ALTER TABLE herbs_formulary ENABLE ROW LEVEL SECURITY;
ALTER TABLE herb_incompatibilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE moh_clinical_protocols ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_read_body_regions" ON body_regions FOR SELECT USING (is_active = TRUE);
CREATE POLICY "public_read_herbs_formulary" ON herbs_formulary FOR SELECT USING (is_active = TRUE);
CREATE POLICY "public_read_herb_incompatibilities" ON herb_incompatibilities FOR SELECT USING (is_active = TRUE);
CREATE POLICY "public_read_moh_clinical_protocols" ON moh_clinical_protocols FOR SELECT USING (is_active = TRUE);
