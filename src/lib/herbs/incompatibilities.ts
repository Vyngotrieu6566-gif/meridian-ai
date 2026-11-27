/**
 * MERIDIAN AI — Traditional Medicine Herb Incompatibility Engine
 * Implementation of "Thập Bát Phản" (18 Incompatible Herbs) & "Thập Cửu Úy" (19 Mutual Antagonisms)
 * Reference: Dược Tính Phú, Nam Dược Thần Hiệu, Dược Điển Việt Nam V
 */

import { HerbIncompatibility } from '@/types/clinical';

export const THAP_BAT_PHAN_RULES: HerbIncompatibility[] = [
  // Nhóm Ô đầu, Phụ tử kỵ 5 vị: Bán hạ, Bối mẫu, Qua lâu, Bạch liễm, Bạch cập
  {
    herb_a: 'Ô đầu',
    herb_b: 'Bán hạ',
    rule_type: 'thap_bat_phan',
    clinical_risk: 'Độc tính tim mạch và ức chế thần kinh tăng mạnh, kích ứng niêm mạc dữ dội, nguy cơ loạn nhịp thất chết người.',
    classical_source: 'Thập bát phản ca (Dược tính phú)',
    mechanism: 'Aconitine tương tác làm tăng độc tính và tích lũy trong cơ tim',
    severity: 'CRITICAL',
  },
  {
    herb_a: 'Ô đầu',
    herb_b: 'Qua lâu',
    rule_type: 'thap_bat_phan',
    clinical_risk: 'Gây ngộ độc tuần hoàn, buồn nôn, tụt huyết áp và loạn nhịp tim.',
    classical_source: 'Thập bát phản ca (Dược tính phú)',
    mechanism: 'Tương kỵ hoạt chất ancaloit và saponin',
    severity: 'CRITICAL',
  },
  {
    herb_a: 'Ô đầu',
    herb_b: 'Bối mẫu',
    rule_type: 'thap_bat_phan',
    clinical_risk: 'Gây ức chế trung tâm hô hấp và tuần hoàn ngoại vi nghiêm trọng.',
    classical_source: 'Thập bát phản ca (Dược tính phú)',
    mechanism: 'Tăng độc tính Aconitum alkaloid',
    severity: 'CRITICAL',
  },
  {
    herb_a: 'Ô đầu',
    herb_b: 'Bạch liễm',
    rule_type: 'thap_bat_phan',
    clinical_risk: 'Phản nhau gây tổn thương tạng phủ, kích ứng tiêu hóa cấp.',
    classical_source: 'Thập bát phản ca (Dược tính phú)',
    severity: 'CRITICAL',
  },
  {
    herb_a: 'Ô đầu',
    herb_b: 'Bạch cập',
    rule_type: 'thap_bat_phan',
    clinical_risk: 'Gây tắc nghẽn hấp thu, phản ứng tương khắc độc hại.',
    classical_source: 'Thập bát phản ca (Dược tính phú)',
    severity: 'CRITICAL',
  },
  {
    herb_a: 'Phụ tử',
    herb_b: 'Bán hạ',
    rule_type: 'thap_bat_phan',
    clinical_risk: 'Phụ tử (rễ con Ô đầu chế) tương tự Ô đầu phản Bán hạ sinh độc tính tim mạch.',
    classical_source: 'Thập bát phản ca (Dược tính phú)',
    severity: 'CRITICAL',
  },
  {
    herb_a: 'Phụ tử',
    herb_b: 'Qua lâu',
    rule_type: 'thap_bat_phan',
    clinical_risk: 'Tương phản sinh độc tính cấp, rối loạn huyết động.',
    classical_source: 'Thập bát phản ca (Dược tính phú)',
    severity: 'CRITICAL',
  },
  {
    herb_a: 'Phụ tử',
    herb_b: 'Bối mẫu',
    rule_type: 'thap_bat_phan',
    clinical_risk: 'Phụ tử kỵ Bối mẫu gây ngộ độc tim và hô hấp.',
    classical_source: 'Thập bát phản ca (Dược tính phú)',
    severity: 'CRITICAL',
  },
  {
    herb_a: 'Phụ tử',
    herb_b: 'Bạch liễm',
    rule_type: 'thap_bat_phan',
    clinical_risk: 'Tương phản sinh độc tính nguy hại tạng phủ.',
    classical_source: 'Thập bát phản ca (Dược tính phú)',
    severity: 'CRITICAL',
  },
  {
    herb_a: 'Phụ tử',
    herb_b: 'Bạch cập',
    rule_type: 'thap_bat_phan',
    clinical_risk: 'Tương phản sinh độc tính đối kháng hấp thu.',
    classical_source: 'Thập bát phản ca (Dược tính phú)',
    severity: 'CRITICAL',
  },

  // Nhóm Cam thảo kỵ 4 vị: Cam toại, Đại kích, Hải tảo, Nguyên hoa
  {
    herb_a: 'Cam thảo',
    herb_b: 'Cam toại',
    rule_type: 'thap_bat_phan',
    clinical_risk: 'Gây đau bụng dữ dội, tiêu chảy xối xả, mất nước điện giải cấp, tụt huyết áp trụy tim mạch có thể tử vong.',
    classical_source: 'Thập bát phản ca (Dược tính phú)',
    mechanism: 'Acid glycyrrhizic trong Cam thảo làm tăng hấp thu và độc tính của diterpene có trong Cam toại',
    severity: 'FATAL',
  },
  {
    herb_a: 'Cam thảo',
    herb_b: 'Đại kích',
    rule_type: 'thap_bat_phan',
    clinical_risk: 'Gây tiêu chảy nặng, viêm loét đường ruột, độc tính cấp trên gan thận.',
    classical_source: 'Thập bát phản ca (Dược tính phú)',
    severity: 'CRITICAL',
  },
  {
    herb_a: 'Cam thảo',
    herb_b: 'Hải tảo',
    rule_type: 'thap_bat_phan',
    clinical_risk: 'Ức chế chức năng tuyến giáp, rối loạn tuần hoàn, giảm hiệu quả trị liệu.',
    classical_source: 'Thập bát phản ca (Dược tính phú)',
    mechanism: 'Iodine hữu cơ kết hợp acid glycyrrhizic gây phản ứng ức chế chuyển hóa',
    severity: 'CRITICAL',
  },
  {
    herb_a: 'Cam thảo',
    herb_b: 'Nguyên hoa',
    rule_type: 'thap_bat_phan',
    clinical_risk: 'Gây nôn tháo, xuất huyết tiêu hóa, tổn thương gan cấp.',
    classical_source: 'Thập bát phản ca (Dược tính phú)',
    severity: 'CRITICAL',
  },

  // Nhóm Lê lô kỵ 7 vị sâm/thược: Nhân sâm, Sa sâm, Đan sâm, Huyền sâm, Khổ sâm, Tế tân, Bạch thược
  {
    herb_a: 'Lê lô',
    herb_b: 'Nhân sâm',
    rule_type: 'thap_bat_phan',
    clinical_risk: 'Lê lô kích nôn cực mạnh đối kháng triệt để tác dụng đại bổ nguyên khí của Nhân sâm, gây sốc và trụy mạch.',
    classical_source: 'Thập bát phản ca (Dược tính phú)',
    mechanism: 'Veratrum alkaloid đối kháng mạnh mẽ hệ thống Ginsenoside',
    severity: 'FATAL',
  },
  {
    herb_a: 'Lê lô',
    herb_b: 'Đan sâm',
    rule_type: 'thap_bat_phan',
    clinical_risk: 'Gây độc tim, rối loạn dẫn truyền cơ tim, phá vỡ tác dụng hoạt huyết.',
    classical_source: 'Thập bát phản ca (Dược tính phú)',
    severity: 'CRITICAL',
  },
  {
    herb_a: 'Lê lô',
    herb_b: 'Sa sâm',
    rule_type: 'thap_bat_phan',
    clinical_risk: 'Triệt tiêu dưỡng âm thanh phế sinh tân, gây nôn mửa độc hại.',
    classical_source: 'Thập bát phản ca (Dược tính phú)',
    severity: 'CRITICAL',
  },
  {
    herb_a: 'Lê lô',
    herb_b: 'Huyền sâm',
    rule_type: 'thap_bat_phan',
    clinical_risk: 'Gây ngộ độc tiêu hóa, hạ nhiệt độ cơ thể đột ngột.',
    classical_source: 'Thập bát phản ca (Dược tính phú)',
    severity: 'CRITICAL',
  },
  {
    herb_a: 'Lê lô',
    herb_b: 'Khổ sâm',
    rule_type: 'thap_bat_phan',
    clinical_risk: 'Tích lũy alkaloid đắng quá liều, gây nôn mửa và suy tim.',
    classical_source: 'Thập bát phản ca (Dược tính phú)',
    severity: 'CRITICAL',
  },
  {
    herb_a: 'Lê lô',
    herb_b: 'Tế tân',
    rule_type: 'thap_bat_phan',
    clinical_risk: 'Độc tính tăng vọt lên hệ thần kinh trung ương và hô hấp, nguy cơ ngừng thở.',
    classical_source: 'Thập bát phản ca (Dược tính phú)',
    mechanism: 'Tinh dầu safrol/methyl eugenol trong Tế tân kết hợp veratrine gây độc thần kinh',
    severity: 'FATAL',
  },
  {
    herb_a: 'Lê lô',
    herb_b: 'Bạch thược',
    rule_type: 'thap_bat_phan',
    clinical_risk: 'Phản tác dụng nhu can chỉ thống, gây quặn ruột dữ dội và tổn thương chức năng gan.',
    classical_source: 'Thập bát phản ca (Dược tính phú)',
    severity: 'CRITICAL',
  },
];

