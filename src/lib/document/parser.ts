import mammoth from 'mammoth';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { PDFParse } = require('pdf-parse');

export interface ParsedDocument {
  text: string;
  pageCount?: number;
  tables?: string[];
}

export interface DocumentChunk {
  content: string;
  pageNumber: number;
  topic?: string;
  acupointCodes: string[];
}

export interface ExtractedEntities {
  acupoints: Array<{ code: string; name_vi?: string }>;
  herbs: Array<{ name_vi: string; part_used?: string }>;
  protocols: Array<{ condition_name: string; tcm_pattern?: string }>;
}

/**
 * Extract clean text and tables from Word (.docx) or PDF (.pdf) buffers
 */
export async function extractDocumentText(
  buffer: Buffer,
  filename: string
): Promise<ParsedDocument> {
  const ext = filename.toLowerCase().split('.').pop();

  if (ext === 'docx') {
    // Mammoth handles docx
    const rawResult = await mammoth.extractRawText({ buffer });
    let text = rawResult.value || '';

    // Convert to HTML to preserve table rows
    try {
      const htmlResult = await mammoth.convertToHtml({ buffer });
      const html = htmlResult.value || '';
      // Simple table extraction
      const tableMatches = html.match(/<table[\s\S]*?<\/table>/gi) || [];
      const markdownTables: string[] = [];

      for (const t of tableMatches) {
        // Extract rows
        const rows = t.match(/<tr[\s\S]*?<\/tr>/gi) || [];
        const mdRows = rows.map((r) => {
          const cells = (r.match(/<t[dh][\s\S]*?<\/t[dh]>/gi) || []).map((c) =>
            c.replace(/<\/?[^>]+(>|$)/g, '').trim()
          );
          return `| ${cells.join(' | ')} |`;
        });
        if (mdRows.length > 0) {
          markdownTables.push(mdRows.join('\n'));
        }
      }

      if (markdownTables.length > 0) {
        text += '\n\n### BẢNG BIỂU DỮ LIỆU TRÍCH XUẤT TỪ FILE WORD:\n' + markdownTables.join('\n\n');
      }

      return { text, tables: markdownTables };
    } catch {
      return { text };
    }
  } else if (ext === 'pdf') {
    // PDFParse handles pdf
    try {
      const parser = new PDFParse({ data: buffer });
      const result = await parser.getText();
      const text = typeof result === 'string' ? result : result.text || '';
      const pageCount = result.total || result.pages?.length || 1;
      return { text, pageCount };
    } catch (err) {
      console.error('PDF parsing error:', err);
      throw new Error(`Lỗi giải mã file PDF: ${(err as Error).message}`);
    }
  } else {
    // Plain text fallback
    return { text: buffer.toString('utf-8') };
  }
}

/**
 * Split text into semantic chunks keeping context and page references
 */
export function chunkTextWithContext(
  text: string,
  chunkSize = 600,
  overlap = 100
): DocumentChunk[] {
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  const chunks: DocumentChunk[] = [];
  let currentChunk = '';
  let currentPage = 1;

  for (const para of paragraphs) {
    // Detect page markers e.g. "-- 1 of 5 --"
    const pageMatch = para.match(/--\s*(\d+)\s+of\s+\d+\s*--/i);
    if (pageMatch) {
      currentPage = parseInt(pageMatch[1], 10);
    }

    if ((currentChunk + '\n\n' + para).length > chunkSize && currentChunk.length > 0) {
      chunks.push({
        content: currentChunk.trim(),
        pageNumber: currentPage,
        acupointCodes: extractAcupointCodes(currentChunk),
      });

      // Keep overlap from end of previous chunk
      const words = currentChunk.split(/\s+/);
      const overlapText = words.slice(-Math.min(words.length, 25)).join(' ');
      currentChunk = overlapText + '\n\n' + para;
    } else {
      currentChunk = currentChunk ? currentChunk + '\n\n' + para : para;
    }
  }

  if (currentChunk.trim().length > 0) {
    chunks.push({
      content: currentChunk.trim(),
      pageNumber: currentPage,
      acupointCodes: extractAcupointCodes(currentChunk),
    });
  }

  return chunks;
}

/**
 * Extract acupoint codes mentioned in text (e.g., LI-4, ST-36, GV-20, BL-40)
 */
function extractAcupointCodes(text: string): string[] {
  const regex = /\b(LU|LI|ST|SP|HT|SI|BL|KI|PC|TE|GB|LR|GV|CV)-\d{1,2}\b/gi;
  const matches = text.match(regex) || [];
  return Array.from(new Set(matches.map((m) => m.toUpperCase())));
}

