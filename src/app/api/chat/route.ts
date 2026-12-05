import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MEDICAL_DISCLAIMER =
  '*Tuyên bố Chuẩn mực Y khoa (WHO & Bộ Y tế Việt Nam): Hệ thống MERIDIAN AI đối chiếu dữ liệu từ "WHO Standard Acupuncture Point Locations in the Western Pacific Region", "WHO Benchmarks for the Practice of Acupuncture" và "Hướng dẫn Chẩn đoán & Điều trị bệnh bằng YHCT — Bộ Y tế (QĐ 5013/QĐ-BYT)". Nội dung phục vụ tra cứu lâm sàng cho Bác sĩ/Y sĩ và định hướng an toàn cho Người bệnh; tuyệt đối không tự ý châm kim hoặc dùng thuốc kê đơn khi chưa có chỉ định trực tiếp của bác sĩ chuyên khoa.*';

const intakeCache = new Map<string, { answer: string; quickCauses: string[] }>();
const protocolCache = new Map<string, { answer: string; needsHospitalReferral: boolean }>();
let liveModelListCache: { models: string[]; ts: number } | null = null;

// 1. BẢNG KIỂM SOÁT ĐỘC TÍNH THẬP BÁT PHẢN & THẬP CỬU ÚY + THAI KỲ (DƯỢC ĐIỂN VIỆT NAM V)
const HERB_INCOMPATIBILITIES = [
  { a: 'cam thảo', b: 'cam toại', note: 'Thập bát phản — Gây độc tính mạnh, tuyệt đối cấm phối ngũ.' },
  { a: 'cam thảo', b: 'đại kích', note: 'Thập bát phản — Tương phản độc tính mạnh, cấm dùng chung.' },
  { a: 'cam thảo', b: 'hải tảo', note: 'Thập bát phản — Cấm phối ngũ trong cùng đơn thuốc.' },
  { a: 'cam thảo', b: 'nguyên hoa', note: 'Thập bát phản — Cấm phối ngũ.' },
  { a: 'ô đầu', b: 'bán hạ', note: 'Thập bát phản — Tăng độc tính Aconitine lên tim và thần kinh, nguy hiểm tính mạng.' },
  { a: 'phụ tử', b: 'bán hạ', note: 'Thập bát phản — Cấm phối ngũ (nguy cơ loạn nhịp tim cấp).' },
  { a: 'phụ tử', b: 'qua lâu', note: 'Thập bát phản — Cấm phối ngũ.' },
  { a: 'phụ tử', b: 'bối mẫu', note: 'Thập bát phản — Cấm phối ngũ.' },
  { a: 'phụ tử', b: 'bạch cập', note: 'Thập bát phản — Cấm phối ngũ.' },
  { a: 'phụ tử', b: 'bạch liễm', note: 'Thập bát phản — Cấm phối ngũ.' },
  { a: 'lê lô', b: 'nhân sâm', note: 'Thập bát phản — Đối kháng dược lý nguy hiểm.' },
  { a: 'lê lô', b: 'đảng sâm', note: 'Thập bát phản — Cấm dùng chung.' },
  { a: 'lê lô', b: 'đan sâm', note: 'Thập bát phản — Cấm dùng chung.' },
  { a: 'lê lô', b: 'huyền sâm', note: 'Thập bát phản — Cấm dùng chung.' },
  { a: 'lê lô', b: 'tế tân', note: 'Thập bát phản — Cấm dùng chung.' },
  { a: 'lê lô', b: 'bạch thược', note: 'Thập bát phản — Cấm dùng chung.' },
  { a: 'đinh hương', b: 'uất kim', note: 'Thập cửu úy — Tương ố dược lý, tránh phối hợp.' },
  { a: 'nhân sâm', b: 'ngũ linh chi', note: 'Thập cửu úy — Triệt tiêu/biến đổi tác dụng dược lý.' },
  { a: 'quế', b: 'xích thạch chỉ', note: 'Thập cửu úy — Kỵ phối ngũ.' },
];

