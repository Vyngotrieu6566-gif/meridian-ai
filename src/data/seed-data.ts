/**
 * MERIDIAN AI — Master Seed Dataset conforming to WHO 2008 & Vietnam MOH standards
 * Used for database seeding and instant client/server fallback.
 */

export interface MeridianRecord {
  id: string;
  code: string;
  name_vi: string;
  name_en: string;
  category: string;
  element: string;
  pathway_description: string;
  svg_path_data?: string;
  created_at?: string;
}

export interface AcupointRecord {
  id: string;
  code: string;
  name_vi: string;
  name_pinyin: string;
  aliases: string[];
  meridian_id?: string;
  meridian_code: string;
  category?: string;
  anatomical_location: string;
  location_method: string;
  traditional_functions: string[];
  caution_notes: string;
  needling_specs: {
    depth: string;
    angle: string;
    sensation: string;
  };
  coordinates?: { x: number; y: number };
  review_status: string;
}

export interface HerbRecord {
  id: string;
  name_vi: string;
  other_names: string[];
  scientific_name: string;
  part_used: string[];
  properties_meridians: string;
  clinical_uses: string[];
  dosage_and_prep: string;
  contraindications: string;
  source_reference: string;
  review_status: string;
}

export interface HerbIncompatibilityRecord {
  id: string;
  herb_a: string;
  herb_b: string;
  rule_type: 'thap_bat_phan' | 'thap_cuu_uy';
  severity: 'WARNING' | 'CRITICAL' | 'FATAL';
  clinical_note: string;
}

export interface ClinicalProtocolRecord {
  id: string;
  condition_name: string;
  tcm_pattern: string;
  key_symptoms: string[];
  treatment_principle: string;
  acupoint_formula: {
    primary: string[];
    secondary: string[];
    technique: string;
  };
  electro_parameters: {
    frequency_hz: string;
    wave_type: string;
    duration_minutes: number;
    notes: string;
  };
  nam_duoc_suggestion: {
    classic_remedy: string;
    herbs: string[];
    usage: string;
  };
  course_and_timeline: {
    sessions_min: number;
    sessions_max: number;
    milestone_evaluation: string;
    expected_outcome: string;
  };
  red_flags: string[];
  source_reference: string;
  review_status: string;
}

export interface KnowledgeDocumentRecord {
  id: string;
  title: string;
  author: string;
  publication_year: number;
  tier: string;
  category: string;
  review_status: string;
  reviewed_by: string;
}

export interface KnowledgeChunkRecord {
  id: string;
  document_id: string;
  content: string;
  page_number: number;
  topic: string;
  acupoint_codes: string[];
  metadata: Record<string, unknown>;
}

