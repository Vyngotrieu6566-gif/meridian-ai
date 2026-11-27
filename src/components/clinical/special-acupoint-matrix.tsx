'use client';

import React, { useState } from 'react';
import { Layers, Bookmark, Info, HelpCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface SpecialGroupItem {
  name: string;
  category: string;
  role: string;
  classic_law: string;
  points: { point: string; meridian: string; detail: string }[];
}

const SPECIAL_GROUPS: SpecialGroupItem[] = [
  {
    name: 'Ngũ Du Huyệt (Tỉnh - Huỳnh - Du - Kinh - Hợp)',
    category: 'ngu_du',
    role: 'Phân bố từ đầu ngón tay chân đến khuỷu/gối. Phản ánh dòng khí đi từ nhỏ đến lớn: Tỉnh (xuất), Huỳnh (lưu), Du (chú), Kinh (hành), Hợp (nhập).',
    classic_law: 'Đông bệnh trị Tỉnh, Biến sắc trị Huỳnh, Thời bệnh trị Du, Biến âm trị Kinh, Nghịch khí tiết tả trị Hợp (Nan Kinh 68).',
    points: [
      { point: 'Thiếu Thương (LU-11)', meridian: 'Phế kinh', detail: 'Tỉnh Mộc huyệt • Thanh Phế nhiệt, lợi hầu họng, cấp cứu hôn mê trúng phong' },
      { point: 'Ngư Tế (LU-10)', meridian: 'Phế kinh', detail: 'Huỳnh Hỏa huyệt • Thanh nhiệt tả hỏa, ho khan rát họng' },
      { point: 'Thái Uyên (LU-9)', meridian: 'Phế kinh', detail: 'Du Thổ huyệt (Nguyên huyệt) • Bổ Phế khí, hóa đờm, mạch hội' },
      { point: 'Kinh Cừ (LU-8)', meridian: 'Phế kinh', detail: 'Kinh Kim huyệt • Ho suyễn, tức ngực, đau họng' },
      { point: 'Xích Trạch (LU-5)', meridian: 'Phế kinh', detail: 'Hợp Thủy huyệt • Tả Phế thực nhiệt, ho ra máu, nôn mửa' },
      { point: 'Túc Tam Lý (ST-36)', meridian: 'Vị kinh', detail: 'Hợp Thổ huyệt • Kiện tỳ vị, trợ tiêu hóa, đại bổ khí huyết toàn thân' },
    ],
  },
  {
    name: 'Nguyên Huyệt & Lạc Huyệt (Hệ Thống Phối Ngũ Biểu Lý)',
    category: 'nguyen_lac',
    role: 'Nguyên huyệt là nơi nguyên khí tạng phủ lưu trú. Lạc huyệt thông sang kinh có quan hệ biểu lý. Kết hợp theo phép "Chủ - Khách".',
    classic_law: 'Kinh bệnh lấy Nguyên làm chủ, kinh biểu lý lấy Lạc làm khách.',
    points: [
      { point: 'Hợp Cốc (LI-4) & Liệt Khuyết (LU-7)', meridian: 'Đại Trường & Phế', detail: 'Trị cảm mạo, đau đầu, viêm mũi họng, liệt mặt (Biểu lý tương ứng)' },
      { point: 'Xung Dương (ST-42) & Công Tôn (SP-4)', meridian: 'Vị & Tỳ', detail: 'Trị đau dạ dày, rối loạn tiêu hóa, trướng bụng' },
      { point: 'Thái Uyên (LU-9) & Thiên Lịch (LI-6)', meridian: 'Phế & Đại Trường', detail: 'Trị ho hen kèm táo bón hoặc phù thũng' },
      { point: 'Thái Xung (LR-3) & Quang Minh (GB-37)', meridian: 'Can & Đởm', detail: 'Trị đau đầu, hoa mắt, can hỏa thượng viêm, bệnh lý về mắt' },
    ],
  },
  {
    name: 'Bối Du Huyệt & Mộ Huyệt (Du Mộ Điều Khí Tạng Phủ)',
    category: 'du_mo',
    role: 'Bối Du nằm ở lưng (Dương) thông khí tạng phủ; Mộ nằm ở ngực bụng (Âm) nơi khí tạng phủ tụ lại. Trị tạng phủ theo luật "Âm dương tương tế".',
    classic_law: 'Bệnh thuộc Tạng (Âm bệnh) thường biểu hiện ở Bối Du (trị Dương); bệnh thuộc Phủ (Dương bệnh) biểu hiện ở Mộ (trị Âm).',
    points: [
      { point: 'Phế Du (BL-13) & Trung Phủ (LU-1)', meridian: 'Tạng Phế', detail: 'Chủ trị ho suyễn, khó thở, viêm phế quản mạn' },
      { point: 'Tâm Du (BL-15) & Cự Khuyết (CV-14)', meridian: 'Tạng Tâm', detail: 'Chủ trị hồi hộp, đánh trống ngực, mất ngủ, hay quên' },
      { point: 'Can Du (BL-18) & Kỳ Môn (LR-14)', meridian: 'Tạng Can', detail: 'Chủ trị đau hạ sườn, cáu gắt, viêm gan mạn' },
      { point: 'Tỳ Du (BL-20) & Chương Môn (LR-13)', meridian: 'Tạng Tỳ', detail: 'Chủ trị kém ăn, đầy trướng bụng, tiêu chảy mạn' },
      { point: 'Thận Du (BL-23) & Kinh Môn (GB-25)', meridian: 'Tạng Thận', detail: 'Chủ trị đau lưng, ù tai, tiểu đêm, di tinh' },
    ],
  },
  {
    name: 'Lục Tổng Huyệt (Tổng Huyệt Chữa 6 Khu Vực Cơ Thể)',
    category: 'luc_tong',
    role: 'Sáu huyệt đại diện điều trị bệnh lý chủ chốt của 6 vùng giải phẫu cơ thể theo ca quyết cổ.',
    classic_law: 'Đầu hạng tầm Liệt Khuyết, Diện khẩu Hợp Cốc thu, Đỗ phúc Tam Lý cầu, Yêu bối Ủy Trung tại, Hung hiệp Nội Quan thủ, Thiếu phúc Tam Âm mưu.',
    points: [
      { point: 'Liệt Khuyết (LU-7)', meridian: 'Đầu & Cổ gáy', detail: 'Chuyên trị đau đầu, cứng cổ gáy, cảm mạo đau nửa đầu' },
      { point: 'Hợp Cốc (LI-4)', meridian: 'Mặt & Miệng', detail: 'Chuyên trị đau răng, liệt mặt, đau mắt, viêm xoang' },
      { point: 'Túc Tam Lý (ST-36)', meridian: 'Bụng trên (Vị quản)', detail: 'Chuyên trị đau dạ dày, nôn mửa, khó tiêu, đầy hơi' },
      { point: 'Ủy Trung (BL-40)', meridian: 'Lưng & Thắt lưng', detail: 'Chuyên trị đau lưng, thoát vị đĩa đệm, đau thần kinh tọa' },
      { point: 'Nội Quan (PC-6)', meridian: 'Ngực & Hạ sườn', detail: 'Chuyên trị tức ngực, đau thắt ngực, say xe, buồn nôn' },
      { point: 'Tam Âm Giao (SP-6)', meridian: 'Bụng dưới (Tiểu phúc)', detail: 'Chuyên trị đau bụng kinh, rối loạn kinh nguyệt, bí tiểu, sa bàng quang' },
    ],
  },
];

export function SpecialAcupointMatrix() {
  const [activeTab, setActiveTab] = useState<string>('ngu_du');

  const activeGroup = SPECIAL_GROUPS.find((g) => g.category === activeTab) || SPECIAL_GROUPS[0];

  return (
    <div className="bg-charcoal-900 border border-forest-800 rounded-xl overflow-hidden shadow-xl">
      <div className="p-4 bg-forest-950/90 border-b border-forest-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-gold-400" />
          <h3 className="font-serif text-lg font-bold text-white tracking-wide">
            Ma Trận Tra Cứu Huyệt Đặc Hiệu Lâm Sàng
          </h3>
        </div>
        <span className="text-xs text-sage-300">Cơ chế phối ngũ huyệt kinh điển</span>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-forest-800 bg-charcoal-950/60 overflow-x-auto p-1.5 gap-1.5">
        {SPECIAL_GROUPS.map((group) => {
          const isActive = group.category === activeTab;
          return (
            <button
              key={group.category}
              onClick={() => setActiveTab(group.category)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-forest-700 text-white shadow border border-forest-500'
                  : 'text-ivory-300 hover:bg-forest-900/50 hover:text-white'
              }`}
            >
              {group.name.split(' (')[0]}
            </button>
          );
        })}
      </div>

      {/* Group Content */}
      <div className="p-5 space-y-4">
        <div className="space-y-2 bg-forest-900/40 border border-forest-700/60 p-4 rounded-lg">
          <h4 className="text-base font-bold text-gold-300 font-serif">{activeGroup.name}</h4>
          <p className="text-xs text-ivory-200 leading-relaxed">{activeGroup.role}</p>
          <div className="text-xs text-sage-200 bg-forest-950/80 p-2.5 rounded border border-forest-800 flex items-start gap-2">
            <Bookmark className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-gold-300">Quy luật ứng dụng cổ điển:</strong>{' '}
              {activeGroup.classic_law}
            </div>
          </div>
        </div>

        {/* Points Table / Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {activeGroup.points.map((item, idx) => (
            <div
              key={idx}
              className="p-3 bg-charcoal-950/90 border border-forest-800 rounded-lg space-y-1.5 hover:border-forest-600 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-gold-300 font-serif">{item.point}</span>
                <Badge variant="outline" className="border-forest-700 text-[10px] text-sage-300">
                  {item.meridian}
                </Badge>
              </div>
              <div className="text-xs text-ivory-200 leading-relaxed">{item.detail}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
