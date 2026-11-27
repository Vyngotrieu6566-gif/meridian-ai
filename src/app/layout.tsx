import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

export const metadata: Metadata = {
  title: "MERIDIAN AI — Nền Tảng Tri Thức Y Học Cổ Truyền & Kinh Lạc Học",
  description:
    "Hệ thống tra cứu 14 đường kinh mạch, 361 huyệt đạo tiêu chuẩn WHO và thư viện y văn cổ truyền Việt Nam, tích hợp trợ lý AI kiểm chứng nguồn minh bạch.",
  keywords: [
    "huyệt đạo",
    "kinh mạch",
    "y học cổ truyền",
    "châm cứu",
    "điện chẩn",
    "Tuệ Tĩnh",
    "RAG AI",
    "Meridian AI",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="scroll-smooth">
      <body className="min-h-screen flex flex-col bg-background text-foreground antialiased selection:bg-forest-100 selection:text-forest-900">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
