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
  ShieldAlert,
  Hospital,
  MapPin,
  Sparkles,
  UserCheck,
  ChevronRight,
  Loader2,
  Eye,
} from 'lucide-react';

interface Citation {
  id: string;
  documentTitle: string;
  chunkText: string;
  pageNumber: number;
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

interface AcupointVisual {
  code: string;
  viName: string;
  region: 'head_face' | 'neck_shoulder' | 'chest_abdomen' | 'back_lumbar' | 'upper_limb' | 'lower_limb';
  regionLabel: string;
  imageCandidates: string[];
  x: number; // Tọa độ % ngang trên khung giải phẫu vùng
  y: number; // Tọa độ % dọc trên khung giải phẫu vùng
  anatomicalNote: string;
}

// BẢNG ÁNH XẠ GIẢI PHẪU ĐỊNH KHU CHUẨN WHO (CHỈ HIỂN THỊ ĐÚNG HUYỆT TRONG PHÁC ĐỒ)
const WHO_ACUPOINT_VISUAL_DB: Record<string, Omit<AcupointVisual, 'code'>> = {
  GB14: {
    viName: 'Dương Bạch',
    region: 'head_face',
    regionLabel: 'Vùng Đầu – Mặt (Chính diện)',
    imageCandidates: ['/anatomy/head-front.png', '/anatomy/face.png', '/anatomy/head.png'],
    x: 38,
    y: 28,
    anatomicalNote: 'Thẳng trên đồng tử, cách lông mày 1 thốn',
  },
  BL1: {
    viName: 'Tình Minh',
    region: 'head_face',
    regionLabel: 'Vùng Đầu – Mặt (Chính diện)',
    imageCandidates: ['/anatomy/head-front.png', '/anatomy/face.png', '/anatomy/head.png'],
    x: 45,
    y: 36,
    anatomicalNote: 'Chỗ lõm sát trên khóe mắt trong 0.1 thốn',
  },
  BL2: {
    viName: 'Toản Trúc',
    region: 'head_face',
    regionLabel: 'Vùng Đầu – Mặt (Chính diện)',
    imageCandidates: ['/anatomy/head-front.png', '/anatomy/face.png', '/anatomy/head.png'],
    x: 44,
    y: 32,
    anatomicalNote: 'Chỗ lõm đầu trong cung lông mày',
  },
  LI20: {
    viName: 'Nghinh Hương',
    region: 'head_face',
    regionLabel: 'Vùng Đầu – Mặt (Chính diện)',
    imageCandidates: ['/anatomy/head-front.png', '/anatomy/face.png', '/anatomy/head.png'],
    x: 44,
    y: 52,
    anatomicalNote: 'Rãnh mũi - má, ngang điểm giữa bờ ngoài cánh mũi',
  },
  ST4: {
    viName: 'Địa Thương',
    region: 'head_face',
    regionLabel: 'Vùng Đầu – Mặt (Chính diện)',
    imageCandidates: ['/anatomy/head-front.png', '/anatomy/face.png', '/anatomy/head.png'],
    x: 41,
    y: 63,
    anatomicalNote: 'Cách khóe miệng 0.4 thốn về phía ngoài',
  },
  ST6: {
    viName: 'Giáp Xa',
    region: 'head_face',
    regionLabel: 'Vùng Đầu – Mặt (Chính diện)',
    imageCandidates: ['/anatomy/head-front.png', '/anatomy/face.png', '/anatomy/head.png'],
    x: 32,
    y: 62,
    anatomicalNote: 'Trước - trên góc hàm dưới 1 khoát ngón tay (cơ cắn)',
  },
  GV20: {
    viName: 'Bách Hội',
    region: 'head_face',
    regionLabel: 'Vùng Đầu – Mặt (Chính diện)',
    imageCandidates: ['/anatomy/head-front.png', '/anatomy/face.png', '/anatomy/head.png'],
    x: 50,
    y: 10,
    anatomicalNote: 'Chính giữa đỉnh đầu, giao đường nối hai đỉnh vành tai',
  },
  GV26: {
    viName: 'Nhân Trung',
    region: 'head_face',
    regionLabel: 'Vùng Đầu – Mặt (Chính diện)',
    imageCandidates: ['/anatomy/head-front.png', '/anatomy/face.png', '/anatomy/head.png'],
    x: 50,
    y: 57,
    anatomicalNote: 'Rãnh nhân trung, điểm nối 1/3 trên và 2/3 dưới',
  },
  TE17: {
    viName: 'Ế Phong',
    region: 'neck_shoulder',
    regionLabel: 'Vùng Cổ – Gáy – Vai',
    imageCandidates: ['/anatomy/neck-back.png', '/anatomy/neck.png', '/anatomy/back.png'],
    x: 36,
    y: 26,
    anatomicalNote: 'Sau dái tai, chỗ lõm giữa góc hàm dưới và mỏm chũm',
  },
  GB20: {
    viName: 'Phong Trì',
    region: 'neck_shoulder',
    regionLabel: 'Vùng Cổ – Gáy – Vai',
    imageCandidates: ['/anatomy/neck-back.png', '/anatomy/neck.png', '/anatomy/back.png'],
    x: 42,
    y: 30,
    anatomicalNote: 'Dưới xương chẩm, hõm giữa cơ ức đòn chũm và cơ thang',
  },
  GB21: {
    viName: 'Kiên Tỉnh',
    region: 'neck_shoulder',
    regionLabel: 'Vùng Cổ – Gáy – Vai',
    imageCandidates: ['/anatomy/neck-back.png', '/anatomy/neck.png', '/anatomy/back.png'],
    x: 30,
    y: 48,
    anatomicalNote: 'Trung điểm đường nối Đại Chùy (GV14) và mỏm cùng vai',
  },
  GV14: {
    viName: 'Đại Chùy',
    region: 'neck_shoulder',
    regionLabel: 'Vùng Cổ – Gáy – Vai',
    imageCandidates: ['/anatomy/neck-back.png', '/anatomy/neck.png', '/anatomy/back.png'],
    x: 50,
    y: 46,
    anatomicalNote: 'Chỗ lõm dưới mỏm gai đốt sống cổ C7',
  },
  CV17: {
    viName: 'Đản Trung',
    region: 'chest_abdomen',
    regionLabel: 'Vùng Ngực – Bụng Trước',
    imageCandidates: ['/anatomy/torso-front.png', '/anatomy/chest.png', '/anatomy/body-front.png'],
    x: 50,
    y: 34,
    anatomicalNote: 'Chính giữa xương ức, ngang khoang liên sườn IV',
  },
  CV12: {
    viName: 'Trung Quản',
    region: 'chest_abdomen',
    regionLabel: 'Vùng Ngực – Bụng Trước',
    imageCandidates: ['/anatomy/torso-front.png', '/anatomy/chest.png', '/anatomy/body-front.png'],
    x: 50,
    y: 52,
    anatomicalNote: 'Đường giữa bụng, trên rốn 4 thốn',
  },
  ST25: {
    viName: 'Thiên Khu',
    region: 'chest_abdomen',
    regionLabel: 'Vùng Ngực – Bụng Trước',
    imageCandidates: ['/anatomy/torso-front.png', '/anatomy/chest.png', '/anatomy/body-front.png'],
    x: 42,
    y: 64,
    anatomicalNote: 'Ngang rốn đo ra ngoài 2 thốn',
  },
  CV6: {
    viName: 'Khí Hải',
    region: 'chest_abdomen',
    regionLabel: 'Vùng Ngực – Bụng Trước',
    imageCandidates: ['/anatomy/torso-front.png', '/anatomy/chest.png', '/anatomy/body-front.png'],
    x: 50,
    y: 70,
    anatomicalNote: 'Đường giữa bụng, dưới rốn 1.5 thốn',
  },
  CV4: {
    viName: 'Quan Nguyên',
    region: 'chest_abdomen',
    regionLabel: 'Vùng Ngực – Bụng Trước',
    imageCandidates: ['/anatomy/torso-front.png', '/anatomy/chest.png', '/anatomy/body-front.png'],
    x: 50,
    y: 76,
    anatomicalNote: 'Đường giữa bụng, dưới rốn 3 thốn',
  },
  BL23: {
    viName: 'Thận Du',
    region: 'back_lumbar',
    regionLabel: 'Vùng Lưng – Thắt Lưng',
    imageCandidates: ['/anatomy/back-lumbar.png', '/anatomy/back.png', '/anatomy/body-back.png'],
    x: 43,
    y: 56,
    anatomicalNote: 'Dưới mỏm gai đốt sống L2 đo ngang ra 1.5 thốn',
  },
  BL25: {
    viName: 'Đại Trường Du',
    region: 'back_lumbar',
    regionLabel: 'Vùng Lưng – Thắt Lưng',
    imageCandidates: ['/anatomy/back-lumbar.png', '/anatomy/back.png', '/anatomy/body-back.png'],
    x: 43,
    y: 66,
    anatomicalNote: 'Dưới mỏm gai đốt sống L4 (ngang mào chậu) ra 1.5 thốn',
  },
  LI4: {
    viName: 'Hợp Cốc',
    region: 'upper_limb',
    regionLabel: 'Vùng Chi Trên (Cánh tay – Bàn tay)',
    imageCandidates: ['/anatomy/arm-hand.png', '/anatomy/hand.png', '/anatomy/arm.png'],
    x: 62,
    y: 78,
    anatomicalNote: 'Mu bàn tay, giữa xương bàn ngón I và II',
  },
  LI11: {
    viName: 'Khúc Trì',
    region: 'upper_limb',
    regionLabel: 'Vùng Chi Trên (Cánh tay – Bàn tay)',
    imageCandidates: ['/anatomy/arm-hand.png', '/anatomy/hand.png', '/anatomy/arm.png'],
    x: 42,
    y: 38,
    anatomicalNote: 'Đầu ngoài nếp gấp khuỷu tay khi co khuỷu 90 độ',
  },
  PC6: {
    viName: 'Nội Quan',
    region: 'upper_limb',
    regionLabel: 'Vùng Chi Trên (Cánh tay – Bàn tay)',
    imageCandidates: ['/anatomy/arm-hand.png', '/anatomy/hand.png', '/anatomy/arm.png'],
    x: 50,
    y: 64,
    anatomicalNote: 'Mặt trước cẳng tay, trên nếp cổ tay 2 thốn giữa 2 gân cơ',
  },
  TE5: {
    viName: 'Ngoại Quan',
    region: 'upper_limb',
    regionLabel: 'Vùng Chi Trên (Cánh tay – Bàn tay)',
    imageCandidates: ['/anatomy/arm-hand.png', '/anatomy/hand.png', '/anatomy/arm.png'],
    x: 54,
    y: 64,
    anatomicalNote: 'Mặt sau cẳng tay, trên nếp cổ tay mu tay 2 thốn',
  },
  HT7: {
    viName: 'Thần Môn',
    region: 'upper_limb',
    regionLabel: 'Vùng Chi Trên (Cánh tay – Bàn tay)',
    imageCandidates: ['/anatomy/arm-hand.png', '/anatomy/hand.png', '/anatomy/arm.png'],
    x: 46,
    y: 72,
    anatomicalNote: 'Nếp gấp cổ tay phía trụ, bờ quay gân gấp cổ tay trụ',
  },
  ST36: {
    viName: 'Túc Tam Lý',
    region: 'lower_limb',
    regionLabel: 'Vùng Chi Dưới (Cẳng chân – Bàn chân)',
    imageCandidates: ['/anatomy/leg-foot.png', '/anatomy/leg.png', '/anatomy/foot.png'],
    x: 44,
    y: 36,
    anatomicalNote: 'Dưới Độc Tỵ 3 thốn, cách mào chày 1 khoát ngón tay ngoài',
  },
  ST40: {
    viName: 'Phong Long',
    region: 'lower_limb',
    regionLabel: 'Vùng Chi Dưới (Cẳng chân – Bàn chân)',
    imageCandidates: ['/anatomy/leg-foot.png', '/anatomy/leg.png', '/anatomy/foot.png'],
    x: 41,
    y: 50,
    anatomicalNote: 'Trung điểm Độc Tỵ - mắt cá ngoài, cách mào chày 2 khoát',
  },
  GB34: {
    viName: 'Dương Lăng Tuyền',
    region: 'lower_limb',
    regionLabel: 'Vùng Chi Dưới (Cẳng chân – Bàn chân)',
    imageCandidates: ['/anatomy/leg-foot.png', '/anatomy/leg.png', '/anatomy/foot.png'],
    x: 38,
    y: 34,
    anatomicalNote: 'Chỗ lõm ngay phía trước - dưới chỏm xương mác',
  },
  SP6: {
    viName: 'Tam Âm Giao',
    region: 'lower_limb',
    regionLabel: 'Vùng Chi Dưới (Cẳng chân – Bàn chân)',
    imageCandidates: ['/anatomy/leg-foot.png', '/anatomy/leg.png', '/anatomy/foot.png'],
    x: 56,
    y: 66,
    anatomicalNote: 'Trên đỉnh mắt cá chân trong 3 thốn, sát bờ sau xương chày',
  },
  BL40: {
    viName: 'Ủy Trung',
    region: 'lower_limb',
    regionLabel: 'Vùng Chi Dưới (Cẳng chân – Bàn chân)',
    imageCandidates: ['/anatomy/leg-foot.png', '/anatomy/leg.png', '/anatomy/foot.png'],
    x: 50,
    y: 24,
    anatomicalNote: 'Chính giữa nếp gấp khoeo chân',
  },
  BL60: {
    viName: 'Côn Lôn',
    region: 'lower_limb',
    regionLabel: 'Vùng Chi Dưới (Cẳng chân – Bàn chân)',
    imageCandidates: ['/anatomy/leg-foot.png', '/anatomy/leg.png', '/anatomy/foot.png'],
    x: 39,
    y: 78,
    anatomicalNote: 'Chỗ lõm giữa đỉnh mắt cá chân ngoài và gân gót Achilles',
  },
  KI3: {
    viName: 'Thái Khê',
    region: 'lower_limb',
    regionLabel: 'Vùng Chi Dưới (Cẳng chân – Bàn chân)',
    imageCandidates: ['/anatomy/leg-foot.png', '/anatomy/leg.png', '/anatomy/foot.png'],
    x: 58,
    y: 78,
    anatomicalNote: 'Chỗ lõm giữa đỉnh mắt cá chân trong và gân gót Achilles',
  },
  LR3: {
    viName: 'Thái Xung',
    region: 'lower_limb',
    regionLabel: 'Vùng Chi Dưới (Cẳng chân – Bàn chân)',
    imageCandidates: ['/anatomy/leg-foot.png', '/anatomy/leg.png', '/anatomy/foot.png'],
    x: 52,
    y: 88,
    anatomicalNote: 'Mu bàn chân, chỗ lõm trước góc xương bàn chân I và II',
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

// Bộ vẽ hình bóng giải phẫu y khoa sạch sẽ làm nền dự phòng nếu thư mục public/anatomy chưa có đủ file ảnh từng vùng
function RegionSilhouetteSVG({ region }: { region: AcupointVisual['region'] }) {
  return (
    <svg viewBox="0 0 200 240" className="h-full w-full text-stone-300" fill="none">
      {region === 'head_face' && (
        <>
          <ellipse cx="100" cy="105" rx="56" ry="72" fill="#F5EFE6" stroke="#C8BBAE" strokeWidth="2.5" />
          <path d="M72 75 Q82 70 92 75 M108 75 Q118 70 128 75" stroke="#8C7A6B" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="82" cy="86" rx="8" ry="4.5" stroke="#8C7A6B" strokeWidth="1.8" />
          <ellipse cx="118" cy="86" rx="8" ry="4.5" stroke="#8C7A6B" strokeWidth="1.8" />
          <path d="M100 86 L100 118 M92 122 Q100 127 108 122" stroke="#8C7A6B" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M84 144 Q100 152 116 144" stroke="#8C7A6B" strokeWidth="2" strokeLinecap="round" />
          <path d="M76 172 L76 215 M124 172 L124 215" stroke="#C8BBAE" strokeWidth="2.5" />
        </>
      )}
      {region === 'neck_shoulder' && (
        <>
          <circle cx="100" cy="52" r="34" fill="#F5EFE6" stroke="#C8BBAE" strokeWidth="2.5" />
          <path d="M82 82 L82 108 L28 132 L28 190 L172 190 L172 132 L118 108 L118 82" fill="#F5EFE6" stroke="#C8BBAE" strokeWidth="2.5" />
          <line x1="100" y1="84" x2="100" y2="190" stroke="#B5A495" strokeDasharray="4 3" strokeWidth="1.8" />
        </>
      )}
      {(region === 'chest_abdomen' || region === 'back_lumbar') && (
        <>
          <path d="M52 28 L148 28 L162 85 L146 215 L54 215 L38 85 Z" fill="#F5EFE6" stroke="#C8BBAE" strokeWidth="2.5" />
          <line x1="100" y1="28" x2="100" y2="215" stroke="#B5A495" strokeDasharray="4 3" strokeWidth="1.8" />
          <circle cx="100" cy="148" r="3.5" fill="#9C8B7A" />
        </>
      )}
      {region === 'upper_limb' && (
        <>
          <path d="M72 18 L112 18 L118 98 L115 162 L134 185 L118 224 L76 224 L68 162 L66 98 Z" fill="#F5EFE6" stroke="#C8BBAE" strokeWidth="2.5" />
          <line x1="68" y1="162" x2="115" y2="162" stroke="#B5A495" strokeDasharray="3 3" strokeWidth="1.5" />
        </>
      )}
      {region === 'lower_limb' && (
        <>
          <path d="M68 16 L124 16 L118 102 L112 182 L136 214 L72 218 L74 182 L70 102 Z" fill="#F5EFE6" stroke="#C8BBAE" strokeWidth="2.5" />
          <circle cx="95" cy="64" r="11" stroke="#B5A495" strokeWidth="1.5" />
        </>
      )}
    </svg>
  );
}

function TargetedAcupointMap({ points }: { points: AcupointVisual[] }) {
  const [selectedPoint, setSelectedPoint] = useState<AcupointVisual>(points[0]);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (points.length > 0) {
      setSelectedPoint(points[0]);
    }
  }, [points]);

  if (!points || points.length === 0) return null;

  const activeRegion = selectedPoint.region;
  const sameRegionPoints = points.filter((p) => p.region === activeRegion);
  const candidateSrc = selectedPoint.imageCandidates.find((src) => !failedImages[src]);

  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-emerald-900/15 bg-[#FBF9F5] shadow-sm">
      <div className="border-b border-stone-200 bg-emerald-950 px-5 py-3.5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-amber-300" />
            <h4 className="text-base font-semibold tracking-wide">
              Định Vị Giải Phẫu Đích Danh Chuẩn WHO ({points.length} huyệt đặc hiệu của ca bệnh)
            </h4>
          </div>
          <span className="rounded-full bg-emerald-800/80 px-3 py-1 text-xs font-medium text-emerald-100">
            Chỉ hiển thị đúng huyệt trong phác đồ
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 p-5 lg:grid-cols-12">
        {/* Danh sách nút bấm chọn từng huyệt đặc hiệu */}
        <div className="space-y-2.5 lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Bấm vào từng huyệt để soi mốc giải phẫu:
          </p>
          <div className="space-y-2">
            {points.map((pt) => {
              const isSelected = pt.code === selectedPoint.code;
              return (
                <button
                  key={pt.code}
                  type="button"
                  onClick={() => setSelectedPoint(pt)}
                  className={`w-full rounded-xl border p-3.5 text-left transition ${
                    isSelected
                      ? 'border-emerald-700 bg-emerald-50/90 shadow-sm'
                      : 'border-stone-200 bg-white hover:border-emerald-400 hover:bg-stone-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-base font-bold text-stone-900">
                      {pt.viName}{' '}
                      <span className="ml-1 rounded-md bg-emerald-900 px-2 py-0.5 text-xs font-semibold text-white">
                        {pt.code}
                      </span>
                    </span>
                    <ChevronRight
                      className={`h-4 w-4 transition ${
                        isSelected ? 'translate-x-0.5 text-emerald-800' : 'text-stone-400'
                      }`}
                    />
                  </div>
                  <p className="mt-1 text-sm text-stone-600">{pt.anatomicalNote}</p>
                  <p className="mt-1 text-xs font-medium text-emerald-800">{pt.regionLabel}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Khung hình giải phẫu khu trú chỉ hiện các điểm huyệt thuộc vùng đang chọn */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-stone-200 bg-white p-4 lg:col-span-7">
          <div className="mb-2 flex w-full items-center justify-between border-b border-stone-100 pb-2">
            <span className="flex items-center gap-1.5 text-sm font-bold text-emerald-950">
              <Eye className="h-4 w-4 text-emerald-700" />
              {selectedPoint.regionLabel}
            </span>
            <span className="text-xs text-stone-500">
              Đang chọn: <strong>{selectedPoint.viName} ({selectedPoint.code})</strong>
            </span>
          </div>

          <div className="relative flex h-72 w-64 items-center justify-center overflow-hidden rounded-xl bg-[#FAF7F2]">
            {candidateSrc ? (
              <img
                src={candidateSrc}
                alt={selectedPoint.regionLabel}
                className="h-full w-full object-contain"
                onError={() =>
                  setFailedImages((prev) => ({
                    ...prev,
                    [candidateSrc]: true,
                  }))
                }
              />
            ) : (
              <RegionSilhouetteSVG region={activeRegion} />
            )}

            {sameRegionPoints.map((pt) => {
              const active = pt.code === selectedPoint.code;
              return (
                <button
                  key={pt.code}
                  type="button"
                  onClick={() => setSelectedPoint(pt)}
                  style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                  title={`${pt.viName} (${pt.code}): ${pt.anatomicalNote}`}
                  className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
                >
                  {active && (
                    <span className="absolute -inset-2 animate-ping rounded-full bg-red-500/60" />
                  )}
                  <span
                    className={`relative flex items-center justify-center rounded-full border-2 border-white font-bold text-white shadow-md transition ${
                      active
                        ? 'h-6 w-6 scale-110 bg-red-600 text-[10px]'
                        : 'h-4 w-4 bg-emerald-700 text-[8px] opacity-85 hover:scale-110'
                    }`}
                  >
                    •
                  </span>
                  <span
                    className={`pointer-events-none absolute left-6 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold shadow ${
                      active
                        ? 'bg-red-700 text-white'
                        : 'bg-stone-800/90 text-white opacity-0 group-hover:opacity-100'
                    }`}
                  >
                    {pt.viName} ({pt.code})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 w-full rounded-xl bg-amber-50/90 px-4 py-2.5 text-sm text-amber-950 border border-amber-200/80">
            <strong>Mốc chuẩn WHO ({selectedPoint.code}):</strong> {selectedPoint.anatomicalNote}.
          </div>
        </div>
      </div>
    </div>
  );
}

// Bộ hiển thị Markdown y khoa chữ lớn, rõ ràng, tách biệt từng phần không cần thư viện ngoài
function FormattedMedicalContent({ content }: { content: string }) {
  const lines = content.split('\n');

  const renderInlineBold = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={idx} className="font-bold text-stone-900">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  return (
    <div className="space-y-3 text-[16px] leading-relaxed text-stone-800">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;

        if (line === '---') {
          return <hr key={idx} className="my-4 border-stone-200" />;
        }

        if (line.startsWith('### ')) {
          return (
            <h3
              key={idx}
              className="mt-5 rounded-xl border-l-4 border-emerald-800 bg-emerald-50/70 px-4 py-2.5 text-lg font-bold text-emerald-950"
            >
              {line.replace(/^###\s+/, '')}
            </h3>
          );
        }

        if (line.startsWith('## ')) {
          return (
            <h2 key={idx} className="mt-5 text-xl font-bold text-emerald-950">
              {line.replace(/^##\s+/, '')}
            </h2>
          );
        }

        if (line.startsWith('*') && line.endsWith('*') && !line.startsWith('**')) {
          return (
            <p key={idx} className="rounded-xl bg-stone-100 p-3.5 text-sm italic text-stone-600">
              {line.replace(/^\*|\*$/g, '')}
            </p>
          );
        }

        if (/^[-•+]\s+/.test(line)) {
          const itemText = line.replace(/^[-•+]\s+/, '');
          const isRedFlag =
            itemText.includes('🚨') ||
            itemText.includes('⚠️') ||
            itemText.toLowerCase().includes('chống chỉ định') ||
            itemText.toLowerCase().includes('cờ đỏ');

          return (
            <div
              key={idx}
              className={`flex items-start gap-2.5 rounded-lg px-2 py-1 ${
                isRedFlag ? 'bg-red-50/80 border border-red-200/70 p-3 text-red-950' : ''
              }`}
            >
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-700" />
              <div className="flex-1">{renderInlineBold(itemText)}</div>
            </div>
          );
        }

        if (/^\d+\.\s+/.test(line)) {
          return (
            <div key={idx} className="ml-1 font-medium text-stone-800">
              {renderInlineBold(line)}
            </div>
          );
        }

        return <p key={idx}>{renderInlineBold(line)}</p>;
      })}
    </div>
  );
}

const PATIENT_QUICK_TOPICS = [
  'Liệt dây thần kinh VII ngoại biên',
  'Đau cổ vai gáy lan xuống tay',
  'Đau thắt lưng cấp sau mang vác',
  'Mất ngủ kéo dài hay hồi hộp',
];

const DOCTOR_QUICK_LOOKUPS = [
  'Phác đồ điện châm Liệt VII thể phong hàn',
  'Đau thần kinh tọa thể huyết ứ kinh lạc',
  'Vị trí huyệt Phong Trì GB20 và Dương Bạch GB14',
  'Kiểm tra Thập bát phản & Thập cửu úy',
];

export default function MeridianClinicalChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedContraindications, setSelectedContraindications] = useState<string[]>([]);
  const [customPatientDetail, setCustomPatientDetail] = useState<Record<string, string>>({});
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const toggleContraindication = (tag: string) => {
    setSelectedContraindications((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const sendClinicalQuery = async (rawMessage: string, skipIntake = false) => {
    const trimmed = rawMessage.trim();
    if (!trimmed || isLoading) return;

    const safetyContext =
      skipIntake && selectedContraindications.length > 0
        ? ` [Lưu ý cơ địa/bệnh nền bắt buộc kiểm soát chống chỉ định: ${selectedContraindications.join(', ')}]`
        : '';

    const finalQuery = `${trimmed}${safetyContext}`;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: finalQuery,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: finalQuery,
          skipIntake,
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

      const answerText = String(data.answer || '');
      const detectedPoints = data.requiresClinicalIntake
        ? []
        : extractDetectedAcupoints(answerText);

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: answerText,
        requiresClinicalIntake: Boolean(data.requiresClinicalIntake),
        symptomTopic: data.symptomTopic,
        quickCauses: Array.isArray(data.quickCauses) ? data.quickCauses : [],
        needsHospitalReferral: Boolean(data.needsHospitalReferral),
        isEmergency: Boolean(data.isEmergency),
        citations: Array.isArray(data.citations) ? data.citations : [],
        incompatibilityAlert: data.incompatibilityAlert || null,
        detectedPoints,
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `neterr-${Date.now()}`,
          role: 'assistant',
          content:
            '⚠️ **Gián đoạn kết nối mạng:** Vui lòng kiểm tra đường truyền Internet hoặc đến cơ sở y tế gần nhất nếu đang có triệu chứng cấp tính.',
          needsHospitalReferral: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetSession = () => {
    setMessages([]);
    setInput('');
    setSelectedContraindications([]);
    setCustomPatientDetail({});
  };

  return (
    <div className="min-h-screen bg-[#F6F3EC] text-stone-900 flex flex-col">
      {/* Thanh tiêu đề chuẩn Lâm sàng WHO & Bộ Y tế */}
      <header className="sticky top-0 z-20 border-b border-stone-200/90 bg-[#FBF9F5]/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-900 text-white shadow-sm">
              <Stethoscope className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-emerald-950 sm:text-xl">
                  MERIDIAN AI
                </h1>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-900 border border-emerald-300/60">
                  Chuẩn WHO & QĐ 5013/BYT
                </span>
              </div>
              <p className="text-xs text-stone-600 sm:text-sm">
                Hệ thống Hỗ trợ Chẩn đoán Biện chứng YHCT & Tra cứu Huyệt vị Giải phẫu Chính thống
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetSession}
            className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 shadow-sm transition hover:border-emerald-700 hover:text-emerald-900"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Khám ca mới</span>
          </button>
        </div>
      </header>

      {/* Khu vực nội dung chính */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6">
        {messages.length === 0 ? (
          <div className="space-y-6 rounded-3xl border border-stone-200/90 bg-[#FCFBF8] p-6 shadow-sm sm:p-8">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-amber-100/80 px-3.5 py-1 text-xs font-semibold text-amber-950">
                <ShieldAlert className="h-4 w-4 text-amber-800" />
                An toàn Y khoa Đa tầng: Phân biệt Cờ đỏ Tây y trước — Lập phác đồ Đông y sau
              </div>
              <h2 className="text-2xl font-bold text-emerald-950 sm:text-3xl">
                Tra cứu Lâm sàng Chính xác cho Người bệnh & Bác sĩ YHCT
              </h2>
              <p className="text-base text-stone-600 leading-relaxed">
                Nhập triệu chứng thực tế để hệ thống sàng lọc nguy cơ cấp cứu, phân loại đúng thể bệnh cá nhân hoặc gõ trực tiếp tên huyệt / cổ phương để tra cứu nhanh thông số giải phẫu chuẩn WHO.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* Cột dành cho Người bệnh */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center gap-2 text-emerald-950">
                  <UserCheck className="h-5 w-5 text-emerald-700" />
                  <h3 className="text-base font-bold">Dành cho Người bệnh (Khám theo từng bước)</h3>
                </div>
                <div className="space-y-2">
                  {PATIENT_QUICK_TOPICS.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => sendClinicalQuery(topic, false)}
                      className="flex w-full items-center justify-between rounded-xl border border-stone-200/90 bg-[#FAF8F4] px-4 py-3 text-left text-[15px] font-medium text-stone-800 transition hover:border-emerald-700 hover:bg-emerald-50/50"
                    >
                      <span>{topic}</span>
                      <ChevronRight className="h-4 w-4 text-stone-400" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Cột dành cho Bác sĩ chuyên khoa */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center gap-2 text-emerald-950">
                  <Sparkles className="h-5 w-5 text-amber-700" />
                  <h3 className="text-base font-bold">Dành cho Bác sĩ / Y sĩ (Tra cứu trực tiếp)</h3>
                </div>
                <div className="space-y-2">
                  {DOCTOR_QUICK_LOOKUPS.map((lookup) => (
                    <button
                      key={lookup}
                      type="button"
                      onClick={() => sendClinicalQuery(lookup, true)}
                      className="flex w-full items-center justify-between rounded-xl border border-stone-200/90 bg-[#FAF8F4] px-4 py-3 text-left text-[15px] font-medium text-stone-800 transition hover:border-emerald-700 hover:bg-emerald-50/50"
                    >
                      <span>{lookup}</span>
                      <ChevronRight className="h-4 w-4 text-stone-400" />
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
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-3xl rounded-2xl rounded-tr-sm bg-emerald-900 px-5 py-3.5 text-[16px] font-medium text-white shadow-sm">
                      {msg.content}
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={msg.id}
                  className="rounded-3xl border border-stone-200/90 bg-white p-5 shadow-sm sm:p-7"
                >
                  {/* Cảnh báo tương phản dược liệu Thập bát phản / Thập cửu úy nếu có */}
                  {msg.incompatibilityAlert && (
                    <div className="mb-5 flex items-start gap-3 rounded-2xl border border-red-300 bg-red-50 p-4 text-red-950">
                      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" />
                      <div className="text-sm font-semibold leading-relaxed">
                        {msg.incompatibilityAlert}
                      </div>
                    </div>
                  )}

                  {/* Nội dung phân tích lâm sàng chuẩn y khoa */}
                  <FormattedMedicalContent content={msg.content} />

                  {/* BƯỚC 1: Phiếu Biện Chứng Nguyên Nhân & Cơ Địa Cá Nhân */}
                  {msg.requiresClinicalIntake && msg.quickCauses && msg.quickCauses.length > 0 && (
                    <div className="mt-6 rounded-2xl border border-emerald-900/20 bg-[#F9F6EE] p-5 sm:p-6">
                      <div className="flex items-start gap-3 border-b border-stone-200/90 pb-4">
                        <ClipboardList className="mt-0.5 h-6 w-6 shrink-0 text-emerald-900" />
                        <div>
                          <h4 className="text-lg font-bold text-emerald-950">
                            Phiếu Biện Chứng Nguyên Nhân & Cơ Địa Cá Nhân
                          </h4>
                          <p className="text-sm text-stone-600">
                            Mỗi người bệnh có nguyên nhân và cơ địa khác nhau — vui lòng đánh dấu bệnh nền (nếu có) rồi bấm chọn biểu hiện đúng nhất bên dưới:
                          </p>
                        </div>
                      </div>

                      {/* Bộ lọc khóa an toàn chống chỉ định trước khi xuất phác đồ */}
                      <div className="mt-4">
                        <p className="mb-2 text-sm font-bold text-stone-800">
                          1. Đánh dấu yếu tố cơ địa / bệnh nền cần bảo vệ an toàn (nếu có):
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {[
                            'Phụ nữ đang mang thai',
                            'Tăng huyết áp / Tim mạch',
                            'Đau dạ dày - tá tràng',
                            'Đeo máy tạo nhịp tim',
                            'Đái tháo đường',
                            'Người cao tuổi suy nhược',
                          ].map((tag) => {
                            const active = selectedContraindications.includes(tag);
                            return (
                              <button
                                key={tag}
                                type="button"
                                onClick={() => toggleContraindication(tag)}
                                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                                  active
                                    ? 'border-red-700 bg-red-700 text-white shadow-sm'
                                    : 'border-stone-300 bg-white text-stone-700 hover:border-emerald-700'
                                }`}
                              >
                                {active ? `✓ ${tag}` : `+ ${tag}`}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Các phương án nguyên nhân kèm triệu chứng thực thể rõ ràng */}
                      <div className="mt-5">
                        <p className="mb-3 text-sm font-bold text-stone-800">
                          2. Chọn hoàn cảnh khởi phát & biểu hiện thực tế sát với người bệnh nhất:
                        </p>
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          {msg.quickCauses.map((cause, cIdx) => {
                            const isRedFlagOption =
                              cause.toLowerCase().includes('nghi cờ đỏ') ||
                              cause.toLowerCase().includes('cấp cứu');

                            return (
                              <button
                                key={cIdx}
                                type="button"
                                disabled={isLoading}
                                onClick={() => sendClinicalQuery(cause, true)}
                                className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                                  isRedFlagOption
                                    ? 'border-red-300 bg-red-50/70 text-red-950 hover:border-red-600 hover:bg-red-100/70'
                                    : 'border-stone-200/90 bg-white text-stone-800 hover:border-emerald-700 hover:bg-emerald-50/40'
                                }`}
                              >
                                <CheckCircle2
                                  className={`mt-0.5 h-5 w-5 shrink-0 ${
                                    isRedFlagOption ? 'text-red-700' : 'text-emerald-700'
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

                      {/* Ô tự mô tả chi tiết nếu ca bệnh có biểu hiện riêng biệt */}
                      <div className="mt-4 pt-3 border-t border-stone-200/80">
                        <div className="flex flex-col gap-2 sm:flex-row">
                          <input
                            type="text"
                            value={customPatientDetail[msg.id] || ''}
                            onChange={(e) =>
                              setCustomPatientDetail((prev) => ({
                                ...prev,
                                [msg.id]: e.target.value,
                              }))
                            }
                            placeholder={`Hoặc ghi rõ biểu hiện riêng của ca "${
                              msg.symptomTopic || 'bệnh'
                            }" (tuổi, thời gian đau, rêu lưỡi, mạch...)`}
                            className="flex-1 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 focus:border-emerald-700 focus:outline-none"
                          />
                          <button
                            type="button"
                            disabled={isLoading || !(customPatientDetail[msg.id] || '').trim()}
                            onClick={() =>
                              sendClinicalQuery(
                                `${msg.symptomTopic || ''} — Biểu hiện cụ thể: ${
                                  customPatientDetail[msg.id]
                                }`,
                                true
                              )
                            }
                            className="rounded-xl bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-50"
                          >
                            Lập phác đồ theo mô tả riêng
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Sơ đồ giải phẫu khu trú: CHỈ hiện đúng các huyệt có trong phác đồ của ca bệnh này */}
                  {msg.detectedPoints && msg.detectedPoints.length > 0 && (
                    <TargetedAcupointMap points={msg.detectedPoints} />
                  )}

                  {/* LỰA CHỌN 2: CHỈ HIỂN THỊ KHUNG BỆNH VIỆN KHI CA BỆNH NGUY HIỂM / CỜ ĐỎ (Đã bỏ sạch 100% nút AI ngoài) */}
                  {(msg.needsHospitalReferral || msg.isEmergency) && (
                    <div className="mt-6 rounded-2xl border border-red-300 bg-red-50/80 p-5 shadow-sm">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-3">
                          <Hospital className="mt-0.5 h-6 w-6 shrink-0 text-red-800" />
                          <div>
                            <h4 className="text-base font-bold text-red-950">
                              Khuyến Nghị Thăm Khám Trực Tiếp Tại Bệnh Viện
                            </h4>
                            <p className="mt-1 text-sm text-red-900 leading-relaxed">
                              Ca lâm sàng có dấu hiệu cần bác sĩ chuyên khoa thăm khám trực tiếp và thực hiện cận lâm sàng để đảm bảo an toàn tính mạng tuyệt đối.
                            </p>
                          </div>
                        </div>

                        <a
                          href="https://www.google.com/maps/search/B%E1%BB%87nh+vi%E1%BB%87n+c%E1%BA%A5p+c%E1%BB%A9u+%C4%91a+khoa+g%E1%BA%A7n+nh%E1%BA%A5t"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#991B1B] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#7F1D1D]"
                        >
                          <span>🏥 Tìm Bệnh Viện Gần Nhất</span>
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Nguồn Y văn Chính thống Đối chiếu (WHO & Bộ Y tế) */}
                  {msg.citations && msg.citations.length > 0 && (
                    <div className="mt-6 border-t border-stone-200 pt-4">
                      <div className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-500">
                        <BookOpen className="h-4 w-4 text-emerald-800" />
                        <span>Tài liệu Y văn Chính thống Đối chiếu</span>
                      </div>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {msg.citations.map((cit) => (
                          <div
                            key={cit.id}
                            className="rounded-xl border border-stone-200/80 bg-[#FAF8F4] p-3 text-xs text-stone-700"
                          >
                            <p className="font-bold text-emerald-950">
                              [{cit.id}] {cit.documentTitle}
                            </p>
                            <p className="mt-1 line-clamp-2 text-stone-600">{cit.chunkText}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white px-5 py-4 text-sm font-medium text-emerald-950 shadow-sm">
                <Loader2 className="h-5 w-5 animate-spin text-emerald-800" />
                <span>
                  Đang đối chiếu tiêu chuẩn giải phẫu WHO & Hướng dẫn Biện chứng Bộ Y tế (QĐ 5013/QĐ-BYT)...
                </span>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        )}
      </main>

      {/* Khung nhập triệu chứng hoặc lệnh tra cứu của Bác sĩ */}
      <footer className="sticky bottom-0 z-20 border-t border-stone-200/90 bg-[#FBF9F5]/95 backdrop-blur">
        <div className="mx-auto max-w-5xl px-4 py-3.5 sm:px-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendClinicalQuery(input, false);
            }}
            className="flex items-center gap-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
              placeholder="Nhập triệu chứng của người bệnh hoặc gõ tên huyệt / cổ phương bác sĩ cần tra cứu..."
              className="flex-1 rounded-2xl border border-stone-300 bg-white px-5 py-3.5 text-[16px] text-stone-900 shadow-sm placeholder:text-stone-400 focus:border-emerald-800 focus:outline-none"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="inline-flex items-center gap-2 rounded-2xl bg-emerald-900 px-6 py-3.5 text-[15px] font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Phân tích</span>
            </button>
          </form>
        </div>
      </footer>
    </div>
  );
}