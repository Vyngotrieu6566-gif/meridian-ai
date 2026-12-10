'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Stethoscope,
  Send,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  BookOpen,
  ShieldCheck,
  Hospital,
  MapPin,
  UserCheck,
  ChevronRight,
  Loader2,
  Activity,
  Sparkles,
  HeartPulse,
  Info,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

interface Citation {
  id: string;
  documentTitle: string;
  chunkText: string;
  pageNumber: number;
}

interface AcupointVisual {
  code: string;
  viName: string;
  region:
    | 'head_face'
    | 'neck_shoulder'
    | 'chest_abdomen'
    | 'back_lumbar'
    | 'upper_limb'
    | 'lower_limb';
  regionLabel: string;
  imageCandidates: string[];
  x: number;
  y: number;
  anatomicalNote: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  requiresClinicalIntake?: boolean;
  symptomTopic?: string;
  quickCauses?: string[];
  needsHospitalReferral?: boolean;
  isEmergency?: boolean;
  citations?: Citation[];
  incompatibilityAlert?: string | null;
  detectedPoints?: AcupointVisual[];
}

// HỆ THỐNG ẢNH GIẢI PHẪU CƠ - XƯƠNG - GÂN THẬT 100% (KHÔNG DÙNG HÌNH VẼ PHÁC HỌA)
const REAL_ANATOMY_PLATES: Record<AcupointVisual['region'], string[]> = {
  head_face: [
    '/anatomy/head-front.png',
    '/anatomy/head-front.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Gray378.png/600px-Gray378.png',
  ],
  neck_shoulder: [
    '/anatomy/neck-back.png',
    '/anatomy/neck-back.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Gray409.png/600px-Gray409.png',
  ],
  chest_abdomen: [
    '/anatomy/torso-front.png',
    '/anatomy/torso-front.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Gray1216.png/600px-Gray1216.png',
  ],
  back_lumbar: [
    '/anatomy/back-lumbar.png',
    '/anatomy/back-lumbar.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Gray1219.png/600px-Gray1219.png',
  ],
  upper_limb: [
    '/anatomy/arm-hand.png',
    '/anatomy/arm-hand.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Gray416.png/500px-Gray416.png',
  ],
  lower_limb: [
    '/anatomy/leg-foot.png',
    '/anatomy/leg-foot.jpg',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/Gray437.png/500px-Gray437.png',
  ],
};

// ĐƯỜNG DẪN TẤM BẢN ĐỒ TỔNG HỢP DUY NHẤT
const MASTER_POSTER_SRC = '/anatomy/acupressure-master.jpg';

// CẤU HÌNH KHUNG CẮT RIÊNG BIỆT CHO TỪNG BỘ PHẬN TRÊN TẤM POSTER (LOẠI BỎ CÁC VÙNG KHÔNG LIÊN QUAN)
// cx, cy: Tâm vùng bộ phận trên ảnh gốc (%) | zoom: Độ phóng đại để cô lập riêng bộ phận đó
const REGION_VIEWPORT_CROPS: Record<
  AcupointVisual['region'],
  { cx: number; cy: number; zoom: number; title: string }
> = {
  head_face: {
    cx: 48.2,
    cy: 16.5,
    zoom: 3.8,
    title: 'Cận cảnh Vùng Đầu – Mặt (Đã ẩn thân dưới)',
  },
  neck_shoulder: {
    cx: 18.0,
    cy: 49.5,
    zoom: 3.6,
    title: 'Cận cảnh Vùng Cổ – Gáy – Vai Sau',
  },
  chest_abdomen: {
    cx: 48.2,
    cy: 34.0,
    zoom: 2.8,
    title: 'Cận cảnh Vùng Ngực – Bụng Trước',
  },
  back_lumbar: {
    cx: 18.0,
    cy: 61.5,
    zoom: 3.2,
    title: 'Cận cảnh Cột Sống Lưng – Thắt Lưng',
  },
  upper_limb: {
    cx: 71.0,
    cy: 21.5,
    zoom: 3.1,
    title: 'Cận cảnh Chi Trên – Cổ Tay & Bàn Tay',
  },
  lower_limb: {
    cx: 48.2,
    cy: 71.0,
    zoom: 2.6,
    title: 'Cận cảnh Chi Dưới – Cẳng Chân & Bàn Chân',
  },
};