/**
 * AI Entity Extraction: automatically detect Acupoints, Herbs, and Protocols
 */
export function extractEntitiesFromText(text: string): ExtractedEntities {
  const lower = text.toLowerCase();

  // 1. Acupoints
  const acupoints: Array<{ code: string; name_vi?: string }> = [];
  const knownAcupoints = [
    { code: 'LI-4', name_vi: 'Hợp Cốc' },
    { code: 'ST-36', name_vi: 'Túc Tam Lý' },
    { code: 'SP-6', name_vi: 'Tam Âm Giao' },
    { code: 'PC-6', name_vi: 'Nội Quan' },
    { code: 'HT-7', name_vi: 'Thần Môn' },
    { code: 'BL-40', name_vi: 'Ủy Trung' },
    { code: 'GB-30', name_vi: 'Hoàn Khiêu' },
    { code: 'GV-20', name_vi: 'Bách Hội' },
    { code: 'CV-4', name_vi: 'Quan Nguyên' },
    { code: 'CV-6', name_vi: 'Khí Hải' },
    { code: 'LR-3', name_vi: 'Thái Xung' },
    { code: 'KI-3', name_vi: 'Thái Khê' },
    { code: 'TE-17', name_vi: 'Ế Phong' },
    { code: 'ST-4', name_vi: 'Địa Thương' },
    { code: 'ST-6', name_vi: 'Giáp Xa' },
    { code: 'GB-14', name_vi: 'Dương Bạch' },
    { code: 'GB-34', name_vi: 'Dương Lăng Tuyền' },
    { code: 'BL-23', name_vi: 'Thận Du' },
    { code: 'BL-25', name_vi: 'Đại Trường Du' },
  ];

  for (const kp of knownAcupoints) {
    if (lower.includes(kp.code.toLowerCase()) || lower.includes(kp.name_vi.toLowerCase())) {
      acupoints.push(kp);
    }
  }

  // 2. Herbs
  const herbs: Array<{ name_vi: string; part_used?: string }> = [];
  const knownHerbs = [
    { name_vi: 'Ngải Cứu', part_used: 'Lá' },
    { name_vi: 'Lá Lốt', part_used: 'Toàn cây, lá' },
    { name_vi: 'Đinh Lăng', part_used: 'Rễ củ, lá' },
    { name_vi: 'Cỏ Xước', part_used: 'Rễ' },
    { name_vi: 'Thiên Niên Kiện', part_used: 'Thân rễ' },
    { name_vi: 'Kê Huyết Đằng', part_used: 'Thân dây' },
    { name_vi: 'Sinh Khương (Gừng tươi)', part_used: 'Thân rễ' },
    { name_vi: 'Cam Thảo', part_used: 'Rễ' },
    { name_vi: 'Cẩu Tích', part_used: 'Thân rễ' },
    { name_vi: 'Bạch Chỉ', part_used: 'Rễ' },
  ];

  for (const kh of knownHerbs) {
    if (lower.includes(kh.name_vi.toLowerCase())) {
      herbs.push(kh);
    }
  }

  // 3. Clinical Protocols
  const protocols: Array<{ condition_name: string; tcm_pattern?: string }> = [];
  const knownProtocols = [
    { condition_name: 'Liệt Dây VII Ngoại Biên (Liệt Mặt)', tcm_pattern: 'Khẩu nhãn oa tà (Phong hàn)' },
    { condition_name: 'Đau Thần Kinh Tọa (Sciatica)', tcm_pattern: 'Tọa cốt phong (Hàn thấp tý)' },
    { condition_name: 'Hội Chứng Cổ Vai Gáy', tcm_pattern: 'Lạc chẩm / Kiên tý (Phong hàn)' },
    { condition_name: 'Thoát Vị Đĩa Đệm Thắt Lưng', tcm_pattern: 'Yêu thống (Khí trệ huyết ứ)' },
    { condition_name: 'Mất Ngủ', tcm_pattern: 'Thất miên (Tâm tỳ lưỡng hư / Âm hư hỏa vượng)' },
  ];

  for (const kp of knownProtocols) {
    if (
      lower.includes(kp.condition_name.toLowerCase()) ||
      lower.includes(kp.tcm_pattern.toLowerCase().split('(')[0].trim())
    ) {
      protocols.push(kp);
    }
  }

  return { acupoints, herbs, protocols };
}