// 1. 14 MERIDIANS
export const MASTER_MERIDIANS: MeridianRecord[] = [
  {
    id: 'meridian-lu',
    code: 'LU',
    name_vi: 'Thủ Thái Âm Phế Kinh',
    name_en: 'Lung Meridian',
    category: 'Thủ Tam Âm Kinh',
    element: 'Kim (Metal)',
    pathway_description: 'Bắt đầu từ trung tiêu (dưới dạ dày), đi xuống đại trường, vòng lên môn vị rồi chạy qua hoành cách mô vào tạng Phế. Từ hệ thống khí quản đi ngang ra hố nách, chạy dọc mặt trước ngoài cánh tay xuống rãnh mạch quay ở cổ tay và tận cùng ở góc ngoài gốc móng ngón tay cái (Thiếu thương).',
    created_at: new Date().toISOString(),
  },
  {
    id: 'meridian-li',
    code: 'LI',
    name_vi: 'Thủ Dương Minh Đại Trường Kinh',
    name_en: 'Large Intestine Meridian',
    category: 'Thủ Tam Dương Kinh',
    element: 'Kim (Metal)',
    pathway_description: 'Bắt đầu từ góc ngoài gốc móng ngón tay trỏ (Thương dương), đi dọc bờ ngoài ngón trỏ, qua kẽ giữa xương bàn 1 và 2 (Hợp cốc), lên cẳng tay, qua nếp gấp khuỷu (Khúc trì), lên vai, bắt chéo qua huyệt Đại chùy, vào hố trên đòn xuống phủ Đại trường. Phân nhánh lên cổ, qua má, bắt chéo qua rãnh nhân trung và tận cùng ở rãnh cánh mũi đối diện (Nghinh hương).',
    created_at: new Date().toISOString(),
  },
  {
    id: 'meridian-st',
    code: 'ST',
    name_vi: 'Túc Dương Minh Vị Kinh',
    name_en: 'Stomach Meridian',
    category: 'Túc Tam Dương Kinh',
    element: 'Thổ (Earth)',
    pathway_description: 'Khởi đầu từ cạnh mũi (Nghinh hương), lên khóe mắt trong, xuống dưới ổ mắt (Thừa khấp), vào góc hàm (Giáp xa), phân nhánh lên trán. Nhánh chính từ cổ xuống hõm ức, qua núm vú, dọc hai bên đường giữa bụng, xuống đùi qua khớp gối (Độc tỵ), cẳng chân (Túc tam lý) và tận cùng ở góc ngoài gốc móng ngón chân thứ hai (Lệ đoái).',
    created_at: new Date().toISOString(),
  },
  {
    id: 'meridian-sp',
    code: 'SP',
    name_vi: 'Túc Thái Âm Tỳ Kinh',
    name_en: 'Spleen Meridian',
    category: 'Túc Tam Âm Kinh',
    element: 'Thổ (Earth)',
    pathway_description: 'Bắt đầu từ góc trong móng ngón chân cái (Ẩn bạch), chạy dọc bờ trong bàn chân, qua trước mắt cá trong (Thương khâu), lên mặt trong cẳng chân (Tam âm giao, Âm lăng tuyền), qua đùi vào bụng dưới, thuộc tạng Tỳ liên lạc phủ Vị, lên ngực và tận cùng ở khoảng gian sườn 2 (Đại bao).',
    created_at: new Date().toISOString(),
  },
  {
    id: 'meridian-ht',
    code: 'HT',
    name_vi: 'Thủ Thiếu Âm Tâm Kinh',
    name_en: 'Heart Meridian',
    category: 'Thủ Tam Âm Kinh',
    element: 'Hỏa (Fire)',
    pathway_description: 'Khởi từ tạng Tâm, qua cơ hoành liên lạc Tiểu trường. Phân nhánh lên họng và mắt; nhánh chính từ Tâm sang hố nách (Cực tuyền), đi mặt trong cánh tay sau rãnh nhị đầu, qua nếp lằn cổ tay phía xương trụ (Thần môn) và kết thúc ở góc trong móng ngón tay út (Thiếu xung).',
    created_at: new Date().toISOString(),
  },
  {
    id: 'meridian-si',
    code: 'SI',
    name_vi: 'Thủ Thái Dương Tiểu Trường Kinh',
    name_en: 'Small Intestine Meridian',
    category: 'Thủ Tam Dương Kinh',
    element: 'Hỏa (Fire)',
    pathway_description: 'Bắt đầu từ góc ngoài móng ngón tay út (Thiếu trạch), dọc bờ trụ mu bàn tay, qua cổ tay, mặt sau cẳng tay, qua rãnh ròng rọc khuỷu tay (Tiểu hải), qua bả vai giao hội Đốc mạch, vào hố trên đòn nối phủ Tiểu trường. Nhánh lên cổ, má và kết thúc ở phía trước tai (Thính cung).',
    created_at: new Date().toISOString(),
  },
  {
    id: 'meridian-bl',
    code: 'BL',
    name_vi: 'Túc Thái Dương Bàng Quang Kinh',
    name_en: 'Bladder Meridian',
    category: 'Túc Tam Dương Kinh',
    element: 'Thủy (Water)',
    pathway_description: 'Kinh mạch dài nhất cơ thể (67 huyệt). Khởi từ khóe mắt trong (Tình minh), lên trán qua đỉnh đầu (Bách hội) vào não, ra sau gáy rẽ thành 2 dải dọc lưng chạy song song cách Đốc mạch 1.5 thốn và 3 thốn (chứa toàn bộ hệ thống Bối Du huyệt), qua mông, mặt sau đùi vào giữa kheo chân (Ủy trung), xuống bắp chân (Thừa sơn), vòng sau mắt cá ngoài (Côn lôn) và tận cùng ở góc ngoài móng ngón chân út (Chí âm).',
    created_at: new Date().toISOString(),
  },
  {
    id: 'meridian-ki',
    code: 'KI',
    name_vi: 'Túc Thiếu Âm Thận Kinh',
    name_en: 'Kidney Meridian',
    category: 'Túc Tam Âm Kinh',
    element: 'Thủy (Water)',
    pathway_description: 'Khởi đầu từ dưới ngón chân út, đi chéo vào gan bàn chân (Dũng tuyền), qua xương thuyền, vòng sau mắt cá trong (Thái khê), lên mặt trong cẳng chân theo cơ bụng chân, vào tạng Thận liên lạc Bàng quang. Nhánh nông đi lên ngực cạnh Nhâm mạch 2 thốn và tận cùng ở bờ dưới xương đòn (Du phủ).',
    created_at: new Date().toISOString(),
  },
  {
    id: 'meridian-pc',
    code: 'PC',
    name_vi: 'Thủ Quyết Âm Tâm Bào Kinh',
    name_en: 'Pericardium Meridian',
    category: 'Thủ Tam Âm Kinh',
    element: 'Hỏa (Tướng Hỏa)',
    pathway_description: 'Bắt đầu từ ngực liên lạc Tâm bào lạc, qua hoành cách mô xuống tam tiêu. Nhánh chính từ ngực ra sườn ngang núm vú 1 thốn (Thiên trì), qua hố nách, mặt trước cánh tay giữa kinh Phế và Tâm, qua nếp lằn cổ tay giữa hai gân cơ gan tay (Nội quan, Đại lăng), vào lòng bàn tay (Lao cung) và kết thúc ở đầu mút ngón tay giữa (Trung xung).',
    created_at: new Date().toISOString(),
  },
  {
    id: 'meridian-te',
    code: 'TE',
    name_vi: 'Thủ Thiếu Dương Tam Tiêu Kinh',
    name_en: 'Triple Energizer Meridian',
    category: 'Thủ Tam Dương Kinh',
    element: 'Hỏa (Tướng Hỏa)',
    pathway_description: 'Bắt đầu từ góc ngoài móng ngón áp út (Quan xung), qua khe xương bàn 4-5 (Trung chữ), mặt sau cẳng tay giữa xương quay và trụ (Chi câu), qua mỏm khuỷu, mặt sau ngoài vai, vào hố trên đòn liên lạc Tam tiêu. Nhánh lên gáy, vòng quanh tai (Ế phong, Giác tôn) và tận cùng ở đuôi lông mày (Ty trúc không).',
    created_at: new Date().toISOString(),
  },
  {
    id: 'meridian-gb',
    code: 'GB',
    name_vi: 'Túc Thiếu Dương Đởm Kinh',
    name_en: 'Gallbladder Meridian',
    category: 'Túc Tam Dương Kinh',
    element: 'Mộc (Wood)',
    pathway_description: 'Khởi đầu từ đuôi mắt (Đồng tử liêu), lượn quanh thái dương và vùng chẩm (Phong trì), qua vai, nách, dọc mạn sườn, qua mấu chuyển lớn xương đùi (Hoàn khiêu), mặt ngoài đùi (Phong thị), mặt ngoài cẳng chân (Dương lăng tuyền), trước mắt cá ngoài (Khâu khư) và tận cùng ở góc ngoài móng ngón chân thứ tư (Túc khiếu âm).',
    created_at: new Date().toISOString(),
  },
  {
    id: 'meridian-lr',
    code: 'LR',
    name_vi: 'Túc Quyết Âm Can Kinh',
    name_en: 'Liver Meridian',
    category: 'Túc Tam Âm Kinh',
    element: 'Mộc (Wood)',
    pathway_description: 'Khởi đầu từ góc ngoài móng ngón chân cái (Đại đôn), qua kẽ ngón 1-2 (Hành gian, Thái xung), qua trước mắt cá trong 1 thốn (Trung phong), mặt trong cẳng chân, qua khớp gối (Khúc tuyền), mặt trong đùi vào bộ phận sinh dục ngoài, lên bụng dưới vào tạng Can liên lạc Đởm, lên hạ sườn (Kỳ môn) và đỉnh đầu giao hội Đốc mạch.',
    created_at: new Date().toISOString(),
  },
  {
    id: 'meridian-gv',
    code: 'GV',
    name_vi: 'Đốc Mạch (Governor Vessel)',
    name_en: 'Governor Vessel',
    category: 'Kỳ Kinh Bát Mạch',
    element: 'Dương (Chủ chư dương)',
    pathway_description: 'Bắt đầu từ vùng đáy chậu giữa hậu môn và xương cụt (Trường cường), chạy ngược lên giữa xương cùng, dọc chính giữa cột sống thắt lưng (Mệnh môn), lưng, cổ (Đại chùy), qua chẩm gáy (Phong phủ), lên đỉnh đầu (Bách hội), xuống trán, sống mũi, nhân trung và tận cùng ở nếp hãm môi trên (Ngân giao).',
    created_at: new Date().toISOString(),
  },
  {
    id: 'meridian-cv',
    code: 'CV',
    name_vi: 'Nhâm Mạch (Conception Vessel)',
    name_en: 'Conception Vessel',
    category: 'Kỳ Kinh Bát Mạch',
    element: 'Âm (Chủ chư âm)',
    pathway_description: 'Khởi đầu từ tử cung/bào cung, xuất hiện ở đáy chậu (Hội âm), đi ngược lên đường giữa khớp mu (Khúc cốt), bụng dưới (Quan nguyên, Khí hải), rốn (Thần khuyết), thượng vị (Trung quản), giữa ngực (Đản trung), hõm ức (Thiên đột), lên họng cằm và kết thúc ở rãnh môi dưới (Thừa tương).',
    created_at: new Date().toISOString(),
  },
];

