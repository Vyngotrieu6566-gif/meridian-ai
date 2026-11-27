import fs from 'fs';
import path from 'path';

const OUT_DIR = path.join(process.cwd(), 'public', 'huyet');

// 6 Mẫu khung giải phẫu chuẩn sách giáo khoa WHO (Sạch tinh khiết, có mốc xương & thước đo thốn)
const ANATOMY_TEMPLATES = {
  // 1. Mặt trước Cổ tay & Bàn tay (Nội Quan PC6, Thần Môn HT7, Liệt Khuyết LU7, Hợp Cốc LI4...)
  wrist_hand: ({ code, name, landmark, cunText, px, py, showTendons, isDorsal }) => `
    <!-- Đường viền giải phẫu cẳng tay & bàn tay -->
    <path d="M155,390 L162,215 C150,195 130,175 118,145 C108,120 122,108 136,125 L155,152 L160,72 C160,55 178,55 178,72 L178,138 L184,58 C184,42 203,42 203,58 L202,138 L210,66 C210,50 228,50 228,66 L224,144 L235,88 C238,74 254,78 251,94 L240,175 C242,198 236,210 235,218 L242,390" fill="#fdf8f2" stroke="#334155" stroke-width="3" stroke-linejoin="round"/>
    <!-- Nếp gấp cổ tay chuẩn giải phẫu -->
    <path d="M161,215 Q198,222 235,215" fill="none" stroke="#0f3d2e" stroke-width="2.5" stroke-dasharray="5,3"/>
    <text x="246" y="219" font-size="12" font-weight="700" fill="#0f3d2e">Nếp lằn cổ tay</text>
    ${
      showTendons
        ? `<!-- Hai gân cơ gan tay lớn & gan tay bé -->
           <line x1="191" y1="217" x2="191" y2="380" stroke="#94a3b8" stroke-width="3.5"/>
           <line x1="206" y1="217" x2="206" y2="380" stroke="#94a3b8" stroke-width="3.5"/>
           <text x="198" y="368" text-anchor="middle" font-size="11" fill="#475569" font-weight="600">Giữa 2 gân cơ gan tay</text>`
        : ''
    }
    ${
      isDorsal
        ? `<text x="198" y="195" text-anchor="middle" font-size="11" fill="#64748b" font-weight="600">(Mặt mu bàn tay)</text>`
        : `<text x="198" y="195" text-anchor="middle" font-size="11" fill="#64748b" font-weight="600">(Mặt ngửa cổ tay)</text>`
    }
    ${
      cunText
        ? `<!-- Thước đo thốn chuẩn WHO -->
           <line x1="142" y1="215" x2="142" y2="${py}" stroke="#b4833e" stroke-width="2.5"/>
           <line x1="135" y1="215" x2="150" y2="215" stroke="#b4833e" stroke-width="2"/>
           <line x1="135" y1="${py}" x2="150" y2="${py}" stroke="#b4833e" stroke-width="2"/>
           <rect x="42" y="${(215 + py) / 2 - 13}" width="92" height="24" rx="6" fill="#fef3c7" stroke="#b4833e"/>
           <text x="88" y="${(215 + py) / 2 + 4}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#92400e">${cunText}</text>`
        : ''
    }
  `,

  // 2. Cột sống Cổ - Ngực - Thắt lưng & Xương bả vai (Phong Trì, Đại Chùy, Cách Du BL17, Thận Du BL23...)
  spine_back: ({ code, name, landmark, cunText, px, py, bilateral }) => `
    <!-- Đường viền cổ - vai - lưng -->
    <path d="M155,65 C155,95 145,105 95,120 C75,126 68,145 72,185 L85,385 L315,385 L328,185 C332,145 325,126 305,120 C255,105 245,95 245,65" fill="#fdf8f2" stroke="#334155" stroke-width="3"/>
    <!-- Trục đốt sống chuẩn C7 -> L4 -->
    <line x1="200" y1="75" x2="200" y2="380" stroke="#94a3b8" stroke-width="8" stroke-dasharray="10,4"/>
    <!-- Hai xương bả vai (Mốc vàng xác định T3 - T7 Cách Du) -->
    <path d="M118,145 L168,145 L160,228 C155,235 142,232 135,215 Z" fill="#f1ece1" stroke="#64748b" stroke-width="2"/>
    <path d="M282,145 L232,145 L240,228 C245,235 258,232 265,215 Z" fill="#f1ece1" stroke="#64748b" stroke-width="2"/>
    <!-- Mốc C7, T7 (Góc dưới xương bả vai) & L2 (Ngang rốn) -->
    <circle cx="200" cy="112" r="4.5" fill="#0f3d2e"/>
    <text x="210" y="115" font-size="11" font-weight="700" fill="#0f3d2e">C7</text>
    <line x1="145" y1="230" x2="255" y2="230" stroke="#64748b" stroke-width="1.2" stroke-dasharray="4,3"/>
    <text x="262" y="233" font-size="10.5" font-weight="700" fill="#475569">Mốc T7 (Đáy bả vai)</text>
    <line x1="145" y1="312" x2="255" y2="312" stroke="#64748b" stroke-width="1.2" stroke-dasharray="4,3"/>
    <text x="262" y="315" font-size="10.5" font-weight="700" fill="#475569">Mốc L2 (Ngang rốn)</text>
    <!-- Vạch gióng ngang qua huyệt đang chọn -->
    <line x1="95" y1="${py}" x2="305" y2="${py}" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="6,4"/>
    ${
      bilateral
        ? `<circle cx="${400 - px}" cy="${py}" r="7" fill="#dc2626" stroke="#ffffff" stroke-width="2.5"/>`
        : ''
    }
    ${
      cunText
        ? `<rect x="82" y="${py - 28}" width="108" height="22" rx="5" fill="#fef3c7" stroke="#b4833e"/>
           <text x="136" y="${py - 13}" text-anchor="middle" font-size="11" font-weight="800" fill="#92400e">${cunText}</text>`
        : ''
    }
  `,

  // 3. Vùng Ngực & Bụng Thượng - Hạ Vị (Trung Quản CV12, Thiên Khu ST25, Khí Hải CV6, Quan Nguyên CV4...)
  abdomen_front: ({ code, name, landmark, cunText, px, py, bilateral }) => `
    <path d="M110,70 L290,70 L298,385 L102,385 Z" fill="#fdf8f2" stroke="#334155" stroke-width="3" rx="24"/>
    <!-- Mũi ức & Bờ sườn -->
    <path d="M125,135 Q200,85 275,135" fill="none" stroke="#64748b" stroke-width="2.5"/>
    <circle cx="200" cy="105" r="4" fill="#0f3d2e"/>
    <text x="210" y="108" font-size="11" font-weight="700" fill="#0f3d2e">Mũi ức</text>
    <!-- Đường trắng giữa bụng (Mạch Nhâm) -->
    <line x1="200" y1="75" x2="200" y2="380" stroke="#0f3d2e" stroke-width="1.5" stroke-dasharray="5,4"/>
    <!-- Rốn (Thần Khuyết CV8) - Mốc chuẩn trung tâm -->
    <circle cx="200" cy="235" r="6.5" fill="#ffffff" stroke="#0f3d2e" stroke-width="2.5"/>
    <circle cx="200" cy="235" r="2" fill="#0f3d2e"/>
    <text x="214" y="239" font-size="12" font-weight="800" fill="#0f3d2e">Rốn (Mốc 0)</text>
    <!-- Bờ trên xương mu -->
    <path d="M155,355 Q200,362 245,355" fill="none" stroke="#64748b" stroke-width="3"/>
    <text x="252" y="358" font-size="10.5" font-weight="700" fill="#475569">Bờ trên xương mu</text>
    <line x1="115" y1="${py}" x2="285" y2="${py}" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="5,4"/>
    ${
      bilateral
        ? `<circle cx="${400 - px}" cy="${py}" r="7" fill="#dc2626" stroke="#ffffff" stroke-width="2.5"/>`
        : ''
    }
    ${
      cunText
        ? `<rect x="65" y="${py - 12}" width="112" height="24" rx="6" fill="#fef3c7" stroke="#b4833e"/>
           <text x="121" y="${py + 4}" text-anchor="middle" font-size="11" font-weight="800" fill="#92400e">${cunText}</text>`
        : ''
    }
  `,

  // 4. Vùng Đầu - Mặt - Tai (Bách Hội, Ấn Đường, Dương Bạch, Địa Thương, Giáp Xa, Ế Phong...)
  head_face: ({ code, name, px, py, bilateral, cunText }) => `
    <!-- Khung đầu & vành tai chuẩn -->
    <ellipse cx="200" cy="215" rx="95" ry="125" fill="#fdf8f2" stroke="#334155" stroke-width="3"/>
    <path d="M105,195 C88,195 88,248 106,252" fill="#fdf8f2" stroke="#334155" stroke-width="2.5"/>
    <path d="M295,195 C312,195 312,248 294,252" fill="#fdf8f2" stroke="#334155" stroke-width="2.5"/>
    <!-- Trục giữa mặt -->
    <line x1="200" y1="75" x2="200" y2="350" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="4,4"/>
    <!-- Chân mày -->
    <path d="M140,182 Q165,170 186,180" fill="none" stroke="#334155" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M214,180 Q235,170 260,182" fill="none" stroke="#334155" stroke-width="3.5" stroke-linecap="round"/>
    <!-- Mắt -->
    <ellipse cx="163" cy="202" rx="16" ry="7" fill="#ffffff" stroke="#334155" stroke-width="2"/>
    <circle cx="163" cy="202" r="4" fill="#1e293b"/>
    <ellipse cx="237" cy="202" rx="16" ry="7" fill="#ffffff" stroke="#334155" stroke-width="2"/>
    <circle cx="237" cy="202" r="4" fill="#1e293b"/>
    <!-- Mũi & Miệng -->
    <path d="M200,202 L190,252 Q200,258 210,252 Z" fill="none" stroke="#475569" stroke-width="2"/>
    <path d="M168,288 Q200,298 232,288" fill="none" stroke="#334155" stroke-width="2.5" stroke-linecap="round"/>
    ${
      bilateral
        ? `<circle cx="${400 - px}" cy="${py}" r="6.5" fill="#dc2626" stroke="#ffffff" stroke-width="2"/>`
        : ''
    }
    ${
      cunText
        ? `<rect x="52" y="346" width="296" height="24" rx="6" fill="#fef3c7" stroke="#b4833e"/>
           <text x="200" y="362" text-anchor="middle" font-size="11.5" font-weight="800" fill="#92400e">${cunText}</text>`
        : ''
    }
  `,

  // 5. Vai - Khuỷu - Cẳng tay (Kiên Ngung LI15, Khúc Trì LI11, Ngoại Quan TE5)
  upper_arm: ({ px, py, cunText }) => `
    <path d="M135,65 C105,75 95,105 105,145 L125,225 L145,365 L205,365 L195,225 L205,115" fill="#fdf8f2" stroke="#334155" stroke-width="3" stroke-linejoin="round"/>
    <!-- Mốc mỏm cùng vai & nếp gấp khuỷu tay -->
    <circle cx="122" cy="95" r="4" fill="#0f3d2e"/>
    <text x="135" y="98" font-size="11.5" font-weight="700" fill="#0f3d2e">Mỏm cùng vai</text>
    <path d="M126,225 Q160,232 194,225" fill="none" stroke="#0f3d2e" stroke-width="2.5" stroke-dasharray="5,3"/>
    <text x="205" y="229" font-size="11.5" font-weight="700" fill="#0f3d2e">Nếp khuỷu tay</text>
    <path d="M144,345 Q175,350 204,345" fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="4,3"/>
    <text x="212" y="349" font-size="11" font-weight="700" fill="#475569">Nếp cổ tay</text>
    ${
      cunText
        ? `<rect x="205" y="${py - 12}" width="145" height="24" rx="6" fill="#fef3c7" stroke="#b4833e"/>
           <text x="277" y="${py + 4}" text-anchor="middle" font-size="11" font-weight="800" fill="#92400e">${cunText}</text>`
        : ''
    }
  `,

  // 6. Đùi - Gối - Cẳng chân - Mắt cá - Bàn chân (Túc Tam Lý ST36, Dương Lăng Tuyền GB34, Tam Âm Giao SP6, Thái Xung LR3...)
  lower_leg: ({ px, py, cunText }) => `
    <path d="M145,65 L152,165 L156,315 L132,358 C125,370 142,378 185,375 L228,365 L216,315 L224,165 L232,65" fill="#fdf8f2" stroke="#334155" stroke-width="3" stroke-linejoin="round"/>
    <!-- Xương bánh chè (Đầu gối) & Mào xương chày -->
    <ellipse cx="188" cy="148" rx="22" ry="18" fill="#f1ece1" stroke="#475569" stroke-width="2"/>
    <text x="225" y="152" font-size="11.5" font-weight="700" fill="#0f3d2e">Xương bánh chè (Gối)</text>
    <line x1="188" y1="168" x2="186" y2="315" stroke="#94a3b8" stroke-width="3" stroke-dasharray="6,3"/>
    <!-- Mắt cá chân -->
    <circle cx="160" cy="316" r="6" fill="#f1ece1" stroke="#0f3d2e" stroke-width="2"/>
    <circle cx="212" cy="316" r="6" fill="#f1ece1" stroke="#0f3d2e" stroke-width="2"/>
    <text x="225" y="320" font-size="11.5" font-weight="700" fill="#0f3d2e">Đỉnh mắt cá chân</text>
    ${
      cunText
        ? `<rect x="218" y="${py - 12}" width="152" height="24" rx="6" fill="#fef3c7" stroke="#b4833e"/>
           <text x="294" y="${py + 4}" text-anchor="middle" font-size="11" font-weight="800" fill="#92400e">${cunText}</text>`
        : ''
    }
  `,
};

