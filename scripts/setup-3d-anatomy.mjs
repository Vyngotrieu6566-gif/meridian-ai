import fs from 'fs';
import path from 'path';

const OUT_DIR = path.join(process.cwd(), 'public', 'anatomy');
if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

// 10 vùng giải phẫu cận cảnh cơ - xương - gân bao phủ toàn bộ 361 huyệt
const ANATOMY_REGIONS = [
  {
    file: 'foot_dorsum',
    title: 'Mu bàn chân & Xương bàn chân 1-5 (Thái Xung LR3, Nội Đình ST44)',
    wikiQuery: 'filetype:bitmap (Blausen OR OpenStax OR Sobotta) foot bones tendons anatomy',
    aiPrompt:
      'Clean 3D medical anatomy illustration of human foot dorsum and ankle, semi-transparent skin revealing white metatarsal bones 1 and 2 and extensor tendons, soft cream background, medical textbook style, no text, no labels',
  },
  {
    file: 'ankle_medial',
    title: 'Cổ chân trong, Mắt cá & Gân gót (Tam Âm Giao SP6, Thái Khê KI3, Côn Lôn BL60)',
    wikiQuery: 'filetype:bitmap (Blausen OR OpenStax) ankle joint tendons anatomy',
    aiPrompt:
      'Clean 3D medical anatomy illustration of medial human ankle and lower tibia, translucent skin showing tibia bone, medial malleolus and Achilles tendon, cream studio background, no text, no labels',
  },
  {
    file: 'knee_leg',
    title: 'Khớp gối, Xương bánh chè & Cẳng chân (Túc Tam Lý ST36, Dương Lăng Tuyền GB34)',
    wikiQuery: 'filetype:bitmap (Blausen OR OpenStax) knee joint muscles tibia fibula anatomy',
    aiPrompt:
      'Clean 3D medical anatomy illustration of human knee and upper lower leg, semi-transparent skin showing patella, tibia, fibula head and tibialis anterior muscle, cream background, no text',
  },
  {
    file: 'wrist_volar',
    title: 'Cổ tay ngửa & Gân cơ gan tay (Nội Quan PC6, Thần Môn HT7, Liệt Khuyết LU7)',
    wikiQuery: 'filetype:bitmap (OpenStax OR Blausen) forearm wrist flexor tendons anatomy',
    aiPrompt:
      'Clean 3D medical anatomy illustration of volar human wrist and forearm palm side up, translucent skin clearly showing palmaris longus and flexor carpi radialis tendons, cream background, no text',
  },
  {
    file: 'hand_dorsum',
    title: 'Mu bàn tay & Xương bàn ngón cái - trỏ (Hợp Cốc LI4, Hậu Khê SI3)',
    wikiQuery: 'filetype:bitmap (OpenStax OR Blausen) hand bones muscles dorsum anatomy',
    aiPrompt:
      'Clean 3D medical anatomy illustration of dorsal human hand, semi-transparent skin revealing first and second metacarpal bones and first dorsal interosseous muscle, cream background, no text',
  },
  {
    file: 'shoulder_arm',
    title: 'Khớp vai, Khuỷu tay & Cẳng tay (Kiên Ngung LI15, Khúc Trì LI11, Ngoại Quan TE5)',
    wikiQuery: 'filetype:bitmap (OpenStax OR Blausen) upper limb shoulder elbow muscles anatomy',
    aiPrompt:
      'Clean 3D medical anatomy illustration of human shoulder deltoid, elbow joint and forearm muscles with semi-transparent skin showing humerus and radius bones, cream background, no text',
  },
  {
    file: 'spine_back',
    title: 'Cột sống Cổ - Lưng, Xương bả vai & Thắt lưng (Phong Trì, Cách Du BL17, Thận Du BL23)',
    wikiQuery: 'filetype:bitmap (OpenStax OR Blausen) back muscles spine scapula anatomy',
    aiPrompt:
      'Clean 3D medical anatomy illustration of human posterior neck and back, semi-transparent skin showing cervical C7, thoracic spine, both scapula bones and lumbar L2-L4 vertebrae with paraspinal muscles, cream background, no text',
  },
  {
    file: 'abdomen_front',
    title: 'Ngực, Thượng vị, Rốn & Hạ vị (Trung Quản CV12, Thiên Khu ST25, Quan Nguyên CV4)',
    wikiQuery: 'filetype:bitmap (OpenStax OR Blausen) abdomen rectus abdominis muscles anatomy',
    aiPrompt:
      'Clean 3D medical anatomy illustration of human anterior torso and abdomen, translucent skin showing sternum xiphoid, umbilicus, rectus abdominis muscle and pubic symphysis, cream background, no text',
  },
  {
    file: 'face_front',
    title: 'Cơ mặt & Hộp sọ chính diện (Ấn Đường, Dương Bạch, Nghinh Hương, Địa Thương)',
    wikiQuery: 'filetype:bitmap (OpenStax OR Blausen) facial muscles skull anterior anatomy',
    aiPrompt:
      'Clean 3D medical anatomy illustration of anterior human head and face, half translucent skin showing facial muscles, supraorbital foramen, infraorbital foramen and orbicularis oris, cream background, no text',
  },
  {
    file: 'head_side',
    title: 'Đầu nghiêng, Cơ cắn & Sau tai (Thái Dương, Giáp Xa ST6, Ế Phong TE17)',
    wikiQuery: 'filetype:bitmap (OpenStax OR Blausen) head neck lateral muscles masseter anatomy',
    aiPrompt:
      'Clean 3D medical anatomy illustration of lateral human head, ear and neck, semi-transparent skin showing temporalis, masseter muscle at jaw angle, mastoid process behind earlobe and sternocleidomastoid, cream background, no text',
  },
];