// TỌA ĐỘ (x%, y%) CỦA TỪNG HUYỆT TRÊN TẤM POSTER ACUPRESSURE MASTER[cite: 18]
// (Bạn có thể bật nút "Căn khớp huyệt" trên web và chạm chuột để tinh chỉnh 1 giây nếu cần)
const WHO_ACUPOINT_VISUAL_DB: Record<string, Omit<AcupointVisual, 'code'>> = {
  // 1. VÙNG ĐẦU - MẶT (Hình người chính diện ở giữa trên)
  GV20: {
    viName: 'Bách Hội',
    region: 'head_face',
    regionLabel: 'Đầu – Mặt Chính Diện',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 48.2,
    y: 9.2,
    anatomicalNote: 'Chính giữa đỉnh đầu, giao điểm đường dọc giữa và 2 đỉnh vành tai',
  },
  GB14: {
    viName: 'Dương Bạch',
    region: 'head_face',
    regionLabel: 'Đầu – Mặt Chính Diện',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 46.2,
    y: 13.0,
    anatomicalNote: 'Vùng trán: Thẳng trên đồng tử mắt, cách lông mày 1 thốn',
  },
  BL2: {
    viName: 'Toản Trúc',
    region: 'head_face',
    regionLabel: 'Đầu – Mặt Chính Diện',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 47.1,
    y: 13.8,
    anatomicalNote: 'Chỗ lõm ngay đầu trong cung lông mày',
  },
  BL1: {
    viName: 'Tình Minh',
    region: 'head_face',
    regionLabel: 'Đầu – Mặt Chính Diện',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 47.3,
    y: 14.6,
    anatomicalNote: 'Chỗ lõm sát phía trên khóe mắt trong 0.1 thốn',
  },
  LI20: {
    viName: 'Nghinh Hương',
    region: 'head_face',
    regionLabel: 'Đầu – Mặt Chính Diện',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 47.0,
    y: 16.2,
    anatomicalNote: 'Trong rãnh mũi - má, ngang điểm giữa bờ ngoài cánh mũi',
  },
  GV26: {
    viName: 'Nhân Trung',
    region: 'head_face',
    regionLabel: 'Đầu – Mặt Chính Diện',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 48.2,
    y: 17.0,
    anatomicalNote: 'Rãnh nhân trung, điểm nối 1/3 trên và 2/3 dưới',
  },
  ST4: {
    viName: 'Địa Thương',
    region: 'head_face',
    regionLabel: 'Đầu – Mặt Chính Diện',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 46.6,
    y: 17.8,
    anatomicalNote: 'Cách khóe miệng 0.4 thốn về phía ngoài',
  },
  ST6: {
    viName: 'Giáp Xa',
    region: 'head_face',
    regionLabel: 'Đầu – Mặt Chính Diện',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 45.1,
    y: 17.5,
    anatomicalNote: 'Góc hàm dưới đo lên trước 1 khoát ngón tay (bụng cơ cắn)',
  },

  // 2. VÙNG CỔ - GÁY - VAI (Hình người quay lưng ở góc dưới bên trái)
  TE17: {
    viName: 'Ế Phong',
    region: 'neck_shoulder',
    regionLabel: 'Cổ – Gáy – Vai Sau',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 15.6,
    y: 47.2,
    anatomicalNote: 'Sau dái tai, chỗ lõm giữa góc xương hàm dưới và mỏm chũm',
  },
  GB20: {
    viName: 'Phong Trì',
    region: 'neck_shoulder',
    regionLabel: 'Cổ – Gáy – Vai Sau',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 16.8,
    y: 47.6,
    anatomicalNote: 'Hõm dưới xương chẩm, giữa cơ ức đòn chũm và cơ thang',
  },
  GV14: {
    viName: 'Đại Chùy',
    region: 'neck_shoulder',
    regionLabel: 'Cổ – Gáy – Vai Sau',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 18.0,
    y: 50.4,
    anatomicalNote: 'Chỗ lõm ngay dưới mỏm gai đốt sống cổ C7',
  },
  GB21: {
    viName: 'Kiên Tỉnh',
    region: 'neck_shoulder',
    regionLabel: 'Cổ – Gáy – Vai Sau',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 14.5,
    y: 50.8,
    anatomicalNote: 'Trung điểm đường nối Đại Chùy (GV14) và mỏm cùng vai',
  },
  SI11: {
    viName: 'Thiên Tông',
    region: 'neck_shoulder',
    regionLabel: 'Cổ – Gáy – Vai Sau',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 14.8,
    y: 54.5,
    anatomicalNote: 'Chính giữa hố dưới gai xương bả vai',
  },

  // 3. VÙNG NGỰC - BỤNG TRƯỚC (Thân người chính diện ở giữa)
  CV17: {
    viName: 'Đản Trung',
    region: 'chest_abdomen',
    regionLabel: 'Ngực – Bụng Chính Diện',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 48.2,
    y: 28.5,
    anatomicalNote: 'Đường chính giữa xương ức, ngang khoang liên sườn IV',
  },
  CV12: {
    viName: 'Trung Quản',
    region: 'chest_abdomen',
    regionLabel: 'Ngực – Bụng Chính Diện',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 48.2,
    y: 34.8,
    anatomicalNote: 'Đường giữa bụng, trên rốn 4 thốn',
  },
  ST25: {
    viName: 'Thiên Khu',
    region: 'chest_abdomen',
    regionLabel: 'Ngực – Bụng Chính Diện',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 45.8,
    y: 39.2,
    anatomicalNote: 'Ngang rốn đo ra ngoài 2 thốn',
  },
  CV6: {
    viName: 'Khí Hải',
    region: 'chest_abdomen',
    regionLabel: 'Ngực – Bụng Chính Diện',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 48.2,
    y: 41.2,
    anatomicalNote: 'Đường giữa bụng, dưới rốn 1.5 thốn',
  },
  CV4: {
    viName: 'Quan Nguyên',
    region: 'chest_abdomen',
    regionLabel: 'Ngực – Bụng Chính Diện',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 48.2,
    y: 43.0,
    anatomicalNote: 'Đường giữa bụng, dưới rốn 3 thốn',
  },

  // 4. VÙNG LƯNG - THẮT LƯNG (Hình người quay lưng bên trái)
  BL23: {
    viName: 'Thận Du',
    region: 'back_lumbar',
    regionLabel: 'Cột Sống – Thắt Lưng Sau',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 16.6,
    y: 61.2,
    anatomicalNote: 'Dưới mỏm gai đốt sống thắt lưng L2 đo ngang ra 1.5 thốn',
  },
  BL25: {
    viName: 'Đại Trường Du',
    region: 'back_lumbar',
    regionLabel: 'Cột Sống – Thắt Lưng Sau',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 16.6,
    y: 63.8,
    anatomicalNote: 'Dưới mỏm gai đốt sống L4 (ngang mào chậu) đo ra 1.5 thốn',
  },

  // 5. VÙNG CHI TRÊN (Cánh tay người chính diện & Hình bàn tay phóng to bên phải trên)
  LI4: {
    viName: 'Hợp Cốc',
    region: 'upper_limb',
    regionLabel: 'Cận Cảnh Bàn Tay & Cẳng Tay',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 72.5,
    y: 25.0,
    anatomicalNote: 'Mu bàn tay (hình bàn tay phóng to): Giữa xương bàn ngón I và II',
  },
  TE5: {
    viName: 'Ngoại Quan',
    region: 'upper_limb',
    regionLabel: 'Cận Cảnh Bàn Tay & Cẳng Tay',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 68.5,
    y: 16.8,
    anatomicalNote: 'Mặt sau cổ tay đo lên 2 thốn, giữa xương quay và xương trụ',
  },
  PC6: {
    viName: 'Nội Quan',
    region: 'upper_limb',
    regionLabel: 'Cận Cảnh Bàn Tay & Cẳng Tay',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 84.0,
    y: 19.2,
    anatomicalNote: 'Mặt trước cổ tay (hình lòng bàn tay góc phải trên) đo lên 2 thốn',
  },
  HT7: {
    viName: 'Thần Môn',
    region: 'upper_limb',
    regionLabel: 'Cận Cảnh Bàn Tay & Cẳng Tay',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 82.0,
    y: 17.5,
    anatomicalNote: 'Nếp gấp cổ tay phía ngón út, chỗ lõm bờ quay gân gấp cổ tay trụ',
  },
  LI11: {
    viName: 'Khúc Trì',
    region: 'upper_limb',
    regionLabel: 'Cận Cảnh Bàn Tay & Cẳng Tay',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 37.8,
    y: 35.8,
    anatomicalNote: 'Đầu ngoài nếp gấp khuỷu tay khi gấp khuỷu',
  },

  // 6. VÙNG CHI DƯỚI (Chân chính diện & Hình chân phóng to)
  GB34: {
    viName: 'Dương Lăng Tuyền',
    region: 'lower_limb',
    regionLabel: 'Cẳng Chân & Bàn Chân',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 42.8,
    y: 64.2,
    anatomicalNote: 'Mặt ngoài cẳng chân, chỗ lõm trước - dưới chỏm xương mác',
  },
  ST36: {
    viName: 'Túc Tam Lý',
    region: 'lower_limb',
    regionLabel: 'Cẳng Chân & Bàn Chân',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 43.8,
    y: 65.8,
    anatomicalNote: 'Dưới hõm gối ngoài 3 thốn, cách mào chày 1 khoát ngón tay ngoài',
  },
  ST40: {
    viName: 'Phong Long',
    region: 'lower_limb',
    regionLabel: 'Cẳng Chân & Bàn Chân',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 43.2,
    y: 71.5,
    anatomicalNote: 'Trung điểm khớp gối – mắt cá ngoài, cách mào chày 2 khoát',
  },
  SP6: {
    viName: 'Tam Âm Giao',
    region: 'lower_limb',
    regionLabel: 'Cẳng Chân & Bàn Chân',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 72.8,
    y: 71.2,
    anatomicalNote: 'Mặt trong cẳng chân: Trên đỉnh mắt cá chân trong 3 thốn',
  },
  BL40: {
    viName: 'Ủy Trung',
    region: 'lower_limb',
    regionLabel: 'Cẳng Chân & Bàn Chân',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 15.2,
    y: 78.2,
    anatomicalNote: 'Chính giữa nếp gấp khoeo chân sau',
  },
  BL60: {
    viName: 'Côn Lôn',
    region: 'lower_limb',
    regionLabel: 'Cẳng Chân & Bàn Chân',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 14.5,
    y: 91.5,
    anatomicalNote: 'Chỗ lõm giữa đỉnh mắt cá chân ngoài và gân gót Achilles',
  },
  KI3: {
    viName: 'Thái Khê',
    region: 'lower_limb',
    regionLabel: 'Cẳng Chân & Bàn Chân',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 72.2,
    y: 76.2,
    anatomicalNote: 'Chỗ lõm giữa đỉnh mắt cá chân trong và gân gót Achilles',
  },
  LR3: {
    viName: 'Thái Xung',
    region: 'lower_limb',
    regionLabel: 'Cẳng Chân & Bàn Chân',
    imageCandidates: [MASTER_POSTER_SRC],
    x: 46.2,
    y: 83.2,
    anatomicalNote: 'Mu bàn chân, chỗ lõm trước góc hợp bởi xương bàn chân I và II',
  },
};