// 2. ACUPOINTS
export const MASTER_ACUPOINTS: AcupointRecord[] = [
  {
    id: 'pt-li4',
    code: 'LI-4',
    name_vi: 'Hợp Cốc',
    name_pinyin: 'Hégǔ (合谷)',
    aliases: ['Hổ Khẩu', 'Đại Hán'],
    meridian_code: 'LI',
    category: 'Nguyên huyệt, Lục tổng huyệt',
    anatomical_location: 'Trên mu bàn tay, giữa xương bàn ngón tay 1 và 2, sát bờ ngoài xương bàn ngón tay thứ 2.',
    location_method: 'Khép ngón cái và ngón trỏ sát nhau, huyệt nằm ở điểm gồ cao nhất của cơ liên cốt mu tay 1; hoặc đặt nếp gấp gian đốt ngón cái tay kia lên kẽ màng da ngón cái - trỏ, đầu ngón tay chạm vào đâu là huyệt.',
    traditional_functions: ['Sơ phong giải biểu, thanh nhiệt giáng hỏa', 'Thông kinh hoạt lạc, chỉ thống toàn thân', 'Diện khẩu Hợp Cốc thu (chủ trị mọi bệnh vùng đầu mặt mắt mũi miệng)'],
    caution_notes: 'Tuyệt đối cấm châm ở phụ nữ có thai (kích thích tăng co bóp tử cung gây sẩy thai hoặc đẻ non).',
    needling_specs: {
      depth: '0.5 - 1.0 thốn (1.2 - 2.5 cm)',
      angle: 'Vuông góc (90 độ) hoặc hơi nghiêng về phía Lao cung',
      sensation: 'Đắc khí căng tê lan dọc ngón trỏ hoặc ngược lên cẳng tay',
    },
    review_status: 'approved',
  },
  {
    id: 'pt-st36',
    code: 'ST-36',
    name_vi: 'Túc Tam Lý',
    name_pinyin: 'Zúsānlǐ (足三里)',
    aliases: ['Hạ Lăng', 'Quỷ Tà'],
    meridian_code: 'ST',
    category: 'Hợp huyệt (Thổ), Lục tổng huyệt, Tứ đại hồi sinh huyệt',
    anatomical_location: 'Mặt trước ngoài cẳng chân, dưới hõm ngoài xương bánh chè (Độc tỵ) 3 thốn, cách mào trước xương chày 1 khoát ngón tay (khoảng 1 thốn).',
    location_method: 'Đặt lòng bàn tay lên giữa xương bánh chè, các ngón buông thõng xuống cẳng chân, đầu ngón tay trỏ áp bờ xương chày, đầu mút ngón áp út chạm vào đâu ra ngoài 1 thốn là huyệt.',
    traditional_functions: ['Đại bổ nguyên khí, kiện tỳ hòa vị', 'Điều hòa khí huyết, cường tráng thân thể, tăng miễn dịch', 'Đỗ phúc Tam lý lưu (chủ trị đau dạ dày, tiêu hóa, trướng bụng)'],
    caution_notes: 'Thận trọng không châm vào màng xương chày gây đau nhức dữ dội.',
    needling_specs: {
      depth: '1.0 - 1.5 thốn',
      angle: 'Châm thẳng góc 90 độ',
      sensation: 'Căng tức nặng tê lan dọc xuống cẳng chân đến mu bàn chân',
    },
    review_status: 'approved',
  },
  {
    id: 'pt-sp6',
    code: 'SP-6',
    name_vi: 'Tam Âm Giao',
    name_pinyin: 'Sānyīnjiāo (三阴交)',
    aliases: ['Thừa Mạng', 'Thái Âm'],
    meridian_code: 'SP',
    category: 'Giao hội huyệt của 3 kinh âm chân (Tỳ, Can, Thận)',
    anatomical_location: 'Mặt trong cẳng chân, từ đỉnh cao nhất của mắt cá trong đo thẳng lên 3 thốn (khoảng 4 khoát ngón tay khép lại), sát bờ sau xương chày.',
    location_method: 'Đặt 4 ngón tay khép chặt ngang mắt cá trong, bờ trên ngón tay áp vào sau xương chày chính là vị trí huyệt.',
    traditional_functions: ['Tư âm bổ can thận, kiện tỳ ích khí', 'Hành khí hoạt huyết, điều kinh chỉ đới', 'Chủ trị bế kinh, thống kinh, mất ngủ, di tinh, liệt dương'],
    caution_notes: 'TUYỆT ĐỐI CHỐNG CHỈ ĐỊNH Ở PHỤ NỮ CÓ THAI vì có tác dụng phá huyết trục thai cực mạnh.',
    needling_specs: {
      depth: '0.8 - 1.2 thốn',
      angle: 'Châm thẳng góc hoặc hơi nghiêng ra sau',
      sensation: 'Căng tức lan lên mặt trong bắp chân hoặc xuống gót chân',
    },
    review_status: 'approved',
  },
  {
    id: 'pt-pc6',
    code: 'PC-6',
    name_vi: 'Nội Quan',
    name_pinyin: 'Nèiguān (内关)',
    aliases: ['Âm Duyệt'],
    meridian_code: 'PC',
    category: 'Lạc huyệt, Bát mạch giao hội huyệt (thông Âm duy mạch)',
    anatomical_location: 'Mặt trước cẳng tay, từ nếp gấp cổ tay đo lên 2 thốn, nằm giữa gân cơ gan tay lớn và gân cơ gan tay bé.',
    location_method: 'Bệnh nhân gấp nhẹ bàn tay vào cẳng tay để nổi rõ 2 đường gân; huyệt nằm giữa 2 gân cơ cách lằn chỉ cổ tay 2 thốn.',
    traditional_functions: ['Định tâm an thần, khoan hung lý khí', 'Chỉ thống, hòa vị chỉ ẩu (chống nôn say tàu xe)', 'Tâm hung Nội quan mưu (chủ trị đau ngực tim, hồi hộp, mất ngủ)'],
    caution_notes: 'Tránh đâm trúng dây thần kinh giữa (nếu đâm trúng có cảm giác giật điện buốt vào ngón tay cần rút kim ra một chút).',
    needling_specs: {
      depth: '0.5 - 0.8 thốn',
      angle: 'Châm thẳng góc 90 độ',
      sensation: 'Tê tức nặng lan xuống lòng bàn tay hoặc lên khuỷu tay',
    },
    review_status: 'approved',
  },
  {
    id: 'pt-ht7',
    code: 'HT-7',
    name_vi: 'Thần Môn',
    name_pinyin: 'Shénmén (神门)',
    aliases: ['Đoái Xung', 'Trung Đô'],
    meridian_code: 'HT',
    category: 'Nguyên huyệt, Du huyệt (Thổ)',
    anatomical_location: 'Ở bờ trong cổ tay, trên nếp lằn khớp cổ tay, hõm sát bờ ngoài gân cơ trụ trước và bờ trên xương đậu.',
    location_method: 'Lật ngửa bàn tay, sờ thấy xương đậu nhỏ ở bờ trụ cổ tay; huyệt nằm ở chỗ lõm ngay phía trên ngoài xương đậu.',
    traditional_functions: ['Thanh tâm nhiệt, dưỡng tâm an thần', 'Chủ trị mất ngủ, hay quên, hồi hộp, lo âu, loạn nhịp tim'],
    caution_notes: 'Tránh châm phạm động mạch và tĩnh mạch trụ.',
    needling_specs: {
      depth: '0.3 - 0.5 thốn',
      angle: 'Châm thẳng góc',
      sensation: 'Tê buốt nhẹ tại chỗ',
    },
    review_status: 'approved',
  },
  {
    id: 'pt-bl40',
    code: 'BL-40',
    name_vi: 'Ủy Trung',
    name_pinyin: 'Wěizhōng (委中)',
    aliases: ['Huyết Khích', 'Ủy Trung Ương'],
    meridian_code: 'BL',
    category: 'Hợp huyệt (Thổ), Hạ hợp huyệt Bàng quang, Lục tổng huyệt',
    anatomical_location: 'Chính giữa nếp gấp khoeo chân (giữa hai gân cơ bán gân và gân cơ nhị đầu đùi).',
    location_method: 'Bệnh nhân nằm sấp hoặc gập nhẹ gối, lấy điểm chính giữa nếp gấp khoeo chân.',
    traditional_functions: ['Khu phong hóa thấp, thông kinh hoạt lạc', 'Thanh nhiệt giải độc, lương huyết', 'Yêu bối Ủy trung cầu (chủ trị đau lưng, đau thần kinh tọa, thoái hóa cột sống)'],
    caution_notes: 'Huyệt nằm ngay trên động mạch và tĩnh mạch khoeo; châm kim thận trọng, không vê ngoáy mạnh tránh tụ máu khoeo chân.',
    needling_specs: {
      depth: '0.5 - 1.0 thốn (hoặc chích nặn máu bằng kim tam lăng khi huyết ứ cấp)',
      angle: 'Châm thẳng góc 90 độ',
      sensation: 'Tê tức lan xuống bắp chân',
    },
    review_status: 'approved',
  },
  {
    id: 'pt-gb30',
    code: 'GB-30',
    name_vi: 'Hoàn Khiêu',
    name_pinyin: 'Huántiáo (环跳)',
    aliases: ['Bẩn Cốt', 'Phân Cốt'],
    meridian_code: 'GB',
    category: 'Giao hội huyệt kinh Đởm và Bàng quang, Đại huyệt chi dưới',
    anatomical_location: 'Ở vùng mông, tại điểm nối 1/3 ngoài và 2/3 trong của đường thẳng nối từ mấu chuyển lớn xương đùi đến mỏm gai đốt sống cùng 4 (hoặc mỏm cụt).',
    location_method: 'Bệnh nhân nằm nghiêng, co chân trên duỗi chân dưới; xác định mấu chuyển lớn xương đùi và gai cùng, chia tỉ lệ 1/3 ngoài.',
    traditional_functions: ['Khu phong tán hàn trừ thấp', 'Thông kinh hoạt lạc chi dưới, giảm đau mạnh', 'Chủ trị đặc hiệu đau thần kinh tọa, liệt nửa người, đau khớp háng'],
    caution_notes: 'Phải dùng kim dài từ 2.5 - 3.5 thốn châm sâu mới tới được thân dây thần kinh tọa.',
    needling_specs: {
      depth: '2.0 - 3.5 thốn',
      angle: 'Châm hướng kim hơi chếch về phía khớp mu',
      sensation: 'Cảm giác đắc khí phóng điện chạy dọc mặt sau ngoài đùi xuống bàn chân',
    },
    review_status: 'approved',
  },
  {
    id: 'pt-gv20',
    code: 'GV-20',
    name_vi: 'Bách Hội',
    name_pinyin: 'Bǎihuì (百会)',
    aliases: ['Thiên Sơn', 'Duy Hội'],
    meridian_code: 'GV',
    category: 'Hội tụ của các kinh Dương và Đốc Mạch',
    anatomical_location: 'Chính giữa đỉnh đầu, tại điểm giao nhau giữa đường nối hai đỉnh vành tai và đường dọc giữa đầu.',
    location_method: 'Gấp hai vành tai ra trước, kẻ đường thẳng nối 2 đỉnh cao nhất của vành tai giao với đường chính trung đầu.',
    traditional_functions: ['Khai khiếu tỉnh thần, thăng dương ích khí', 'Bình can tức phong, định thần', 'Chủ trị đau đầu, chóng mặt, sa trực tràng, sa tử cung, trúng phong'],
    caution_notes: 'Trẻ em dưới 1 tuổi (thóp chưa đóng kín) cấm châm kim.',
    needling_specs: {
      depth: '0.3 - 0.5 thốn',
      angle: 'Châm luồn kim dưới da (transverse), hướng kim ra sau hoặc sang hai bên',
      sensation: 'Căng tức nặng vùng đỉnh đầu',
    },
    review_status: 'approved',
  },
  {
    id: 'pt-lr3',
    code: 'LR-3',
    name_vi: 'Thái Xung',
    name_pinyin: 'Tàichōng (太冲)',
    aliases: ['Đại Xung'],
    meridian_code: 'LR',
    category: 'Nguyên huyệt, Du huyệt (Thổ), Tứ Quan huyệt',
    anatomical_location: 'Ở mu bàn chân, trong chỗ lõm giữa hai xương bàn chân ngón 1 và 2, cách kẽ ngón chân đo lên 1.5 - 2 thốn.',
    location_method: 'Dùng ngón tay vuốt từ kẽ ngón chân 1-2 ngược lên mu bàn chân, ngón tay mắc lại ở góc tạo bởi 2 xương bàn là huyệt.',
    traditional_functions: ['Bình can tức phong, sơ can tiết nhiệt', 'Điều hòa khí huyết kinh Can', 'Chủ trị tăng huyết áp, đau đầu hoa mắt, mất ngủ, cáu gắt, co giật'],
    caution_notes: 'Tránh châm trúng động mạch mu chân nằm ngay gần huyệt.',
    needling_specs: {
      depth: '0.5 - 0.8 thốn',
      angle: 'Châm thẳng góc hoặc châm xiên về phía mắt cá',
      sensation: 'Tê buốt tức rõ rệt lan lên cẳng chân',
    },
    review_status: 'approved',
  },
  {
    id: 'pt-te17',
    code: 'TE-17',
    name_vi: 'Ế Phong',
    name_pinyin: 'Yìfēng (翳风)',
    aliases: ['Y Phong'],
    meridian_code: 'TE',
    category: 'Giao hội huyệt kinh Tam Tiêu và Đởm',
    anatomical_location: 'Ở chỗ lõm phía sau dái tai, giữa xương chũm và góc sau xương hàm dưới.',
    location_method: 'Ép sát dái tai vào da, bờ dưới dái tai che lên đâu thì huyệt nằm ngay trong hố lõm sau dái tai.',
    traditional_functions: ['Khu phong thông lạc, khai khiếu thính nhĩ', 'Chủ trị liệt mặt ngoại biên (liệt dây VII), ù tai, điếc tai, đau răng'],
    caution_notes: 'Hướng kim không được châm quá sâu chếch vào trong tránh tổn thương động mạch cảnh trong và tĩnh mạch cảnh.',
    needling_specs: {
      depth: '0.5 - 1.0 thốn',
      angle: 'Châm thẳng hoặc hơi chếch mũi kim ra trước về phía mũi',
      sensation: 'Tê tức vùng tai, lan ra má',
    },
    review_status: 'approved',
  },
];

