import * as React from "react";
import { ShieldAlert, BookOpen, ExternalLink, HeartPulse } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function Footer() {
  return (
    <footer className="border-t border-border bg-ivory-100/60 text-charcoal-800 text-sm">
      {/* Prominent Medical Disclaimer Box */}
      <div className="bg-amber-50/70 border-b border-amber-200/60 py-4 px-4 sm:px-6">
        <div className="container mx-auto flex items-start sm:items-center gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5 sm:mt-0" />
          <p className="text-xs sm:text-sm text-amber-900 leading-relaxed font-sans">
            <strong className="font-semibold text-amber-950">
              Tuyên bố miễn trách y tế:
            </strong>{" "}
            MERIDIAN AI là hệ thống tra cứu và giáo dục tri thức y học cổ truyền
            hàn lâm. Nền tảng <strong>tuyệt đối không</strong> cung cấp chẩn đoán
            y khoa độc lập, không thay thế y lệnh, không kê đơn thuốc hay chỉ định
            phác đồ cấp cứu. Khi gặp vấn đề sức khỏe cấp tính, người dùng cần đến
            ngay cơ sở y tế gần nhất hoặc tham vấn bác sĩ có chứng chỉ hành nghề.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: Identity & Mission */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-md bg-forest-900 text-gold-400 flex items-center justify-center font-serif font-bold text-base border border-gold-500/30">
                M
              </div>
              <span className="font-serif text-lg font-bold text-forest-950">
                MERIDIAN AI
              </span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Nền tảng tri thức mở ứng dụng mô hình RAG kết hợp văn bản y học cổ
              truyền kinh điển và chứng cứ nghiên cứu hiện đại.
            </p>
            <div className="pt-1 flex flex-wrap gap-1.5">
              <Badge variant="classical" className="text-[10px]">
                Y văn cổ điển
              </Badge>
              <Badge variant="empirical" className="text-[10px]">
                Kinh nghiệm lâm sàng
              </Badge>
              <Badge variant="scientific" className="text-[10px]">
                Nghiên cứu khoa học
              </Badge>
            </div>
          </div>

          {/* Col 2: Navigation Links */}
          <div className="space-y-3">
            <h4 className="font-serif text-sm font-bold text-forest-950 uppercase tracking-wider">
              Tra Cứu Chuyên Đề
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="/acupoints"
                  className="text-charcoal-700 hover:text-forest-800 transition-colors"
                >
                  361 Huyệt đạo chuẩn hóa WHO
                </a>
              </li>
              <li>
                <a
                  href="/meridians"
                  className="text-charcoal-700 hover:text-forest-800 transition-colors"
                >
                  14 Đường kinh mạch chính (12 kinh + Nhâm Đốc)
                </a>
              </li>
              <li>
                <a
                  href="/library"
                  className="text-charcoal-700 hover:text-forest-800 transition-colors"
                >
                  Điện chẩn đạo & Ryodoraku sinh học
                </a>
              </li>
              <li>
                <a
                  href="/library"
                  className="text-charcoal-700 hover:text-forest-800 transition-colors"
                >
                  Y văn Nam Dược Thần Hiệu (Tuệ Tĩnh)
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Standards & Provenance */}
          <div className="space-y-3">
            <h4 className="font-serif text-sm font-bold text-forest-950 uppercase tracking-wider">
              Chuẩn Tham Chiếu
            </h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li className="flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-forest-700" />
                <span>WHO Acupuncture Nomenclature (1993)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-forest-700" />
                <span>WHO Point Locations in WPR (2008)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-forest-700" />
                <span>Quy trình kỹ thuật Châm cứu — Bộ Y Tế VN</span>
              </li>
              <li className="flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-forest-700" />
                <span>Hải Thượng Y Tông Tâm Lĩnh (Lê Hữu Trác)</span>
              </li>
            </ul>
          </div>

          {/* Col 4: AI Architecture & Safety */}
          <div className="space-y-3">
            <h4 className="font-serif text-sm font-bold text-forest-950 uppercase tracking-wider">
              Kiến Trúc RAG
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Mô hình tìm kiếm lai ghép (Hybrid Retrieval) phối hợp giữa
              PostgreSQL <code className="text-forest-800">pgvector</code> và{" "}
              <code className="text-forest-800">tsvector</code>, xếp hạng bằng
              Reciprocal Rank Fusion (RRF). Mọi câu trả lời bắt buộc gắn mã
              trích dẫn [C1], [C2].
            </p>
            <div className="pt-2 text-xs text-forest-800 font-medium flex items-center gap-1">
              <HeartPulse className="w-3.5 h-3.5 text-forest-600" />
              <span>Chỉ trích dẫn nguồn dữ liệu đã kiểm duyệt</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between text-xs text-muted-foreground gap-4">
          <p>© 2026 Dự án MERIDIAN AI. Bảo lưu mọi quyền.</p>
          <div className="flex items-center space-x-4">
            <span className="hover:text-foreground cursor-pointer">
              Chính sách quyền riêng tư
            </span>
            <span>•</span>
            <span className="hover:text-foreground cursor-pointer">
              Điều khoản tham chiếu
            </span>
            <span>•</span>
            <span className="text-forest-700 font-medium">Bản thảo Phase 1</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
