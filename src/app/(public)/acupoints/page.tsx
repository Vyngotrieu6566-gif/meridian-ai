"use client";

import * as React from "react";
import { Activity, Search, Filter, ShieldAlert, Compass, Sparkles, BookOpen, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { MASTER_ACUPOINTS, MASTER_MERIDIANS, AcupointRecord } from "@/data/seed-data";

export default function AcupointsPage() {
  const [search, setSearch] = React.useState("");
  const [selectedMeridian, setSelectedMeridian] = React.useState("all");
  const [selectedCategory, setSelectedCategory] = React.useState("all");
  const [selectedPoint, setSelectedPoint] = React.useState<AcupointRecord | null>(null);

  // Filter acupoints
  const filteredPoints = React.useMemo(() => {
    return MASTER_ACUPOINTS.filter((pt) => {
      const matchMeridian =
        selectedMeridian === "all" || pt.meridian_code.toLowerCase() === selectedMeridian.toLowerCase();

      const matchCategory =
        selectedCategory === "all" ||
        (pt.category && pt.category.toLowerCase().includes(selectedCategory.toLowerCase()));

      const query = search.toLowerCase().trim();
      const matchQuery =
        !query ||
        pt.code.toLowerCase().includes(query) ||
        pt.name_vi.toLowerCase().includes(query) ||
        pt.name_pinyin.toLowerCase().includes(query) ||
        pt.aliases.some((a) => a.toLowerCase().includes(query)) ||
        pt.traditional_functions.some((f) => f.toLowerCase().includes(query)) ||
        pt.anatomical_location.toLowerCase().includes(query);

      return matchMeridian && matchCategory && matchQuery;
    });
  }, [search, selectedMeridian, selectedCategory]);

  return (
    <div className="container mx-auto max-w-7xl px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge variant="scientific">Danh mục chuẩn hóa WHO 2008 & Bộ Y tế</Badge>
          <Badge variant="outline" className="border-forest-600 text-forest-700">
            Dữ liệu thật trực tiếp
          </Badge>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-forest-950 mb-3">
          Hệ Thống Huyệt Đạo Chuẩn Hóa
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground max-w-3xl leading-relaxed">
          Tra cứu vị trí giải phẫu, tọa độ định vị, độ sâu kim châm, góc châm kim, cảm giác đắc khí
          và chống chỉ định an toàn theo chuẩn hóa của Tổ chức Y tế Thế giới (WHO) và Bộ Y tế Việt Nam.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col lg:flex-row gap-3 mb-8 p-4 rounded-xl bg-card border border-border shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-forest-700 absolute left-3 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên huyệt, mã (LI-4, ST-36), tên chữ Hán, triệu chứng hoặc tác dụng..."
            className="w-full pl-9 pr-3 py-2.5 text-sm bg-muted/40 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-forest-600"
          />
        </div>

        <div className="flex flex-wrap sm:flex-nowrap gap-2">
          {/* Meridian Select */}
          <div className="flex items-center gap-2 min-w-[200px]">
            <Filter className="w-4 h-4 text-forest-700 shrink-0" />
            <select
              value={selectedMeridian}
              onChange={(e) => setSelectedMeridian(e.target.value)}
              className="w-full py-2.5 px-3 text-sm bg-muted/40 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-forest-600"
            >
              <option value="all">Tất cả kinh mạch (14 kinh)</option>
              {MASTER_MERIDIANS.map((m) => (
                <option key={m.code} value={m.code}>
                  {m.code} — {m.name_vi}
                </option>
              ))}
            </select>
          </div>

          {/* Category Select */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="py-2.5 px-3 text-sm bg-muted/40 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-forest-600"
          >
            <option value="all">Tất cả nhóm huyệt</option>
            <option value="Nguyên">Nguyên huyệt</option>
            <option value="Hợp">Hợp huyệt / Hạ hợp</option>
            <option value="Lục tổng">Lục tổng huyệt</option>
            <option value="Lạc">Lạc huyệt</option>
            <option value="Giao hội">Giao hội huyệt</option>
          </select>

          {(search || selectedMeridian !== "all" || selectedCategory !== "all") && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearch("");
                setSelectedMeridian("all");
                setSelectedCategory("all");
              }}
              className="text-xs shrink-0 self-center"
            >
              Đặt lại
            </Button>
          )}
        </div>
      </div>

      {/* Result Count */}
      <div className="flex items-center justify-between mb-4 text-xs text-muted-foreground px-1">
        <span>
          Hiển thị <strong>{filteredPoints.length}</strong> huyệt đạo chuẩn hóa
        </span>
        <span className="text-forest-700 font-medium">Bấm vào từng huyệt để xem chi tiết châm cứu</span>
      </div>

      {/* Acupoint Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredPoints.map((pt) => (
          <Card
            key={pt.code}
            onClick={() => setSelectedPoint(pt)}
            className="cursor-pointer border-border/80 hover:border-forest-600 hover:shadow-md transition-all group bg-card flex flex-col justify-between"
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-2 mb-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded bg-forest-900 text-gold-300 font-mono text-xs font-bold">
                    {pt.code}
                  </span>
                  <span className="text-xs font-medium text-forest-700">
                    Kinh {pt.meridian_code}
                  </span>
                </div>
                {pt.category && (
                  <Badge variant="outline" className="text-[10px] border-amber-300 bg-amber-50 text-amber-900">
                    {pt.category.split(",")[0]}
                  </Badge>
                )}
              </div>
              <CardTitle className="font-serif text-xl text-forest-950 group-hover:text-forest-700 transition-colors">
                {pt.name_vi}{" "}
                <span className="font-sans text-xs font-normal text-muted-foreground ml-1">
                  ({pt.name_pinyin})
                </span>
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-3 text-xs text-charcoal-800 flex-1 flex flex-col justify-between">
              <div>
                <p className="line-clamp-2 text-muted-foreground mb-2 leading-relaxed">
                  <strong>Vị trí:</strong> {pt.anatomical_location}
                </p>

                <div className="bg-muted/40 p-2.5 rounded-lg border border-border/60 space-y-1 mb-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-muted-foreground">Độ sâu kim:</span>
                    <span className="font-medium text-forest-900">{pt.needling_specs.depth}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-muted-foreground">Góc châm:</span>
                    <span className="font-medium text-forest-900">{pt.needling_specs.angle}</span>
                  </div>
                </div>

                {pt.caution_notes && (
                  <div className="flex items-start gap-1.5 p-2 rounded bg-amber-50/70 text-amber-950 text-[11px] border border-amber-200/50">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{pt.caution_notes}</span>
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-border/50 flex items-center justify-between text-[11px] text-forest-700 font-medium">
                <span>Xem định vị & phối huyệt</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredPoints.length === 0 && (
        <div className="p-12 text-center border border-dashed rounded-xl border-border bg-card">
          <Activity className="w-10 h-10 text-muted-foreground/60 mx-auto mb-3" />
          <p className="text-sm font-medium text-muted-foreground">Không tìm thấy huyệt đạo phù hợp với từ khóa.</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => {
              setSearch("");
              setSelectedMeridian("all");
              setSelectedCategory("all");
            }}
          >
            Xóa bộ lọc
          </Button>
        </div>
      )}

      {/* Modal Detail */}
      {selectedPoint && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-xl space-y-5">
            <div className="flex items-start justify-between border-b border-border pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="px-3 py-1 rounded bg-forest-900 text-gold-300 font-mono text-sm font-bold">
                    {selectedPoint.code}
                  </span>
                  <Badge variant="scientific">Chuẩn WHO & BYT</Badge>
                  {selectedPoint.category && (
                    <Badge variant="outline">{selectedPoint.category}</Badge>
                  )}
                </div>
                <h2 className="font-serif text-2xl font-bold text-forest-950">
                  {selectedPoint.name_vi}{" "}
                  <span className="text-sm font-sans font-normal text-muted-foreground">
                    ({selectedPoint.name_pinyin})
                  </span>
                </h2>
                {selectedPoint.aliases.length > 0 && (
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Tên gọi khác: {selectedPoint.aliases.join(", ")}
                  </p>
                )}
              </div>
              <button
                onClick={() => setSelectedPoint(null)}
                className="w-8 h-8 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 text-foreground"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-sm text-charcoal-900">
              <div>
                <h4 className="font-semibold text-forest-900 mb-1 flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-forest-700" /> Vị trí giải phẫu định vị
                </h4>
                <p className="text-xs leading-relaxed text-muted-foreground bg-muted/30 p-3 rounded-lg border border-border">
                  {selectedPoint.anatomical_location}
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-forest-900 mb-1 flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-forest-700" /> Phương pháp xác định huyệt trên lâm sàng
                </h4>
                <p className="text-xs leading-relaxed text-muted-foreground bg-muted/30 p-3 rounded-lg border border-border">
                  {selectedPoint.location_method}
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-forest-900 mb-1">Kỹ thuật thao tác châm kim chuẩn</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  <div className="bg-forest-50/70 p-3 rounded-lg border border-forest-200/60">
                    <span className="block text-muted-foreground text-[11px]">Độ sâu:</span>
                    <strong className="text-forest-950">{selectedPoint.needling_specs.depth}</strong>
                  </div>
                  <div className="bg-forest-50/70 p-3 rounded-lg border border-forest-200/60">
                    <span className="block text-muted-foreground text-[11px]">Góc châm:</span>
                    <strong className="text-forest-950">{selectedPoint.needling_specs.angle}</strong>
                  </div>
                  <div className="bg-forest-50/70 p-3 rounded-lg border border-forest-200/60">
                    <span className="block text-muted-foreground text-[11px]">Đắc khí:</span>
                    <strong className="text-forest-950 text-[11px] leading-tight block mt-0.5">
                      {selectedPoint.needling_specs.sensation}
                    </strong>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-forest-900 mb-1">Công năng & Chủ trị lâm sàng</h4>
                <ul className="list-disc list-inside space-y-1 text-xs text-muted-foreground bg-muted/30 p-3 rounded-lg border border-border">
                  {selectedPoint.traditional_functions.map((fn, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {fn}
                    </li>
                  ))}
                </ul>
              </div>

              {selectedPoint.caution_notes && (
                <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-950 space-y-1">
                  <div className="flex items-center gap-1.5 font-semibold text-xs text-amber-900">
                    <ShieldAlert className="w-4 h-4 text-amber-700" /> Chống chỉ định & Cảnh báo an toàn
                  </div>
                  <p className="text-xs leading-relaxed">{selectedPoint.caution_notes}</p>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-border flex justify-end">
              <Button onClick={() => setSelectedPoint(null)} className="bg-forest-900 text-ivory-50">
                Đóng
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