// 3. HERBS NAM DƯỢC
export const MASTER_HERBS: HerbRecord[] = [
  {
    id: 'herb-ngai-cuu',
    name_vi: 'Ngải Cứu',
    other_names: ['Ngải diệp', 'Thuốc cứu', 'Ngải thảo'],
    scientific_name: 'Artemisia vulgaris L.',
    part_used: ['Lá phơi khô', 'Ngọn non'],
    properties_meridians: 'Vị đắng, cay, tính ấm. Quy kinh Can, Tỳ, Thận.',
    clinical_uses: ['Ôn kinh chỉ huyết, tán hàn chỉ thống', 'An thai, điều kinh (trị bế kinh, thống kinh thể hàn)', 'Làm ngải nhung điếu ngải để cứu ấm, chườm nóng giải cơ'],
    dosage_and_prep: 'Liều khô: 6 - 12g / ngày sắc uống. Liều tươi: 20 - 40g / ngày giã nát vắt nước cốt hoặc xào rượu/muối chườm ngoài.',
    contraindications: 'Người thể nhiệt (âm hư hỏa vượng, huyết nhiệt), phụ nữ có thai tháng đầu không dùng liều cao đường uống.',
    source_reference: 'Nam Dược Thần Hiệu — Tuệ Tĩnh; Dược Điển Việt Nam V.',
    review_status: 'approved',
  },
  {
    id: 'herb-la-lot',
    name_vi: 'Lá Lốt',
    other_names: ['Tất bát thảo', 'Nốt'],
    scientific_name: 'Piper sarmentosum Roxb.',
    part_used: ['Toàn cây', 'Lá', 'Rễ'],
    properties_meridians: 'Vị cay nồng, tính ấm. Quy kinh Vị, Đại trường, Tỳ.',
    clinical_uses: ['Ôn trung tán hàn, hạ khí chỉ thống', 'Khu phong trừ thấp, trị đau nhức xương khớp, tê bại chân tay', 'Ngâm chân trị phong tê thấp, đổ mồ hôi tay chân'],
    dosage_and_prep: 'Liều khô: 8 - 12g / ngày sắc uống. Liều tươi: 30 - 50g / ngày nấu canh hoặc sao nóng chườm khớp.',
    contraindications: 'Người đau dạ dày thể nhiệt, táo bón, nhiệt miệng lở loét lưỡi.',
    source_reference: 'Nam Dược Thần Hiệu; Cây Thuốc & Động Vật Làm Thuốc Việt Nam.',
    review_status: 'approved',
  },
  {
    id: 'herb-dinh-lang',
    name_vi: 'Đinh Lăng',
    other_names: ['Cây gỏi cá', 'Nam dương sâm'],
    scientific_name: 'Polyscias fruticosa (L.) Harms',
    part_used: ['Rễ củ phơi sấy khô', 'Lá'],
    properties_meridians: 'Vị ngọt hơi đắng, tính mát. Quy kinh Phế, Tỳ, Thận.',
    clinical_uses: ['Bổ khí dưỡng huyết, tăng sức dẻo dai cơ bắp (tương tự Nhân sâm)', 'Thông huyết mạch, lợi sữa, tiêu sưng giải độc', 'Trị suy nhược cơ thể, mất ngủ, tê mỏi chân tay'],
    dosage_and_prep: 'Liều khô: 10 - 20g / ngày sắc hoặc ngâm rượu. Liều tươi: 30 - 50g lá tươi nấu nước uống.',
    contraindications: 'Không dùng liều cao kéo dài do saponin có thể gây tán huyết và say thuốc.',
    source_reference: 'Dược Điển Việt Nam V; Viện Dược Liệu Bộ Y Tế.',
    review_status: 'approved',
  },
  {
    id: 'herb-co-xuoc',
    name_vi: 'Cỏ Xước',
    other_names: ['Ngưu tất nam', 'Bách bội'],
    scientific_name: 'Achyranthes bidentata Blume',
    part_used: ['Rễ phơi khô'],
    properties_meridians: 'Vị đắng chua, tính bình. Quy kinh Can, Thận.',
    clinical_uses: ['Hoạt huyết khứ ứ, thông kinh lợi thấp', 'Bổ can thận, mạnh gân cốt (dẫn thuốc đi xuống chi dưới)', 'Trị đau thần kinh tọa, đau khớp gối, tăng huyết áp'],
    dosage_and_prep: 'Liều khô: 12 - 20g / ngày sắc uống. Tẩm rượu sao để tăng tác dụng bổ can thận.',
    contraindications: 'Phụ nữ có thai, người ra máu kinh quá nhiều cấm dùng.',
    source_reference: 'Dược Điển Việt Nam V; Nam Dược Thần Hiệu.',
    review_status: 'approved',
  },
  {
    id: 'herb-thien-nien-kien',
    name_vi: 'Thiên Niên Kiện',
    other_names: ['Sơn thục', 'Bao kim'],
    scientific_name: 'Homalomena occulta (Lour.) Schott',
    part_used: ['Thân rễ khô'],
    properties_meridians: 'Vị đắng cay, mùi thơm, tính ấm. Quy kinh Can, Thận.',
    clinical_uses: ['Trừ phong thấp, bổ gân cốt, chỉ thống', 'Trị phong tê thấp, nhức mỏi gân xương người già', 'Ngâm rượu xoa bóp ngoài da'],
    dosage_and_prep: 'Liều khô: 6 - 10g / ngày sắc hoặc ngâm rượu. Dùng ngoài ngâm rượu xoa bóp.',
    contraindications: 'Người âm hư nội nhiệt, táo bón, nhức đầu do can hỏa không dùng.',
    source_reference: 'Dược Điển Việt Nam V.',
    review_status: 'approved',
  },
];

