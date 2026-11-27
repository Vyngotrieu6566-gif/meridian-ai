'use client';

import React, { useState } from 'react';
import { checkHerbIncompatibility } from '@/lib/herbs/incompatibilities';
import { HerbIncompatibility } from '@/types/clinical';
import { ShieldCheck, ShieldAlert, AlertOctagon, Plus, X, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

const PRESET_COMBOS = [
  {
    label: 'Bài An Toàn: Lá Lốt + Ngải Cứu + Đinh Lăng',
    herbs: ['Lá lốt', 'Ngải cứu', 'Đinh lăng', 'Cam thảo'],
  },
  {
    label: 'Vi Phạm: Ô Đầu + Bán Hạ (Thập bát phản)',
    herbs: ['Ô đầu', 'Bán hạ', 'Độc hoạt', 'Tang ký sinh'],
  },
  {
    label: 'Vi Phạm: Cam Thảo + Hải Tảo (Thập bát phản)',
    herbs: ['Cam thảo', 'Hải tảo', 'Côn bố', 'Hạ khô thảo'],
  },
  {
    label: 'Vi Phạm: Lê Lô + Nhân Sâm (Thập bát phản)',
    herbs: ['Lê lô', 'Nhân sâm', 'Bạch truật', 'Phục linh'],
  },
  {
    label: 'Vi Phạm: Ba Đậu + Khiên Ngưu (Thập cửu úy)',
    herbs: ['Ba đậu', 'Khiên ngưu tử', 'Đại hoàng'],
  },
];

export function HerbIncompatibilityChecker() {
  const [herbList, setHerbList] = useState<string[]>(['Cam thảo', 'Hải tảo', 'Bạch truật']);
  const [inputVal, setInputVal] = useState('');

  const conflicts: HerbIncompatibility[] = checkHerbIncompatibility(herbList);

  const addHerb = () => {
    const trimmed = inputVal.trim();
    if (trimmed && !herbList.includes(trimmed)) {
      setHerbList([...herbList, trimmed]);
      setInputVal('');
    }
  };

  const removeHerb = (index: number) => {
    setHerbList(herbList.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addHerb();
    }
  };

  const loadPreset = (herbs: string[]) => {
    setHerbList(herbs);
  };

  return (
    <div className="bg-charcoal-900 border border-forest-800 rounded-xl overflow-hidden shadow-xl">
      {/* Header */}
      <div className="p-4 bg-forest-950/90 border-b border-forest-800 flex flex-col md:flex-row md:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <AlertOctagon className="w-5 h-5 text-gold-400" />
          <h3 className="font-serif text-lg font-bold text-white tracking-wide">
            Kiểm Tra Tương Kỵ Dược Liệu (Thập Bát Phản & Thập Cửu Úy)
          </h3>
        </div>
        <span className="text-xs text-sage-300">
          Dược Điển Việt Nam V & Dược Tính Phú Chuẩn Hóa
        </span>
      </div>

      <div className="p-5 space-y-5">
        {/* Presets */}
        <div className="space-y-1.5">
          <div className="text-xs text-sage-300 font-semibold">Tải nhanh bài thuốc mẫu để kiểm thử:</div>
          <div className="flex flex-wrap gap-2">
            {PRESET_COMBOS.map((combo, idx) => (
              <button
                key={idx}
                onClick={() => loadPreset(combo.herbs)}
                className="text-xs px-2.5 py-1 rounded bg-forest-900/60 hover:bg-forest-800 text-ivory-200 border border-forest-700/60 transition-colors"
              >
                {combo.label}
              </button>
            ))}
          </div>
        </div>

        {/* Input area */}
        <div className="space-y-2">
          <div className="flex gap-2">
            <Input
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Nhập tên vị thuốc (ví dụ: Ô đầu, Bán hạ, Nhân sâm, Cam thảo...) rồi ấn Enter"
              className="bg-charcoal-950 border-forest-800 text-ivory-100 placeholder:text-forest-400/60 text-sm"
            />
            <Button
              onClick={addHerb}
              className="bg-forest-600 hover:bg-forest-500 text-white shrink-0 flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Thêm vị
            </Button>
            <Button
              variant="outline"
              onClick={() => setHerbList([])}
              className="border-forest-700 text-ivory-300 hover:bg-forest-900/40 shrink-0"
              title="Xóa hết danh sách"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>

          {/* Current herb pills */}
          <div className="flex flex-wrap gap-1.5 min-h-[38px] p-2 bg-charcoal-950/70 border border-forest-800/80 rounded-lg">
            {herbList.length === 0 ? (
              <span className="text-xs text-forest-400 italic">Chưa có vị thuốc nào trong đơn...</span>
            ) : (
              herbList.map((herb, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-forest-800 text-ivory-100 border border-forest-600"
                >
                  {herb}
                  <button
                    onClick={() => removeHerb(idx)}
                    className="hover:text-red-300 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))
            )}
          </div>
        </div>

        {/* Verification Result */}
        <div className="space-y-3">
          <div className="text-xs font-semibold text-ivory-300 uppercase tracking-wider">
            Kết quả thẩm định an toàn tương tác ({conflicts.length} vi phạm)
          </div>

          {conflicts.length === 0 ? (
            <div className="p-4 bg-emerald-950/40 border border-emerald-800/60 rounded-lg flex items-center gap-3 text-emerald-200 text-sm">
              <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0" />
              <div>
                <strong className="text-emerald-300 block">Đơn thuốc an toàn tương tác cổ điển</strong>
                Không phát hiện cặp vị thuốc nào vi phạm quy tắc Thập bát phản hay Thập cửu úy trong các vị được chọn.
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              {conflicts.map((c, idx) => (
                <div
                  key={idx}
                  className="p-3.5 bg-red-950/50 border border-red-800/80 rounded-lg space-y-2 text-red-100"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
                      <span className="font-bold font-serif text-base text-red-200">
                        {c.herb_a} ⚡ {c.herb_b}
                      </span>
                    </div>
                    <Badge
                      variant="destructive"
                      className="bg-red-800 text-white text-[10px] uppercase font-bold"
                    >
                      {c.severity} • {c.rule_type === 'thap_bat_phan' ? 'Thập Bát Phản' : 'Thập Cửu Úy'}
                    </Badge>
                  </div>

                  <p className="text-xs text-red-200/90 leading-relaxed">
                    <strong>Hậu quả lâm sàng:</strong> {c.clinical_risk}
                  </p>

                  <div className="text-[11px] text-red-300/80 flex items-center justify-between pt-1 border-t border-red-900/50">
                    <span>
                      <strong>Nguồn kinh điển:</strong> {c.classical_source}
                    </span>
                    {c.mechanism && (
                      <span className="text-[10px] text-ivory-300 italic">
                        Cơ chế: {c.mechanism}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
