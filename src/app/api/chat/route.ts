import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MEDICAL_DISCLAIMER =
  '*Tuyên bố miễn trách nhiệm y khoa (Chuẩn WHO & Bộ Y tế): Mọi thông tin trên MERIDIAN AI dựa trên tài liệu hướng dẫn thực hành Y học cổ truyền của Tổ chức Y tế Thế giới (WHO) và Bộ Y tế Việt Nam nhằm hỗ trợ tham khảo chuyên môn, tuyệt đối không thay thế chẩn đoán và điều trị trực tiếp tại cơ sở y tế.*';

const intakeCache = new Map<string, { answer: string; quickCauses: string[] }>();
const protocolCache = new Map<string, { answer: string; needsHospitalReferral: boolean }>();
let liveModelListCache: { models: string[]; ts: number } | null = null;

const HERB_INCOMPATIBILITIES = [
  { a: 'cam thảo', b: 'cam toại', note: 'Thập bát phản — gây độc tính mạnh, tuyệt đối cấm phối ngũ.' },
  { a: 'cam thảo', b: 'đại kích', note: 'Thập bát phản — tương phản mạnh, cấm dùng chung.' },
  { a: 'cam thảo', b: 'hải tảo', note: 'Thập bát phản — cấm phối ngũ trong cùng bài thuốc.' },
  { a: 'ô đầu', b: 'bán hạ', note: 'Thập bát phản — làm tăng độc tính ô đầu/phụ tử nguy hiểm.' },
  { a: 'phụ tử', b: 'bán hạ', note: 'Thập bát phản — cấm phối ngũ.' },
  { a: 'phụ tử', b: 'qua lâu', note: 'Thập bát phản — cấm phối ngũ.' },
  { a: 'phụ tử', b: 'bối mẫu', note: 'Thập bát phản — cấm phối ngũ.' },
  { a: 'lê lô', b: 'nhân sâm', note: 'Thập bát phản — đối kháng dược lý nguy hiểm.' },
  { a: 'lê lô', b: 'đan sâm', note: 'Thập bát phản — cấm dùng chung.' },
  { a: 'đinh hương', b: 'uất kim', note: 'Thập cửu úy — tương ố dược lý, tránh dùng chung.' },
  { a: 'nhân sâm', b: 'ngũ linh chi', note: 'Thập cửu úy — kỵ phối ngũ.' },
];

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
      // Bỏ qua nếu không đọc được file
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
      return `⚠️ CẢNH BÁO DƯỢC LÝ AN TOÀN: Cặp vị thuốc [${pair.a.toUpperCase()}] và [${pair.b.toUpperCase()}] phạm quy tắc an toàn (${pair.note})`;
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

      fetched.sort((a, b) => {
        const score = (s: string) => (s.includes('lite') ? 3 : s.includes('flash') ? 2 : 1);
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
  const { geminiKey, openAiKey, systemInstruction, userPrompt, maxTokens = 4096 } = options;
  let lastErr = '';

  if (geminiKey) {
    const models = await getAvailableGeminiModels(geminiKey);
    for (const model of models.slice(0, 6)) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
          geminiKey
        )}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(25000),
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
            generationConfig: {
              temperature: 0.1,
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
        signal: AbortSignal.timeout(25000),
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          temperature: 0.1,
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

async function fetchSupabaseApprovedDocs(query: string) {
  const url = readEnvVariable(['NEXT_PUBLIC_SUPABASE_URL']);
  const key = readEnvVariable(['SUPABASE_SERVICE_ROLE_KEY', 'NEXT_PUBLIC_SUPABASE_ANON_KEY']);
  if (!url || !key) return [];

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
        chunkText: String(r.content || '').slice(0, 500),
        pageNumber: r.page_number || 1,
      }));
  } catch {
    return [];
  }
}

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

  // 1. Nhánh bảo vệ chuyên biệt cho Tim mạch & Lồng ngực - Hô hấp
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
      answer: `### BƯỚC 1: SÀNG LỌC CỜ ĐỎ TIM MẠCH – HÔ HẤP & XÁC ĐỊNH NGUYÊN NHÂN (${topic})

- 🚨 **Cảnh báo An toàn Tim – Phổi bắt buộc (WHO & Bộ Y tế):** Nếu cơn nhói lồng ngực đi kèm **khó thở tăng dần, vã mồ hôi lạnh, choáng váng**, hoặc cơn đau **đè ép sau xương ức kéo dài trên 10–15 phút lan lên cổ, hàm, vai/tay trái** — người bệnh cần **DỪNG TRA CỨU NGAY và đến Khoa Cấp cứu gần nhất** để đo Điện tâm đồ (ECG) và chụp X-quang tim phổi.

**Nếu triệu chứng chỉ xuất hiện nhẹ, thoáng qua hoặc đã khám Tây y loại trừ cấp cứu, vui lòng chọn đúng hoàn cảnh thực tế bên dưới:**
1. **Liên quan nhịp thở & vận động lồng ngực:** Đau nhói tăng khi **hít sâu, ho hoặc xoay vặn mình**?
2. **Liên quan tâm lý & gắng sức:** Xuất hiện khi **căng thẳng lo âu, mất ngủ** hay khi **vận động gắng sức**?
3. **Tiền sử bệnh nền:** Người bệnh có tiền sử bệnh tim mạch, huyết áp, phổi hay trào ngược dạ dày không?`,
      quickCauses: [
        `${topic} — Đau nhói/đè ép ngực trái kèm khó thở khi gắng sức, lan ra sau lưng hoặc tay trái, vã mồ hôi lạnh (NGHI CỜ ĐỎ TIM MẠCH — Cần khám Bệnh viện ngay)`,
        `${topic} — Đau nhói thành ngực tăng khi hít thở sâu, ho hoặc xoay người; ấn kẽ sườn có điểm đau (Đau thần kinh liên sườn / Cơ thành ngực — Thể Khí Trệ Kinh Lạc)`,
        `${topic} — Nhói ngực kèm cảm giác hụt hơi, thở gấp sau lo âu căng thẳng, kèm đầy hơi hoặc hồi hộp mất ngủ (Thể Can Khí Uất Kết / Tâm Đởm Khí Hư)`,
        `${topic} — Nhói ngực nhẹ kéo dài kèm hụt hơi, mệt mỏi, sắc mặt kém tươi, tim đập nhanh khi vận động (Thể Tâm Phế Khí Hư)`,
      ],
    };
  }

  if (intakeCache.has(qNorm)) {
    return intakeCache.get(qNorm)!;
  }

  // 2. Gọi AI Y khoa phân tích động cho mọi chứng bệnh khác
  const intakeSystemPrompt = `Bạn là Hội đồng Bác sĩ Chuyên khoa Y học Hiện đại kết hợp Y học Cổ truyền (Chuẩn WHO & Bộ Y tế Việt Nam).
Người bệnh vừa nhập triệu chứng / bệnh lý: "${topic}".

QUY TẮC PHÂN LUỒNG RÕ RÀNG (CHỈ CHỌN 1 TRONG 2 TRƯỜNG HỢP SAU, KHÔNG TRỘN LẪN):

- TRƯỜNG HỢP 1 — TÌNH TRẠNG CẤP CỨU NGUY KỊCH ĐE DỌA TÍNH MẠNG / BỆNH ÁC TÍNH (như đột quỵ, nhồi máu cơ tim cấp, nôn ra máu, ngộ độc cấp, ung thư, gãy xương hở...):
  + Ghi dòng đầu tiên là: [IMMEDIATE_HOSPITAL_REQUIRED]
  + Viết lời trấn an bình tĩnh và hướng dẫn đưa đến bệnh viện cấp cứu ngay.
  + TUYỆT ĐỐI KHÔNG đặt câu hỏi khảo sát và KHÔNG viết bất kỳ dòng CAUSE_ITEM nào!

- TRƯỜNG HỢP 2 — CÁC CHỨNG BỆNH CẦN KHAI THÁC NGUYÊN NHÂN LÂM SÀNG (KHÔNG ghi mã [IMMEDIATE_HOSPITAL_REQUIRED]):
  + Tiêu đề: ### BƯỚC 1: SÀNG LỌC AN TOÀN & KHAI THÁC NGUYÊN NHÂN LÂM SÀNG (${topic})
  + 1 gạch đầu dòng cảnh báo ngắn gọn **Dấu hiệu Cờ đỏ (Red Flags)** riêng của "${topic}" cần đi khám bệnh viện ngay.
  + 3 câu hỏi lâm sàng ngắn gọn phân biệt nguyên nhân thực tế của riêng "${topic}".
  + Cuối cùng, liệt kê đúng 4 dòng phương án nguyên nhân hợp lý nhất, mỗi dòng bắt đầu chính xác bằng "CAUSE_ITEM:" (không gạch đầu dòng, không in đậm chữ CAUSE_ITEM):
CAUSE_ITEM: ${topic} — [Biểu hiện thực tế 1] (Thể [Tên thể YHCT chuẩn])
CAUSE_ITEM: ${topic} — [Biểu hiện thực tế 2] (Thể [Tên thể YHCT chuẩn])
CAUSE_ITEM: ${topic} — [Biểu hiện thực tế 3] (Thể [Tên thể YHCT chuẩn])
CAUSE_ITEM: ${topic} — [Biểu hiện thực tế 4] (Thể [Tên thể YHCT chuẩn])`;

  const { text } = await callMedicalAI({
    geminiKey,
    openAiKey,
    systemInstruction: intakeSystemPrompt,
    userPrompt: `Phân tích Bước 1 chuẩn y khoa cho triệu chứng: "${topic}"`,
    maxTokens: 1200,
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
    answer: `### BƯỚC 1: SÀNG LỌC AN TOÀN & GHI NHẬN BỆNH SỬ CÁ NHÂN (${topic})

- ⚠️ **Lưu ý an toàn y khoa:** Nếu triệu chứng **"${topic}"** khởi phát đột ngột dữ dội, kèm sốt cao, khó thở, đau tức ngực hoặc dấu hiệu bất thường toàn thân, người bệnh nên đến bệnh viện gần nhất để bác sĩ kiểm tra trực tiếp.

**Vui lòng chọn thời gian diễn tiến và ghi rõ biểu hiện thực tế của người bệnh vào ô bên dưới để nhận tư vấn chính xác:**`,
    quickCauses: [
      `${topic} — Mới khởi phát cấp tính trong vài ngày gần đây (sau thay đổi thời tiết, nhiễm lạnh hoặc vận động sai tư thế)`,
      `${topic} — Khởi phát kèm cảm giác nóng rát, sưng nề hoặc bứt rứt khó chịu trong người`,
      `${topic} — Xuất hiện hoặc nặng lên rõ rệt mỗi khi căng thẳng tinh thần, áp lực công việc, mất ngủ`,
      `${topic} — Tình trạng diễn tiến âm ỉ, mạn tính kéo dài nhiều tuần/tháng trên nền cơ thể mệt mỏi`,
    ],
  };
}