// 4. HERB INCOMPATIBILITIES (Thập Bát Phản & Thập Cửu Úy)
export const MASTER_INCOMPATIBILITIES: HerbIncompatibilityRecord[] = [
  {
    id: 'inc-1',
    herb_a: 'Cam thảo',
    herb_b: 'Hải tảo',
    rule_type: 'thap_bat_phan',
    severity: 'CRITICAL',
    clinical_note: 'Glycyrrhizin tương tác với i-ốt hữu cơ làm tăng độc tính tim mạch và ức chế hấp thu tuyến giáp.',
  },
  {
    id: 'inc-2',
    herb_a: 'Cam thảo',
    herb_b: 'Cam toại',
    rule_type: 'thap_bat_phan',
    severity: 'FATAL',
    clinical_note: 'Phản ứng độc tính kích ứng đường ruột dữ dội, tụt huyết áp, trụy mạch và suy hô hấp cấp.',
  },
  {
    id: 'inc-3',
    herb_a: 'Ô đầu / Phụ tử',
    herb_b: 'Bán hạ',
    rule_type: 'thap_bat_phan',
    severity: 'CRITICAL',
    clinical_note: 'Alkaloid Aconitine trong Phụ tử tương tác Bán hạ gây loạn nhịp tim và ngộ độc hệ thần kinh trung ương.',
  },
  {
    id: 'inc-4',
    herb_a: 'Ô đầu / Phụ tử',
    herb_b: 'Bối mẫu',
    rule_type: 'thap_bat_phan',
    severity: 'CRITICAL',
    clinical_note: 'Tương tác đối kháng hoạt chất làm tăng độc tính trên tuần hoàn và hô hấp.',
  },
  {
    id: 'inc-5',
    herb_a: 'Lê lô',
    herb_b: 'Nhân sâm',
    rule_type: 'thap_bat_phan',
    severity: 'CRITICAL',
    clinical_note: 'Lê lô kích thích nôn đối nghịch triệt tiêu tính đại bổ nguyên khí của Nhân sâm gây trụy mạch.',
  },
  {
    id: 'inc-6',
    herb_a: 'Nhân sâm',
    herb_b: 'Ngũ linh chi',
    rule_type: 'thap_cuu_uy',
    severity: 'WARNING',
    clinical_note: 'Ngũ linh chi phá ứ mạnh làm tiêu tán tác dụng bồi bổ của Nhân sâm.',
  },
  {
    id: 'inc-7',
    herb_a: 'Đinh hương',
    herb_b: 'Uất kim',
    rule_type: 'thap_cuu_uy',
    severity: 'WARNING',
    clinical_note: 'Hai vị làm triệt tiêu tính ôn ấm và gây đầy trướng khí nghịch.',
  },
];