// Dữ liệu tọa độ giải phẫu chuẩn WHO cho 52 huyệt cốt lõi
const WHO_DIAGRAMS = [
  // CỔ TAY & BÀN TAY
  { code: 'PC6', name: 'Nội Quan', meridian: 'Kinh Tâm Bào', tpl: 'wrist_hand', px: 198, py: 268, showTendons: true, cunText: 'Trên cổ tay 2 thốn (3 ngón)', note: 'Giữa 2 gân cơ gan tay lớn & bé, đo từ lằn cổ tay lên 3 ngón tay' },
  { code: 'HT7', name: 'Thần Môn', meridian: 'Kinh Tâm', tpl: 'wrist_hand', px: 226, py: 216, showTendons: false, cunText: 'Ngay lằn cổ tay (phía út)', note: 'Chỗ lõm sát bờ trong gân cơ trụ trước trên nếp gấp cổ tay' },
  { code: 'LU7', name: 'Liệt Khuyết', meridian: 'Kinh Phế', tpl: 'wrist_hand', px: 162, py: 254, showTendons: false, cunText: 'Trên cổ tay 1.5 thốn', note: 'Khe lõm ngay phía trên mỏm trâm xương quay (phía ngón cái)' },
  { code: 'LI4', name: 'Hợp Cốc', meridian: 'Kinh Đại Trường', tpl: 'wrist_hand', px: 156, py: 155, isDorsal: true, cunText: 'Đỉnh cơ khe cái - trỏ', note: 'Mu bàn tay, đỉnh khối cơ cao nhất khi khép ngón cái sát ngón trỏ' },
  { code: 'SI3', name: 'Hậu Khê', meridian: 'Kinh Tiểu Trường', tpl: 'wrist_hand', px: 242, py: 158, isDorsal: true, cunText: 'Đầu nếp nắm tay phía út', note: 'Nắm hờ bàn tay, huyệt ở đầu ngoài nếp gấp ngang sau khớp bàn - ngón út' },

  // VAI - KHUỶU - CẲNG TAY
  { code: 'LI15', name: 'Kiên Ngung', meridian: 'Kinh Đại Trường', tpl: 'upper_arm', px: 122, py: 108, cunText: 'Hõm trước mỏm cùng vai', note: 'Dang ngang tay 90 độ, huyệt ở hõm lõm phía trước - dưới mỏm vai' },
  { code: 'LI11', name: 'Khúc Trì', meridian: 'Kinh Đại Trường', tpl: 'upper_arm', px: 128, py: 225, cunText: 'Đầu ngoài nếp khuỷu tay', note: 'Co khuỷu tay 90 độ, huyệt nằm ngay tận cùng phía ngoài nếp gấp khuỷu' },
  { code: 'TE5', name: 'Ngoại Quan', meridian: 'Kinh Tam Tiêu', tpl: 'upper_arm', px: 172, py: 298, cunText: 'Trên mu cổ tay 2 thốn', note: 'Mặt sau cẳng tay, từ nếp cổ tay đo lên 3 ngón tay khép lại' },

  // LƯNG & CỘT SỐNG
  { code: 'GB20', name: 'Phong Trì', meridian: 'Kinh Đởm', tpl: 'spine_back', px: 174, py: 82, bilateral: true, cunText: 'Hõm sát dưới hộp sọ', note: 'Hai hõm sâu dưới xương chẩm sau gáy, giữa cơ thang và cơ ức đòn chũm' },
  { code: 'GV14', name: 'Đại Chùy', meridian: 'Mạch Đốc', tpl: 'spine_back', px: 200, py: 118, bilateral: false, cunText: 'Dưới gai đốt cổ C7', note: 'Hơi cúi cổ, huyệt nằm ngay hõm dưới cục xương nhô cao nhất sau gáy (C7)' },
  { code: 'GB21', name: 'Kiên Tỉnh', meridian: 'Kinh Đởm', tpl: 'spine_back', px: 142, py: 114, bilateral: true, cunText: 'Giữa C7 & mỏm vai', note: 'Điểm chính giữa bờ trên cơ thang vai (hai bên)' },
  { code: 'BL13', name: 'Phế Du', meridian: 'Kinh Bàng Quang', tpl: 'spine_back', px: 176, py: 158, bilateral: true, cunText: 'Dưới T3 ngang ra 1.5 thốn', note: 'Dưới đốt sống ngực T3 đo ngang sang mỗi bên 2 khoát ngón tay' },
  { code: 'BL15', name: 'Tâm Du', meridian: 'Kinh Bàng Quang', tpl: 'spine_back', px: 176, py: 192, bilateral: true, cunText: 'Dưới T5 ngang ra 1.5 thốn', note: 'Dưới đốt sống ngực T5 đo ngang sang mỗi bên 2 ngón tay' },
  { code: 'BL17', name: 'Cách Du', meridian: 'Kinh Bàng Quang', tpl: 'spine_back', px: 176, py: 230, bilateral: true, cunText: 'Ngang T7 ra 1.5 thốn', note: 'Ngang góc dưới 2 xương bả vai (T7), cách đường giữa lưng 2 ngón tay' },
  { code: 'BL18', name: 'Can Du', meridian: 'Kinh Bàng Quang', tpl: 'spine_back', px: 176, py: 256, bilateral: true, cunText: 'Dưới T9 ngang ra 1.5 thốn', note: 'Dưới mỏm gai đốt sống ngực T9 đo ngang sang mỗi bên 2 ngón tay' },
  { code: 'BL20', name: 'Tỳ Du', meridian: 'Kinh Bàng Quang', tpl: 'spine_back', px: 176, py: 280, bilateral: true, cunText: 'Dưới T11 ngang ra 1.5 thốn', note: 'Dưới mỏm gai đốt sống ngực T11 đo ngang sang mỗi bên 2 ngón tay' },
  { code: 'BL21', name: 'Vị Du', meridian: 'Kinh Bàng Quang', tpl: 'spine_back', px: 176, py: 294, bilateral: true, cunText: 'Dưới T12 ngang ra 1.5 thốn', note: 'Dưới mỏm gai đốt sống ngực T12 đo ngang sang mỗi bên 2 ngón tay' },
  { code: 'BL23', name: 'Thận Du', meridian: 'Kinh Bàng Quang', tpl: 'spine_back', px: 176, py: 312, bilateral: true, cunText: 'Ngang L2 ra 1.5 thốn', note: 'Từ rốn gióng thẳng ra sống lưng (L2), đo ngang sang mỗi bên 2 ngón tay' },
  { code: 'GV4', name: 'Mệnh Môn', meridian: 'Mạch Đốc', tpl: 'spine_back', px: 200, py: 312, bilateral: false, cunText: 'Giữa sống lưng L2', note: 'Chính giữa cột sống thắt lưng, đối diện thẳng từ rốn xuyên ra sau' },
  { code: 'BL25', name: 'Đại Trường Du', meridian: 'Kinh Bàng Quang', tpl: 'spine_back', px: 176, py: 342, bilateral: true, cunText: 'Ngang L4 ra 1.5 thốn', note: 'Ngang đỉnh hai xương hông (L4), cách đường giữa lưng 2 ngón tay' },

  // NGỰC & BỤNG
  { code: 'CV17', name: 'Đản Trung', meridian: 'Mạch Nhâm', tpl: 'abdomen_front', px: 200, py: 90, cunText: 'Giữa xương ức (LS 4)', note: 'Chính giữa xương ức ngang mức khoang liên sườn 4' },
  { code: 'CV12', name: 'Trung Quản', meridian: 'Mạch Nhâm', tpl: 'abdomen_front', px: 200, py: 170, cunText: 'Trên rốn 4 thốn', note: 'Điểm chính giữa đoạn thẳng nối từ Rốn lên Mũi ức' },
  { code: 'ST25', name: 'Thiên Khu', meridian: 'Kinh Vị', tpl: 'abdomen_front', px: 166, py: 235, bilateral: true, cunText: 'Ngang rốn ra 2 thốn', note: 'Từ chính giữa rốn đo ngang sang hai bên bằng bề ngang 3 ngón tay' },
  { code: 'CV6', name: 'Khí Hải', meridian: 'Mạch Nhâm', tpl: 'abdomen_front', px: 200, py: 268, cunText: 'Dưới rốn 1.5 thốn (2 ngón)', note: 'Đường giữa bụng dưới, từ rốn đo thẳng xuống 2 ngón tay (trỏ + giữa)' },
  { code: 'CV4', name: 'Quan Nguyên', meridian: 'Mạch Nhâm', tpl: 'abdomen_front', px: 200, py: 305, cunText: 'Dưới rốn 3 thốn (4 ngón)', note: 'Đường giữa bụng dưới, đặt khép 4 ngón tay sát dưới rốn đo xuống' },
  { code: 'CV3', name: 'Trung Cực', meridian: 'Mạch Nhâm', tpl: 'abdomen_front', px: 200, py: 332, cunText: 'Dưới rốn 4 thốn', note: 'Đường giữa bụng dưới, ngay sát trên bờ xương mu 1 đốt ngón cái' },
  { code: 'ST29', name: 'Quy Lai', meridian: 'Kinh Vị', tpl: 'abdomen_front', px: 166, py: 332, bilateral: true, cunText: 'Dưới rốn 4 thốn, ngang 2 thốn', note: 'Từ huyệt Trung Cực đo ngang sang hai bên mỗi bên 3 ngón tay' },
  { code: 'LU1', name: 'Trung Phủ', meridian: 'Kinh Phế', tpl: 'abdomen_front', px: 132, py: 82, bilateral: true, cunText: 'Dưới xương đòn ngoài', note: 'Ngực trên ngoài, ngang khoang liên sườn 1, cách đường giữa ngực 6 thốn' },
  { code: 'LR14', name: 'Kỳ Môn', meridian: 'Kinh Can', tpl: 'abdomen_front', px: 148, py: 132, bilateral: true, cunText: 'Khoang liên sườn 6', note: 'Thẳng dưới đầu vú, tại khoang gian sườn thứ 6' },

  // ĐẦU MẶT
  { code: 'GV20', name: 'Bách Hội', meridian: 'Mạch Đốc', tpl: 'head_face', px: 200, py: 90, cunText: 'Chính giữa đỉnh đầu (Giao trục 2 đỉnh tai)', note: 'Giao điểm đường dọc giữa đầu và đường nối hai đỉnh vành tai' },
  { code: 'EX-HN3', name: 'Ấn Đường', meridian: 'Kỳ Huyệt', tpl: 'head_face', px: 200, py: 178, cunText: 'Điểm chính giữa hai đầu lông mày', note: 'Chỗ lõm ngay chính giữa hai đầu trong chân mày' },
  { code: 'EX-HN5', name: 'Thái Dương', meridian: 'Kỳ Huyệt', tpl: 'head_face', px: 122, py: 196, bilateral: true, cunText: 'Hõm sau đuôi mày & đuôi mắt 1 thốn', note: 'Hõm mềm phía sau điểm giữa đuôi mày và đuôi mắt 1 đốt ngón cái' },
  { code: 'GB14', name: 'Dương Bạch', meridian: 'Kinh Đởm', tpl: 'head_face', px: 163, py: 156, bilateral: true, cunText: 'Trên lông mày 1 thốn (thẳng con ngươi)', note: 'Nhìn thẳng, từ bờ trên lông mày đo lên 1 bề ngang ngón cái' },
  { code: 'BL2', name: 'Toán Trúc', meridian: 'Kinh Bàng Quang', tpl: 'head_face', px: 185, py: 180, bilateral: true, cunText: 'Chỗ lõm ngay đầu trong chân mày', note: 'Hõm xương nhỏ ngay đầu trong của hai chân mày' },
  { code: 'ST2', name: 'Tứ Bạch', meridian: 'Kinh Vị', tpl: 'head_face', px: 163, py: 222, bilateral: true, cunText: 'Dưới con ngươi 1 thốn (Hõm dưới ổ mắt)', note: 'Nhìn thẳng, hõm xương gò má ngay dưới đồng tử mắt' },
  { code: 'LI20', name: 'Nghinh Hương', meridian: 'Kinh Đại Trường', tpl: 'head_face', px: 182, py: 252, bilateral: true, cunText: 'Rãnh mũi - má ngang chân cánh mũi', note: 'Điểm gặp nhau của rãnh cười và bờ ngoài cánh mũi' },
  { code: 'GV26', name: 'Nhân Trung', meridian: 'Mạch Đốc', tpl: 'head_face', px: 200, py: 270, cunText: '1/3 trên rãnh Nhân trung dưới mũi', note: 'Điểm nối 1/3 trên và 2/3 dưới của rãnh Nhân trung' },
  { code: 'ST4', name: 'Địa Thương', meridian: 'Kinh Vị', tpl: 'head_face', px: 162, py: 288, bilateral: true, cunText: 'Cách khóe miệng 0.4 thốn (~1cm) ra ngoài', note: 'Ngang khóe mép miệng đo ra ngoài khoảng nửa đốt ngón tay' },
  { code: 'ST6', name: 'Giáp Xa', meridian: 'Kinh Vị', tpl: 'head_face', px: 132, py: 282, bilateral: true, cunText: 'Cơ cắn nổi cao trước góc hàm dưới', note: 'Cắn chặt răng, huyệt nằm trên khối cơ gồ cao nhất ở góc hàm' },
  { code: 'TE17', name: 'Ế Phong', meridian: 'Kinh Tam Tiêu', tpl: 'head_face', px: 105, py: 254, bilateral: true, cunText: 'Hõm sâu ngay sát phía sau dái tai', note: 'Chỗ lõm giữa góc xương hàm dưới và mỏm chũm sau dái tai' },

  // CHÂN & BÀN CHÂN
  { code: 'ST36', name: 'Túc Tam Lý', meridian: 'Kinh Vị', tpl: 'lower_leg', px: 168, py: 206, cunText: 'Dưới gối 3 thốn (4 ngón)', note: 'Dưới hõm ngoài bánh chè 4 ngón tay, cách xương ống quyển 1 ngón' },
  { code: 'GB34', name: 'Dương Lăng Tuyền', meridian: 'Kinh Đởm', tpl: 'lower_leg', px: 156, py: 192, cunText: 'Hõm trước - dưới chỏm mác', note: 'Mặt ngoài dưới gối, hõm ngay phía trước - dưới cục xương chỏm mác' },
  { code: 'SP9', name: 'Âm Lăng Tuyền', meridian: 'Kinh Tỳ', tpl: 'lower_leg', px: 212, py: 190, cunText: 'Hõm bờ dưới lồi cầu trong chày', note: 'Vuốt dọc bờ trong xương ống quyển lên tới chỗ vướng góc xương dưới gối' },
  { code: 'ST40', name: 'Phong Long', meridian: 'Kinh Vị', tpl: 'lower_leg', px: 162, py: 242, cunText: 'Giữa cẳng chân ngoài (8 thốn)', note: 'Điểm giữa đoạn nối nếp khoeo gối và đỉnh mắt cá chân ngoài' },
  { code: 'SP6', name: 'Tam Âm Giao', meridian: 'Kinh Tỳ', tpl: 'lower_leg', px: 206, py: 274, cunText: 'Trên mắt cá trong 3 thốn', note: 'Đặt khép 4 ngón tay từ đỉnh mắt cá trong đo thẳng lên sát sau xương chày' },
  { code: 'KI3', name: 'Thái Khê', meridian: 'Kinh Thận', tpl: 'lower_leg', px: 218, py: 316, cunText: 'Giữa mắt cá trong & gân gót', note: 'Chỗ lõm mềm nằm giữa đỉnh mắt cá chân trong và gân Achilles' },
  { code: 'BL60', name: 'Côn Lôn', meridian: 'Kinh Bàng Quang', tpl: 'lower_leg', px: 152, py: 316, cunText: 'Giữa mắt cá ngoài & gân gót', note: 'Chỗ lõm giữa đỉnh mắt cá chân ngoài và bờ trước gân gót' },
  { code: 'LR3', name: 'Thái Xung', meridian: 'Kinh Can', tpl: 'lower_leg', px: 165, py: 356, cunText: 'Kẽ xương bàn chân 1 - 2', note: 'Mu bàn chân, miết từ kẽ ngón chân 1 - 2 lên 1.5 thốn tới góc kẹt hai xương' },
  { code: 'KI1', name: 'Dũng Tuyền', meridian: 'Kinh Thận', tpl: 'lower_leg', px: 180, py: 368, cunText: '1/3 trước lòng bàn chân', note: 'Co bàn chân lại, huyệt nằm ngay hõm lõm nhất ở 1/3 trước gan bàn chân' },
  { code: 'GB30', name: 'Hoàn Khiêu', meridian: 'Kinh Đởm', tpl: 'lower_leg', px: 156, py: 86, cunText: '1/3 ngoài nếp mông - háng', note: 'Nằm nghiêng co chân, hõm sâu phần ngoài mông phía sau mấu chuyển lớn' },
  { code: 'BL40', name: 'Ủy Trung', meridian: 'Kinh Bàng Quang', tpl: 'lower_leg', px: 188, py: 150, cunText: 'Chính giữa nếp khoeo sau gối', note: 'Điểm chính giữa lằn chỉ ngang phía sau nhượng chân' },
  { code: 'BL57', name: 'Thừa Sơn', meridian: 'Kinh Bàng Quang', tpl: 'lower_leg', px: 188, py: 245, cunText: 'Hõm chữ V giữa bắp chân sau', note: 'Kiễng gót chân, huyệt nằm ngay hõm chữ V nơi cơ bắp chân hợp vào gân gót' },
];