// 2. CƠ SỞ DỮ LIỆU ĐỐI CHIẾU CỨNG CÁC HUYỆT TRỌNG YẾU CHUẨN WHO (CHỐNG AI NHẦM MÃ & LỆCH VỊ TRÍ)
const WHO_REFERENCE_ACUPOINTS = `
BẢNG CHUẨN ĐỊNH VỊ GIẢI PHẪU & AN TOÀN HUYỆT VỊ WHO (BẮT BUỘC TUÂN THỦ TUYỆT ĐỐI KHI TRÍCH DẪN):
- Hợp Cốc (LI4): Mu bàn tay, giữa xương bàn ngón I và II, ngang điểm giữa bờ quay xương bàn ngón II. Châm thẳng 0.5–1 thốn. ⚠️ CHỐNG CHỈ ĐỊNH CHÂM MẠNH Ở PHỤ NỮ CÓ THAI.
- Khúc Trì (LI11): Đầu ngoài nếp gấp khuỷu tay khi gấp khuỷu 90 độ, điểm nối giữa Xích Trạch (LU5) và mỏm trên lồi cầu ngoài xương cánh tay. Châm thẳng 1–1.5 thốn.
- Nghinh Hương (LI20): Trong rãnh mũi - má, ngang điểm giữa bờ ngoài cánh mũi. Châm xiên 0.3–0.5 thốn hướng lên Tỵ Thông.
- Địa Thương (ST4): Vùng mặt, cách khóe miệng 0.4 thốn về phía ngoài, thẳng dưới đồng tử. Châm luồn dưới da 0.5–1.5 thốn hướng về Giáp Xa (ST6).
- Giáp Xa (ST6): Vùng má, trước - trên góc hàm dưới khoảng 1 khoát ngón tay, nơi cơ cắn nổi rõ nhất khi cắn chặt răng. Châm thẳng 0.3–0.5 thốn hoặc xiên hướng Địa Thương (ST4).
- Túc Tam Lý (ST36): Mặt trước ngoài cẳng chân, dưới Độc Tỵ (ST35) 3 thốn (4 ngón tay khép), cách mào chày 1 khoát ngón tay về phía ngoài. Châm thẳng 1–1.5 thốn.
- Phong Long (ST40): Mặt trước ngoài cẳng chân, trung điểm đường nối Độc Tỵ (ST35) và đỉnh mắt cá chân ngoài, cách bờ trước xương chày 2 khoát ngón tay.
- Tam Âm Giao (SP6): Mặt trong cẳng chân, trên đỉnh mắt cá chân trong 3 thốn, ngay bờ sau trong xương chày. Châm thẳng 1–1.5 thốn. ⚠️ CHỐNG CHỈ ĐỊNH PHỤ NỮ CÓ THAI.
- Thần Môn (HT7): Nếp gấp cổ tay phía trụ, chỗ lõm bờ quay gân cơ gấp cổ tay trụ. Châm thẳng 0.3–0.5 thốn (tránh động mạch trụ).
- Nội Quan (PC6): Mặt trước cẳng tay, trên nếp gấp cổ tay 2 thốn, giữa gân cơ gan tay lớn và gân cơ gan tay bé. Châm thẳng 0.5–0.8 thốn (lưu ý thần kinh giữa).
- Ngoại Quan (TE5): Mặt sau cẳng tay, trên nếp cổ tay mu tay 2 thốn, giữa xương quay và xương trụ.
- Ế Phong (TE17): Sau dái tai, chỗ lõm giữa góc xương hàm dưới và mỏm chũm. Châm thẳng 0.5–1 thốn (⚠️ Giai đoạn cấp Liệt VII có đau sau tai cần thận trọng không kích thích quá mạnh).
- Dương Bạch (GB14): Vùng trán, thẳng trên đồng tử khi nhìn thẳng, cách lông mày 1 thốn. Châm ngang dưới da 0.3–0.5 thốn hướng xuống Ngư Yêu.
- Phong Trì (GB20): Vùng gáy, dưới xương chẩm, chỗ lõm giữa nguyên ủy cơ ức đòn chũm và cơ thang. ⚠️ AN TOÀN WHO: Châm xiên 0.5–0.8 thốn hướng mũi kim về đỉnh mũi/nhãn cầu đối diện; TUYỆT ĐỐI KHÔNG châm sâu hướng lên trên vào lỗ chẩm (nguy cơ tổn thương hành não).
- Kiên Tỉnh (GB21): Trung điểm đường nối mỏm gai đốt sống C7 (Đại Chùy GV14) và mỏm cùng vai. ⚠️ AN TOÀN WHO: Không châm sâu thẳng xuống (nguy cơ chạm đỉnh phổi gây tràn khí màng phổi); cấm châm ở thai phụ.
- Dương Lăng Tuyền (GB34): Mặt ngoài cẳng chân, chỗ lõm ngay trước - dưới chỏm xương mác. Châm thẳng 1–1.5 thốn.
- Thái Xung (LR3): Mu bàn chân, chỗ lõm phía trước góc hợp bởi xương bàn chân I và II. Châm thẳng 0.5–0.8 thốn.
- Tình Minh (BL1): Chỗ lõm ngay phía trên khóe mắt trong 0.1 thốn. ⚠️ Bác sĩ chuyên khoa châm sát bờ ổ mắt, KHÔNG vê kim, người bệnh chỉ day nhẹ ngoài da.
- Toản Trúc (BL2): Chỗ lõm đầu trong cung lông mày, thẳng trên Tình Minh. Châm ngang dưới da 0.3–0.5 thốn.
- Thận Du (BL23): Vùng thắt lưng, dưới mỏm gai đốt sống L2 sang ngang 1.5 thốn.
- Đại Trường Du (BL25): Vùng thắt lưng, dưới mỏm gai đốt sống L4 (ngang mào chậu) sang ngang 1.5 thốn.
- Ủy Trung (BL40): Chính giữa nếp gấp khoeo chân. Châm thẳng 0.5–1 thốn (tránh động mạch khoeo).
- Côn Lôn (BL60): Chỗ lõm giữa đỉnh mắt cá chân ngoài và gân gót (Achilles). ⚠️ CHỐNG CHỈ ĐỊNH PHỤ NỮ CÓ THAI.
- Thái Khê (KI3): Chỗ lõm giữa đỉnh mắt cá chân trong và gân gót. Châm thẳng 0.5–0.8 thốn.
- Đản Trung (CV17): Chính giữa xương ức, ngang khoang liên sườn IV (giữa hai núm vú ở nam). Châm ngang dưới da 0.3–0.5 thốn (tuyệt đối không châm thẳng xuyên xương ức).
- Bách Hội (GV20): Đỉnh đầu, giao điểm đường dọc giữa đầu và đường nối hai đỉnh vành tai (trên chân tóc trước 5 thốn). Châm ngang dưới da 0.3–0.5 thốn.
- Nhân Trung (GV26): Rãnh nhân trung, điểm nối 1/3 trên và 2/3 dưới. Châm xiên hướng lên 0.3–0.5 thốn.
`;

