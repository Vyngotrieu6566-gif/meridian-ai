"use client";

import * as React from "react";
import { UploadCloud, FileText, CheckCircle2, AlertCircle, Sparkles, Layers, BookOpen, ShieldCheck, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { MASTER_DOCUMENTS } from "@/data/seed-data";

export default function AdminUploadPage() {
  const [file, setFile] = React.useState<File | null>(null);
  const [title, setTitle] = React.useState("");
  const [author, setAuthor] = React.useState("Bộ Y tế / Chuyên gia YHCT");
  const [publicationYear, setPublicationYear] = React.useState("2024");
  const [category, setCategory] = React.useState("Văn bản quy chuẩn Bộ Y tế");
  const [tier, setTier] = React.useState("Tier 2 - National Guidelines");
  const [isUploading, setIsUploading] = React.useState(false);
  const [uploadResult, setUploadResult] = React.useState<any>(null);
  const [errorMessage, setErrorMessage] = React.useState("");
  const [dragActive, setDragActive] = React.useState(false);

  // Handle Drag events
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selected = e.dataTransfer.files[0];
      setFile(selected);
      if (!title) {
        setTitle(selected.name.replace(/\.[^/.]+$/, ""));
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      if (!title) {
        setTitle(selected.name.replace(/\.[^/.]+$/, ""));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setErrorMessage("Vui lòng chọn một file .docx hoặc .pdf");
      return;
    }

    setIsUploading(true);
    setErrorMessage("");
    setUploadResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", title || file.name);
      formData.append("author", author);
      formData.append("publication_year", publicationYear);
      formData.append("category", category);
      formData.append("tier", tier);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Có lỗi xảy ra khi tải lên.");
      }

      setUploadResult(data);
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="container mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Badge variant="scientific">Cổng Quản Trị Tri Thức YHCT</Badge>
          <span className="text-xs text-muted-foreground font-mono">Ingestion & Vectorization Engine</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-forest-950 mb-2">
          Nạp Tài Liệu Y Văn, Giáo Trình & Phác Đồ (.docx / .pdf)
        </h1>
        <p className="text-sm text-muted-foreground max-w-3xl leading-relaxed">
          Tải lên các tài liệu chuyên môn Đông y, văn bản Bộ Y tế, tài liệu Điện chẩn và Nam Dược.
          Hệ thống tự động trích xuất bảng biểu, chia nhỏ đoạn (chunking), tạo Vector Embedding
          (text-embedding-004, 768 chiều) và bóc tách thực thể Huyệt - Thuốc - Phác đồ để bổ sung vào hệ thống tra cứu.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Upload Form */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Drag & Drop Zone */}
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all bg-card ${
                dragActive
                  ? "border-forest-600 bg-forest-50/50"
                  : file
                  ? "border-emerald-500 bg-emerald-50/30"
                  : "border-border hover:border-forest-500"
              }`}
            >
              <input
                type="file"
                id="file-upload"
                accept=".docx,.pdf"
                onChange={handleFileChange}
                className="hidden"
              />
              <label htmlFor="file-upload" className="cursor-pointer block">
                <div className="w-14 h-14 rounded-full bg-forest-50 border border-forest-200/80 flex items-center justify-center mx-auto mb-3 text-forest-800">
                  <UploadCloud className="w-7 h-7" />
                </div>
                {file ? (
                  <div>
                    <span className="text-sm font-bold text-emerald-800 block mb-1">
                      {file.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {(file.size / 1024).toFixed(1)} KB — Bấm để chọn file khác
                    </span>
                  </div>
                ) : (
                  <div>
                    <span className="text-sm font-bold text-forest-950 block mb-1">
                      Kéo thả file .docx hoặc .pdf vào đây, hoặc bấm để chọn file
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Hỗ trợ: Giáo trình Đông y, Phác đồ Bộ Y tế, Điện chẩn Ryodoraku, Nam Dược Thần Hiệu
                    </span>
                  </div>
                )}
              </label>
            </div>

            {/* Metadata Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-card p-5 rounded-2xl border border-border">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-forest-950 mb-1">
                  Tiêu đề tài liệu / Tên văn bản <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ví dụ: Hướng dẫn chẩn đoán và điều trị Liệt dây VII - Bộ Y tế"
                  required
                  className="w-full px-3 py-2 text-xs rounded-lg border border-border bg-muted/40 focus:outline-none focus:ring-1 focus:ring-forest-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-forest-950 mb-1">
                  Tác giả / Cơ quan ban hành
                </label>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Bộ Y tế, Tuệ Tĩnh, Hải Thượng Lãn Ông..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-border bg-muted/40 focus:outline-none focus:ring-1 focus:ring-forest-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-forest-950 mb-1">
                  Năm xuất bản / Ban hành
                </label>
                <input
                  type="number"
                  value={publicationYear}
                  onChange={(e) => setPublicationYear(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-border bg-muted/40 focus:outline-none focus:ring-1 focus:ring-forest-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-forest-950 mb-1">
                  Thể loại tài liệu
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-border bg-muted/40 focus:outline-none focus:ring-1 focus:ring-forest-600"
                >
                  <option value="Văn bản quy chuẩn Bộ Y tế">Văn bản quy chuẩn Bộ Y tế</option>
                  <option value="Giáo trình Đông y & Châm cứu">Giáo trình Đông y & Châm cứu</option>
                  <option value="Dược điển Nam Dược & Cây thuốc">Dược điển Nam Dược & Cây thuốc</option>
                  <option value="Điện chẩn & Điện sinh học Ryodoraku">Điện chẩn & Điện sinh học Ryodoraku</option>
                  <option value="Y văn cổ truyền kinh điển">Y văn cổ truyền kinh điển</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-forest-950 mb-1">
                  Tầng chứng cứ (Evidence Tier)
                </label>
                <select
                  value={tier}
                  onChange={(e) => setTier(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-border bg-muted/40 focus:outline-none focus:ring-1 focus:ring-forest-600"
                >
                  <option value="Tier 2 - National Guidelines">Tier 2 - National Clinical Guidelines (Bộ Y tế)</option>
                  <option value="Tier 1 - Classical Canon">Tier 1 - Classical Canon (Kinh điển Tuệ Tĩnh / Lãn Ông)</option>
                  <option value="Tier 3 - Textbook Reference">Tier 3 - Textbook Reference (Giáo trình ĐHY Hà Nội)</option>
                  <option value="Tier 4 - Clinical Observational">Tier 4 - Clinical Observational (Nghiên cứu lâm sàng)</option>
                </select>
              </div>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-950 flex items-start gap-2 text-xs">
                <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isUploading || !file}
              className="w-full bg-forest-900 hover:bg-forest-800 text-ivory-50 gap-2 py-3 text-sm font-semibold rounded-xl"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-gold-400" />
                  <span>Đang trích xuất văn bản, bảng biểu & tạo Vector Embedding...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-gold-400" />
                  <span>Xử Lý Tài Liệu & Nạp Vào CSDL Vector</span>
                </>
              )}
            </Button>
          </form>

          {/* Upload Success Report */}
          {uploadResult && (
            <div className="p-6 rounded-2xl bg-emerald-50/70 border border-emerald-300 space-y-4">
              <div className="flex items-center gap-2 text-emerald-950 font-bold text-base">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>{uploadResult.message}</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="bg-card p-3 rounded-xl border border-emerald-200">
                  <span className="text-muted-foreground block text-[11px]">Đoạn văn bản (Chunks):</span>
                  <strong className="text-forest-950 font-mono text-base">{uploadResult.document.chunksCount}</strong>
                </div>
                <div className="bg-card p-3 rounded-xl border border-emerald-200">
                  <span className="text-muted-foreground block text-[11px]">Bảng biểu trích xuất:</span>
                  <strong className="text-forest-950 font-mono text-base">{uploadResult.document.tablesExtracted}</strong>
                </div>
                <div className="bg-card p-3 rounded-xl border border-emerald-200">
                  <span className="text-muted-foreground block text-[11px]">Tổng số ký tự:</span>
                  <strong className="text-forest-950 font-mono text-base">{uploadResult.document.textLength}</strong>
                </div>
                <div className="bg-card p-3 rounded-xl border border-emerald-200">
                  <span className="text-muted-foreground block text-[11px]">Trạng thái kiểm duyệt:</span>
                  <strong className="text-emerald-700 font-bold">Approved (Khả dụng)</strong>
                </div>
              </div>

              {/* Extracted Entities */}
              {uploadResult.extractedEntities && (
                <div className="space-y-3 pt-2">
                  <h4 className="font-semibold text-xs text-forest-950">
                    Thực thể YHCT được AI bóc tách tự động:
                  </h4>
                  <div className="flex flex-wrap gap-1.5 text-xs">
                    {uploadResult.extractedEntities.acupoints?.map((pt: any, i: number) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-forest-900 text-gold-300 font-mono text-[11px]">
                        Huyệt {pt.code} ({pt.name_vi})
                      </span>
                    ))}
                    {uploadResult.extractedEntities.herbs?.map((h: any, i: number) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-950 text-[11px]">
                        Thuốc: {h.name_vi}
                      </span>
                    ))}
                    {uploadResult.extractedEntities.protocols?.map((p: any, i: number) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-gold-100 text-gold-950 text-[11px]">
                        Phác đồ: {p.condition_name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Existing Documents in Knowledge Base */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-border">
            <h3 className="font-serif text-lg font-bold text-forest-950 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-forest-700" />
              Kho Y Văn Hiện Có
            </h3>
            <span className="text-xs text-muted-foreground font-mono">{MASTER_DOCUMENTS.length} tài liệu</span>
          </div>

          <div className="space-y-3">
            {MASTER_DOCUMENTS.map((doc) => (
              <Card key={doc.id} className="border-border bg-card">
                <CardHeader className="p-3.5 pb-2">
                  <div className="flex items-center justify-between mb-1">
                    <Badge variant="scientific" className="text-[10px]">
                      {doc.tier.split("-")[0].trim()}
                    </Badge>
                    <span className="text-[10px] text-emerald-700 font-bold">Approved</span>
                  </div>
                  <CardTitle className="text-xs font-bold text-forest-950 leading-snug">
                    {doc.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3.5 pt-0 text-[11px] text-muted-foreground space-y-1">
                  <p>Tác giả: <strong>{doc.author}</strong> ({doc.publication_year})</p>
                  <p className="text-[10px] text-forest-700 italic">{doc.category}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