function buildMedicalSvg(item) {
  const renderBody = ANATOMY_TEMPLATES[item.tpl];
  const innerAnatomy = renderBody(item);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 440" width="800" height="880" font-family="Segoe UI, Roboto, Arial, sans-serif">
  <rect width="400" height="440" rx="18" fill="#fcfaf5" stroke="#d6cfc2" stroke-width="2"/>
  
  <!-- Header Chuẩn Học Thuật WHO -->
  <rect x="0" y="0" width="400" height="46" rx="16" fill="#0f3d2e"/>
  <rect x="0" y="24" width="400" height="22" fill="#0f3d2e"/>
  <text x="18" y="29" font-size="15" font-weight="800" fill="#fef3c7">HUYỆT ${item.name.toUpperCase()} (${item.code})</text>
  <rect x="276" y="11" width="108" height="24" rx="12" fill="#b4833e"/>
  <text x="330" y="27" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff">WHO STANDARD</text>

  <!-- Hình Giải Phẫu Chuyên Biệt -->
  ${innerAnatomy}

  <!-- Vòng Tâm Ngắm Định Vị Huyệt Chính Xác -->
  <circle cx="${item.px}" cy="${item.py}" r="16" fill="#dc2626" fill-opacity="0.22"/>
  <circle cx="${item.px}" cy="${item.py}" r="7.5" fill="#dc2626" stroke="#ffffff" stroke-width="2.5"/>
  
  <!-- Nhãn Tên Huyệt Nổi Rõ -->
  <rect x="${Math.min(Math.max(item.px + 12, 16), 245)}" y="${item.py - 13}" width="138" height="24" rx="6" fill="#991b1b"/>
  <text x="${Math.min(Math.max(item.px + 12, 16), 245) + 69}" y="${item.py + 3}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#ffffff">${item.name} (${item.code})</text>

  <!-- Chân Trang Chú Giải Mốc Xương -->
  <rect x="12" y="394" width="376" height="34" rx="8" fill="#ecfdf5" stroke="#0f3d2e" stroke-opacity="0.25"/>
  <text x="200" y="415" text-anchor="middle" font-size="11" font-weight="700" fill="#0f3d2e">📐 ${item.note}</text>
</svg>`;
}

if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

let count = 0;
for (const item of WHO_DIAGRAMS) {
  const svgContent = buildMedicalSvg(item);
  fs.writeFileSync(path.join(OUT_DIR, `${item.code}.svg`), svgContent, 'utf8');
  count++;
}

console.log(`✅ Đã tạo thành công ${count} sơ đồ giải phẫu chuẩn WHO (.svg) sạch 100% vào: ${OUT_DIR}`);