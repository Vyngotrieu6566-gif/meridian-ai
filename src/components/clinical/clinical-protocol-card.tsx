'use client';

import React, { useState } from 'react';
import { MOHClinicalProtocol } from '@/types/clinical';
import { MOCK_PROTOCOLS } from '@/data/mock-clinical';
import {
  FileText,
  Activity,
  Zap,
  Leaf,
  CalendarCheck,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export function ClinicalProtocolView() {
  const [selectedProtocolId, setSelectedProtocolId] = useState<string>(MOCK_PROTOCOLS[0].id);

  const protocol: MOHClinicalProtocol =
    MOCK_PROTOCOLS.find((p) => p.id === selectedProtocolId) || MOCK_PROTOCOLS[0];

  return (
    <div className="bg-charcoal-900 border border-forest-800 rounded-xl overflow-hidden shadow-xl">
      {/* Header */}
      <div className="p-4 bg-forest-950/90 border-b border-forest-800 flex flex-col md:flex-row md:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-gold-400" />
          <h3 className="font-serif text-lg font-bold text-white tracking-wide">
            Phác Đồ Điều Trị YHCT Chuẩn Bộ Y Tế Việt Nam
          </h3>
        </div>
        <span className="text-xs text-gold-300 font-mono">
          Căn cứ Quyết định 5013/QĐ-BYT (2020) & 792/QĐ-BYT (2013)
        </span>
      </div>

      {/* Protocol Selector Tabs */}
      <div className="flex border-b border-forest-800 bg-charcoal-950/60 p-1.5 gap-2 overflow-x-auto">
        {MOCK_PROTOCOLS.map((p) => {
          const isActive = p.id === protocol.id;
          return (
            <button
              key={p.id}
              onClick={() => setSelectedProtocolId(p.id)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-forest-700 text-white shadow border border-forest-500'
                  : 'text-ivory-300 hover:bg-forest-900/50 hover:text-white'
              }`}
            >
              {p.disease_title}
            </button>
          );
        })}
      </div>

      {/* Protocol Content: 5-Part Academic Layout */}
      <div className="p-5 space-y-5 text-ivory-100">
        {/* Title & Diagnostic Overview */}
        <div className="bg-forest-900/30 border border-forest-700/60 p-4 rounded-lg space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xl font-bold font-serif text-gold-300">
              {protocol.disease_title}
            </h4>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="border-forest-600 text-sage-200 text-xs">
                {protocol.modern_icd10}
              </Badge>
              <Badge className="bg-forest-800 text-gold-300 text-xs">
                {protocol.decision_ref}
              </Badge>
            </div>
          </div>
          <div className="text-sm font-semibold text-ivory-200">
            Chứng danh YHCT: <span className="text-emerald-300">{protocol.tcm_syndrome}</span>
          </div>
          <p className="text-xs text-ivory-300 leading-relaxed italic">
            Cơ chế bệnh sinh: {protocol.syndrome_differentiation}
          </p>
        </div>

        {/* 1. Tứ Chẩn Lâm Sàng */}
        <div className="p-4 bg-charcoal-950/80 border border-forest-800 rounded-lg space-y-2">
          <div className="flex items-center gap-2 text-gold-300 text-sm font-bold font-serif">
            <Activity className="w-4 h-4 text-gold-400" />
            1. TỨ CHẨN & BIỆN CHỨNG LÂM SÀNG (BỘ Y TẾ)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1">
            <div className="p-2.5 bg-forest-950/60 rounded border border-forest-800/80">
              <strong className="text-emerald-300 block mb-1">Vọng chẩn (Quan sát):</strong>
              <span className="text-ivory-300">{protocol.four_examinations.vong}</span>
            </div>
            <div className="p-2.5 bg-forest-950/60 rounded border border-forest-800/80">
              <strong className="text-emerald-300 block mb-1">Văn chẩn (Lắng nghe/Ngửi):</strong>
              <span className="text-ivory-300">{protocol.four_examinations.van}</span>
            </div>
            <div className="p-2.5 bg-forest-950/60 rounded border border-forest-800/80">
              <strong className="text-emerald-300 block mb-1">Vấn chẩn (Hỏi bệnh):</strong>
              <span className="text-ivory-300">{protocol.four_examinations.van_ask}</span>
            </div>
            <div className="p-2.5 bg-forest-950/60 rounded border border-forest-800/80">
              <strong className="text-emerald-300 block mb-1">Thiết chẩn (Bắt mạch/Sờ ấn):</strong>
              <span className="text-ivory-300">{protocol.four_examinations.thiet}</span>
            </div>
          </div>
        </div>

        {/* 2. Pháp Trị */}
        <div className="p-3 bg-forest-950/90 border border-forest-700/80 rounded-lg text-xs flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <div>
            <strong className="text-gold-300 mr-2">2. PHÁP TRỊ CHỦ ĐẠO:</strong>
            <span className="text-ivory-100 font-semibold">{protocol.treatment_principle}</span>
          </div>
        </div>

        {/* 3. Phối Ngũ Huyệt Vị & Thông Số Điện Châm */}
        <div className="p-4 bg-charcoal-950/80 border border-forest-800 rounded-lg space-y-3">
          <div className="flex items-center gap-2 text-gold-300 text-sm font-bold font-serif">
            <Zap className="w-4 h-4 text-gold-400" />
            3. CÔNG THỨC PHỐI HUYỆT & THÔNG SỐ ĐIỆN CHÂM
          </div>
          <div className="space-y-2 text-xs">
            <div>
              <strong className="text-emerald-300">Huyệt chủ đạo:</strong>{' '}
              <span className="text-ivory-200">{protocol.acupoints_formula.primary.join(' • ')}</span>
            </div>
            {protocol.acupoints_formula.secondary && (
              <div>
                <strong className="text-sage-300">Huyệt phối hợp gia giảm:</strong>{' '}
                <span className="text-ivory-300">{protocol.acupoints_formula.secondary.join(' • ')}</span>
              </div>
            )}
            <div className="text-ivory-300 italic">
              <strong>Kỹ thuật châm:</strong> {protocol.acupoints_formula.technique}
            </div>

            {/* Electro params */}
            <div className="mt-2 p-3 bg-forest-950/90 rounded border border-forest-700/80 space-y-1">
              <div className="text-gold-300 font-semibold">Thông số Máy Điện châm:</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-ivory-200">
                <div>• Tần số: <strong className="text-white">{protocol.electro_therapy.frequency_hz}</strong></div>
                <div>• Dạng sóng: <strong className="text-white">{protocol.electro_therapy.wave_type}</strong></div>
                <div>• Thời gian: <strong className="text-white">{protocol.electro_therapy.duration_minutes} phút</strong></div>
              </div>
              <div className="text-[11px] text-sage-300 pt-1">
                Lưu ý: {protocol.electro_therapy.notes}
              </div>
            </div>

            {protocol.moxibustion_therapy && (
              <div className="text-[11px] text-amber-200 bg-amber-950/30 border border-amber-800/40 p-2 rounded">
                <strong>Cứu ấm phối hợp:</strong> {protocol.moxibustion_therapy}
              </div>
            )}
          </div>
        </div>

        {/* 4. Bài Thuốc Nam Kết Hợp */}
        <div className="p-4 bg-charcoal-950/80 border border-forest-800 rounded-lg space-y-2.5">
          <div className="flex items-center gap-2 text-gold-300 text-sm font-bold font-serif">
            <Leaf className="w-4 h-4 text-emerald-400" />
            4. BÀI THUỐC NAM KẾT HỢP (DƯỢC ĐIỂN VIỆT NAM V)
          </div>
          <div className="text-xs space-y-1.5">
            <div>
              <strong className="text-emerald-300">Cổ phương quy chuẩn:</strong>{' '}
              <span className="text-ivory-200">{protocol.herbal_formula.classic_remedy}</span>
            </div>
            <div>
              <strong className="text-sage-300">Vị thuốc Nam gia giảm:</strong>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {protocol.herbal_formula.vietnamese_herbs.map((herb, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded text-[11px] bg-forest-800 text-ivory-100 border border-forest-700"
                  >
                    {herb}
                  </span>
                ))}
              </div>
            </div>
            <div className="text-[11px] text-ivory-300 italic pt-1">
              <strong>Cách dùng:</strong> {protocol.herbal_formula.usage}
            </div>
          </div>
        </div>

        {/* 5. Liệu Trình Chuẩn & Dấu Hiệu Cờ Đỏ */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Treatment Course */}
          <div className="p-4 bg-forest-950/70 border border-forest-800 rounded-lg space-y-2 text-xs">
            <div className="flex items-center gap-2 text-gold-300 font-bold font-serif">
              <CalendarCheck className="w-4 h-4 text-gold-400" />
              5.1 LIỆU TRÌNH CHUẨN & MỐC ĐÁNH GIÁ
            </div>
            <div className="space-y-1.5 text-ivory-200">
              <div>
                • Số buổi liệu trình chuẩn: <strong className="text-white">{protocol.standard_course.sessions_min} - {protocol.standard_course.sessions_max} buổi</strong> (mỗi ngày 1 lần hoặc cách nhật).
              </div>
              <div>
                • <strong className="text-emerald-300">Mốc đánh giá đáp ứng:</strong> {protocol.standard_course.milestone_evaluation_days}
              </div>
              <div>
                • Tiên lượng dự kiến: {protocol.prognosis_statement}
              </div>
            </div>
          </div>

          {/* Red Flags */}
          <div className="p-4 bg-red-950/40 border border-red-800/80 rounded-lg space-y-2 text-xs text-red-100">
            <div className="flex items-center gap-2 text-red-300 font-bold font-serif">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              5.2 DẤU HIỆU CỜ ĐỎ (CHUYỂN VIỆN TÂY Y KHẨN CẤP)
            </div>
            <ul className="space-y-1.5 list-disc list-inside text-red-200/90 leading-relaxed text-[11px]">
              {protocol.red_flags.map((flag, idx) => (
                <li key={idx} className="font-medium">
                  {flag}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Legal Footer Note */}
        <div className="text-[11px] text-sage-400 text-center border-t border-forest-900 pt-3">
          {protocol.legal_disclaimer}
        </div>
      </div>
    </div>
  );
}
