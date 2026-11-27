"use client";

import * as React from "react";
import { Layers, Compass, Filter, ArrowRight, Activity, BookOpen, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { MASTER_MERIDIANS, MeridianRecord } from "@/data/seed-data";

export default function MeridiansPage() {
  const [selectedElement, setSelectedElement] = React.useState("all");
  const [selectedCategory, setSelectedCategory] = React.useState("all");
  const [selectedMeridian, setSelectedMeridian] = React.useState<MeridianRecord | null>(null);

  const filteredMeridians = React.useMemo(() => {
    return MASTER_MERIDIANS.filter((m) => {
      const matchElem =
        selectedElement === "all" || m.element.toLowerCase().includes(selectedElement.toLowerCase());
      const matchCat =
        selectedCategory === "all" || m.category.toLowerCase().includes(selectedCategory.toLowerCase());
      return matchElem && matchCat;
    });
  }, [selectedElement, selectedCategory]);

  return (
    <div className="container mx-auto max-w-7xl px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge variant="classical">Hệ kinh lạc học cổ truyền chuẩn hóa</Badge>
          <Badge variant="outline" className="border-forest-600 text-forest-700">
            Dữ liệu thật trực tiếp
          </Badge>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-forest-950 mb-3">
          14 Đường Kinh Mạch Chính & Kỳ Kinh
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground max-w-3xl leading-relaxed">
          12 kinh chính tương ứng 12 tạng phủ và 2 kỳ kinh bát mạch (Nhâm mạch & Đốc mạch). Khám phá
          đường đi khí huyết, ngũ hành thuộc tính, quan hệ Biểu - Lý và phân bố huyệt vị trên cơ thể.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 mb-8 p-4 rounded-xl bg-card border border-border shadow-sm">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-forest-700 shrink-0" />
          <span className="text-xs font-semibold text-forest-950">Lọc theo Ngũ hành:</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["all", "Kim", "Mộc", "Thủy", "Hỏa", "Thổ", "Dương", "Âm"].map((elem) => (
            <button
              key={elem}
              onClick={() => setSelectedElement(elem)}
              className={`px-3 py-1 text-xs rounded-lg border transition-all ${
                selectedElement === elem
                  ? "bg-forest-900 text-gold-300 border-forest-900 font-semibold shadow-sm"
                  : "bg-muted/40 text-muted-foreground border-border hover:border-forest-600"
              }`}
            >
              {elem === "all" ? "Tất cả" : elem}
            </button>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="py-1.5 px-3 text-xs bg-muted/40 rounded-lg border border-border focus:outline-none focus:ring-1 focus:ring-forest-600"
          >
            <option value="all">Tất cả phân nhánh</option>
            <option value="Thủ Tam Âm">Thủ Tam Âm (Tay)</option>
            <option value="Thủ Tam Dương">Thủ Tam Dương (Tay)</option>
            <option value="Túc Tam Âm">Túc Tam Âm (Chân)</option>
            <option value="Túc Tam Dương">Túc Tam Dương (Chân)</option>
            <option value="Kỳ Kinh">Kỳ Kinh (Nhâm - Đốc)</option>
          </select>
        </div>
      </div>

      {/* Meridians Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMeridians.map((m) => (
          <Card
            key={m.code}
            onClick={() => setSelectedMeridian(m)}
            className="cursor-pointer border-border/80 hover:border-forest-600 hover:shadow-md transition-all group bg-card flex flex-col justify-between"
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <span className="px-3 py-1 rounded bg-forest-900 text-gold-300 font-mono text-sm font-bold">
                  {m.code}
                </span>
                <Badge variant="outline" className="text-[10px] border-forest-300 bg-forest-50/70 text-forest-900">
                  {m.element}
                </Badge>
              </div>
              <CardTitle className="font-serif text-xl text-forest-950 group-hover:text-forest-700 transition-colors">
                {m.name_vi}
              </CardTitle>
              <span className="text-xs text-muted-foreground font-sans">{m.name_en}</span>
            </CardHeader>

            <CardContent className="space-y-4 text-xs flex-1 flex flex-col justify-between">
              <div>
                <Badge variant="secondary" className="mb-2 text-[10px]">
                  {m.category}
                </Badge>
                <p className="line-clamp-3 text-muted-foreground leading-relaxed">
                  {m.pathway_description}
                </p>
              </div>

              <div className="pt-3 border-t border-border/50 flex items-center justify-between text-[11px] text-forest-700 font-medium">
                <span className="flex items-center gap-1">
                  <Compass className="w-3.5 h-3.5 text-forest-600" /> Xem lộ trình chi tiết
                </span>
                <ArrowRight className="w-4 h-4 text-forest-600 group-hover:translate-x-1 transition-transform" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Meridian Detail Modal */}
      {selectedMeridian && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-xl space-y-5">
            <div className="flex items-start justify-between border-b border-border pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="px-3 py-1 rounded bg-forest-900 text-gold-300 font-mono text-sm font-bold">
                    {selectedMeridian.code}
                  </span>
                  <Badge variant="classical">{selectedMeridian.category}</Badge>
                  <Badge variant="outline">{selectedMeridian.element}</Badge>
                </div>
                <h2 className="font-serif text-2xl font-bold text-forest-950">
                  {selectedMeridian.name_vi}
                </h2>
                <p className="text-xs text-muted-foreground">{selectedMeridian.name_en}</p>
              </div>
              <button
                onClick={() => setSelectedMeridian(null)}
                className="w-8 h-8 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 text-foreground"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-sm text-charcoal-900">
              <div>
                <h4 className="font-semibold text-forest-900 mb-1.5 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-forest-700" /> Lộ trình đường kinh theo Y văn Cổ điển
                </h4>
                <p className="text-xs leading-relaxed text-muted-foreground bg-muted/30 p-4 rounded-xl border border-border">
                  {selectedMeridian.pathway_description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-forest-50/70 border border-forest-200/60">
                  <span className="block text-muted-foreground text-[11px] mb-1">Thuộc tính Ngũ hành:</span>
                  <strong className="text-forest-950 font-serif text-sm">{selectedMeridian.element}</strong>
                </div>
                <div className="p-3.5 rounded-xl bg-forest-50/70 border border-forest-200/60">
                  <span className="block text-muted-foreground text-[11px] mb-1">Phân bố cơ thể:</span>
                  <strong className="text-forest-950 text-sm">{selectedMeridian.category}</strong>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-gold-50/60 border border-gold-200/60 text-xs text-gold-950 flex items-center justify-between">
                <div>
                  <span className="font-semibold block text-forest-950 mb-0.5">Tra cứu huyệt vị thuộc kinh này</span>
                  <span className="text-muted-foreground text-[11px]">
                    Xem đầy đủ định vị giải phẫu và độ sâu châm kim các huyệt trên kinh {selectedMeridian.code}.
                  </span>
                </div>
                <a href={`/acupoints`}>
                  <Button size="sm" className="bg-forest-900 text-ivory-50 gap-1 text-xs shrink-0">
                    <span>Xem danh sách huyệt</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </a>
              </div>
            </div>

            <div className="pt-3 border-t border-border flex justify-end">
              <Button onClick={() => setSelectedMeridian(null)} className="bg-forest-900 text-ivory-50">
                Đóng
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
