"use client";

import * as React from "react";
import { BookOpen, FileText, Leaf, ShieldAlert, Search, Activity, Stethoscope, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  MASTER_DOCUMENTS,
  MASTER_HERBS,
  MASTER_PROTOCOLS,
  MASTER_INCOMPATIBILITIES,
  HerbRecord,
  ClinicalProtocolRecord,
} from "@/data/seed-data";

export default function LibraryPage() {
  const [tab, setTab] = React.useState<"protocols" | "herbs" | "incompatibilities" | "documents">("protocols");
  const [search, setSearch] = React.useState("");
  const [selectedHerb, setSelectedHerb] = React.useState<HerbRecord | null>(null);
  const [selectedProtocol, setSelectedProtocol] = React.useState<ClinicalProtocolRecord | null>(null);

  // Filter Protocols
  const filteredProtocols = React.useMemo(() => {
    const s = search.toLowerCase().trim();
    if (!s) return MASTER_PROTOCOLS;
    return MASTER_PROTOCOLS.filter(
      (p) =>
        p.condition_name.toLowerCase().includes(s) ||
        p.tcm_pattern.toLowerCase().includes(s) ||
        p.treatment_principle.toLowerCase().includes(s) ||
        p.key_symptoms.some((k) => k.toLowerCase().includes(s))
    );
  }, [search]);

  // Filter Herbs
  const filteredHerbs = React.useMemo(() => {
    const s = search.toLowerCase().trim();
    if (!s) return MASTER_HERBS;
    return MASTER_HERBS.filter(
      (h) =>
        h.name_vi.toLowerCase().includes(s) ||
        h.scientific_name.toLowerCase().includes(s) ||
        h.other_names.some((n) => n.toLowerCase().includes(s)) ||
        h.clinical_uses.some((u) => u.toLowerCase().includes(s))
    );
  }, [search]);

  // Filter Incompatibilities
  const filteredIncompatibilities = React.useMemo(() => {
    const s = search.toLowerCase().trim();
    if (!s) return MASTER_INCOMPATIBILITIES;
    return MASTER_INCOMPATIBILITIES.filter(
      (i) =>
        i.herb_a.toLowerCase().includes(s) ||
        i.herb_b.toLowerCase().includes(s) ||
        i.clinical_note.toLowerCase().includes(s)
    );
  }, [search]);

  return (
    <div className="container mx-auto max-w-7xl px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge variant="scientific">Thư viện Y văn & Dược điển chuẩn Bộ Y tế</Badge>
          <Badge variant="outline" className="border-forest-600 text-forest-700">
            Dữ liệu thật trực tiếp
          </Badge>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-forest-950 mb-3">
          Thư Viện Phác Đồ, Nam Dược & Y Văn
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground max-w-3xl leading-relaxed">
          Tra cứu phác đồ điều trị Y học cổ truyền chuẩn hóa theo Quyết định số 5013/QĐ-BYT, danh mục
          dược liệu Nam Dược Thần Hiệu (Tuệ Tĩnh), tiêu chuẩn Dược điển Việt Nam V và bảng tương kỵ Thập Bát Phản.
        </p>
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8">
        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 p-1.5 rounded-xl bg-card border border-border">
          <button
            onClick={() => setTab("protocols")}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              tab === "protocols"
                ? "bg-forest-900 text-gold-300 shadow-sm"
                : "text-muted-foreground hover:text-forest-950"
            }`}
          >
            <Stethoscope className="w-4 h-4" />
            Phác Đồ Bộ Y Tế ({MASTER_PROTOCOLS.length})
          </button>
          <button
            onClick={() => setTab("herbs")}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              tab === "herbs"
                ? "bg-forest-900 text-gold-300 shadow-sm"
                : "text-muted-foreground hover:text-forest-950"
            }`}
          >
            <Leaf className="w-4 h-4" />
            Nam Dược Chuẩn ({MASTER_HERBS.length})
          </button>
          <button
            onClick={() => setTab("incompatibilities")}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              tab === "incompatibilities"
                ? "bg-forest-900 text-gold-300 shadow-sm"
                : "text-muted-foreground hover:text-forest-950"
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            Tương Kỵ Thuốc ({MASTER_INCOMPATIBILITIES.length})
          </button>
          <button
            onClick={() => setTab("documents")}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              tab === "documents"
                ? "bg-forest-900 text-gold-300 shadow-sm"
                : "text-muted-foreground hover:text-forest-950"
            }`}
          >
            <FileText className="w-4 h-4" />
            Y Văn & Tài Liệu ({MASTER_DOCUMENTS.length})
          </button>
        </div>

        {/* Search */}
        <div className="relative min-w-[280px]">
          <Search className="w-4 h-4 text-forest-700 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên bệnh, vị thuốc, tương kỵ..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-card rounded-lg border border-border focus:outline-none focus:ring-1 focus:ring-forest-600"
          />
        </div>
      </div>

      {/* Tab 1: Clinical Protocols */}
      {tab === "protocols" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredProtocols.map((p) => (
            <Card
              key={p.id}
              className="border-border hover:border-forest-600 transition-all bg-card flex flex-col justify-between"
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <Badge variant="scientific">Quyết định 5013/QĐ-BYT</Badge>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-forest-50 text-forest-900 border border-forest-200">
                    Phác đồ 5 phần chuẩn
                  </span>
                </div>
                <CardTitle className="font-serif text-xl text-forest-950">
                  {p.condition_name}
                </CardTitle>
                <p className="text-xs font-medium text-forest-800">Chứng YHCT: {p.tcm_pattern}</p>
              </CardHeader>

              <CardContent className="space-y-4 text-xs text-charcoal-800 flex-1 flex flex-col justify-between">
                <div className="space-y-2.5">
                  <div className="p-2.5 rounded-lg bg-forest-50/50 border border-forest-200/50">
                    <span className="font-semibold block text-forest-950 mb-0.5">Pháp trị:</span>
                    <p className="text-muted-foreground">{p.treatment_principle}</p>
                  </div>

                  <div>
                    <span className="font-semibold block text-forest-950 mb-1">Huyệt chủ đạo:</span>
                    <div className="flex flex-wrap gap-1">
                      {p.acupoint_formula.primary.map((pt, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded bg-muted font-mono text-[11px] text-forest-900">
                          {pt}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="font-semibold block text-forest-950 mb-1">Thông số điện châm:</span>
                    <p className="text-muted-foreground">
                      Tần số: <strong>{p.electro_parameters.frequency_hz}</strong> | {p.electro_parameters.wave_type} ({p.electro_parameters.duration_minutes} phút)
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-border flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground">{p.source_reference}</span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedProtocol(p)}
                    className="text-xs gap-1 border-forest-600 text-forest-900 hover:bg-forest-50"
                  >
                    Xem chi tiết 5 phần →
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Tab 2: Herbs Nam Dược */}
      {tab === "herbs" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHerbs.map((h) => (
            <Card
              key={h.id}
              className="border-border hover:border-forest-600 transition-all bg-card flex flex-col justify-between"
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[11px] font-serif italic text-forest-700">
                    {h.scientific_name}
                  </span>
                  <Badge variant="outline" className="text-[10px] border-emerald-300 bg-emerald-50 text-emerald-900">
                    Nam Dược
                  </Badge>
                </div>
                <CardTitle className="font-serif text-xl text-forest-950">
                  {h.name_vi}
                </CardTitle>
                <p className="text-[11px] text-muted-foreground">
                  Tên khác: {h.other_names.join(", ")}
                </p>
              </CardHeader>

              <CardContent className="space-y-3 text-xs text-charcoal-800 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="p-2 rounded bg-muted/40 border border-border/60">
                    <span className="font-semibold block text-forest-950 text-[11px]">Tính vị & Quy kinh:</span>
                    <p className="text-muted-foreground">{h.properties_meridians}</p>
                  </div>
                  <div>
                    <span className="font-semibold block text-forest-950 text-[11px] mb-1">Công năng chủ trị:</span>
                    <ul className="list-disc list-inside space-y-0.5 text-muted-foreground">
                      {h.clinical_uses.map((use, idx) => (
                        <li key={idx} className="line-clamp-1">{use}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-2 rounded bg-forest-50/60 border border-forest-200/50 text-[11px]">
                    <span className="font-semibold block text-forest-950 mb-0.5">Liều dùng chuẩn khô & tươi:</span>
                    <p className="text-forest-900 leading-relaxed">{h.dosage_and_prep}</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-border flex justify-end">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setSelectedHerb(h)}
                    className="text-xs text-forest-800 hover:text-forest-950"
                  >
                    Xem kiêng kỵ & bào chế →
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Tab 3: Herb Incompatibilities */}
      {tab === "incompatibilities" && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-950 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed">
              <strong className="block text-sm mb-1 text-rose-900">
                Quy Tắc An Toàn Dược Lý YHCT — Thập Bát Phản & Thập Cửu Úy
              </strong>
              Các cặp dược liệu dưới đây tuyệt đối không được kê đơn chung hoặc dùng đồng thời. Hệ thống MERIDIAN AI
              tự động quét và cảnh báo đỏ nếu phát hiện người dùng hoặc phác đồ có phối ngũ phạm tương kỵ.
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredIncompatibilities.map((inc) => (
              <Card key={inc.id} className="border-rose-200 bg-card">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <Badge
                      className={
                        inc.severity === "FATAL"
                          ? "bg-rose-700 text-white"
                          : inc.severity === "CRITICAL"
                          ? "bg-amber-600 text-white"
                          : "bg-yellow-600 text-white"
                      }
                    >
                      {inc.severity}
                    </Badge>
                    <span className="text-[11px] text-muted-foreground uppercase font-mono">
                      {inc.rule_type === "thap_bat_phan" ? "Thập Bát Phản" : "Thập Cửu Úy"}
                    </span>
                  </div>
                  <CardTitle className="text-base text-rose-950 font-serif mt-2 flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-900 font-bold">{inc.herb_a}</span>
                    <span className="text-xs text-rose-500 font-sans font-bold">TƯƠNG PHẢN</span>
                    <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-900 font-bold">{inc.herb_b}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground pt-1">
                  <p className="leading-relaxed">
                    <strong>Nguy cơ lâm sàng:</strong> {inc.clinical_note}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Knowledge Documents */}
      {tab === "documents" && (
        <div className="space-y-4">
          {MASTER_DOCUMENTS.map((doc) => (
            <Card key={doc.id} className="border-border bg-card">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Badge variant="scientific" className="mb-2">
                      {doc.tier}
                    </Badge>
                    <CardTitle className="font-serif text-lg text-forest-950">
                      {doc.title}
                    </CardTitle>
                    <p className="text-xs text-muted-foreground mt-1">
                      Tác giả: <strong>{doc.author}</strong> ({doc.publication_year}) | Thể loại: {doc.category}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Đã thẩm định</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0 text-xs text-muted-foreground">
                <div className="flex items-center justify-between border-t border-border/60 pt-3">
                  <span>Thẩm định bởi: {doc.reviewed_by}</span>
                  <span className="font-mono text-[11px] text-forest-700">Trạng thái: Approved</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Modal Detail: Protocol 5 Parts */}
      {selectedProtocol && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-xl space-y-6">
            <div className="flex items-start justify-between border-b border-border pb-4">
              <div>
                <Badge variant="scientific" className="mb-1.5">Phác Đồ Chuẩn 5 Phần — Bộ Y Tế</Badge>
                <h2 className="font-serif text-2xl font-bold text-forest-950">
                  {selectedProtocol.condition_name}
                </h2>
                <p className="text-xs text-forest-800 mt-1">
                  Chứng trạng YHCT: {selectedProtocol.tcm_pattern}
                </p>
              </div>
              <button
                onClick={() => setSelectedProtocol(null)}
                className="w-8 h-8 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 text-foreground"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs text-charcoal-900">
              {/* Part 1 */}
              <div className="p-3.5 rounded-xl bg-forest-50/70 border border-forest-200/60 space-y-1">
                <strong className="text-forest-950 text-sm block">PHẦN 1: BIỆN CHỨNG & PHÁP TRỊ</strong>
                <p className="text-muted-foreground leading-relaxed">
                  <strong>Pháp trị:</strong> {selectedProtocol.treatment_principle}
                </p>
                <div className="pt-1">
                  <strong className="text-forest-900 block mb-0.5">Triệu chứng lâm sàng cốt lõi:</strong>
                  <ul className="list-disc list-inside text-muted-foreground space-y-0.5">
                    {selectedProtocol.key_symptoms.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Part 2 */}
              <div className="p-3.5 rounded-xl bg-muted/40 border border-border space-y-1">
                <strong className="text-forest-950 text-sm block">PHẦN 2: ĐIỂM TÁC ĐỘNG & PHỐI HUYỆT</strong>
                <div className="flex flex-wrap gap-1 py-1">
                  {selectedProtocol.acupoint_formula.primary.map((pt, idx) => (
                    <span key={idx} className="px-2.5 py-1 rounded bg-forest-900 text-gold-300 font-mono text-xs">
                      {pt}
                    </span>
                  ))}
                </div>
                <p className="text-muted-foreground mt-1">
                  <strong>Kỹ thuật thao tác:</strong> {selectedProtocol.acupoint_formula.technique}
                </p>
              </div>

              {/* Part 3 */}
              <div className="p-3.5 rounded-xl bg-muted/40 border border-border space-y-1">
                <strong className="text-forest-950 text-sm block">PHẦN 3: ĐIỆN CHẨN & THÔNG SỐ ĐIỆN CHÂM</strong>
                <p className="text-muted-foreground">
                  Tần số xung: <strong>{selectedProtocol.electro_parameters.frequency_hz}</strong> | Dạng sóng: {selectedProtocol.electro_parameters.wave_type} | Thời gian: {selectedProtocol.electro_parameters.duration_minutes} phút
                </p>
                <p className="text-muted-foreground italic text-[11px] pt-1">
                  Lưu ý kỹ thuật: {selectedProtocol.electro_parameters.notes}
                </p>
              </div>

              {/* Part 4 */}
              <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/60 space-y-1 text-emerald-950">
                <strong className="text-emerald-950 text-sm block">PHẦN 4: THUỐC NAM PHỐI HỢP TRONG UỐNG / NGOÀI CHƯỜM</strong>
                <p className="font-semibold">{selectedProtocol.nam_duoc_suggestion.classic_remedy}</p>
                <div className="flex flex-wrap gap-1.5 py-1">
                  {selectedProtocol.nam_duoc_suggestion.herbs.map((h, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded bg-emerald-100/80 text-emerald-900 font-medium">
                      {h}
                    </span>
                  ))}
                </div>
                <p className="text-emerald-900 text-[11px]">{selectedProtocol.nam_duoc_suggestion.usage}</p>
              </div>

              {/* Part 5 */}
              <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/60 space-y-2 text-amber-950">
                <strong className="text-amber-950 text-sm block">PHẦN 5: LIỆU TRÌNH, MỐC ĐÁNH GIÁ & CỜ ĐỎ</strong>
                <p>
                  Liệu trình chuẩn: <strong>{selectedProtocol.course_and_timeline.sessions_min} - {selectedProtocol.course_and_timeline.sessions_max} buổi</strong>
                </p>
                <p className="text-muted-foreground">{selectedProtocol.course_and_timeline.milestone_evaluation}</p>
                <p className="text-forest-900 font-medium">{selectedProtocol.course_and_timeline.expected_outcome}</p>

                <div className="pt-2 border-t border-amber-200">
                  <span className="font-bold text-rose-800 flex items-center gap-1 mb-1">
                    <AlertTriangle className="w-4 h-4 text-rose-600" /> Dấu hiệu cờ đỏ (Red Flags) cần chuyển Tây y khẩn cấp:
                  </span>
                  <ul className="list-disc list-inside space-y-0.5 text-rose-900 font-medium">
                    {selectedProtocol.red_flags.map((rf, idx) => (
                      <li key={idx}>{rf}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-border flex justify-end">
              <Button onClick={() => setSelectedProtocol(null)} className="bg-forest-900 text-ivory-50">
                Đóng
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Detail: Herb */}
      {selectedHerb && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl max-w-xl w-full p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between border-b border-border pb-3">
              <div>
                <Badge variant="scientific">Nam Dược Thần Hiệu</Badge>
                <h3 className="font-serif text-2xl font-bold text-forest-950 mt-1">{selectedHerb.name_vi}</h3>
                <p className="text-xs text-muted-foreground italic">{selectedHerb.scientific_name}</p>
              </div>
              <button
                onClick={() => setSelectedHerb(null)}
                className="w-8 h-8 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 text-foreground"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-charcoal-900">
              <div>
                <strong>Bộ phận dùng:</strong> {selectedHerb.part_used.join(", ")}
              </div>
              <div>
                <strong>Tính vị & Quy kinh:</strong> {selectedHerb.properties_meridians}
              </div>
              <div className="p-3 rounded-lg bg-forest-50/70 border border-forest-200">
                <strong className="block text-forest-950 mb-1">Liều lượng chuẩn:</strong>
                <p className="text-forest-900">{selectedHerb.dosage_and_prep}</p>
              </div>
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-950">
                <strong className="block text-amber-900 mb-1">Chống chỉ định & Kiêng kỵ:</strong>
                <p>{selectedHerb.contraindications}</p>
              </div>
              <div className="text-[11px] text-muted-foreground">
                Nguồn tài liệu: {selectedHerb.source_reference}
              </div>
            </div>

            <div className="pt-3 border-t border-border flex justify-end">
              <Button onClick={() => setSelectedHerb(null)} className="bg-forest-900 text-ivory-50">
                Đóng
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