export const THAP_CUU_UY_RULES: HerbIncompatibility[] = [
  {
    herb_a: 'Lưu hoàng',
    herb_b: 'Phác tiêu',
    rule_type: 'thap_cuu_uy',
    clinical_risk: 'Tương tác muối sunfat làm tiêu biến dược tính, sinh trướng khí đầy bụng.',
    classical_source: 'Thập cửu úy ca',
    severity: 'WARNING',
  },
  {
    herb_a: 'Thủy ngân',
    herb_b: 'Tỳ sương',
    rule_type: 'thap_cuu_uy',
    clinical_risk: 'Cực độc! Ngộ độc cấp tính asen và thủy ngân phá hủy tạng phủ dẫn đến tử vong.',
    classical_source: 'Thập cửu úy ca',
    severity: 'FATAL',
  },
  {
    herb_a: 'Lang độc',
    herb_b: 'Mật đà tăng',
    rule_type: 'thap_cuu_uy',
    clinical_risk: 'Hợp chất chì kết hợp độc tính rễ cây gây suy gan suy thận cấp.',
    classical_source: 'Thập cửu úy ca',
    severity: 'FATAL',
  },
  {
    herb_a: 'Ba đậu',
    herb_b: 'Khiên ngưu tử',
    rule_type: 'thap_cuu_uy',
    clinical_risk: 'Tác dụng tẩy xổ cộng gộp dữ dội gây mất nước cấp, trụy tuần hoàn.',
    classical_source: 'Thập cửu úy ca',
    severity: 'CRITICAL',
  },
  {
    herb_a: 'Đinh hương',
    herb_b: 'Uất kim',
    rule_type: 'thap_cuu_uy',
    clinical_risk: 'Triệt tiêu tính ôn tán, gây ứ trệ khí huyết vùng ngực bụng.',
    classical_source: 'Thập cửu úy ca',
    severity: 'WARNING',
  },
  {
    herb_a: 'Nha tiêu',
    herb_b: 'Tam lăng',
    rule_type: 'thap_cuu_uy',
    clinical_risk: 'Phá huyết quá mạnh làm tổn thương chân âm và nguy cơ xuất huyết.',
    classical_source: 'Thập cửu úy ca',
    severity: 'WARNING',
  },
  {
    herb_a: 'Nhục quế',
    herb_b: 'Xích thạch chi',
    rule_type: 'thap_cuu_uy',
    clinical_risk: 'Xích thạch chi hấp phụ tinh dầu cinnamaldehyde làm mất tác dụng trợ hỏa tán hàn của Nhục quế.',
    classical_source: 'Thập cửu úy ca',
    severity: 'WARNING',
  },
  {
    herb_a: 'Nhân sâm',
    herb_b: 'Ngũ linh chi',
    rule_type: 'thap_cuu_uy',
    clinical_risk: 'Ngũ linh chi phá ứ làm tiêu hao tác dụng đại bổ nguyên khí của Nhân sâm.',
    classical_source: 'Thập cửu úy ca',
    severity: 'WARNING',
  },
];

