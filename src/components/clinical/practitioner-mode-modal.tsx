'use client';

import React, { useState, useEffect } from 'react';
import { ShieldAlert, Stethoscope, CheckCircle, Scale, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function PractitionerModeModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasAccepted, setHasAccepted] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('meridian_practitioner_ack');
    if (!saved) {
      setIsOpen(true);
    } else {
      setHasAccepted(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('meridian_practitioner_ack', 'true');
    setHasAccepted(true);
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <div className="bg-forest-900/90 border border-forest-700/60 text-ivory-100 px-4 py-2 text-xs flex items-center justify-between shadow-inner">
        <div className="flex items-center gap-2">
          <Stethoscope className="w-4 h-4 text-gold-400 shrink-0" />
          <span>
            <strong>Chế độ Lâm sàng Chuyên môn (Practitioner Mode):</strong> Tuân thủ{' '}
            <span className="text-gold-300 font-medium">Luật Khám bệnh, chữa bệnh 2023 (Luật số 15/2023/QH15)</span> & Chuẩn Dược điển Việt Nam V.
          </span>
        </div>
        <button
          onClick={() => setIsOpen(true)}
          className="text-gold-300 hover:text-gold-200 underline text-xs font-semibold shrink-0 ml-3"
        >
          Xem cam kết pháp lý
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="bg-charcoal-900 border border-forest-600 rounded-xl max-w-2xl w-full p-6 text-ivory-100 shadow-2xl relative">
        <div className="flex items-center gap-3 text-gold-400 mb-4 border-b border-forest-800 pb-3">
          <Scale className="w-6 h-6 shrink-0" />
          <h2 className="text-lg font-bold font-serif text-white tracking-wide">
            XÁC NHẬN CHUYÊN MÔN & CAM KẾT PHÁP LÝ Y TẾ
          </h2>
        </div>

        <div className="space-y-3 text-sm text-ivory-200 leading-relaxed max-h-[60vh] overflow-y-auto pr-2">
          <div className="p-3 bg-forest-950/80 border border-forest-700/80 rounded-lg flex items-start gap-3 text-xs">
            <ShieldAlert className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-white block mb-1">
                Căn cứ Luật Khám bệnh, chữa bệnh số 15/2023/QH15 của Quốc hội Việt Nam:
              </strong>
              Hệ thống MERIDIAN AI là công cụ kỹ thuật số hỗ trợ tra cứu, đối chiếu và tham khảo kiến thức Y học Cổ truyền và Điện chẩn dành cho Bác sĩ, Y sĩ, Dược sĩ và Người hành nghề y khoa có chuyên môn.
            </div>
          </div>

          <ul className="space-y-2 list-disc list-inside text-xs text-ivory-300">
            <li>
              <strong className="text-white">Không thay thế chỉ định y khoa:</strong> Các thông số điện châm, phác đồ điều trị, và công thức phối ngũ dược liệu chỉ có giá trị tham khảo chuyên ngành. Người hành nghề trực tiếp chịu trách nhiệm pháp lý cao nhất về y lệnh và phác đồ áp dụng cho từng người bệnh cụ thể.
            </li>
            <li>
              <strong className="text-white">Tuân thủ an toàn Dược điển V:</strong> Mọi vị thuốc Nam và tương kỵ (Thập bát phản, Thập cửu úy) phải được kiểm tra liều lượng tối đa và chống chỉ định theo thể trạng, cơ địa dị ứng, và tình trạng thai sản.
            </li>
            <li>
              <strong className="text-white">Tuyệt đối không cam kết khỏi 100%:</strong> Không có bất kỳ liệu pháp châm cứu hay thảo dược nào đảm bảo khỏi bệnh hoàn toàn 100%. Luôn theo dõi sát mốc đánh giá ngày thứ 3-5 và lập tức xử trí theo Báo động Đỏ (Red Flags) khi có dấu hiệu nguy kịch.
            </li>
          </ul>

          <div className="p-2.5 bg-red-950/40 border border-red-800/60 rounded text-red-200 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>
              Người không có chứng chỉ hành nghề hoặc kiến thức y tế chuyên môn tuyệt đối không tự ý thực hiện châm kim, chích lể hoặc dùng dược liệu độc tính cao tại nhà.
            </span>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3 pt-3 border-t border-forest-800">
          <Button
            onClick={handleAccept}
            className="bg-forest-600 hover:bg-forest-500 text-white font-medium flex items-center gap-2 px-5"
          >
            <CheckCircle className="w-4 h-4" />
            Tôi xác nhận và tiếp tục
          </Button>
        </div>
      </div>
    </div>
  );
}