function extractDetectedAcupoints(text: string): AcupointVisual[] {
  const found: AcupointVisual[] = [];
  const seen = new Set<string>();
  const codeRegex = /\b(LU|LI|ST|SP|HT|SI|BL|KI|PC|TE|SJ|GB|LR|LV|CV|RN|GV|DU)\s*-?\s*(\d{1,2})\b/gi;

  let match: RegExpExecArray | null;
  while ((match = codeRegex.exec(text)) !== null) {
    let prefix = match[1].toUpperCase();
    if (prefix === 'SJ') prefix = 'TE';
    if (prefix === 'LV') prefix = 'LR';
    if (prefix === 'RN') prefix = 'CV';
    if (prefix === 'DU') prefix = 'GV';

    const normalizedCode = `${prefix}${match[2]}`;
    if (!seen.has(normalizedCode) && WHO_ACUPOINT_VISUAL_DB[normalizedCode]) {
      seen.add(normalizedCode);
      found.push({
        code: normalizedCode,
        ...WHO_ACUPOINT_VISUAL_DB[normalizedCode],
      });
    }
  }
  return found;
}

function ImpeccableAnatomyAtlas({ points }: { points: AcupointVisual[] }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [imgError, setImgError] = useState(false);
  // 3 chế độ xem: 'spotlight' (Cận cảnh điểm huyệt 4.5x + Làm tối vùng thừa) | 'region' (Cắt riêng bộ phận) | 'full' (Toàn cảnh để căn tọa độ)
  const [viewFocus, setViewFocus] = useState<'spotlight' | 'region' | 'full'>('spotlight');
  const [calibrateMode, setCalibrateMode] = useState(false);
  const [customCoords, setCustomCoords] = useState<Record<string, { x: number; y: number }>>({});
  const [copiedMsg, setCopiedMsg] = useState('');

  useEffect(() => {
    setSelectedIdx(0);
    setViewFocus('spotlight');
  }, [points]);

  if (!points || points.length === 0) return null;

  const selectedPoint = points[selectedIdx] || points[0];
  const sameRegionPoints = points.filter((p) => p.region === selectedPoint.region);

  const getXY = (pt: AcupointVisual) => customCoords[pt.code] || { x: pt.x, y: pt.y };
  const activeXY = getXY(selectedPoint);
  const regionViewport = REGION_VIEWPORT_CROPS[selectedPoint.region];

  // Tính toán độ phóng đại & dịch chuyển tâm camera để LOẠI BỎ hoàn toàn các bộ phận không liên quan khỏi khung nhìn
  const cameraScale =
    viewFocus === 'full' ? 1 : viewFocus === 'spotlight' ? 4.4 : regionViewport.zoom;
  const focusCenterX =
    viewFocus === 'full' ? 50 : viewFocus === 'spotlight' ? activeXY.x : regionViewport.cx;
  const focusCenterY =
    viewFocus === 'full' ? 50 : viewFocus === 'spotlight' ? activeXY.y : regionViewport.cy;

  // Công thức khóa tâm: Đưa điểm (focusCenterX%, focusCenterY%) về chính giữa khung hình (50%, 50%)
  const translateX = 50 - focusCenterX * cameraScale;
  const translateY = 50 - focusCenterY * cameraScale;

  const handleCalibrateClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!calibrateMode) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 1000) / 10;
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 1000) / 10;

    setCustomCoords((prev) => ({
      ...prev,
      [selectedPoint.code]: { x, y },
    }));

    const snippet = `x: ${x}, y: ${y}, // ${selectedPoint.viName} (${selectedPoint.code})`;
    navigator.clipboard?.writeText(snippet).catch(() => {});
    setCopiedMsg(`Đã ghim ${selectedPoint.code} tại x: ${x}, y: ${y} (Đã copy!)`);
  };

  return (
    <section className="mt-8 overflow-hidden rounded-3xl border border-emerald-900/20 bg-[#FAF9F5] shadow-md">
      {/* Thanh tiêu đề Atlas */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-900/10 bg-gradient-to-r from-[#064E3B] to-[#065F46] px-6 py-4 text-white">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15">
            <MapPin className="h-4 w-4 text-amber-300" />
          </div>
          <div>
            <h4 className="text-[15px] font-bold tracking-wide">
              ĐỊNH VỊ CẬN CẢNH VÙNG HUYỆT ĐIỀU TRỊ (CHUẨN WHO)
            </h4>
            <p className="text-xs text-emerald-100/90">
              Tự động cắt bỏ vùng cơ thể không liên quan — Tập trung rọi sáng đúng huyệt của ca bệnh
            </p>
          </div>
        </div>
        <span className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold text-amber-200">
          {regionViewport.title}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-12">
        {/* Cột trái: Danh sách huyệt của riêng bệnh này */}
        <div className="space-y-2.5 lg:col-span-5">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-stone-500">
            Chạm vào từng huyệt để camera tự động zoom cận cảnh:
          </p>
          {points.map((pt, index) => {
            const isActive = pt.code === selectedPoint.code;
            return (
              <button
                key={pt.code}
                type="button"
                onClick={() => {
                  setSelectedIdx(index);
                  if (!calibrateMode) setViewFocus('spotlight');
                }}
                className={`group flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition-all ${
                  isActive
                    ? 'border-red-700 bg-white shadow-md ring-2 ring-red-600/20'
                    : 'border-stone-200/80 bg-white/70 hover:border-emerald-700/50 hover:bg-white'
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold transition ${
                    isActive
                      ? 'bg-red-600 text-white shadow-sm scale-110'
                      : 'bg-emerald-950/10 text-emerald-950 group-hover:bg-emerald-800 group-hover:text-white'
                  }`}
                >
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[16px] font-extrabold text-stone-900">{pt.viName}</span>
                    <span
                      className={`rounded-lg px-2.5 py-0.5 text-xs font-bold ${
                        isActive ? 'bg-red-600 text-white' : 'bg-stone-100 text-stone-700'
                      }`}
                    >
                      {pt.code}
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-snug text-stone-600">{pt.anatomicalNote}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Cột phải: Camera Cắt Khung Bộ Phận & Đèn Mổ Spotlight Rọi Sáng Tâm Huyệt */}
        <div className="flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-5 shadow-inner lg:col-span-7">
          {/* Thanh chế độ cắt khung */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setCalibrateMode(false);
                  setViewFocus('spotlight');
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  viewFocus === 'spotlight' && !calibrateMode
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                🔍 Soi sát huyệt (4.4x)
              </button>
              <button
                type="button"
                onClick={() => {
                  setCalibrateMode(false);
                  setViewFocus('region');
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  viewFocus === 'region' && !calibrateMode
                    ? 'bg-[#064E3B] text-white shadow-sm'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                Vùng bộ phận
              </button>
              <button
                type="button"
                onClick={() => {
                  const nextCal = !calibrateMode;
                  setCalibrateMode(nextCal);
                  setViewFocus(nextCal ? 'region' : 'spotlight');
                  setCopiedMsg('');
                }}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                  calibrateMode
                    ? 'border-amber-600 bg-amber-400 text-stone-950'
                    : 'border-stone-200 bg-white text-stone-500 hover:text-stone-800'
                }`}
              >
                {calibrateMode ? '✕ Xong căn tọa độ' : '🎯 Tinh chỉnh vị trí'}
              </button>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-300 bg-red-50 px-3 py-1 text-xs font-extrabold text-red-700">
              <span className="h-2.5 w-2.5 animate-ping rounded-full bg-red-600" />
              {selectedPoint.viName} ({selectedPoint.code})
            </span>
          </div>

          {calibrateMode && (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-100/90 px-3.5 py-2 text-xs font-medium text-amber-950">
              <span>
                Chạm trực tiếp vào đúng điểm huyệt <strong>{selectedPoint.viName}</strong> trên ảnh để cập nhật vị trí chuẩn.
                {copiedMsg && <strong className="ml-2 text-emerald-900">{copiedMsg}</strong>}
              </span>
              <button
                type="button"
                onClick={() => setViewFocus((v) => (v === 'full' ? 'region' : 'full'))}
                className="rounded-md bg-white px-2 py-1 font-bold text-stone-800 shadow-sm"
              >
                {viewFocus === 'full' ? 'Phóng vào vùng' : 'Xem toàn tờ Poster'}
              </button>
            </div>
          )}

          {/* KHUNG CẮT CÔ LẬP BỘ PHẬN (OVERFLOW-HIDDEN CẮT SẠCH MỌI BỘ PHẬN THỪA) */}
          <div className="relative mx-auto my-4 h-[410px] w-full overflow-hidden rounded-2xl border-2 border-stone-200 bg-stone-900 shadow-md flex items-center justify-center">
            {!imgError ? (
              <div
                onClick={handleCalibrateClick}
                className={`relative inline-block transition-transform duration-500 ease-out ${
                  calibrateMode ? 'cursor-crosshair' : ''
                }`}
                style={{
                  transformOrigin: '0 0',
                  transform: `translate(${translateX}%, ${translateY}%) scale(${cameraScale})`,
                }}
              >
                <img
                  src={MASTER_POSTER_SRC}
                  alt="Bản đồ Giải phẫu Huyệt đạo"
                  onError={() => setImgError(true)}
                  className="block max-h-[410px] w-auto select-none contrast-110 saturate-110"
                />

                {/* MÀN CHẮN ĐÈN MỔ PHẪU THUẬT (SURGICAL SPOTLIGHT): LÀM TỐI MỜ CÁC BỘ PHẬN & CHẤM ĐEN XUNG QUANH, CHỈ RỌI SÁNG ĐÚNG HUYỆT ĐANG TRỎ */}
                {!calibrateMode && viewFocus !== 'full' && (
                  <div
                    className="pointer-events-none absolute inset-0 transition-all duration-500"
                    style={{
                      background: `radial-gradient(circle at ${activeXY.x}% ${activeXY.y}%, rgba(255,255,255,0) 4.5%, rgba(12,18,15,0.58) 16%, rgba(12,18,15,0.82) 38%)`,
                    }}
                  />
                )}

                {/* CHỈ HIỂN THỊ TÂM NGẮM LASER NỔI BẬT CHO ĐÚNG CÁC HUYỆT TRONG PHÁC ĐỒ */}
                {sameRegionPoints.map((pt) => {
                  const globalNum = points.findIndex((item) => item.code === pt.code) + 1;
                  const active = pt.code === selectedPoint.code;
                  const coords = getXY(pt);

                  // Bù tỷ lệ ngược (1 / cameraScale) để con trỏ và chữ luôn sắc nét, không bị phóng to thô kệch khi zoom 4.4x
                  const inverseScale = 1 / cameraScale;

                  return (
                    <button
                      key={pt.code}
                      type="button"
                      onClick={(ev) => {
                        if (calibrateMode) return;
                        ev.stopPropagation();
                        setSelectedIdx(globalNum - 1);
                      }}
                      style={{
                        left: `${coords.x}%`,
                        top: `${coords.y}%`,
                        transform: `translate(-50%, -50%) scale(${inverseScale})`,
                      }}
                      className={`absolute focus:outline-none ${active ? 'z-30' : 'z-20'}`}
                    >
                      {active ? (
                        /* TÂM NGẮM LASER ĐÔI CỰC KỲ NỔI BẬT KHI TRỎ VÀO HUYỆT */
                        <div className="relative flex items-center justify-center">
                          {/* Xung nhịp sóng radar đỏ */}
                          <span className="absolute h-16 w-16 animate-ping rounded-full bg-red-500/45" />
                          {/* Vòng tròn tâm ngắm ngoài cùng + Vạch chữ thập */}
                          <span className="absolute h-12 w-12 rounded-full border-2 border-red-500 bg-red-500/10 shadow-[0_0_20px_rgba(239,68,68,0.85)]" />
                          <span className="absolute h-16 w-[2px] bg-red-500/70" />
                          <span className="absolute h-[2px] w-16 bg-red-500/70" />
                          {/* Nhân huyệt đỏ đậm viền trắng sáng rực */}
                          <span className="relative flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-red-600 text-xs font-extrabold text-white shadow-lg">
                            {globalNum}
                          </span>
                          {/* Bảng tên huyệt nổi bật gắn ngay cạnh tâm ngắm */}
                          <span className="pointer-events-none absolute left-9 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-xl border border-red-400 bg-red-700 px-3 py-1 text-xs font-extrabold text-white shadow-xl">
                            {pt.viName} ({pt.code})
                          </span>
                        </div>
                      ) : (
                        /* Các huyệt phụ cùng vùng hiển thị gọn để không gây nhiễu */
                        <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-emerald-700 text-[11px] font-bold text-white opacity-90 shadow-md hover:scale-110">
                          {globalNum}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-6 text-center text-white">
                <p className="text-base font-bold text-amber-300">
                  Chưa thấy tệp ảnh acupressure-master.jpg
                </p>
                <p className="mt-2 max-w-sm text-xs text-stone-300 leading-relaxed">
                  Bạn hãy lưu tấm ảnh poster vừa gửi vào đúng đường dẫn:{' '}
                  <code className="rounded bg-white/15 px-1.5 py-0.5 text-amber-200">
                    D:\MERIDIAN_AI\public\anatomy\acupressure-master.jpg
                  </code>{' '}
                  rồi tải lại trang nhé!
                </p>
              </div>
            )}
          </div>

          {/* Ghi chú mốc giải phẫu chuẩn WHO bên dưới */}
          <div className="rounded-xl border border-red-200 bg-red-50/60 px-4 py-3 text-sm text-stone-900">
            <div className="flex items-start gap-2.5">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
              <div>
                <strong className="font-extrabold text-red-950">
                  Đang rọi cận cảnh {selectedPoint.viName} ({selectedPoint.code}):
                </strong>{' '}
                <span>{selectedPoint.anatomicalNote}.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ClinicalMarkdownRenderer({ content }: { content: string }) {
  const lines = content.split('\n');

  const formatInline = (text: string) => {
    const segments = text.split(/(\*\*.*?\*\*)/g);
    return segments.map((seg, i) => {
      if (seg.startsWith('**') && seg.endsWith('**')) {
        return (
          <strong key={i} className="font-bold text-stone-950">
            {seg.slice(2, -2)}
          </strong>
        );
      }
      return <span key={i}>{seg}</span>;
    });
  };

  return (
    <div className="space-y-3.5 text-[16.5px] leading-[1.75] text-stone-800">
      {lines.map((raw, idx) => {
        const line = raw.trim();
        if (!line) return <div key={idx} className="h-1" />;

        if (line === '---') {
          return <hr key={idx} className="my-6 border-stone-200/80" />;
        }

        if (line.startsWith('### ')) {
          const headingText = line.replace(/^###\s+/, '');
          const isEmergencyHeading =
            headingText.includes('🏥') || headingText.includes('CẢNH BÁO');
          return (
            <div
              key={idx}
              className={`mt-6 flex items-center gap-3 rounded-2xl px-4 py-3 ${
                isEmergencyHeading
                  ? 'border-l-4 border-red-700 bg-red-50 text-red-950'
                  : 'border-l-4 border-[#064E3B] bg-[#064E3B]/[0.06] text-[#064E3B]'
              }`}
            >
              <h3 className="text-[18px] font-bold tracking-tight">{headingText}</h3>
            </div>
          );
        }

        if (line.startsWith('## ')) {
          return (
            <h2 key={idx} className="mt-6 text-xl font-bold text-emerald-950">
              {line.replace(/^##\s+/, '')}
            </h2>
          );
        }

        if (line.startsWith('*') && line.endsWith('*') && !line.startsWith('**')) {
          return (
            <div
              key={idx}
              className="mt-4 rounded-2xl border border-stone-200/80 bg-stone-50/90 px-4 py-3 text-[13.5px] leading-relaxed text-stone-600"
            >
              {line.replace(/^\*|\*$/g, '')}
            </div>
          );
        }

        if (/^[-•+]\s+/.test(line)) {
          const body = line.replace(/^[-•+]\s+/, '');
          const isAlertBullet =
            body.includes('🚨') ||
            body.includes('⚠️') ||
            body.toLowerCase().includes('chống chỉ định') ||
            body.toLowerCase().includes('nguy cấp');

          return (
            <div
              key={idx}
              className={`flex items-start gap-3 rounded-xl ${
                isAlertBullet
                  ? 'border border-red-200 bg-red-50/75 p-3.5 text-red-950'
                  : 'px-1 py-0.5'
              }`}
            >
              <span
                className={`mt-2.5 h-2 w-2 shrink-0 rounded-full ${
                  isAlertBullet ? 'bg-red-600' : 'bg-[#065F46]'
                }`}
              />
              <div className="flex-1">{formatInline(body)}</div>
            </div>
          );
        }

        return <p key={idx}>{formatInline(line)}</p>;
      })}
    </div>
  );
}

const PATIENT_CASES = [
  {
    title: 'Liệt dây thần kinh VII ngoại biên',
    desc: 'Méo miệng, mắt nhắm không kín — Phân biệt với Đột quỵ trung ương',
  },
  {
    title: 'Đau cổ vai gáy lan xuống cánh tay',
    desc: 'Căng cứng cơ thang, tê bì dọc kinh Thủ Dương Minh',
  },
  {
    title: 'Đau thắt lưng cấp & Đau thần kinh tọa',
    desc: 'Phân loại thể Huyết ứ chấn thương, Phong hàn thấp & Thận hư',
  },
  {
    title: 'Mất ngủ kéo dài kèm hồi hộp lo âu',
    desc: 'Biện chứng Tâm Tỳ lưỡng hư, Âm hư hỏa vượng, Can đởm uất',
  },
];

const DOCTOR_LOOKUPS = [
  {
    title: 'Phác đồ điện châm Liệt VII thể phong hàn',
    desc: 'Góc kim thấu huyệt ST4-ST6, tần số Hz & bài Đại tần giao thang',
  },
  {
    title: 'Đau thần kinh tọa thể huyết ứ kinh lạc',
    desc: 'Phương huyệt BL23, BL25, GB34, BL40 & bài Thân thống trục ứ thang',
  },
  {
    title: 'Vị trí huyệt Phong Trì GB20 và Dương Bạch GB14',
    desc: 'Mốc cốt độ WHO, hướng mũi kim an toàn tránh hành não',
  },
  {
    title: 'Tra cứu Thập bát phản & Thập cửu úy',
    desc: 'Bảng kiểm soát tương phản độc tính Dược điển Việt Nam V',
  },
];

const SAFETY_TAGS = [
  'Phụ nữ đang mang thai',
  'Tăng huyết áp / Tim mạch',
  'Đau dạ dày - tá tràng',
  'Đeo máy tạo nhịp tim',
  'Đái tháo đường',
  'Người cao tuổi suy nhược',
];

export default function MeridianProMaxClinicalWorkspace() {
  const [activePersona, setActivePersona] = useState<'patient' | 'doctor'>('patient');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedSafetyTags, setSelectedSafetyTags] = useState<string[]>([]);
  const [customNoteByMsg, setCustomNoteByMsg] = useState<Record<string, string>>({});
  const endOfStreamRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endOfStreamRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const toggleSafetyTag = (tag: string) => {
    setSelectedSafetyTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const submitClinicalQuery = async (rawQuery: string, skipIntake = false) => {
    const clean = rawQuery.trim();
    if (!clean || isLoading) return;

    const safetyAppendix =
      skipIntake && selectedSafetyTags.length > 0
        ? ` [Cơ địa/Bệnh nền bắt buộc kiểm soát chống chỉ định: ${selectedSafetyTags.join(', ')}]`
        : '';

    const fullPrompt = `${clean}${safetyAppendix}`;
    const isStartingFreshCase = !skipIntake && messages.length >= 2;

    const userEntry: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: fullPrompt,
    };

    setMessages((prev) => (isStartingFreshCase ? [userEntry] : [...prev, userEntry]));
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: fullPrompt,
          skipIntake: skipIntake || activePersona === 'doctor',
        }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            content: `⚠️ **Thông báo hệ thống:** ${
              data.error || 'Không thể kết nối máy chủ phân tích lâm sàng. Vui lòng thử lại.'
            }`,
          },
        ]);
        return;
      }

      const answer = String(data.answer || '');
      const points = data.requiresClinicalIntake ? [] : extractDetectedAcupoints(answer);

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: answer,
          requiresClinicalIntake: Boolean(data.requiresClinicalIntake),
          symptomTopic: data.symptomTopic,
          quickCauses: Array.isArray(data.quickCauses) ? data.quickCauses : [],
          needsHospitalReferral: Boolean(data.needsHospitalReferral),
          isEmergency: Boolean(data.isEmergency),
          citations: Array.isArray(data.citations) ? data.citations : [],
          incompatibilityAlert: data.incompatibilityAlert || null,
          detectedPoints: points,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `net-${Date.now()}`,
          role: 'assistant',
          content:
            '⚠️ **Mất kết nối mạng tạm thời:** Vui lòng kiểm tra kết nối Internet. Nếu người bệnh đang có dấu hiệu cấp cứu, hãy gọi ngay 115 hoặc đến Bệnh viện gần nhất.',
          needsHospitalReferral: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const resetWorkspace = () => {
    setMessages([]);
    setInput('');
    setSelectedSafetyTags([]);
    setCustomNoteByMsg({});
  };

  const latestAssistant = [...messages].reverse().find((m) => m.role === 'assistant');
  const currentStage =
    messages.length === 0 ? 0 : latestAssistant?.requiresClinicalIntake ? 1 : 2;

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-stone-900 flex flex-col selection:bg-emerald-900 selection:text-white">
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#F8F7F4]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#064E3B] to-[#047857] text-white shadow-sm ring-1 ring-emerald-950/10">
              <Stethoscope className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-lg font-extrabold tracking-tight text-[#064E3B] sm:text-xl">
                  MERIDIAN AI
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-950/10 px-2.5 py-0.5 text-[11px] font-bold text-[#064E3B]">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                  WHO & QĐ 5013/BYT
                </span>
              </div>
              <p className="hidden text-xs font-medium text-stone-500 sm:block">
                Hệ thống Hỗ trợ Quyết định Lâm sàng & Atlas Giải phẫu Huyệt vị Chính thống
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden rounded-xl border border-stone-200/90 bg-stone-200/50 p-1 md:flex">
              <button
                type="button"
                onClick={() => setActivePersona('patient')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  activePersona === 'patient'
                    ? 'bg-white text-[#064E3B] shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Người bệnh tra cứu
              </button>
              <button
                type="button"
                onClick={() => setActivePersona('doctor')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  activePersona === 'doctor'
                    ? 'bg-[#064E3B] text-white shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Bác sĩ chuyên khoa
              </button>
            </div>

            {messages.length > 0 && (
              <button
                type="button"
                onClick={resetWorkspace}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300/90 bg-white px-3.5 py-2 text-xs font-bold text-stone-700 shadow-sm transition hover:border-[#064E3B] hover:text-[#064E3B] sm:text-sm"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Ca khám mới</span>
              </button>
            )}
          </div>
        </div>

        {currentStage > 0 && (
          <div className="border-t border-stone-200/60 bg-white/70">
            <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-2 text-xs sm:px-6">
              <div className="flex items-center gap-2 sm:gap-4">
                <span
                  className={`inline-flex items-center gap-1.5 font-bold ${
                    currentStage === 1 ? 'text-[#064E3B]' : 'text-stone-500'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] ${
                      currentStage === 1
                        ? 'bg-[#064E3B] text-white'
                        : 'bg-emerald-100 text-emerald-900'
                    }`}
                  >
                    1
                  </span>
                  Sàng lọc Cờ đỏ & Biện chứng
                </span>
                <ChevronRight className="h-3.5 w-3.5 text-stone-400" />
                <span
                  className={`inline-flex items-center gap-1.5 font-bold ${
                    currentStage === 2 ? 'text-[#064E3B]' : 'text-stone-400'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] ${
                      currentStage === 2
                        ? 'bg-[#064E3B] text-white'
                        : 'bg-stone-200 text-stone-500'
                    }`}
                  >
                    2
                  </span>
                  Phác đồ Huyệt vị WHO & Cổ phương
                </span>
              </div>
              <span className="hidden text-[11px] font-medium text-stone-500 sm:inline">
                Atlas Giải phẫu Cơ – Xương Thật
              </span>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 pb-32 sm:px-6">
        {messages.length === 0 ? (
          <div className="space-y-8">
            <div className="relative overflow-hidden rounded-3xl border border-emerald-950/10 bg-gradient-to-br from-[#064E3B] via-[#065F46] to-[#044E3A] p-7 text-white shadow-lg sm:p-10">
              <div className="relative z-10 max-w-3xl space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold text-amber-200 backdrop-blur-sm">
                  <HeartPulse className="h-4 w-4 text-amber-300" />
                  Kiểm soát An toàn Sinh mạng: Loại trừ Cấp cứu Tây y trước khi Biện chứng YHCT
                </div>
                <h1 className="text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                  Tra cứu Biện chứng Lâm sàng & Định vị 361 Huyệt Chuẩn WHO
                </h1>
                <p className="text-[15.5px] leading-relaxed text-emerald-50/90 sm:text-base">
                  Thiết kế chuyên biệt cho <strong>Người bệnh</strong> cần hiểu rõ tình trạng bản thân một cách an toàn và <strong>Bác sĩ YHCT</strong> cần đối chiếu nhanh mốc giải phẫu cơ – xương, góc kim, tần số điện châm cùng liều lượng Cổ phương theo Quyết định 5013/QĐ-BYT.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div
                className={`rounded-3xl border p-6 transition-all ${
                  activePersona === 'patient'
                    ? 'border-emerald-800/30 bg-white shadow-md'
                    : 'border-stone-200/80 bg-white/80'
                }`}
              >
                <div className="mb-4 flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#064E3B]">
                    <UserCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-stone-900">
                      Khám & Sàng lọc theo Triệu chứng
                    </h2>
                    <p className="text-xs text-stone-500">
                      Hỏi bệnh 2 bước — Có phân biệt Cờ đỏ cấp cứu
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {PATIENT_CASES.map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => {
                        setActivePersona('patient');
                        submitClinicalQuery(item.title, false);
                      }}
                      className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-4 text-left transition hover:border-[#064E3B] hover:bg-emerald-50/30"
                    >
                      <div>
                        <p className="text-[15px] font-bold text-stone-900 group-hover:text-[#064E3B]">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs text-stone-500">{item.desc}</p>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-stone-400 transition group-hover:translate-x-0.5 group-hover:text-[#064E3B]" />
                    </button>
                  ))}
                </div>
              </div>

              <div
                className={`rounded-3xl border p-6 transition-all ${
                  activePersona === 'doctor'
                    ? 'border-emerald-800/30 bg-white shadow-md'
                    : 'border-stone-200/80 bg-white/80'
                }`}
              >
                <div className="mb-4 flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-800">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-stone-900">
                      Tra cứu Nhanh cho Bác sĩ Lâm sàng
                    </h2>
                    <p className="text-xs text-stone-500">
                      Trả thẳng Phác đồ huyệt, Thông số kim & Cổ phương
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {DOCTOR_LOOKUPS.map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => {
                        setActivePersona('doctor');
                        submitClinicalQuery(item.title, true);
                      }}
                      className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-4 text-left transition hover:border-amber-700 hover:bg-amber-50/30"
                    >
                      <div>
                        <p className="text-[15px] font-bold text-stone-900 group-hover:text-amber-950">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs text-stone-500">{item.desc}</p>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-stone-400 transition group-hover:translate-x-0.5 group-hover:text-amber-800" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {messages.map((msg) => {
              if (msg.role === 'user') {
                return (
                  <div
                    key={msg.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-900/15 bg-[#064E3B] px-5 py-3.5 text-white shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <Activity className="h-5 w-5 shrink-0 text-amber-300" />
                      <div>
                        <span className="block text-[11px] font-semibold uppercase tracking-wider text-emerald-200">
                          Yêu cầu Phân tích Lâm sàng
                        </span>
                        <p className="text-[15.5px] font-bold leading-snug">{msg.content}</p>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <article
                  key={msg.id}
                  className="rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
                >
                  {msg.incompatibilityAlert && (
                    <div className="mb-6 flex items-start gap-3.5 rounded-2xl border border-red-300 bg-red-50 p-4 text-red-950">
                      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" />
                      <p className="text-sm font-bold leading-relaxed">
                        {msg.incompatibilityAlert}
                      </p>
                    </div>
                  )}

                  <ClinicalMarkdownRenderer content={msg.content} />

                  {msg.requiresClinicalIntake &&
                    msg.quickCauses &&
                    msg.quickCauses.length > 0 && (
                      <div className="mt-7 rounded-3xl border border-emerald-900/15 bg-[#FAF8F3] p-5 sm:p-7">
                        <div className="flex items-start gap-3 border-b border-stone-200/80 pb-4">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#064E3B] text-white">
                            <ClipboardList className="h-5 w-5" />
                          </div>
                          <div>
                            <h4 className="text-lg font-extrabold text-stone-900">
                              Phiếu Biện Chứng Nguyên Nhân & Cơ Địa Cá Nhân
                            </h4>
                            <p className="text-sm text-stone-600">
                              Đánh dấu yếu tố cơ địa (nếu có) rồi chọn đúng biểu hiện thực tế của người bệnh để nhận phác đồ chính xác:
                            </p>
                          </div>
                        </div>

                        <div className="mt-5">
                          <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-stone-500">
                            1. Yếu tố cơ địa & bệnh nền cần bảo vệ (Tùy chọn):
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {SAFETY_TAGS.map((tag) => {
                              const selected = selectedSafetyTags.includes(tag);
                              return (
                                <button
                                  key={tag}
                                  type="button"
                                  onClick={() => toggleSafetyTag(tag)}
                                  className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                                    selected
                                      ? 'border-red-700 bg-red-700 text-white shadow-sm'
                                      : 'border-stone-300 bg-white text-stone-700 hover:border-[#064E3B]'
                                  }`}
                                >
                                  {selected ? `✓ ${tag}` : `+ ${tag}`}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="mt-6">
                          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-stone-500">
                            2. Chọn biểu hiện thực thể sát nhất với người bệnh:
                          </p>
                          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            {msg.quickCauses.map((cause, idx) => {
                              const isDanger =
                                cause.toLowerCase().includes('nghi cờ đỏ') ||
                                cause.toLowerCase().includes('cấp cứu');

                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  disabled={isLoading}
                                  onClick={() => submitClinicalQuery(cause, true)}
                                  className={`group flex items-start gap-3 rounded-2xl border p-4 text-left transition-all ${
                                    isDanger
                                      ? 'border-red-300 bg-red-50/70 text-red-950 hover:border-red-600 hover:bg-red-100/70'
                                      : 'border-stone-200/90 bg-white text-stone-800 hover:border-[#064E3B] hover:shadow-md'
                                  }`}
                                >
                                  <CheckCircle2
                                    className={`mt-0.5 h-5 w-5 shrink-0 ${
                                      isDanger
                                        ? 'text-red-600'
                                        : 'text-emerald-700 group-hover:scale-110 transition-transform'
                                    }`}
                                  />
                                  <span className="text-[15px] font-medium leading-snug">
                                    {cause}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="mt-5 border-t border-stone-200/80 pt-4">
                          <div className="flex flex-col gap-2.5 sm:flex-row">
                            <input
                              type="text"
                              value={customNoteByMsg[msg.id] || ''}
                              onChange={(e) =>
                                setCustomNoteByMsg((prev) => ({
                                  ...prev,
                                  [msg.id]: e.target.value,
                                }))
                              }
                              placeholder="Hoặc nhập chi tiết riêng (tuổi, ngày khởi phát, rêu lưỡi, mạch, thuốc đang dùng...)"
                              className="flex-1 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 focus:border-[#064E3B] focus:outline-none"
                            />
                            <button
                              type="button"
                              disabled={isLoading || !(customNoteByMsg[msg.id] || '').trim()}
                              onClick={() =>
                                submitClinicalQuery(
                                  `${msg.symptomTopic || ''} — Biểu hiện cụ thể: ${
                                    customNoteByMsg[msg.id]
                                  }`,
                                  true
                                )
                              }
                              className="rounded-xl bg-[#064E3B] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#047857] disabled:opacity-40"
                            >
                              Lập phác đồ riêng
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                  {msg.detectedPoints && msg.detectedPoints.length > 0 && (
                    <ImpeccableAnatomyAtlas points={msg.detectedPoints} />
                  )}

                  {(msg.needsHospitalReferral || msg.isEmergency) && (
                    <div className="mt-7 rounded-2xl border-2 border-red-300 bg-red-50/90 p-5 shadow-sm">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-3.5">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-700 text-white">
                            <Hospital className="h-5 w-5" />
                          </div>
                          <div>
                            <h4 className="text-base font-extrabold text-red-950">
                              Cảnh Báo An Toàn Y Khoa — Cần Khám Chuyên Khoa Trực Tiếp
                            </h4>
                            <p className="mt-1 text-sm leading-relaxed text-red-900">
                              Biểu hiện này cần được bác sĩ kiểm tra lâm sàng và cận lâm sàng tại Bệnh viện để loại trừ biến chứng nguy hiểm trước khi áp dụng YHCT.
                            </p>
                          </div>
                        </div>

                        <a
                          href="https://www.google.com/maps/search/B%E1%BB%87nh+vi%E1%BB%87n+%C4%91a+khoa+c%E1%BA%A5p+c%E1%BB%A9u+g%E1%BA%A7n+nh%E1%BA%A5t"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-red-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-red-800"
                        >
                          <span>🏥 Tìm Bệnh Viện Gần Nhất</span>
                        </a>
                      </div>
                    </div>
                  )}

                  {msg.citations && msg.citations.length > 0 && (
                    <div className="mt-7 border-t border-stone-200/80 pt-5">
                      <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-500">
                        <BookOpen className="h-4 w-4 text-[#064E3B]" />
                        <span>Căn cứ Y văn Chính thống Đối chiếu</span>
                      </div>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        {msg.citations.map((cit) => (
                          <div
                            key={cit.id}
                            className="rounded-xl border border-stone-200/80 bg-[#FAF9F6] p-3 text-xs"
                          >
                            <p className="font-bold text-stone-900 line-clamp-1">
                              [{cit.id}] {cit.documentTitle}
                            </p>
                            <p className="mt-1 line-clamp-2 text-stone-500">{cit.chunkText}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}

            {isLoading && (
              <div className="flex items-center gap-3.5 rounded-2xl border border-emerald-900/15 bg-white px-6 py-5 shadow-sm">
                <Loader2 className="h-5 w-5 animate-spin text-[#064E3B]" />
                <div>
                  <p className="text-sm font-bold text-stone-900">
                    Hội đồng Lâm sàng MERIDIAN AI đang phân tích...
                  </p>
                  <p className="text-xs text-stone-500">
                    Đang đối chiếu 361 huyệt chuẩn WHO, Quyết định 5013/QĐ-BYT & Dược điển Việt Nam V
                  </p>
                </div>
              </div>
            )}

            <div ref={endOfStreamRef} />
          </div>
        )}
      </main>

      <div className="fixed inset-x-0 bottom-0 z-30 bg-gradient-to-t from-[#F8F7F4] via-[#F8F7F4]/95 to-transparent pt-4 pb-4">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitClinicalQuery(input, activePersona === 'doctor');
            }}
            className="flex items-center gap-2.5 rounded-2xl border border-stone-300/90 bg-white/95 p-2 shadow-lg backdrop-blur-xl focus-within:border-[#064E3B] focus-within:ring-2 focus-within:ring-[#064E3B]/15"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
              placeholder={
                activePersona === 'doctor'
                  ? 'Chế độ Bác sĩ: Nhập thẳng thể bệnh, mã huyệt WHO hoặc tên bài thuốc cổ phương...'
                  : 'Nhập triệu chứng của người bệnh (VD: Liệt mặt sau đi mưa, đau lưng lan xuống chân)...'
              }
              className="flex-1 bg-transparent px-3.5 py-2.5 text-[16px] text-stone-900 placeholder:text-stone-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#064E3B] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#047857] disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
              <span>{activePersona === 'doctor' ? 'Tra cứu ngay' : 'Khám & Phân tích'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}