function buildReassuranceAndHospitalGuidance(query: string, reasonNote?: string): string {
  return `### 🏥 KHUYẾN NGHỊ AN TOÀN Y KHOA & HƯỚNG DẪN THĂM KHÁM BỆNH VIỆN

Trước hết, **xin bạn và gia đình hãy giữ tâm lý thật bình tĩnh**. Với biểu hiện **"${query}"**, theo tiêu chuẩn an toàn thực hành của **Tổ chức Y tế Thế giới (WHO)** và **Bộ Y tế Việt Nam**, hệ thống xin gửi tới bạn hướng dẫn xử trí an toàn nhất:

### 1. Lý do cần Bác sĩ Chuyên khoa Kiểm tra Trực tiếp
- ${
    reasonNote ||
    'Triệu chứng này cần được bác sĩ khám lâm sàng trực tiếp (nghe tim phổi, đo điện tâm đồ, siêu âm hoặc xét nghiệm chuyên khoa) để xác định chính xác nguyên nhân thực thể trước khi áp dụng bất kỳ phương pháp tác động huyệt đạo hay thảo dược nào.'
  }
- **Nguyên tắc y đức của MERIDIAN AI:** Tuyệt đối không đưa ra phác đồ tự điều trị tại nhà khi chưa loại trừ hết các nguy cơ cấp tính nội/ngoại khoa.

### 2. Hướng dẫn Giữ An toàn & Trấn an Ngay Lúc Này
- Cho người bệnh **nghỉ ngơi ngay lập tức** ở tư thế nửa nằm nửa ngồi thoải mái tại nơi thoáng khí, nới rộng cổ áo/thắt lưng và hít thở chậm nhẹ.
- ⚠️ **Tuyệt đối tránh:** Không tự ý đắp lá, cạo gió, chích lể máu đầu ngón tay hay uống thuốc giảm đau chưa rõ chỉ định làm che lấp triệu chứng.
- Hãy bấm nút **"Tìm Bệnh Viện Gần Nhất"** màu đỏ ngay bên dưới để xem danh sách các Bệnh viện Đa khoa / Chuyên khoa uy tín quanh vị trí hiện tại của bạn.`;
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
      return NextResponse.json({ error: 'Vui lòng nhập triệu chứng hoặc chứng bệnh.' }, { status: 400 });
    }

    const qNorm = normalizeVi(query);

    if (
      hasWholePhrase(qNorm, [
        'dot quy',
        'tai bien mach mau nao',
        'nhoi mau co tim',
        'dau that nguc',
        'bop nghet nguc',
        'nhoi tim kho tho',
        'non ra mau',
        'co giat',
        'hon me',
        'ngat xiu',
        'ngung tho',
        'thung da day',
        'thai ngoai tu cung',
        'bi tieu cap',
        'ung thu',
        'khoi u ac tinh',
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
          'Biểu hiện nằm trong nhóm Cờ đỏ Cảnh báo Y khoa Nghiêm trọng (cần đo Điện tâm đồ / Chẩn đoán hình ảnh cấp cứu ngay tại bệnh viện để bảo vệ an toàn tính mạng cho người bệnh).'
        ),
      });
    }

    const isTheoryOnly =
      (qNorm.startsWith('huyet ') || qNorm.includes('nam o dau') || qNorm.includes('thap bat phan')) &&
      !qNorm.includes('dau') &&
      !qNorm.includes('viem') &&
      !qNorm.includes('nhoi');

    if (!skipIntake && !isTheoryOnly && query.split(/\s+/).length < 28) {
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

    const incompatibilityAlert = checkIncompatibility(query);
    const supabaseDocs = await fetchSupabaseApprovedDocs(query);
    const officialCitations = [
      ...supabaseDocs,
      {
        id: `C${supabaseDocs.length + 1}`,
        documentTitle:
          'WHO Standard Acupuncture Point Locations in the Western Pacific Region (Tổ chức Y tế Thế giới)',
        chunkText: 'Tiêu chuẩn quốc tế định vị giải phẫu 361 huyệt châm cứu và an toàn thực hành lâm sàng của WHO.',
        pageNumber: 1,
      },
      {
        id: `C${supabaseDocs.length + 2}`,
        documentTitle:
          'Hướng dẫn Chẩn đoán & Điều trị bệnh bằng YHCT (QĐ 5013/QĐ-BYT) & Dược điển Việt Nam V — Bộ Y tế',
        chunkText: 'Phác đồ Biện chứng luận trị, thông số Điện châm và danh mục dược liệu chuẩn quốc gia.',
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
        ? '\nDỮ LIỆU Y VĂN KIỂM DUYỆT TRONG KHO NỘI BỘ:\n' +
          supabaseDocs.map((d) => `[${d.id}] ${d.documentTitle}: ${d.chunkText}`).join('\n')
        : '';

    const whoStrictSystemPrompt = `Bạn là **MERIDIAN AI — Hệ thống Cố vấn Lâm sàng Y học Cổ truyền Chính thống**, chỉ sử dụng kiến thức y khoa chuẩn xác từ:
1. **Tổ chức Y tế Thế giới (WHO):** *WHO Standard Acupuncture Point Locations in the Western Pacific Region (361 huyệt)* & *WHO Benchmarks for the Practice of Acupuncture*.
2. **Bộ Y tế Việt Nam:** *Hướng dẫn Chẩn đoán và Điều trị bệnh bằng YHCT (QĐ 5013/QĐ-BYT)* & *Dược điển Việt Nam V*.
${internalDocsPrompt}

QUY TẮC BẮT BUỘC:
- Nếu ca bệnh "${query}" có nguy cơ bệnh lý thực thể nguy hiểm (tim mạch cấp, ngoại khoa cấp, nhiễm trùng nặng, bệnh hiểm nghèo ngoài danh mục chỉ định an toàn của WHO):
  + Dòng đầu tiên ghi đúng mã: [HOSPITAL_REFERRAL_REQUIRED]
  + Không kê đơn tự chữa tại nhà; hãy viết lời trấn an người bệnh bình tĩnh, hướng dẫn nghỉ ngơi an toàn và khuyên đến trực tiếp bệnh viện lân cận kiểm tra.
- Nếu ca bệnh nằm trong phạm vi chỉ định an toàn, đã rõ thể bệnh lành tính, trình bày chuẩn 5 Phần:
  ### PHẦN 1: BIỆN CHỨNG LÂM SÀNG CHUẨN WHO & BỘ Y TẾ
  ### PHẦN 2: PHÁC ĐỒ HUYỆT VỊ CHUẨN GIẢI PHẪU WHO (Ghi rõ Tên Huyệt Tiếng Việt (Mã WHO) — ví dụ Nội Quan (PC6), Đản Trung (CV17), Thần Môn (HT7), Dương Lăng Tuyền (GB34), Thái Xung (LR3), Túc Tam Lý (ST36)... kèm mốc xương & cách đo ngón tay dễ hiểu).
  ### PHẦN 3: KỸ THUẬT TÁC ĐỘNG & AN TOÀN WHO BENCHMARKS
  ### PHẦN 4: DƯỢC LIỆU & CỔ PHƯƠNG CHÍNH THỐNG (Dược điển Việt Nam V, gia giảm theo bệnh nền)
  ### PHẦN 5: TRẤN AN NGƯỜI BỆNH, LỘ TRÌNH THEO DÕI & DẤU HIỆU CẦN ĐẾN BỆNH VIỆN NGAY`;

    const { text: rawAiText } = await callMedicalAI({
      geminiKey,
      openAiKey,
      systemInstruction: whoStrictSystemPrompt,
      userPrompt: `Phân tích và hướng dẫn chuẩn WHO & Bộ Y tế cho ca lâm sàng: "${query}"`,
    });

    if (!rawAiText) {
      return NextResponse.json({
        needsHospitalReferral: true,
        symptomTopic: query,
        citations: officialCitations.slice(0, 3),
        incompatibilityAlert,
        answer: `${buildReassuranceAndHospitalGuidance(
          query,
          'Để đảm bảo độ chính xác tuyệt đối theo chuẩn WHO, bạn có thể bấm kiểm tra trực tiếp tại bệnh viện gần nhất hoặc mở Sổ tay Y văn NotebookLM / Gemini / ChatGPT ở thanh công cụ bên dưới.'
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
      answer: buildReassuranceAndHospitalGuidance('Triệu chứng cần kiểm tra chuyên khoa'),
    });
  }
}