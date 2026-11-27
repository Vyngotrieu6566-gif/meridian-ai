"use client";

import * as React from "react";
import Link from "next/navigation";
import { usePathname } from "next/navigation";
import {
  Compass,
  BookOpen,
  Sparkles,
  Search,
  Menu,
  X,
  ShieldCheck,
  Activity,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const navigationItems = [
  { name: "Trang chủ", href: "/", icon: Compass },
  { name: "Huyệt đạo", href: "/acupoints", icon: Activity },
  { name: "Kinh mạch", href: "/meridians", icon: Layers },
  { name: "Thư viện Y văn", href: "/library", icon: BookOpen },
  { name: "Tải tài liệu (Admin)", href: "/admin", icon: BookOpen },
  { name: "Trợ lý AI", href: "/chat", icon: Sparkles, highlight: true },
];

export function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/80 bg-background/95 backdrop-blur-md transition-all">
      {/* Top Banner: Verification & Source standard */}
      <div className="bg-forest-950 px-4 py-1.5 text-xs text-forest-100 flex items-center justify-between border-b border-forest-900">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="inline-flex items-center gap-1 font-medium text-gold-300">
              <ShieldCheck className="w-3.5 h-3.5 text-gold-400" />
              Chuẩn hóa WHO & Y văn Tuệ Tĩnh
            </span>
            <span className="hidden sm:inline text-forest-400">|</span>
            <span className="hidden sm:inline text-forest-300">
              Phân định 3 tầng chứng cứ: Kinh điển • Thực nghiệm • Khoa học
            </span>
          </div>
          <div className="flex items-center space-x-3 text-[11px] text-forest-300">
            <span className="hidden md:inline">Phiên bản 1.0 (MVP)</span>
            <span className="text-gold-400 font-mono">VI / Tiếng Việt</span>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo & Identity */}
          <a href="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-lg bg-forest-900 text-gold-400 flex items-center justify-center font-serif text-xl font-bold shadow-sm border border-gold-500/30 group-hover:bg-forest-800 transition-colors">
              M
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-lg font-bold tracking-tight text-forest-950 group-hover:text-forest-800 flex items-center gap-1.5">
                MERIDIAN AI
                <span className="text-[10px] font-sans font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-gold-100 text-gold-900 border border-gold-300/60">
                  RAG Y Học
                </span>
              </span>
              <span className="text-[11px] text-muted-foreground tracking-wide font-sans -mt-0.5">
                Tri thức Y học Cổ truyền & Kinh lạc
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-md transition-colors",
                    isActive
                      ? "bg-forest-100/70 text-forest-900 font-semibold"
                      : "text-charcoal-700 hover:text-forest-900 hover:bg-muted/70",
                    item.highlight &&
                      !isActive &&
                      "text-forest-800 bg-gold-50/60 border border-gold-200/50 hover:bg-gold-100/60"
                  )}
                >
                  <Icon
                    className={cn(
                      "w-4 h-4",
                      item.highlight ? "text-gold-600" : "text-forest-700"
                    )}
                  />
                  {item.name}
                  {item.highlight && (
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-gold-500 animate-pulse" />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden sm:flex items-center space-x-2">
            <a
              href="/acupoints"
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground bg-muted/60 hover:bg-muted border border-border px-3 py-1.5 rounded-md transition-colors font-mono"
            >
              <Search className="w-3.5 h-3.5 text-forest-600" />
              <span>Tra cứu nhanh...</span>
              <kbd className="hidden lg:inline-block px-1 py-0.5 text-[10px] bg-card border rounded text-muted-foreground shadow-2xs">
                ⌘K
              </kbd>
            </a>

            <a href="/chat">
              <Button size="sm" className="bg-forest-900 text-ivory-50 hover:bg-forest-800 gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-gold-400" />
                Hỏi Trợ Lý AI
              </Button>
            </a>
          </div>

          {/* Mobile menu trigger */}
          <div className="flex md:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-charcoal-700 hover:text-forest-900 hover:bg-muted rounded-md focus:outline-none"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-border bg-card/98 px-4 pt-2 pb-6 space-y-2 shadow-lg">
          <div className="py-2">
            <a
              href="/acupoints"
              className="flex items-center justify-between w-full px-3 py-2 text-xs font-mono bg-muted/70 rounded-md text-muted-foreground"
            >
              <span className="flex items-center gap-2">
                <Search className="w-4 h-4 text-forest-600" />
                Nhập tên huyệt, kinh lạc, triệu chứng...
              </span>
            </a>
          </div>
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                  isActive
                    ? "bg-forest-100 text-forest-950 font-semibold"
                    : "text-charcoal-800 hover:bg-muted"
                )}
              >
                <Icon
                  className={cn(
                    "w-5 h-5",
                    item.highlight ? "text-gold-600" : "text-forest-700"
                  )}
                />
                <span>{item.name}</span>
                {item.highlight && (
                  <Badge variant="gold" className="ml-auto text-[10px]">
                    RAG AI
                  </Badge>
                )}
              </a>
            );
          })}
          <div className="pt-2">
            <a href="/chat" onClick={() => setMobileMenuOpen(false)}>
              <Button className="w-full bg-forest-900 text-ivory-50 hover:bg-forest-800 gap-2">
                <Sparkles className="w-4 h-4 text-gold-400" />
                Bắt đầu trò chuyện với AI
              </Button>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
