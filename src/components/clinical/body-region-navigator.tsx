'use client';

import React, { useState } from 'react';
import { MOCK_BODY_REGIONS, MOCK_ACUPOINTS } from '@/data/mock-clinical';
import { BodyRegionCode } from '@/types/clinical';
import { AlertCircle, Compass, ShieldAlert, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export function BodyRegionNavigator() {
  const [selectedRegion, setSelectedRegion] = useState<BodyRegionCode>('head_neck');

  const currentRegion = MOCK_BODY_REGIONS.find((r) => r.code === selectedRegion) || MOCK_BODY_REGIONS[0];
  const regionPoints = MOCK_ACUPOINTS.filter((p) => p.body_region_code === selectedRegion);

  return (
    <div className="bg-charcoal-900 border border-forest-800 rounded-xl overflow-hidden shadow-xl">
      {/* Header */}
      <div className="p-4 bg-forest-950/90 border-b border-forest-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-gold-400" />
          <h3 className="font-serif text-lg font-bold text-white tracking-wide">
            Điều Hướng Phân Khu Giải Phẫu Toàn Thân
          </h3>
        </div>
        <div className="text-xs text-sage-300">
          Chuẩn định vị giải phẫu WHO WPRO 2008 & Hướng dẫn Bộ Y tế
        </div>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 border-b border-forest-800 bg-charcoal-950/60 p-1.5 gap-1.5">
        {MOCK_BODY_REGIONS.map((region) => {
          const isActive = region.code === selectedRegion;
          return (
            <button
              key={region.code}
              onClick={() => setSelectedRegion(region.code)}
              className={`px-3 py-2 rounded-lg text-xs font-medium text-left transition-all ${
                isActive
                  ? 'bg-forest-700 text-white shadow-md border border-forest-500'
                  : 'text-ivory-300 hover:bg-forest-900/60 hover:text-white border border-transparent'
              }`}
            >
              <div className="font-semibold truncate">{region.name_vi}</div>
              <div className="text-[10px] text-sage-300/80 truncate">{region.name_en}</div>
            </button>
          );
        })}
      </div>

      {/* Body Region Details */}
      <div className="p-5 space-y-4">
        {/* Region Clinical Info Banner */}
        <div className="bg-forest-900/40 border border-forest-700/60 rounded-lg p-4 space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-base font-bold text-gold-300 font-serif">
              {currentRegion.name_vi} ({currentRegion.name_en})
            </h4>
            <Badge variant="outline" className="border-forest-600 text-sage-300 text-[11px]">
              Khu vực {currentRegion.ordering}/7
            </Badge>
          </div>
          <p className="text-sm text-ivory-200">{currentRegion.description_vi}</p>
          <div className="text-xs text-sage-300">
            <strong>Giới hạn giải phẫu:</strong> {currentRegion.anatomical_boundaries}
          </div>
          {currentRegion.clinical_notes && (
            <div className="p-2.5 bg-yellow-950/30 border border-yellow-700/40 rounded text-yellow-200 text-xs flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-yellow-300">Lưu ý nguy cơ lâm sàng vùng:</strong>{' '}
                {currentRegion.clinical_notes}
              </div>
            </div>
          )}
        </div>

        {/* Acupoints in Region */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h5 className="text-sm font-semibold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-gold-400" />
              Các huyệt tiêu biểu thuộc phân khu ({regionPoints.length} huyệt mẫu)
            </h5>
            <span className="text-xs text-sage-300">Đã kiểm chứng độ sâu & nguy cơ mô học</span>
          </div>

          {regionPoints.length === 0 ? (
            <div className="text-xs text-ivory-300 italic p-4 text-center border border-dashed border-forest-800 rounded">
              Dữ liệu huyệt cho phân khu này đang được cập nhật từ kho tàng 361+ huyệt đạo.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {regionPoints.map((pt) => (
                <div
                  key={pt.id}
                  className="bg-charcoal-950/80 border border-forest-800/80 rounded-lg p-3.5 space-y-2.5 hover:border-forest-600 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-gold-300 text-base font-serif mr-2">
                        {pt.name_vi}
                      </span>
                      <span className="text-xs text-sage-300 font-mono">({pt.code})</span>
                    </div>
                    <Badge variant="outline" className="border-forest-600 text-xs text-ivory-300">
                      {pt.meridian_code}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {pt.special_category.map((cat, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded text-[10px] bg-forest-800/70 text-sage-200 border border-forest-700"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>

                  {/* Safe Needling Depth */}
                  <div className="text-xs bg-forest-950/80 p-2 rounded border border-forest-800 space-y-1">
                    <div className="text-ivory-200">
                      <strong>Độ sâu & hướng kim chuẩn:</strong> {pt.safe_needling_depth.depth_cun} •{' '}
                      <span className="text-gold-300">{pt.safe_needling_depth.angle}</span>
                    </div>
                    <div className="text-sage-300 text-[11px]">{pt.safe_needling_depth.cautions}</div>
                  </div>

                  {/* Anatomy Risk */}
                  {pt.underlying_anatomy_risk && (
                    <div className="text-[11px] text-red-300/90 bg-red-950/30 border border-red-900/40 p-2 rounded flex items-start gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                      <div>
                        <strong>Nguy cơ cấu trúc bên dưới:</strong> {pt.underlying_anatomy_risk}
                      </div>
                    </div>
                  )}

                  {/* Contraindication */}
                  {pt.contraindications.length > 0 && (
                    <div className="text-[11px] text-orange-300 bg-orange-950/20 border border-orange-800/30 p-1.5 rounded">
                      <strong>Chống chỉ định:</strong> {pt.contraindications.join('; ')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