// 5. CLINICAL PROTOCOLS
export const MASTER_PROTOCOLS: ClinicalProtocolRecord[] = [
  {
    id: 'protocol-liet-mat-vii',
    condition_name: 'Liệt Dây Thần Kinh VII Ngoại Biên (Liệt Mặt / Bell\'s Palsy)',
    tcm_pattern: 'Khẩu nhãn oa tà (Thể Phong hàn xâm phạm lạc mạch)',
    key_symptoms: [
      'Mắt nhắm không kín (dấu hiệu Charles-Bell dương tính)',
      'Rãnh mũi má mờ hoặc biến mất, góc miệng méo lệch sang bên lành',
      'Đọng thức ăn bên liệt, không huýt sáo được',
      'Khởi phát đột ngột sau khi ngủ dậy gặp gió lạnh hoặc rửa mặt nước lạnh',
    ],
    treatment_principle: 'Khu phong tán hàn, hoạt huyết thông lạc, điều hòa khí huyết kinh cân Dương minh.',
    acupoint_formula: {
      primary: ['ST-4 (Địa thương)', 'ST-6 (Giáp xa)', 'GB-14 (Dương bạch)', 'TE-17 (Ế phong)', 'EX-HN5 (Thái dương)', 'BL-2 (Toản trúc)'],
      secondary: ['LI-4 (Hợp cốc đối bên)', 'ST-36 (Túc tam lý)'],
      technique: 'Thấu châm (luồn kim dưới da): Dương bạch thấu Ngư yêu, Địa thương thấu Giáp xa. Châm bổ nhẹ bên liệt, châm tả huyệt toàn thân.',
    },
    electro_parameters: {
      frequency_hz: '1 - 3 Hz (Sóng thưa)',
      wave_type: 'Xung liên tục ngắt quãng hoặc sóng thưa nhẹ',
      duration_minutes: 20,
      notes: 'Cường độ dòng điện nhỏ vừa đủ thấy cơ mặt hơi rung nhẹ, tuyệt đối không tăng cường độ giật mạnh tránh co thắt nửa mặt sau này.',
    },
    nam_duoc_suggestion: {
      classic_remedy: 'Đại tần giao thang gia giảm phối hợp Nam dược',
      herbs: ['Ngải diệp 12g', 'Lá lốt 12g', 'Đinh lăng 16g', 'Kê huyết đằng 16g', 'Sinh khương (gừng tươi) 6g'],
      usage: 'Sắc với 800ml nước còn 300ml, chia 2 lần uống ấm trong ngày sau ăn.',
    },
    course_and_timeline: {
      sessions_min: 10,
      sessions_max: 15,
      milestone_evaluation: 'Đánh giá mốc Ngày 3 - 5: Nếu nhắm mắt cải thiện tốt tiếp tục phác đồ; nếu mắt hở tăng hoặc đau dữ dội trong tai cần khám loại trừ zona tai.',
      expected_outcome: 'Phục hồi khép kín mắt sau 7-10 ngày, phục hồi cơ quanh miệng sau 14-21 ngày (tỉ lệ thành công 85% nếu can thiệp sớm < 72h).',
    },
    red_flags: [
      'Liệt mặt kèm yếu nửa người hoặc rối loạn ngôn ngữ (Nghi ngờ Đột quỵ não - Chuyển cấp cứu ngay)',
      'Nổi mụn nước đau rát ống tai ngoài (Hội chứng Ramsay Hunt do virus Zona - Cần kháng virus khẩn)',
      'Sốt cao, cứng gáy, nhìn đôi, liệt thêm các dây thần kinh sọ khác (Chuyển chuyên khoa Thần kinh)',
    ],
    source_reference: 'Quyết định số 5013/QĐ-BYT (2020) — Bộ Y tế Việt Nam.',
    review_status: 'approved',
  },
  {
    id: 'protocol-dau-than-kinh-toa',
    condition_name: 'Đau Dây Thần Kinh Tọa (Hội Chứng Thắt Lưng Hông / Sciatica)',
    tcm_pattern: 'Tọa cốt phong (Thể Hàn thấp tý)',
    key_symptoms: [
      'Đau nhức dọc đường đi dây thần kinh tọa: từ mông xuống mặt sau ngoài đùi, cẳng chân, gót chân',
      'Đau tăng khi trời lạnh, ho, hắt hơi hoặc vận động; giảm khi nghỉ ngơi giữ ấm',
      'Co cứng khối cơ cạnh sống thắt lưng, nghiệm pháp Lasegue dương tính',
    ],
    treatment_principle: 'Khu phong tán hàn, trừ thấp thông kinh hoạt lạc, chỉ thống, bổ can thận.',
    acupoint_formula: {
      primary: ['GB-30 (Hoàn khiêu)', 'BL-40 (Ủy trung)', 'BL-23 (Thận du)', 'BL-25 (Đại trường du)', 'GB-34 (Dương lăng tuyền)', 'BL-60 (Côn lôn)'],
      secondary: ['BL-57 (Thừa sơn)', 'GB-31 (Phong thị)', 'KI-3 (Thái khê)'],
      technique: 'Huyệt Hoàn khiêu châm kim dài 3-3.5 thốn chếch về khớp mu cho cảm giác đắc khí phóng điện xuống chân. Huyệt lưng châm xiên 45 độ.',
    },
    electro_parameters: {
      frequency_hz: '2 - 5 Hz kết hợp 80 - 100 Hz',
      wave_type: 'Sóng thưa - mau (Dense-Disperse Wave) giải phóng Endorphin nội sinh',
      duration_minutes: 25,
      notes: 'Mắc cặp điện cực dọc theo đường kinh: Đại trường du - Hoàn khiêu, Hoàn khiêu - Ủy trung.',
    },
    nam_duoc_suggestion: {
      classic_remedy: 'Độc hoạt tang ký sinh gia giảm kết hợp Nam Dược',
      herbs: ['Lá lốt 16g', 'Ngải cứu 12g', 'Rễ cây cỏ xước 16g', 'Thiên niên kiện 12g', 'Cẩu tích 16g', 'Kê huyết đằng 16g'],
      usage: 'Sắc uống ngày 1 thang chia 2 lần uống ấm. Kết hợp lá lốt + ngải cứu xào muối nóng chườm thắt lưng.',
    },
    course_and_timeline: {
      sessions_min: 10,
      sessions_max: 15,
      milestone_evaluation: 'Đánh giá mốc Ngày 5: Giảm tối thiểu 30-50% thang điểm đau VAS và cải thiện tầm vận động cột sống. Nếu không đỡ cần chụp MRI cột sống.',
      expected_outcome: 'Hết đau nhức khi đi lại sau 2 tuần điều trị tích cực.',
    },
    red_flags: [
      'Hội chứng đuôi ngựa (Cauda Equina): Bí tiểu, mất tự chủ cơ tròn đại tiểu tiện, tê bì vùng yên ngựa (Chỉ định mổ cấp cứu ngoại khoa ngay)',
      'Bàn chân rủ (Foot Drop) - liệt cơ duỗi không đi lại được bằng gót chân',
      'Đau dữ dội liên tục không giảm khi nằm nghỉ, kèm sốt sụt cân nhanh (Nghi ngờ u tủy hoặc viêm đĩa đệm)',
    ],
    source_reference: 'Quyết định số 5013/QĐ-BYT (2020) & Quyết định số 792/QĐ-BYT (2013) — Bộ Y tế.',
    review_status: 'approved',
  },
  {
    id: 'protocol-hoi-chung-co-vai-gay',
    condition_name: 'Hội Chứng Cổ Vai Gáy (Đau Cổ Gáy Do Phong Hàn / Cervicalgia)',
    tcm_pattern: 'Lạc chẩm / Kiên tý (Thể Phong hàn bế lạc)',
    key_symptoms: [
      'Đau cơ co cứng vùng cổ vai gáy, hạn chế cúi ngửa xoay đầu',
      'Khởi phát cấp sau đêm nằm ngủ gối đầu cao, bật điều hòa lạnh hoặc tắm đêm',
      'Đau lan lên chẩm gáy hoặc xuống bờ trên xương bả vai',
    ],
    treatment_principle: 'Khu phong tán hàn, ôn kinh thông lạc, thư cân giải cơ chỉ thống.',
    acupoint_formula: {
      primary: ['GB-20 (Phong trì)', 'GV-14 (Đại chùy)', 'SI-14 (Kiên ngoại du)', 'TE-14 (Kiên liêu)', 'SI-3 (Hậu khê)'],
      secondary: ['LI-4 (Hợp cốc)', 'GB-34 (Dương lăng tuyền)'],
      technique: 'Phong trì hướng mũi kim về phía hốc mắt đối diện (sâu không quá 0.8 thốn). Đại chùy châm xiên xuống dưới.',
    },
    electro_parameters: {
      frequency_hz: '2 - 4 Hz',
      wave_type: 'Sóng liên tục đều đặn',
      duration_minutes: 20,
      notes: 'Kết hợp điếu ngải cứu ấm vùng Đại chùy và Phong trì 10 phút.',
    },
    nam_duoc_suggestion: {
      classic_remedy: 'Cát căn thang phối hợp Nam dược',
      herbs: ['Lá lốt 12g', 'Ngải cứu 12g', 'Sinh khương 6g', 'Kê huyết đằng 16g', 'Cam thảo nam 8g'],
      usage: 'Sắc uống ngày 1 thang. Dùng bã ngải cứu sao giấm rượu chườm ấm vùng cổ gáy.',
    },
    course_and_timeline: {
      sessions_min: 5,
      sessions_max: 7,
      milestone_evaluation: 'Đánh giá mốc Ngày 2 - 3: Biên độ vận động xoay cổ phải tăng trên 50%.',
      expected_outcome: 'Khỏi hoàn toàn sau 5-7 ngày can thiệp.',
    },
    red_flags: [
      'Đau cổ lan dọc cánh tay kèm tê bì mất cảm giác ngón tay (Nghi chèn ép rễ thần kinh cổ cấp tính)',
      'Hoa mắt, chóng mặt thất điều, ngã quỵ khi quay đầu (Thiểu năng tuần hoàn đốt sống thân nền nặng)',
    ],
    source_reference: 'Hướng Dẫn Chẩn Đoán & Điều Trị Bệnh YHCT — Bộ Y tế Việt Nam.',
    review_status: 'approved',
  },
];