function readGeminiKey() {
  for (const f of ['.env.local', '.env']) {
    const p = path.join(process.cwd(), f);
    if (fs.existsSync(p)) {
      const m = fs.readFileSync(p, 'utf8').match(/GEMINI_API_KEY\s*=\s*([^\r\n#]+)/);
      if (m) return m[1].trim().replace(/^["']|["']$/g, '');
    }
  }
  return '';
}

async function tryGemini3DImage(apiKey, promptText) {
  if (!apiKey) return null;
  const models = ['gemini-2.5-flash-image', 'gemini-2.0-flash-exp-image-generation'];
  for (const model of models) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(20000),
          body: JSON.stringify({
            contents: [{ parts: [{ text: promptText }] }],
            generationConfig: { responseModalities: ['TEXT', 'IMAGE'] },
          }),
        }
      );
      if (!res.ok) continue;
      const data = await res.json();
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const imgPart = parts.find((p) => p.inlineData && p.inlineData.data);
      if (imgPart) {
        return Buffer.from(imgPart.inlineData.data, 'base64');
      }
    } catch {
      // Chuyển sang nguồn học thuật mở bên dưới
    }
  }
  return null;
}

async function fetchWikimediaMedicalPlate(searchQuery) {
  const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
    searchQuery
  )}&gsrnamespace=6&gsrlimit=5&prop=imageinfo&iiprop=url&iiurlwidth=960&format=json`;

  const res = await fetch(apiUrl, {
    headers: { 'User-Agent': 'MeridianMedicalResearchApp/1.0 (contact@meridian.local)' },
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) return null;

  const data = await res.json();
  const pages = Object.values(data?.query?.pages || {});
  for (const pg of pages) {
    const info = pg?.imageinfo?.[0];
    const imgUrl = info?.thumburl || info?.url;
    if (imgUrl && /\.(jpg|jpeg|png|webp)$/i.test(imgUrl)) {
      const imgRes = await fetch(imgUrl, {
        headers: { 'User-Agent': 'MeridianMedicalResearchApp/1.0' },
        signal: AbortSignal.timeout(12000),
      });
      if (imgRes.ok) {
        const buf = Buffer.from(await imgRes.arrayBuffer());
        if (buf.byteLength > 10000) return buf;
      }
    }
  }
  return null;
}

async function run() {
  const apiKey = readGeminiKey();
  console.log('🚀 Đang thiết lập Bộ 10 Ảnh Giải Phẫu 3D Cơ - Xương - Gân vào public/anatomy/...\n');

  for (const reg of ANATOMY_REGIONS) {
    const targetFile = path.join(OUT_DIR, `${reg.file}.png`);
    if (fs.existsSync(targetFile) && fs.statSync(targetFile).size > 10000) {
      console.log(`⏭️  Đã có sẵn: ${reg.file}.png — ${reg.title}`);
      continue;
    }

    let buffer = await tryGemini3DImage(apiKey, reg.aiPrompt);
    let source = 'AI 3D Medical Render';

    if (!buffer) {
      buffer = await fetchWikimediaMedicalPlate(reg.wikiQuery);
      source = 'Wikimedia OpenStax/Blausen Medical Atlas';
    }

    if (buffer) {
      fs.writeFileSync(targetFile, buffer);
      console.log(`✅ Đã lưu: ${reg.file}.png [${source}]`);
    } else {
      console.log(`⚠️  Chưa tải được ${reg.file}.png (Sẽ dùng ảnh dự phòng trong public/body)`);
    }
  }

  console.log('\n🎉 Hoàn tất! Bạn có thể kiểm tra thư mục public/anatomy/');
}

run();