export const ALL_INCOMPATIBILITY_RULES: HerbIncompatibility[] = [
  ...THAP_BAT_PHAN_RULES,
  ...THAP_CUU_UY_RULES,
];

/**
 * Chuẩn hóa tên vị thuốc để so sánh không phân biệt hoa thường và dấu cách
 */
function normalizeHerbName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .normalize('NFC')
    .replace(/\s+/g, ' ');
}

/**
 * Kiểm tra danh sách các vị thuốc trong một bài thuốc xem có tương kỵ hay không
 * @param herbs Danh sách tên vị thuốc
 * @returns Danh sách các cặp vi phạm tương kỵ phát hiện được
 */
export function checkHerbIncompatibility(herbs: string[]): HerbIncompatibility[] {
  if (!herbs || herbs.length < 2) return [];

  const normalizedInput = herbs.map(h => normalizeHerbName(h));
  const detectedConflicts: HerbIncompatibility[] = [];

  for (let i = 0; i < normalizedInput.length; i++) {
    for (let j = i + 1; j < normalizedInput.length; j++) {
      const h1 = normalizedInput[i];
      const h2 = normalizedInput[j];

      for (const rule of ALL_INCOMPATIBILITY_RULES) {
        const ruleA = normalizeHerbName(rule.herb_a);
        const ruleB = normalizeHerbName(rule.herb_b);

        const matchDirect = h1.includes(ruleA) && h2.includes(ruleB);
        const matchReverse = h1.includes(ruleB) && h2.includes(ruleA);

        if (matchDirect || matchReverse) {
          detectedConflicts.push({
            ...rule,
            herb_a: herbs[i],
            herb_b: herbs[j],
          });
        }
      }
    }
  }

  return detectedConflicts;
}