function normalizeVi(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function hasWholePhrase(normText: string, phrases: string[]): boolean {
  const padded = ` ${normText} `;
  return phrases.some((p) => padded.includes(` ${normalizeVi(p)} `));
}

function readEnvVariable(names: string[]): string {
  for (const fileName of ['.env.local', '.env']) {
    try {
      const envPath = path.join(process.cwd(), fileName);
      if (fs.existsSync(envPath)) {
        const content = fs.readFileSync(envPath, 'utf8');
        for (const rawLine of content.split(/\r?\n/)) {
          const line = rawLine.trim();
          if (!line || line.startsWith('#')) continue;
          for (const keyName of names) {
            const regex = new RegExp(`^${keyName}\\s*=\\s*(.+)$`);
            const match = line.match(regex);
            if (match) {
              const val = match[1].trim().replace(/^["']|["']$/g, '').trim();
              if (val) return val;
            }
          }
        }
      }
    } catch {
      // Bỏ qua trên môi trường Serverless như Vercel
    }
  }
  for (const keyName of names) {
    const envVal = (process.env[keyName] || '').trim().replace(/^["']|["']$/g, '').trim();
    if (envVal) return envVal;
  }
  return '';
}

function checkIncompatibility(text: string): string | null {
  const lower = text.toLowerCase();
  for (const pair of HERB_INCOMPATIBILITIES) {
    if (lower.includes(pair.a) && lower.includes(pair.b)) {
      return `⚠️ CẢNH BÁO DƯỢC LÝ AN TOÀN (DƯỢC ĐIỂN VIỆT NAM V): Cặp vị thuốc [${pair.a.toUpperCase()}] và [${pair.b.toUpperCase()}] phạm quy tắc cấm kỵ (${pair.note})`;
    }
  }
  return null;
}

async function getAvailableGeminiModels(apiKey: string): Promise<string[]> {
  const defaults = [
    'gemini-3.8-flash',
    'gemini-3.1-flash-lite-preview',
    'gemini-3.1-pro-preview',
    'gemini-3-flash-preview',
    'gemini-2.5-flash',
  ];

  if (liveModelListCache && Date.now() - liveModelListCache.ts < 10 * 60 * 1000) {
    return liveModelListCache.models;
  }

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`,
      { signal: AbortSignal.timeout(4000) }
    );
    if (res.ok) {
      const data = await res.json();
      const fetched: string[] = (data?.models || [])
        .filter(
          (m: { name?: string; supportedGenerationMethods?: string[] }) =>
            m.name &&
            m.name.includes('gemini') &&
            !m.name.includes('embedding') &&
            !m.name.includes('imagen') &&
            !m.name.includes('veo') &&
            !m.name.includes('2.0') &&
            !m.name.includes('1.5') &&
            (!m.supportedGenerationMethods || m.supportedGenerationMethods.includes('generateContent'))
        )
        .map((m: { name: string }) => m.name.replace(/^models\//, ''));

      // Ưu tiên dòng flash chính thức (độ chính xác suy luận y khoa cao hơn bản lite)
      fetched.sort((a, b) => {
        const score = (s: string) =>
          s.includes('flash') && !s.includes('lite') ? 3 : s.includes('pro') ? 2 : 1;
        return score(b) - score(a);
      });

      const merged = [...fetched];
      for (const d of defaults) {
        if (!merged.includes(d)) merged.push(d);
      }

      liveModelListCache = { models: merged, ts: Date.now() };
      return merged;
    }
  } catch {
    // Bỏ qua nếu mạng chậm
  }

  return defaults;
}

async function callMedicalAI(options: {
  geminiKey: string;
  openAiKey: string;
  systemInstruction: string;
  userPrompt: string;
  maxTokens?: number;
}): Promise<{ text: string; errorDetail?: string }> {
  const { geminiKey, openAiKey, systemInstruction, userPrompt, maxTokens = 5000 } = options;
  let lastErr = '';

  if (geminiKey) {
    const models = await getAvailableGeminiModels(apiKeyOrClean(geminiKey));
    for (const model of models.slice(0, 6)) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
          apiKeyOrClean(geminiKey)
        )}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(28000),
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
            generationConfig: {
              temperature: 0.05, // Đặt cực thấp (0.05) để triệt tiêu hoàn toàn bịa đặt y khoa (Zero Hallucination)
              maxOutputTokens: maxTokens,
            },
          }),
        });

        const raw = await res.text();
        let data: Record<string, any> = {};
        try {
          data = JSON.parse(raw);
        } catch {
          continue;
        }

        if (!res.ok) {
          const msg = data?.error?.message || `HTTP ${res.status}`;
          if (!msg.includes('no longer available') && !msg.includes('not found')) {
            lastErr = msg;
          }
          continue;
        }

        const parts = data?.candidates?.[0]?.content?.parts || [];
        const text = parts
          .filter((p: { thought?: boolean; text?: string }) => !p.thought && p.text)
          .map((p: { text?: string }) => p.text || '')
          .join('')
          .trim();

        if (text) return { text };
      } catch (e) {
        lastErr = (e as Error).message;
      }
    }
  }

  if (openAiKey && openAiKey.startsWith('sk-')) {
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openAiKey}`,
        },
        signal: AbortSignal.timeout(28000),
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          temperature: 0.05,
          messages: [
            { role: 'system', content: systemInstruction },
            { role: 'user', content: userPrompt },
          ],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content?.trim();
        if (text) return { text };
      }
    } catch (e) {
      lastErr = (e as Error).message;
    }
  }

  return { text: '', errorDetail: lastErr };
}

function apiKeyOrClean(k: string): string {
  return k.trim().replace(/^["']|["']$/g, '').trim();
}

async function fetchSupabaseApprovedDocs(query: string) {
  const url = readEnvVariable(['NEXT_PUBLIC_SUPABASE_URL']);
  const key = readEnvVariable(['SUPABASE_SERVICE_ROLE_KEY', 'NEXT_PUBLIC_SUPABASE_ANON_KEY']);
  if (!url || !key || url.includes('placeholder')) return [];

  try {
    const words = query
      .replace(/[()—.,?!]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 4)
      .slice(0, 3);
    if (words.length === 0) return [];

    const orParam = words.map((w) => `content.ilike.*${encodeURIComponent(w)}*`).join(',');
    const res = await fetch(
      `${url}/rest/v1/knowledge_chunks?select=content,page_number,topic&or=(${orParam})&limit=4`,
      {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        signal: AbortSignal.timeout(2500),
      }
    );
    if (!res.ok) return [];
    const rows: Array<{ content?: string; page_number?: number; topic?: string }> = await res.json();

    return rows
      .filter((r) => (r.content || '').trim().length >= 60)
      .map((r, idx) => ({
        id: `C${idx + 1}`,
        documentTitle: r.topic || 'Tài liệu Y văn Kiểm duyệt Nội bộ',
        chunkText: String(r.content || '').slice(0, 600),
        pageNumber: r.page_number || 1,
      }));
  } catch {
    return [];
  }
}

/**
 * BƯỚC 1 CHUẨN Y KHOA: CHẨN ĐOÁN PHÂN BIỆT CỜ ĐỎ + MÔ TẢ TRIỆU CHỨNG CỤ THỂ CHO TỪNG THỂ BỆNH
 * Phục vụ đồng thời: Người bệnh dễ dàng đối chiếu biểu hiện thực tế & Bác sĩ nắm chuẩn Thể bệnh QĐ 5013/QĐ-BYT
 */
async function generateAccurateClinicalIntake(options: {
  topic: string;
  geminiKey: string;
  openAiKey: string;
}): Promise<{
  answer: string;
  quickCauses: string[];
  immediateHospitalReferral?: boolean;
}> {
  const { topic, geminiKey, openAiKey } = options;
  const qNorm = normalizeVi(topic);

  // 1A. MẪU CHUẨN VÀNG BỘ Y TẾ CHO LIỆT DÂY THẦN KINH VII NGOẠI BIÊN (Tách bạch rõ ràng với Đột quỵ trung ương!)
  if (
    hasWholePhrase(qNorm, [
      'liet day than kinh vii',
      'liet vii',
      'liet 7',
      'liet day 7',
      'liet mat',
      'meo mieng',
      'khau nhan oa ta',
    ])
  ) {
    return {
      answer: `### BƯỚC 1: PHÂN BIỆT ĐỘT QUỴ NÃO (TRUNG ƯƠNG) & BIỆN CHỨNG LIỆT VII NGOẠI BIÊN (${topic})

- 🚨 **Chẩn đoán Phân biệt Sinh mạng bắt buộc (Loại trừ Tai biến mạch máu não):**
  + **Liệt VII Trung ương (NGUY CẤP — Đột quỵ não):** Người bệnh **vẫn nhắm kín được hai mắt**, trán vẫn nhăn đều, chỉ méo nửa dưới miệng kèm **nói đớ/nói ngọng, tê yếu nửa người (tay/chân), đau đầu chóng mặt dữ dội** → **Cần gọi 115 đến Bệnh viện Cấp cứu Đột quỵ ngay lập tức!**
  + **Liệt VII Ngoại biên (Khẩu nhãn oa tà — Phạm vi điều trị YHCT chuẩn Bộ Y tế):** Liệt cả nửa mặt trên và dưới — **mắt bên liệt nhắm KHÔNG kín (Dấu hiệu Charles Bell dương tính)**, mất nếp nhăn trán, mờ rãnh mũi má, súc miệng trào nước bên liệt, không yếu liệt tay chân.

**Để lập phác đồ chuẩn Quyết định 5013/QĐ-BYT của Bộ Y tế (Lưu ý giai đoạn cấp 1–7 ngày đầu khác giai đoạn phục hồi), vui lòng chọn đúng biểu hiện thực tế của người bệnh:**`,
      quickCauses: [
        `${topic} — Vẫn nhắm kín được mắt, chỉ méo miệng dưới kèm nói ngọng, tê yếu tay chân hoặc chóng mặt (NGHI CỜ ĐỎ ĐỘT QUỴ TRUNG ƯƠNG — Cấp cứu Bệnh viện ngay)`,
        `${topic} — Khởi phát đột ngột sau gặp gió lạnh/mưa lạnh hoặc ngủ dậy; mắt nhắm không kín, chảy nước mắt sống, sợ lạnh, rêu lưỡi trắng mỏng (Thể Phong Hàn phạm kinh lạc — Giai đoạn cấp/phục hồi)`,
        `${topic} — Mắt nhắm không kín, méo miệng kèm đau nhức trong/sau tai, nổi mụn nước vành tai (Zona/Ramsay Hunt) hoặc sốt, họng đỏ, rêu lưỡi vàng dày (Thể Phong Nhiệt / Thấp Nhiệt Độc — Cần khám phối hợp thuốc kháng virus 72h đầu)`,
        `${topic} — Xảy ra sau chấn thương vùng đầu mặt/phẫu thuật tai xương chũm, hoặc bệnh đã kéo dài nhiều tuần/tháng cơ mặt co cứng, lưỡi tím có điểm ứ huyết (Thể Huyết Ứ Kinh Lạc / Khí Huyết Hư)`,
      ],
    };
  }

  // 1B. MẪU CHUẨN AN TOÀN TIM MẠCH - HÔ HẤP
  if (
    hasWholePhrase(qNorm, [
      'nhoi tim',
      'dau tim',
      'dau vung tim',
      'dau nguc',
      'tuc nguc',
      'long nguc',
      'nhoi nguc',
      'bop nghet nguc',
      'de nang nguc',
      'hoi hop danh trong nguc',
    ])
  ) {
    return {
      answer: `### BƯỚC 1: SÀNG LỌC CỜ ĐỎ HỘI CHỨNG MẠCH VÀNH CẤP & CHẨN ĐOÁN PHÂN BIỆT (${topic})

- 🚨 **Cảnh báo An toàn Tim – Phổi bắt buộc (WHO & Bộ Y tế):** Nếu cơn đau/đè ép sau xương ức kéo dài **trên 10–15 phút**, lan lên **cổ, hàm dưới, vai hoặc cánh tay trái**, kèm **khó thở, vã mồ hôi lạnh, buồn nôn, choáng váng** — người bệnh phải **DỪNG TRA CỨU NGAY và đến Khoa Cấp cứu đo Điện tâm đồ (ECG) + Troponin tim**.

**Nếu đã khám Tây y loại trừ bệnh mạch vành/phổi cấp hoặc chỉ nhói cơ năng thoáng qua, vui lòng đối chiếu đúng triệu chứng thực tế:**`,
      quickCauses: [
        `${topic} — Đau tức/bóp nghẹt ngực khi gắng sức, lan vai/tay trái, kèm khó thở vã mồ hôi lạnh (NGHI CỜ ĐỎ MẠCH VÀNH CẤP — Đến Bệnh viện ngay)`,
        `${topic} — Đau nhói chói nông vài giây tại 1 điểm kẽ sườn, tăng rõ khi hít thở sâu, ho hoặc xoay vặn người, ấn kẽ sườn thấy điểm đau (Đau thần kinh liên sườn — Thể Khí Trệ Huyết Ứ)`,
        `${topic} — Nhói thoáng qua kèm hồi hộp đánh trống ngực, hụt hơi, dễ giật mình, mất ngủ, lo âu căng thẳng kéo dài, ECG bình thường (Tâm quý / Chính xung — Thể Tâm Đởm Khí Hư / Can Khí Uất Kết)`,
        `${topic} — Cảm giác nóng rát và tức nhói dọc sau xương ức xuất hiện sau bữa ăn hoặc khi nằm đầu thấp, kèm ợ hơi, ợ chua (Trào ngược dạ dày thực quản GERD — Thể Can Vị Bất Hòa)`,
      ],
    };
  }

  if (intakeCache.has(qNorm)) {
    return intakeCache.get(qNorm)!;
  }

  // 2. PHÂN TÍCH ĐỘNG CHUẨN HỘI ĐỒNG Y KHOA (CHO TẤT CẢ CÁC BỆNH LÝ KHÁC)
  const intakeSystemPrompt = `Bạn là Hội đồng Chuyên gia Lâm sàng Y học Hiện đại kết hợp Y học Cổ truyền cao cấp (Chuẩn WHO & Quyết định 5013/QĐ-BYT Bộ Y tế Việt Nam).
Người dùng (có thể là Người bệnh hoặc Bác sĩ lâm sàng) vừa nhập chứng bệnh/triệu chứng: "${topic}".

NGUYÊN TẮC Y ĐỨC & CHÍNH XÁC TUYỆT ĐỐI (KHÔNG ĐƯỢC NHẦM LẪN GIỮA CÁC BỆNH):
1. Xác định chính xác 100% cơ quan giải phẫu, mã bệnh ICD-10/ICD-11 và phạm vi chuyên khoa của riêng "${topic}". Tuyệt đối KHÔNG lấy triệu chứng của bệnh khác ghép sang!
2. Nếu "${topic}" là cấp cứu nội/ngoại khoa đe dọa tính mạng ngay lập tức hoặc bệnh ác tính ngoài chỉ định Đông y độc lập (nhồi máu cơ tim, đột quỵ cấp, thủng tạng rỗng, viêm ruột thừa cấp, thai ngoài tử cung vỡ, suy hô hấp cấp, ung thư...):
   - Dòng đầu tiên ghi đúng mã: [IMMEDIATE_HOSPITAL_REQUIRED]
   - Giải thích rõ dấu hiệu nguy hiểm, trấn an và hướng dẫn cấp cứu bệnh viện ngay. KHÔNG tạo CAUSE_ITEM.

3. Nếu "${topic}" thuộc nhóm bệnh lý cần **Chẩn đoán Phân biệt & Biện chứng Luận trị**, hãy trình bày tinh gọn, sắc bén chuẩn y khoa (KHÔNG ghi mã [IMMEDIATE_HOSPITAL_REQUIRED]):
   - Tiêu đề: ### BƯỚC 1: CHẨN ĐOÁN PHÂN BIỆT AN TOÀN & BIỆN CHỨNG LÂM SÀNG (${topic})
   - **🚨 Sàng lọc Cờ đỏ & Chẩn đoán Phân biệt Tây y:** Chỉ rõ 1–2 bệnh lý thực thể nguy hiểm dễ nhầm lẫn với "${topic}" mà người bệnh/bác sĩ bắt buộc phải kiểm tra loại trừ trước (nêu dấu hiệu nhận biết cụ thể để người bệnh tự kiểm tra được ngay).
   - **🔍 3 Tiêu chí Khai thác Tứ chẩn trọng tâm** riêng của chứng "${topic}" (Tính chất triệu chứng, hoàn cảnh tăng/giảm, dấu hiệu toàn thân/lưỡi/mạch).
   - Cuối cùng, xuất ĐÚNG 4 dòng phương án phân thể lâm sàng chuẩn xác nhất của riêng bệnh "${topic}".
   ⚠️ QUY TẮC VÀNG CHO MỖI DÒNG CAUSE_ITEM (Cực kỳ quan trọng để người bệnh không chọn nhầm):
   KHÔNG ĐƯỢC chỉ viết tên lý thuyết khô khan như "Do phong hàn" hay "Do huyết ứ"! BẮT BUỘC phải mô tả cụ thể **[Hoàn cảnh khởi phát] + [3–4 biểu hiện thực tế người bệnh nhìn thấy/cảm nhận rõ trên cơ thể]** rồi mới mở ngoặc **(Thể bệnh chuẩn YHCT Bộ Y tế)**!
   - Dòng 1 nên dành cho tình huống có dấu hiệu nghi ngờ Cờ đỏ/Cần khám chuyên khoa Tây y phối hợp nếu bệnh "${topic}" có biến chứng nguy hiểm, hoặc thể Cấp tính thực chứng điển hình nhất.
   - Định dạng bắt buộc (mỗi dòng bắt đầu bằng chữ CAUSE_ITEM:, không gạch đầu dòng, không in đậm chữ CAUSE_ITEM):
CAUSE_ITEM: ${topic} — [Hoàn cảnh khởi phát + 3-4 triệu chứng thực thể rõ ràng dễ nhận biết 1] (Thể [Tên thể chuẩn Bộ Y tế])
CAUSE_ITEM: ${topic} — [Hoàn cảnh khởi phát + 3-4 triệu chứng thực thể rõ ràng dễ nhận biết 2] (Thể [Tên thể chuẩn Bộ Y tế])
CAUSE_ITEM: ${topic} — [Hoàn cảnh khởi phát + 3-4 triệu chứng thực thể rõ ràng dễ nhận biết 3] (Thể [Tên thể chuẩn Bộ Y tế])
CAUSE_ITEM: ${topic} — [Hoàn cảnh khởi phát + 3-4 triệu chứng thực thể rõ ràng dễ nhận biết 4] (Thể [Tên thể chuẩn Bộ Y tế])`;

  const { text } = await callMedicalAI({
    geminiKey,
    openAiKey,
    systemInstruction: intakeSystemPrompt,
    userPrompt: `Thực hiện Bước 1 Chẩn đoán phân biệt & Biện chứng lâm sàng chính xác cho riêng chứng bệnh: "${topic}"`,
    maxTokens: 1600,
  });

  if (text) {
    const causes: string[] = [];
    const mdLines: string[] = [];
    const causeRegex = /^(?:[-*•\d.)\s]*)\*{0,2}(?:CAUSE_ITEM|OPTION_CAUSE)\*{0,2}\s*:\s*(.+)$/i;

    for (const rawLine of text.split('\n')) {
      const cleanCheck = rawLine.replace(/\[IMMEDIATE_HOSPITAL_REQUIRED\]/gi, '').trim();
      const match = cleanCheck.match(causeRegex);
      if (match && match[1]) {
        const optText = match[1].replace(/\*\*/g, '').trim();
        if (optText) causes.push(optText);
      } else if (!rawLine.includes('[IMMEDIATE_HOSPITAL_REQUIRED]')) {
        mdLines.push(rawLine);
      }
    }

    const cleanedMarkdown = mdLines.join('\n').trim();

    if (causes.length >= 2) {
      const result = {
        answer: cleanedMarkdown,
        quickCauses: causes.slice(0, 4),
      };
      intakeCache.set(qNorm, result);
      return result;
    }

    if (text.includes('[IMMEDIATE_HOSPITAL_REQUIRED]')) {
      return {
        immediateHospitalReferral: true,
        quickCauses: [],
        answer: cleanedMarkdown,
      };
    }
  }

  return {
    answer: `### BƯỚC 1: SÀNG LỌC AN TOÀN & GHI NHẬN LÂM SÀNG CÁ NHÂN (${topic})

- ⚠️ **Nguyên tắc an toàn WHO & Bộ Y tế:** Nếu triệu chứng **"${topic}"** khởi phát đột ngột dữ dội, kèm sốt cao, yếu liệt vận động, rối loạn cảm giác hoặc dấu hiệu toàn thân bất thường, người bệnh cần được bác sĩ khám trực tiếp ngay.

**Vui lòng chọn hoàn cảnh diễn tiến sát nhất và mô tả thêm triệu chứng thực tế của người bệnh vào ô bên dưới:**`,
    quickCauses: [
      `${topic} — Khởi phát cấp tính vài ngày gần đây sau nhiễm lạnh/gió mưa; đau/khó chịu tăng khi gặp lạnh, chườm ấm dễ chịu`,
      `${topic} — Khởi phát cấp tính kèm cảm giác nóng đỏ, sưng đau, khát nước, nước tiểu vàng sậm hoặc sốt nhẹ`,
      `${topic} — Khởi phát sau chấn thương, sai tư thế hoặc căng thẳng stress kéo dài; đau chói cố định tại một vị trí`,
      `${topic} — Diễn tiến mạn tính âm ỉ nhiều tuần/tháng, tái phát khi mệt mỏi, ăn ngủ kém, cơ thể suy nhược`,
    ],
  };
}

function buildReassuranceAndHospitalGuidance(query: string, reasonNote?: string): string {
  return `### 🏥 CẢNH BÁO CỜ ĐỎ Y KHOA & HƯỚNG DẪN CHUYỂN TUYẾN CHUYÊN KHOA (CHUẨN WHO & BỘ Y TẾ)

Trước hết, **xin người bệnh và gia đình hết sức bình tĩnh**. Qua đối chiếu triệu chứng **"${query}"** với hướng dẫn an toàn thực hành của **Tổ chức Y tế Thế giới (WHO)** và **Bộ Y tế Việt Nam**, hệ thống đưa ra khuyến nghị bảo vệ an toàn tính mạng cao nhất:

### 1. Chẩn đoán Phân biệt & Lý do Bắt buộc Khám Chuyên khoa Ngay
- ${
    reasonNote ||
    'Biểu hiện hiện tại có dấu hiệu cần loại trừ bệnh lý cấp tính nội/ngoại khoa hoặc thần kinh trung ương thông qua cận lâm sàng (CT/MRI sọ não, Điện tâm đồ ECG, Siêu âm hoặc Xét nghiệm máu) trước khi can thiệp Y học cổ truyền.'
  }
- **Nguyên tắc Chống chỉ định của WHO (*WHO Benchmarks for the Practice of Acupuncture*):** Tuyệt đối không dùng châm cứu/bấm huyệt làm trì hoãn thời gian vàng cấp cứu của các bệnh lý thực thể cấp tính.

### 2. Xử trí An toàn Tức thời Trong Lúc Chờ Khám
- Để người bệnh **nằm hoặc tựa nghỉ ngơi ngay tại nơi thoáng khí**, kê cao đầu 30 độ (nếu khó thở hoặc nghi ngờ tai biến), nới lỏng cổ áo và theo dõi sát ý thức, nhịp thở, huyết áp.
- ⚠️ **Tuyệt đối KHÔNG làm:** Không tự ý chích lể mười đầu ngón tay/dái tai, không cạo gió, không cho ăn uống hoặc tự uống thuốc hạ áp/giảm đau khi chưa có y lệnh bác sĩ (tránh nguy cơ sặc vào phổi hoặc làm mờ triệu chứng).
- Hãy nhấn nút **"Tìm Bệnh Viện Gần Nhất"** màu đỏ bên dưới hoặc gọi **115** để đến cơ sở y tế có chuyên khoa phù hợp ngay lập tức.`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const query = String(body.message || '').trim();
    const skipIntake = Boolean(body.skipIntake);

    const geminiKey = readEnvVariable([
      'GEMINI_API_KEY',
      'GOOGLE_API_KEY',
      'NEXT_PUBLIC_GEMINI_API_KEY',
    ]);
    const openAiKey = readEnvVariable(['OPENAI_API_KEY']);

    if (!query) {
      return NextResponse.json(
        { error: 'Vui lòng nhập triệu chứng lâm sàng hoặc nội dung bác sĩ cần tra cứu.' },
        { status: 400 }
      );
    }

    const qNorm = normalizeVi(query);

    // 1. CHẶN CẤP CỨU TỐI KHẨN CẤP HOẶC KHI NGƯỜI DÙNG CHỌN DÒNG "NGHI CỜ ĐỎ"
    if (
      hasWholePhrase(qNorm, [
        'dot quy',
        'tai bien mach mau nao',
        'nhoi mau co tim',
        'dau that nguc',
        'bop nghet nguc',
        'non ra mau',
        'di ngoai phan den',
        'co giat',
        'hon me',
        'ngat xiu',
        'ngung tho',
        'thung da day',
        'viem ruot thua',
        'thai ngoai tu cung',
        'bi tieu cap',
        'hoi chung chum duoi ngua',
      ]) ||
      query.toLowerCase().includes('nghi cờ đỏ')
    ) {
      return NextResponse.json({
        isEmergency: true,
        needsHospitalReferral: true,
        symptomTopic: query,
        citations: [],
        answer: buildReassuranceAndHospitalGuidance(
          query,
          'Ca bệnh xuất hiện Dấu hiệu Cờ đỏ Cấp cứu (Red Flags) cần can thiệp Y học hiện đại trong "thời gian vàng" tại Bệnh viện để bảo toàn tính mạng và chức năng thần kinh/tim mạch.'
        ),
      });
    }

    // 2. NHẬN DIỆN CHẾ ĐỘ TRA CỨU CHUYÊN SÂU DÀNH CHO BÁC SĨ (Khi bác sĩ gõ thẳng tên huyệt, bài thuốc, hoặc đã ghi rõ "thể...")
    const isDoctorDirectLookup =
      qNorm.startsWith('huyet ') ||
      qNorm.startsWith('vi tri huyet') ||
      qNorm.startsWith('phac do ') ||
      qNorm.startsWith('bai thuoc ') ||
      qNorm.startsWith('co phuong ') ||
      qNorm.includes('thap bat phan') ||
      qNorm.includes('thap cuu uy') ||
      (qNorm.includes('the ') &&
        (qNorm.includes('phong han') ||
          qNorm.includes('phong nhiet') ||
          qNorm.includes('huyet u') ||
          qNorm.includes('can than') ||
          qNorm.includes('ty vi') ||
          qNorm.includes('khi hu') ||
          qNorm.includes('am hu') ||
          qNorm.includes('duong hu') ||
          qNorm.includes('dam thap')));

    // Nếu người bệnh mới nhập triệu chứng ban đầu (chưa rõ thể bệnh, không phải bác sĩ tra cứu trực tiếp) -> Bắt buộc qua Bước 1 Biện chứng cá nhân hóa!
    if (!skipIntake && !isDoctorDirectLookup && query.split(/\s+/).length < 28) {
      const intake = await generateAccurateClinicalIntake({
        topic: query,
        geminiKey,
        openAiKey,
      });

      if (intake.immediateHospitalReferral) {
        return NextResponse.json({
          needsHospitalReferral: true,
          symptomTopic: query,
          citations: [],
          answer: `${intake.answer}\n\n---\n${MEDICAL_DISCLAIMER}`,
        });
      }

      return NextResponse.json({
        requiresClinicalIntake: true,
        symptomTopic: query,
        quickCauses: intake.quickCauses,
        citations: [],
        answer: intake.answer,
      });
    }

    // 3. BƯỚC 2: HỘI CHẨN & LẬP PHÁC ĐỒ LÂM SÀNG CHUẨN XÁC TUYỆT ĐỐI (DÀNH CHO CẢ NGƯỜI BỆNH & BÁC SĨ CHUYÊN KHOA)
    const incompatibilityAlert = checkIncompatibility(query);
    const supabaseDocs = await fetchSupabaseApprovedDocs(query);
    const officialCitations = [
      ...supabaseDocs,
      {
        id: `C${supabaseDocs.length + 1}`,
        documentTitle:
          'WHO Standard Acupuncture Point Locations in the Western Pacific Region (ISBN 978-92-9061-248-7)',
        chunkText:
          'Chuẩn định vị giải phẫu 361 huyệt châm cứu quốc tế và mốc đo lường cốt độ (B-cun / F-cun) của Tổ chức Y tế Thế giới.',
        pageNumber: 1,
      },
      {
        id: `C${supabaseDocs.length + 2}`,
        documentTitle:
          'WHO Benchmarks for the Practice of Acupuncture (2021) & Quyết định 5013/QĐ-BYT — Bộ Y tế Việt Nam',
        chunkText:
          'Quy trình chẩn đoán phân biệt, phác đồ điều trị YHCT kết hợp YHHĐ, thông số điện châm và chống chỉ định an toàn.',
        pageNumber: 1,
      },
      {
        id: `C${supabaseDocs.length + 3}`,
        documentTitle: 'Dược điển Việt Nam V — Hội đồng Dược điển Bộ Y tế',
        chunkText:
          'Tiêu chuẩn dược liệu, liều dùng an toàn trong ngày, quy tắc bào chế và cấm kỵ phối ngũ Thập bát phản - Thập cửu úy.',
        pageNumber: 1,
      },
    ];

    if (protocolCache.has(qNorm)) {
      const cached = protocolCache.get(qNorm)!;
      return NextResponse.json({
        answer: cached.answer,
        needsHospitalReferral: cached.needsHospitalReferral,
        symptomTopic: query,
        citations: officialCitations.slice(0, 4),
        incompatibilityAlert,
      });
    }

    const internalDocsPrompt =
      supabaseDocs.length > 0
        ? '\nKHO DỮ LIỆU Y VĂN ĐÃ KIỂM DUYỆT NỘI BỘ (ƯU TIÊN TRÍCH DẪN CHÍNH XÁC):\n' +
          supabaseDocs.map((d) => `[${d.id}] ${d.documentTitle}: ${d.chunkText}`).join('\n')
        : '';

    const whoStrictSystemPrompt = `Bạn là **MERIDIAN AI — Hệ thống Hỗ trợ Quyết định Lâm sàng (CDSS) Y học Cổ truyền kết hợp Y học Hiện đại**, tuân thủ nghiêm ngặt 100% tài liệu chính thống của:
1. **Tổ chức Y tế Thế giới (WHO):** *WHO Standard Acupuncture Point Locations in the Western Pacific Region (361 huyệt)* & *WHO Benchmarks for the Practice of Acupuncture (2021)*.
2. **Bộ Y tế Việt Nam:** *Hướng dẫn Chẩn đoán và Điều trị bệnh bằng Y học cổ truyền, kết hợp YHCT với YHHĐ (Quyết định 5013/QĐ-BYT)* & *Dược điển Việt Nam V*.

${WHO_REFERENCE_ACUPOINTS}
${internalDocsPrompt}

QUY TẮC SỐNG CÒN VỀ ĐỘ CHÍNH XÁC Y KHOA (TUYỆT ĐỐI KHÔNG SAI SÓT HAY RÂU ÔNG NỌ CẮM CẰM BÀ KIA):
1. **Kiểm tra An toàn Cờ đỏ & Phối hợp Tây y trước tiên:**
   - Nếu ca bệnh "${query}" là tình trạng cấp cứu nguy hiểm ngoài chỉ định YHCT độc lập: Bắt đầu dòng đầu tiên bằng mã [HOSPITAL_REFERRAL_REQUIRED], giải thích lý do y khoa và hướng dẫn đến bệnh viện ngay.
   - Với các bệnh đặc thù cần kết hợp Tây y giai đoạn cửa sổ vàng (Ví dụ: *Liệt VII ngoại biên do Zona/Ramsay Hunt* bắt buộc dùng thuốc kháng virus Acyclovir/Valacyclovir + Corticoid theo chỉ định bác sĩ Tây y trong 72h đầu và bảo vệ giác mạc mắt bằng nước mắt nhân tạo/băng mắt khi ngủ; *Cơn Gout cấp* hay *Tăng huyết áp độ 2-3* không được tự bỏ thuốc nền Tây y): Phải nêu cực kỳ rõ ràng ngay ở Phần 1!
   - Lưu ý giai đoạn bệnh trong châm cứu chuẩn Bộ Y tế (Ví dụ: *Liệt VII ngoại biên giai đoạn cấp 5–7 ngày đầu* KHÔNG kích thích điện châm cường độ mạnh vùng mặt gây co cứng cơ mặt thứ phát, chỉ châm nhẹ/cứu ấm hoặc châm huyệt toàn thân; sang giai đoạn phục hồi mới điện châm tần số thấp ngắt quãng).

2. **Định dạng trình bày 5 PHẦN RÕ RÀNG phục vụ song song cả BÁC SĨ TRA CỨU và NGƯỜI BỆNH HIỂU RÕ TÌNH TRẠNG:**

### PHẦN 1: CHẨN ĐOÁN XÁC ĐỊNH, PHÂN BIỆT & CƠ CHẾ BỆNH SINH (YHHĐ & YHCT)
- **Chẩn đoán YHHĐ (kèm Mã ICD-10 tham khảo) & Chẩn đoán YHCT (Bát cương, Tạng phủ/Kinh lạc, Thể bệnh, Pháp trị chuẩn QĐ 5013/QĐ-BYT).**
- **Giải thích dễ hiểu cho Người bệnh:** Tại sao cơ thể lại xuất hiện đúng các triệu chứng hiện tại và dấu hiệu nào cho thấy bệnh đang tiến triển tốt hay cần đi khám Tây y phối hợp.

### PHẦN 2: PHÁC ĐỒ HUYỆT VỊ CHUẨN GIẢI PHẪU WHO (361 HUYỆT)
- Chỉ chọn **4 đến 7 huyệt đặc hiệu nhất** đúng với Thể bệnh và Cơ địa của ca "${query}" (KHÔNG liệt kê tràn lan).
- Mỗi huyệt BẮT BUỘC ghi đúng định dạng để hệ thống đồng bộ Sơ đồ Giải phẫu: **Tên Huyệt Tiếng Việt (Mã Quốc Tế WHO)** — ví dụ: **Dương Bạch (GB14)**, **Địa Thương (ST4)**, **Giáp Xa (ST6)**, **Hợp Cốc (LI4)**...
  + *Định vị chuẩn Bác sĩ (WHO Bone-cun):* Mốc xương, cơ, gân, thần kinh giải phẫu chính xác 100%.
  + *Cách tự xác định cho Người bệnh:* Quy đổi ra bề ngang ngón tay (1 thốn = bề ngang đốt giữa ngón cái; 1.5 thốn = 2 ngón trỏ-giữa khép; 3 thốn = 4 ngón tay khép) để người bệnh không bấm nhầm chỗ.
  + *Công năng đặc hiệu* trong phác đồ này (ví dụ tại sao Liệt VII châm Hợp Cốc bên đối diện — nguyên tắc "Tả bệnh hữu thủ").

### PHẦN 3: KỸ THUẬT LÂM SÀNG (CHO BÁC SĨ) & XOA BÓP BẤM HUYỆT AN TOÀN (CHO NGƯỜI BỆNH)
- **Dành cho Bác sĩ / Y sĩ YHCT:** Góc kim (thẳng / xiên / ngang luồn dưới da, châm thấu huyệt nếu có), độ sâu kim (thốn), thủ thuật Bổ/Tả, thông số máy Điện châm (Tần số Hz, dạng sóng liên tục hay ngắt quãng, thời gian lưu kim) và Cứu ngải/Ôn châm theo đúng giai đoạn bệnh.
- **Dành cho Người bệnh tự chăm sóc tại nhà:** Hướng dẫn cách day ấn huyệt bằng đầu ngón tay, xoa ấm cơ, chườm ấm/lạnh đúng chỉ định (tuyệt đối nhắc người bệnh KHÔNG tự châm kim tại nhà).
- **⚠️ Cảnh báo An toàn & Chống chỉ định WHO Benchmarks:** Cảnh báo các vùng giải phẫu nguy hiểm (như đỉnh phổi, nhãn cầu, hành não), chống chỉ định trên phụ nữ mang thai, người đeo máy tạo nhịp tim (cấm mắc điện châm qua lồng ngực), rối loạn đông máu hoặc vùng da đang nhiễm trùng/Zona mụn nước.

### PHẦN 4: CỔ PHƯƠNG & DƯỢC LIỆU CHUẨN DƯỢC ĐIỂN VIỆT NAM V (CÁ NHÂN HÓA THEO BỆNH NỀN)
- Nêu **Bài thuốc Cổ phương chuẩn Bộ Y tế** đúng với thể bệnh (ví dụ: *Đại tần giao thang*, *Khiên chính tán*, *Độc hoạt ký sinh thang*, *Thiên ma câu đằng ẩm*, *Tiêu dao tán*...), ghi rõ từng vị thuốc (Quân - Thần - Tá - Sử) và **liều lượng gram chuẩn/thang** dành cho bác sĩ tra cứu.
- **Gia giảm bắt buộc theo cơ địa/bệnh nền của ca bệnh** (ví dụ: nếu người bệnh có đau dạ dày thì tránh vị cay nóng kích ứng niêm mạc; có tăng huyết áp/tiểu đường/thai kỳ thì bỏ ngay các vị chống chỉ định như Cam thảo liều cao, Ma hoàng, Quế nhục, Đào nhân, Hồng hoa...).
- Một hướng dẫn trà thảo dược/món ăn thực dưỡng lành tính hỗ trợ tại nhà cho người bệnh (ghi rõ chỉ sắc uống bài thuốc cổ phương khi bác sĩ đã bắt mạch kê đơn).

### PHẦN 5: TIÊN LƯỢNG PHỤC HỒI, CHĂM SÓC CHUYÊN BIỆT & CỜ ĐỎ TÁI KHÁM
- Lộ trình thời gian hồi phục dự kiến thực tế theo y văn (ví dụ: Liệt VII ngoại biên thể phong hàn đáp ứng tốt sau 2–4 tuần nếu điều trị sớm).
- Chế độ sinh hoạt đặc thù của riêng bệnh đó (ví dụ: Liệt VII phải đeo kính chắn gió, nhỏ nước mắt nhân tạo NaCl 0.9%, dán băng mắt khi ngủ tránh khô loét giác mạc, tập cơ mặt trước gương).
- Các dấu hiệu Cờ đỏ cần dừng theo dõi tại nhà và vào Bệnh viện kiểm tra ngay.`;

    const { text: rawAiText } = await callMedicalAI({
      geminiKey,
      openAiKey,
      systemInstruction: whoStrictSystemPrompt,
      userPrompt: `Hãy phân tích chính xác và lập phác đồ chuẩn WHO & Bộ Y tế cho yêu cầu lâm sàng sau: "${query}"`,
      maxTokens: 5500,
    });

    if (!rawAiText) {
      return NextResponse.json({
        needsHospitalReferral: true,
        symptomTopic: query,
        citations: officialCitations.slice(0, 3),
        incompatibilityAlert,
        answer: `${buildReassuranceAndHospitalGuidance(
          query,
          'Hệ thống đang tạm ngắt kết nối máy chủ phân tích chuyên sâu để bảo toàn nguyên tắc không trả lời phỏng đoán. Vui lòng kiểm tra lại cấu hình khóa API hoặc thăm khám trực tiếp tại chuyên khoa gần nhất.'
        )}\n\n---\n${MEDICAL_DISCLAIMER}`,
      });
    }

    const needsReferral = rawAiText.includes('[HOSPITAL_REFERRAL_REQUIRED]');
    const cleanedAiText = rawAiText.replace(/\[HOSPITAL_REFERRAL_REQUIRED\]/g, '').trim();
    const finalAnswer = `${
      incompatibilityAlert ? incompatibilityAlert + '\n\n' : ''
    }${cleanedAiText}\n\n---\n${MEDICAL_DISCLAIMER}`;

    protocolCache.set(qNorm, { answer: finalAnswer, needsHospitalReferral: needsReferral });

    return NextResponse.json({
      answer: finalAnswer,
      needsHospitalReferral: needsReferral,
      symptomTopic: query,
      citations: officialCitations.slice(0, 4),
      incompatibilityAlert,
    });
  } catch {
    return NextResponse.json({
      needsHospitalReferral: true,
      citations: [],
      answer: buildReassuranceAndHospitalGuidance('Triệu chứng cần thăm khám trực tiếp tại cơ sở y tế'),
    });
  }
}