// 6. KNOWLEDGE DOCUMENTS & CHUNKS FOR RAG
export const MASTER_DOCUMENTS: KnowledgeDocumentRecord[] = [
  {
    id: 'doc-moh-5013',
    title: 'Hướng dẫn chẩn đoán và điều trị bệnh bằng Y học cổ truyền (QĐ 5013/QĐ-BYT)',
    author: 'Cục Quản lý Y, Dược cổ truyền — Bộ Y tế',
    publication_year: 2020,
    tier: 'Tier 2 - National Clinical Guidelines',
    category: 'Văn bản quy chuẩn Bộ Y tế',
    review_status: 'approved',
    reviewed_by: 'Hội đồng Chuyên gia YHCT',
  },
  {
    id: 'doc-nam-duoc-than-hieu',
    title: 'Nam Dược Thần Hiệu',
    author: 'Đại y thiền sư Tuệ Tĩnh',
    publication_year: 1717,
    tier: 'Tier 1 - Classical Canon',
    category: 'Dược điển cổ truyền Nam Dược',
    review_status: 'approved',
    reviewed_by: 'Viện Y Dược Học Cổ Truyền',
  },
  {
    id: 'doc-who-acupuncture-2008',
    title: 'WHO Standard Acupuncture Point Locations in the Western Pacific Region',
    author: 'World Health Organization (WHO WPRO)',
    publication_year: 2008,
    tier: 'Tier 2 - International Standard',
    category: 'Tiêu chuẩn quốc tế định vị huyệt đạo',
    review_status: 'approved',
    reviewed_by: 'WHO Expert Committee',
  },
];

