/**
 * MERIDIAN AI — Clinical Reference Types & Standards
 * Compliant with:
 *   - Luật Khám bệnh, chữa bệnh 2023 (Luật số 15/2023/QH15)
 *   - Dược điển Việt Nam V (Bộ Y tế)
 *   - Quyết định số 5013/QĐ-BYT (2020) & Quyết định số 792/QĐ-BYT (2013)
 *   - WHO Standard Acupuncture Point Locations (WPRO 2008)
 */

export type BodyRegionCode =
  | 'head_neck'
  | 'chest_hypochondrium'
  | 'abdomen'
  | 'back_lumbar'
  | 'upper_extremity'
  | 'lower_extremity'
  | 'systemic';

export interface BodyRegion {
  id: string;
  code: BodyRegionCode;
  name_vi: string;
  name_en: string;
  name_zh?: string;
  description_vi: string;
  anatomical_boundaries: string;
  clinical_notes?: string;
  ordering: number;
}

export type SpecialCategory =
  | 'Tỉnh (Mộc/Kim)'
  | 'Huỳnh (Hỏa/Thủy)'
  | 'Du (Thổ/Mộc)'
  | 'Kinh (Kim/Hỏa)'
  | 'Hợp (Thủy/Thổ)'
  | 'Nguyên huyệt'
  | 'Lạc huyệt'
  | 'Khích huyệt'
  | 'Bối du huyệt'
  | 'Mộ huyệt'
  | 'Bát hội huyệt'
  | 'Bát mạch giao hội'
  | 'Tổng huyệt (Lục tổng)'
  | 'Huyệt đặc hiệu kinh ngoại';

export interface AcupointClinical {
  id: string;
  code: string; // e.g. 'ST-36', 'LI-4'
  name_vi: string; // 'Túc Tam Lý', 'Hợp Cốc'
  name_han_viet: string;
  meridian_code: string;
  body_region_code: BodyRegionCode;
  special_category: SpecialCategory[];
  safe_needling_depth: {
    depth_cun: string;
    angle: 'Vuông góc (90°)' | 'Xiên (45°)' | 'Ngang / Luồn dưới da (15°)';
    cautions: string;
  };
  underlying_anatomy_risk: string; // Risk of pneumothorax, nerve damage, artery damage
  indications: string[];
  contraindications: string[];
}

export interface HerbFormulary {
  id: string;
  code: string;
  name_vietnamese: string;
  name_science: string;
  botanical_family: string;
  part_used: string[];
  taste_property: string;
  meridian_tropism: string[];
  traditional_actions: string[];
  clinical_indications: string[];
  dosage_dry_max_daily: string;
  dosage_fresh_max_daily?: string;
  processing_methods: string;
  toxicity_warning?: string;
  pregnancy_contraindication: string;
  modern_pharmacology?: string;
  pharmacopoeia_v_standard: string;
}

export type IncompatibilityRuleType = 'thap_bat_phan' | 'thap_cuu_uy' | 'special_contraindication';
export type IncompatibilitySeverity = 'WARNING' | 'CRITICAL' | 'FATAL';

export interface HerbIncompatibility {
  id?: string;
  herb_a: string;
  herb_b: string;
  rule_type: IncompatibilityRuleType;
  clinical_risk: string;
  classical_source: string;
  mechanism?: string;
  severity: IncompatibilitySeverity;
}

export interface MOHClinicalProtocol {
  id: string;
  decision_ref: string; // 'Quyết định số 5013/QĐ-BYT (2020)'
  disease_title: string; // 'Liệt Dây Thần Kinh VII Ngoại Biên'
  modern_icd10: string; // 'G51.0 - Bell\'s Palsy'
  tcm_syndrome: string; // 'Khẩu nhãn oa tà (Thể Phong hàn phạm lạc mạch)'
  body_region_code: BodyRegionCode;
  four_examinations: {
    vong: string; // Quan sát diện mạo, thần sắc, lưỡi
    van: string; // Nghe âm thanh, ngửi mùi
    van_ask: string; // Hỏi tiền sử, khởi phát, hoàn cảnh đau
    thiet: string; // Bắt mạch, sờ nắn huyệt & cột sống
  };
  syndrome_differentiation: string; // Cơ chế bệnh sinh YHCT
  treatment_principle: string; // Pháp trị
  acupoints_formula: {
    primary: string[];
    secondary?: string[];
    technique: string;
  };
  electro_therapy: {
    frequency_hz: string;
    wave_type: string;
    duration_minutes: number;
    notes: string;
  };
  moxibustion_therapy?: string;
  herbal_formula: {
    classic_remedy: string;
    vietnamese_herbs: string[];
    usage: string;
  };
  standard_course: {
    sessions_min: number;
    sessions_max: number;
    milestone_evaluation_days: string;
    expected_progress: string;
  };
  prognosis_statement: string; // Tuyệt đối không cam kết khỏi 100%
  red_flags: string[]; // Dấu hiệu cờ đỏ chuyển viện Tây y khẩn cấp
  legal_disclaimer: string;
}
