'use client';

import * as React from "react";
import {
  Search,
  Sparkles,
  BookOpen,
  Activity,
  Layers,
  Zap,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Stethoscope,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { PractitionerModeModal } from "@/components/clinical/practitioner-mode-modal";
import { BodyRegionNavigator } from "@/components/clinical/body-region-navigator";
import { SpecialAcupointMatrix } from "@/components/clinical/special-acupoint-matrix";
import { HerbIncompatibilityChecker } from "@/components/clinical/herb-incompatibility-checker";
import { ClinicalProtocolView } from "@/components/clinical/clinical-protocol-card";

// Featured Clinical Acupoints for the Showcase
const featuredAcupoints = [
  {
    code: "LI-4",
    name: "Hợp Cốc",
    hanzi: "合谷",
    meridian: "Thủ Dương Minh Đại Trường Kinh",
    meridianCode: "LI",
    type: "Nguyên huyệt",
    location:
      "Trên mu bàn tay, giữa xương bàn ngón tay thứ nhất và thứ hai (gần điểm giữa bờ ngoài xương bàn ngón 2).",
    indications: [
      "Đau đầu vùng trán",
      "Đau răng, liệt mặt",
      "Sốt không ra mồ hôi",
    ],
    evidenceLevel: "classical",
    evidenceLabel: "Y văn Cổ điển (Tuệ Tĩnh)",
    depth: "0.5 – 1.0 cm",
  },
  {
    code: "ST-36",
    name: "Túc Tam Lý",
    hanzi: "足三里",
    meridian: "Túc Dương Minh Vị Kinh",
    meridianCode: "ST",
    type: "Hạ hợp huyệt",
    location:
      "Mặt ngoài cẳng chân, dưới hõm ngoài xương bánh chè (Độc Tỵ) 3 thốn, cách mào trước xương chày 1 khoát ngón tay.",
    indications: [
      "Đau dạ dày, đầy trướng",
      "Bồi bổ nguyên khí",
      "Tăng cường miễn dịch",
    ],
    evidenceLevel: "scientific",
    evidenceLabel: "Nghiên cứu lâm sàng RCT",
    depth: "1.0 – 2.0 cm",
  },
  {
    code: "PC-6",
    name: "Nội Quan",
    hanzi: "內關",
    meridian: "Thủ Quyết Âm Tâm Bào Kinh",
    meridianCode: "PC",
    type: "Lạc huyệt • Bát mạch giao hội",
    location:
      "Mặt trước cẳng tay, giữa hai gân cơ gan tay lớn và bé, phía trên nếp gấp cổ tay 2 thốn.",
    indications: [
      "Hồi hộp, mất ngủ",
      "Buồn nôn, say tàu xe",
      "Đau tức vùng ngực",
    ],
    evidenceLevel: "scientific",
    evidenceLabel: "Khuyến nghị WHO & RCT",
    depth: "0.5 – 1.0 cm",
  },
  {
    code: "SP-6",
    name: "Tam Âm Giao",
    hanzi: "三陰交",
    meridian: "Túc Thái Âm Tỳ Kinh",
    meridianCode: "SP",
    type: "Giao hội huyệt 3 kinh âm",
    location:
      "Mặt trong cẳng chân, phía sau bờ sau xương chày, trên đỉnh mắt cá trong 3 thốn.",
    indications: [
      "Kinh nguyệt không đều",
      "Tiêu hóa kém, đầy bụng",
      "Mất ngủ do âm hư",
    ],
    evidenceLevel: "classical",
    evidenceLabel: "Kinh điển • Cấm châm phụ nữ có thai",
    depth: "1.0 – 1.5 cm",
  },
  {
    code: "LR-3",
    name: "Thái Xung",
    hanzi: "太衝",
    meridian: "Túc Quyết Âm Can Kinh",
    meridianCode: "LR",
    type: "Nguyên huyệt • Du thổ huyệt",
    location:
      "Mu bàn chân, kẽ giữa ngón 1 và 2 đo lên 1.5 thốn, trong chỗ lõm trước chỗ tiếp khớp hai xương bàn ngón.",
    indications: ["Can khí uất kết", "Đau đầu đỉnh đầu", "Huyết áp cao"],
    evidenceLevel: "empirical",
    evidenceLabel: "Đồng thuận chuyên gia",
    depth: "0.5 – 1.0 cm",
  },
  {
    code: "GV-20",
    name: "Bách Hội",
    hanzi: "百會",
    meridian: "Đốc Mạch",
    meridianCode: "GV",
    type: "Giao hội các kinh dương",
    location:
      "Trên đỉnh đầu, điểm giao giữa đường nối hai đỉnh vành tai và đường dọc giữa đầu.",
    indications: [
      "Sa tạng phủ (sa trực tràng)",
      "Đau đầu, chóng mặt",
      "Định tâm an thần",
    ],
    evidenceLevel: "classical",
    evidenceLabel: "Y văn Cổ điển (Nội Kinh)",
    depth: "0.3 – 0.5 cm (châm luồn)",
  },
];

const pillars = [
  {
    icon: Activity,
    title: "361 Huyệt Đạo Chuẩn Hóa",
    description:
      "Toàn bộ hệ thống huyệt vị chính kinh theo danh mục chuẩn WHO và Bộ Y Tế. Đầy đủ tọa độ định vị giải phẫu, chiều sâu kim, góc đâm, hướng đắc khí và chống chỉ định an toàn.",
    badge: "Định vị giải phẫu",
    href: "/acupoints",
  },
  {
    icon: Layers,
    title: "14 Đường Kinh Mạch",
    description:
      "Khám phá tuần hoàn kinh khí 12 đường kinh chính và 2 mạch Nhâm - Đốc. Tra cứu nhanh tương quan biểu lý, ngũ hành tạng phủ, nguyên huyệt, lạc huyệt và khích huyệt.",
    badge: "Kinh lạc khí huyết",
    href: "/meridians",
  },
  {
    icon: Zap,
    title: "Điện Chẩn & Điện Châm Lâm Sàng",
    description:
      "Tra cứu thông số máy điện châm (tần số 2-5Hz tiết endorphin, sóng liên tục / thưa mau) và phương pháp đo điện trở kinh lạc Ryodoraku hỗ trợ đánh giá hàn nhiệt hư thực.",
    badge: "Thông số máy & Tần số",
    href: "/library",
  },
  {
    icon: BookOpen,
    title: "Thuốc Nam & Phác Đồ 5 Phần",
    description:
      "Kho dược liệu Nam Dược Thần Hiệu kèm liều lượng chuẩn khô/tươi và phác đồ điều trị lâm sàng chuẩn Bộ Y tế: phối huyệt, thuốc uống/chườm, liệu trình 10-15 buổi và dấu hiệu cờ đỏ.",
    badge: "Liều chuẩn khô / tươi",
    href: "/library",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* PRACTITIONER STATUTORY BAR */}
      <PractitionerModeModal />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-forest-950 via-forest-900 to-forest-950 text-ivory-50 pt-16 pb-20 lg:pt-20 lg:pb-28 px-4 sm:px-6 lg:px-8 border-b border-forest-800">
        {/* Subtle Background Pattern */}
        <div
          className="absolute inset-0 opacity-5 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(#d4af37 1px, transparent 1px), radial-gradient(#d4af37 1px, transparent 1px)",
            backgroundSize: "40px 40px",
            backgroundPosition: "0 0, 20px 20px",
          }}
        />

        <div className="container mx-auto relative z-10 max-w-5xl text-center">
          {/* Academic Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-forest-800/80 border border-gold-500/30 text-gold-300 text-xs font-medium mb-6 backdrop-blur-sm shadow-inner">
            <ShieldCheck className="w-4 h-4 text-gold-400" />
            <span>Hệ Thống Tra Cứu Lâm Sàng YHCT Chuẩn Bộ Y Tế Việt Nam</span>
          </div>

          {/* Main Headline */}
          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-ivory-50 leading-tight sm:leading-none mb-6">
            Kinh Lạc & Huyệt Đạo Toàn Thân
            <span className="block mt-2 text-gold-300 font-serif italic text-2xl sm:text-4xl lg:text-5xl font-normal">
              Tham Khảo Lâm Sàng & An Toàn Dược Liệu Dược Điển V
            </span>
          </h1>

          {/* Subtitle */}
          <p className="max-w-3xl mx-auto text-base sm:text-lg text-forest-200 leading-relaxed font-sans font-light mb-10">
            Dành cho Bác sĩ, Y sĩ Y học cổ truyền tra cứu nhanh: 7 phân khu giải phẫu toàn thân, 14 đường kinh, 361+ huyệt đạo, quy tắc Thập Bát Phản - Thập Cửu Úy, và phác đồ điều trị 5 phần theo Quyết định 5013/QĐ-BYT.
          </p>

          {/* Search Box Component */}
          <div className="max-w-2xl mx-auto mb-6">
            <div className="relative flex items-center shadow-2xl rounded-xl bg-card text-foreground p-1.5 border border-gold-500/40 focus-within:ring-2 focus-within:ring-gold-400">
              <Search className="w-5 h-5 text-forest-700 ml-3 shrink-0" />
              <input
                type="text"
                placeholder="Nhập tên huyệt (Hợp Cốc, LI-4), vị thuốc Nam (Ngải cứu, Lá lốt) hoặc chứng bệnh..."
                className="w-full px-3 py-2.5 text-sm sm:text-base bg-transparent border-0 focus:outline-none placeholder:text-muted-foreground font-sans"
              />
              <a href="/acupoints">
                <Button className="bg-forest-900 hover:bg-forest-800 text-ivory-50 font-medium px-5 shrink-0">
                  Tra cứu
                </Button>
              </a>
            </div>

            {/* Quick search suggestions */}
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-forest-300 mt-3">
              <span className="text-forest-400">Gợi ý lâm sàng:</span>
              <a
                href="/acupoints?q=LI-4"
                className="hover:text-gold-300 underline underline-offset-4"
              >
                Hợp Cốc (LI-4)
              </a>
              <span>•</span>
              <a
                href="/acupoints?q=ST-36"
                className="hover:text-gold-300 underline underline-offset-4"
              >
                Túc Tam Lý (ST-36)
              </a>
              <span>•</span>
              <a
                href="#incompatibility"
                className="hover:text-gold-300 underline underline-offset-4"
              >
                Thập Bát Phản
              </a>
              <span>•</span>
              <a
                href="#protocols"
                className="hover:text-gold-300 underline underline-offset-4"
              >
                Phác đồ Liệt VII / Đau Tọa
              </a>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <a href="#clinical-suite">
              <Button
                size="lg"
                className="w-full sm:w-auto bg-gold-500 hover:bg-gold-400 text-charcoal-900 font-semibold gap-2 shadow-lg"
              >
                <Stethoscope className="w-4 h-4" />
                Bộ Công Cụ Tra Cứu Lâm Sàng
              </Button>
            </a>
            <a href="/chat">
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto border-forest-400/50 bg-forest-900/60 text-ivory-50 hover:bg-forest-800/80 gap-2"
              >
                <Sparkles className="w-4 h-4 text-gold-400" />
                Cố Vấn Lâm Sàng AI (RAG)
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* CLINICAL SUITE INTEGRATION: BODY REGIONS, PROTOCOLS, INCOMPATIBILITIES */}
      <section id="clinical-suite" className="py-16 bg-charcoal-950 px-4 sm:px-6 lg:px-8 border-b border-forest-800">
        <div className="container mx-auto max-w-6xl space-y-12">
          {/* Section Heading */}
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-900/80 border border-gold-500/40 text-gold-300 text-xs font-semibold">
              <Activity className="w-3.5 h-3.5" />
              Công Cụ Hỗ Trợ Ra Y Lệnh & Kiểm Soát An Toàn
            </div>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-ivory-50">
              Kiến Trúc Tra Cứu Toàn Thân & Kiểm Soát Dược Lý YHCT
            </h2>
            <p className="text-sm text-forest-200">
              Tích hợp hệ thống phân khu giải phẫu, ma trận huyệt đặc hiệu, bộ thẩm định tương kỵ Thập Bát Phản - Thập Cửu Úy và phác đồ điều trị 5 phần chuẩn Quyết định 5013/QĐ-BYT.
            </p>
          </div>

          {/* 1. Body Region Anatomical Navigator */}
          <div id="regions" className="space-y-3">
            <div className="flex items-center gap-2 text-gold-400 font-serif font-bold text-lg">
              <span className="w-6 h-6 rounded-full bg-forest-800 text-gold-300 text-xs flex items-center justify-center font-mono">1</span>
              Phân Khu Giải Phẫu Toàn Thân & Độ Sâu An Toàn (WHO WPRO)
            </div>
            <BodyRegionNavigator />
          </div>

          {/* 2. Special Acupoint Matrix */}
          <div id="matrix" className="space-y-3 pt-6">
            <div className="flex items-center gap-2 text-gold-400 font-serif font-bold text-lg">
              <span className="w-6 h-6 rounded-full bg-forest-800 text-gold-300 text-xs flex items-center justify-center font-mono">2</span>
              Ma Trận Huyệt Đặc Hiệu: Ngũ Du, Nguyên - Lạc, Du - Mộ, Lục Tổng Huyệt
            </div>
            <SpecialAcupointMatrix />
          </div>

          {/* 3. Herb Incompatibility Checker */}
          <div id="incompatibility" className="space-y-3 pt-6">
            <div className="flex items-center gap-2 text-gold-400 font-serif font-bold text-lg">
              <span className="w-6 h-6 rounded-full bg-forest-800 text-gold-300 text-xs flex items-center justify-center font-mono">3</span>
              Thẩm Định Tương Kỵ Dược Liệu Tự Động (Thập Bát Phản & Thập Cửu Úy)
            </div>
            <HerbIncompatibilityChecker />
          </div>

          {/* 4. Clinical Protocols */}
          <div id="protocols" className="space-y-3 pt-6">
            <div className="flex items-center gap-2 text-gold-400 font-serif font-bold text-lg">
              <span className="w-6 h-6 rounded-full bg-forest-800 text-gold-300 text-xs flex items-center justify-center font-mono">4</span>
              Phác Đồ Điều Trị YHCT 5 Phần Chuẩn Bộ Y Tế (QĐ 5013/QĐ-BYT)
            </div>
            <ClinicalProtocolView />
          </div>
        </div>
      </section>

      {/* 4 PILLARS SECTION */}
      <section className="py-16 sm:py-20 bg-background px-4 sm:px-6 lg:px-8 border-b border-border">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-forest-950 mb-3">
              Bốn Trụ Cột Tri Thức MERIDIAN
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground font-sans">
              Kiến trúc dữ liệu được cấu trúc hóa nghiêm ngặt, cho phép tra cứu đa
              chiều từ nguyên lý tạng phủ đến thực nghiệm lâm sàng.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Card
                  key={pillar.title}
                  className="flex flex-col justify-between hover:shadow-md hover:border-forest-600/40 transition-all bg-card"
                >
                  <CardHeader>
                    <div className="w-10 h-10 rounded-lg bg-forest-50 border border-forest-200 text-forest-800 flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5 text-forest-700" />
                    </div>
                    <Badge variant="secondary" className="w-fit text-[11px] mb-2 bg-sage-50 text-sage-800 border-sage-200">
                      {pillar.badge}
                    </Badge>
                    <CardTitle className="text-base sm:text-lg">
                      {pillar.title}
                    </CardTitle>
                    <CardDescription className="text-xs sm:text-sm pt-2">
                      {pillar.description}
                    </CardDescription>
                  </CardHeader>
                  <CardFooter className="pt-0">
                    <a
                      href={pillar.href}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-800 hover:text-forest-950 group"
                    >
                      Khám phá chi tiết
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </a>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* FEATURED ACUPOINTS SHOWCASE */}
      <section className="py-16 sm:py-20 bg-ivory-100/40 px-4 sm:px-6 lg:px-8 border-b border-border">
        <div className="container mx-auto max-w-6xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-800 mb-2">
                <CheckCircle2 className="w-4 h-4 text-forest-600" />
                Huyệt Đạo Lâm Sàng Thường Dùng
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-forest-950">
                Mục Tiêu Huyệt Vị Trọng Yếu
              </h2>
            </div>
            <a href="/acupoints">
              <Button variant="academic" size="sm" className="gap-1.5 self-start">
                Xem toàn bộ 361 huyệt đạo
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredAcupoints.map((pt) => (
              <Card
                key={pt.code}
                className="bg-card hover:border-forest-600/40 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-forest-900 text-ivory-50">
                          {pt.code}
                        </span>
                        <CardTitle className="text-lg">
                          {pt.name}{" "}
                          <span className="font-serif text-sm font-normal text-muted-foreground">
                            ({pt.hanzi})
                          </span>
                        </CardTitle>
                      </div>
                      <p className="text-xs text-forest-700 font-medium mt-1">
                        {pt.meridian}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-[10px] shrink-0 font-mono">
                      {pt.type}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <div>
                    <span className="font-semibold text-charcoal-900 block mb-1">
                      Vị trí định huyệt:
                    </span>
                    <p className="text-muted-foreground leading-relaxed line-clamp-2">
                      {pt.location}
                    </p>
                  </div>
                  <div>
                    <span className="font-semibold text-charcoal-900 block mb-1">
                      Chủ trị điển hình:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {pt.indications.map((ind) => (
                        <span
                          key={ind}
                          className="px-2 py-0.5 rounded bg-muted text-charcoal-800 text-[11px]"
                        >
                          {ind}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-border flex items-center justify-between text-[11px]">
                    <span className="text-muted-foreground">Độ sâu châm:</span>
                    <span className="font-mono font-medium text-forest-900">
                      {pt.depth}
                    </span>
                  </div>
                </CardContent>
                <CardFooter className="pt-2 border-t border-border/60 bg-muted/20 flex items-center justify-between">
                  <Badge
                    variant={
                      pt.evidenceLevel === "scientific"
                        ? "scientific"
                        : "classical"
                    }
                    className="text-[10px]"
                  >
                    {pt.evidenceLabel}
                  </Badge>
                  <a
                    href={`/acupoints?q=${pt.code}`}
                    className="text-xs font-medium text-forest-800 hover:text-forest-950 flex items-center gap-1"
                  >
                    Chi tiết <ArrowRight className="w-3 h-3" />
                  </a>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* AI RAG DEMO & CITATION PROMISE SECTION */}
      <section className="py-16 sm:py-20 bg-background px-4 sm:px-6 lg:px-8 border-b border-border">
        <div className="container mx-auto max-w-5xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left description */}
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded bg-gold-100 text-gold-900 border border-gold-300/60">
                <Sparkles className="w-3.5 h-3.5 text-gold-600" />
                Kiến Trúc RAG Không Bịa Đặt
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-forest-950 leading-tight">
                Trợ Lý AI Luôn Dẫn Nguồn Minh Bạch
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Khác với các mô hình sinh văn bản tự do, MERIDIAN AI chỉ tổng hợp
                từ các văn bản đã được chuyên gia thẩm định trong cơ sở dữ liệu.
              </p>
              <ul className="space-y-2.5 text-xs text-charcoal-800 font-sans pt-2">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-forest-700 shrink-0 mt-0.5" />
                  <span>
                    <strong>Gắn mã [C1], [C2]:</strong> Mọi tuyên bố đều có thể
                    nhấp để mở văn bản gốc.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-forest-700 shrink-0 mt-0.5" />
                  <span>
                    <strong>Không suy đoán khi thiếu dữ liệu:</strong> Tự động
                    thông báo nếu tài liệu chưa đủ chứng cứ.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-forest-700 shrink-0 mt-0.5" />
                  <span>
                    <strong>Tuân thủ pháp lý y tế:</strong> Không thay thế bác sĩ khám trực tiếp, người hành nghề giữ trách nhiệm y lệnh cuối cùng.
                  </span>
                </li>
              </ul>
              <div className="pt-2">
                <a href="/chat">
                  <Button className="bg-forest-900 hover:bg-forest-800 text-ivory-50 gap-2">
                    <Sparkles className="w-4 h-4 text-gold-400" />
                    Thử nghiệm Trợ lý AI ngay
                  </Button>
                </a>
              </div>
            </div>

            {/* Right: Simulated Chat Card */}
            <div className="lg:col-span-7">
              <div className="rounded-xl border border-forest-600/30 bg-card shadow-lg p-5 sm:p-6 space-y-4">
                {/* Chat user question */}
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-forest-100 text-forest-800 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                    U
                  </div>
                  <div className="bg-muted/70 rounded-lg p-3 text-xs sm:text-sm text-charcoal-900 max-w-[85%] font-medium">
                    Nhắc nhớ phác đồ xử trí Đau dây thần kinh tọa thể hàn thấp tý (Tọa cốt phong) kèm thông số điện châm và thuốc Nam?
                  </div>
                </div>

                {/* AI Grounded Answer with 5-Part Structure & Citations */}
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-forest-900 text-gold-300 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                    M
                  </div>
                  <div className="space-y-3 bg-forest-50/40 border border-forest-200/50 rounded-lg p-3.5 text-xs text-charcoal-900 max-w-[92%] leading-relaxed">
                    <div className="flex items-center justify-between pb-1.5 border-b border-forest-200/60 text-[11px] font-semibold text-forest-950">
                      <span>CỐ VẤN LÂM SÀNG YHCT (5 PHẦN CHUẨN MỰC)</span>
                      <span className="font-mono text-gold-700">[QĐ 5013/QĐ-BYT]</span>
                    </div>

                    <div>
                      <strong className="text-forest-950 block text-[11px] uppercase tracking-wide">
                        1. Biện chứng & Pháp trị:
                      </strong>
                      <p className="text-muted-foreground mt-0.5">
                        Hàn thấp tà xâm nhập kinh Bàng Quang và Đởm, khí trệ huyết ứ. <em>Pháp trị:</em> Khu phong tán hàn, trừ thấp thông lạc, hành khí hoạt huyết chỉ thống <span className="text-gold-700 font-mono">[C1]</span>.
                      </p>
                    </div>

                    <div>
                      <strong className="text-forest-950 block text-[11px] uppercase tracking-wide">
                        2. Điểm tác động & Phối huyệt:
                      </strong>
                      <p className="text-muted-foreground mt-0.5">
                        - <em>Chính huyệt:</em> Hoàn Khiêu (GB-30), Đại Trường Du (BL-25), Thận Du (BL-23), Ủy Trung (BL-40), Dương Lăng Tuyền (GB-34), Côn Lôn (BL-60) <span className="text-gold-700 font-mono">[C2]</span>.<br />
                        - <em>Kỹ thuật:</em> Hoàn Khiêu châm sâu 2.5-3 thốn hướng khớp mu đạt cảm giác đắc khí phóng điện xuống chân; Ủy Trung châm thẳng 1 thốn.
                      </p>
                    </div>

                    <div>
                      <strong className="text-forest-950 block text-[11px] uppercase tracking-wide">
                        3. Điện chẩn & Kỹ thuật tác động:
                      </strong>
                      <p className="text-muted-foreground mt-0.5">
                        - <em>Thông số điện châm:</em> Tần số thấp <strong>2 – 5 Hz</strong> (tiết endorphin giảm đau) kết hợp 80-100Hz, dạng sóng thưa mau, thời gian <strong>25 phút</strong>. Cứu ấm điếu ngải tại Thận Du, Đại Trường Du 10-15 phút.
                      </p>
                    </div>

                    <div>
                      <strong className="text-forest-950 block text-[11px] uppercase tracking-wide">
                        4. Thuốc Nam trong uống / ngoài chườm:
                      </strong>
                      <p className="text-muted-foreground mt-0.5">
                        - <em>Uống trong:</em> Lá lốt khô 12g (tươi 30g), Ngải cứu khô 10g (tươi 25g), Rễ cỏ xước khô 16g, Cẩu tích 16g. Sắc uống ấm ngày 1 thang.<br />
                        - <em>Chườm ngoài:</em> Lá lốt tươi 50g + Ngải cứu tươi 50g sao nóng với 100g muối hạt và gừng, chườm thắt lưng 20-30 phút/tối.
                      </p>
                    </div>

                    <div className="p-2 rounded bg-amber-50 border border-amber-200 text-amber-950 text-[11px] space-y-1">
                      <div>
                        <strong>5. Liệu trình & Mốc đánh giá:</strong> Chuẩn 10 – 15 buổi. Mốc buổi 3–5: Đánh giá giảm đau VAS giảm 30-40%; nếu không đỡ cần chụp MRI loại trừ khối u/thoát vị nặng. Tuyệt đối không cam kết khỏi 100%.
                      </div>
                      <div className="text-red-700 font-medium pt-0.5">
                        🚨 <strong>CỜ ĐỎ (CHUYỂN VIỆN KHẨN CẤP):</strong> Hội chứng chùm đuôi ngựa (bí tiểu, tê vùng yên ngựa), bàn chân rũ (liệt vận động tiến triển cấp), đau dữ dội kèm sốt cao rét run.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* EPISTEMIC PRINCIPLE & SAFETY STATEMENT */}
      <section className="py-12 bg-ivory-100/70 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto max-w-4xl text-center space-y-4">
          <div className="w-10 h-10 rounded-full bg-forest-900 text-gold-300 flex items-center justify-center mx-auto mb-2">
            <ShieldCheck className="w-5 h-5 text-gold-400" />
          </div>
          <h3 className="font-serif text-xl sm:text-2xl font-bold text-forest-950">
            Cam Kết Về Đạo Đức Dữ Liệu & An Toàn Y Tế
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            MERIDIAN AI hướng tới chuẩn hóa và số hóa tri thức Y học Cổ truyền Việt Nam dưới ánh sáng khoa học thực chứng. Toàn bộ thông số giải phẫu, vị thuốc Nam và phác đồ đều bám sát Dược điển Việt Nam V và Quyết định của Bộ Y tế.
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-xs font-medium text-forest-900 pt-2">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-forest-700" />
              Tuân thủ Luật Khám bệnh, chữa bệnh 2023 (Luật 15/2023/QH15)
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-forest-700" />
              Chuẩn Dược Điển Việt Nam V & Thập Bát Phản
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-forest-700" />
              Kiến trúc bảo mật API phía máy chủ
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