export const MASTER_CHUNKS: KnowledgeChunkRecord[] = [
  {
    id: 'chunk-1',
    document_id: 'doc-moh-5013',
    content: 'Phác đồ điều trị Liệt dây thần kinh VII ngoại biên thể Phong hàn theo Quyết định 5013/QĐ-BYT: Biện chứng do tấu lý sơ hở, phong hàn tà xâm nhập kinh Dương minh và Thiếu dương làm kinh cân thất dưỡng. Pháp trị: Khu phong tán hàn hoạt huyết thông lạc. Phối huyệt chính: ST-4 (Địa thương), ST-6 (Giáp xa), GB-14 (Dương bạch), TE-17 (Ế phong), kết hợp Hợp cốc (LI-4) đối bên. Điện châm sóng thưa tần số 1-3Hz trong 20 phút, cường độ cơ rung nhẹ. Bài thuốc Nam: Ngải diệp 12g, Lá lốt 12g, Đinh lăng 16g, Kê huyết đằng 16g sắc uống ấm. Liệu trình 10-15 buổi, đánh giá ngày 3-5.',
    page_number: 42,
    topic: 'Liệt dây thần kinh VII ngoại biên',
    acupoint_codes: ['ST-4', 'ST-6', 'GB-14', 'TE-17', 'LI-4'],
    metadata: { source: 'QĐ 5013/QĐ-BYT', condition: 'Liệt VII' },
  },
  {
    id: 'chunk-2',
    document_id: 'doc-moh-5013',
    content: 'Phác đồ Đau dây thần kinh tọa thể Hàn thấp tý theo Hướng dẫn Bộ Y tế: Phong hàn thấp xâm nhập Thái dương Bàng quang và Thiếu dương Đởm kinh gây bế tắc kinh lạc. Huyệt chủ đạo: GB-30 (Hoàn khiêu - châm kim 3 thốn hướng khớp mu đạt cảm giác phóng điện xuống bàn chân), BL-40 (Ủy trung), BL-23 (Thận du), BL-25 (Đại trường du), GB-34 (Dương lăng tuyền). Điện châm sóng thưa mau 2-5Hz/80-100Hz 25 phút. Bài thuốc Nam: Lá lốt 16g, Cỏ xước 16g, Ngải cứu 12g, Thiên niên kiện 12g, Cẩu tích 16g. Cờ đỏ: Hội chứng đuôi ngựa (bí tiểu, tê yên ngựa) chỉ định mổ ngoại khoa khẩn cấp.',
    page_number: 78,
    topic: 'Đau dây thần kinh tọa (Tọa cốt phong)',
    acupoint_codes: ['GB-30', 'BL-40', 'BL-23', 'BL-25', 'GB-34'],
    metadata: { source: 'QĐ 5013/QĐ-BYT', condition: 'Tọa cốt phong' },
  },
  {
    id: 'chunk-3',
    document_id: 'doc-nam-duoc-than-hieu',
    content: 'Nam Dược Thần Hiệu ghi chép về Ngải Cứu (Ngải diệp): Vị đắng cay tính ấm, quy kinh Can Tỳ Thận. Chủ trị ôn kinh chỉ huyết, tán hàn chỉ thống, an thai điều kinh. Dùng khô sắc uống 6-12g/ngày. Dùng tươi 20-40g giã nát vắt nước hoặc xào rượu chườm ấm trị đau nhức xương khớp thể hàn. Cấm kỵ ở người âm hư hỏa vượng hoặc xuất huyết do nhiệt.',
    page_number: 115,
    topic: 'Vị thuốc Ngải Cứu',
    acupoint_codes: [],
    metadata: { source: 'Nam Dược Thần Hiệu', herb: 'Ngải Cứu' },
  },
  {
    id: 'chunk-4',
    document_id: 'doc-nam-duoc-than-hieu',
    content: 'Nam Dược Thần Hiệu về Lá Lốt (Tất bát thảo): Vị cay nồng tính ấm quy Vị Tỳ. Có công năng ôn trung tán hàn, hạ khí chỉ thống, khu phong trừ thấp. Trị đau lưng mỏi gối, chân tay lạnh tê bại. Dùng khô 8-12g, tươi 30-50g sắc nước uống hoặc nấu xào chườm nóng. Kiêng kỵ người vị nhiệt, táo bón lở miệng.',
    page_number: 142,
    topic: 'Vị thuốc Lá Lốt',
    acupoint_codes: [],
    metadata: { source: 'Nam Dược Thần Hiệu', herb: 'Lá Lốt' },
  },
  {
    id: 'chunk-5',
    document_id: 'doc-who-acupuncture-2008',
    content: 'WHO Standard Point Locations (2008) - Huyệt Hợp Cốc (LI-4): Nằm ở mu bàn tay giữa xương bàn ngón tay 1 và 2, phía bờ xương quay của xương bàn ngón tay thứ 2. Châm vuông góc 0.5 - 1.0 thốn. Đắc khí tê tức lan lên cẳng tay. Là Nguyên huyệt kinh Đại Trường và Tổng huyệt vùng đầu mặt. Chống chỉ định phụ nữ có thai vì gây tăng co bóp tử cung.',
    page_number: 28,
    topic: 'Định vị huyệt Hợp Cốc',
    acupoint_codes: ['LI-4'],
    metadata: { source: 'WHO 2008', acupoint: 'LI-4' },
  },
];
