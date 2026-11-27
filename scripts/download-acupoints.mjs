import fs from 'fs';
import path from 'path';

// Danh sách 52 huyệt cốt lõi bao phủ >85% phác đồ lâm sàng toàn cơ thể
const CORE_ACUPOINTS = [
  // 1. Đầu - Mặt - Tai - Mũi (11 huyệt)
  { code: 'GV20', name: 'Bách Hội' },
  { code: 'EX-HN3', name: 'Ấn Đường' },
  { code: 'EX-HN5', name: 'Thái Dương' },
  { code: 'GB14', name: 'Dương Bạch' },
  { code: 'BL2', name: 'Toán Trúc' },
  { code: 'ST2', name: 'Tứ Bạch' },
  { code: 'LI20', name: 'Nghinh Hương' },
  { code: 'GV26', name: 'Nhân Trung' },
  { code: 'ST4', name: 'Địa Thương' },
  { code: 'ST6', name: 'Giáp Xa' },
  { code: 'TE17', name: 'Ế Phong' },

  // 2. Cổ - Vai - Gáy - Lưng - Thắt lưng (11 huyệt)
  { code: 'GB20', name: 'Phong Trì' },
  { code: 'GV14', name: 'Đại Chùy' },
  { code: 'GB21', name: 'Kiên Tỉnh' },
  { code: 'BL13', name: 'Phế Du' },
  { code: 'BL15', name: 'Tâm Du' },
  { code: 'BL18', name: 'Can Du' },
  { code: 'BL20', name: 'Tỳ Du' },
  { code: 'BL21', name: 'Vị Du' },
  { code: 'BL23', name: 'Thận Du' },
  { code: 'GV4', name: 'Mệnh Môn' },
  { code: 'BL25', name: 'Đại Trường Du' },

  // 3. Ngực - Bụng trên - Bụng dưới rốn (9 huyệt)
  { code: 'CV17', name: 'Đản Trung' },
  { code: 'CV12', name: 'Trung Quản' },
  { code: 'ST25', name: 'Thiên Khu' },
  { code: 'CV6', name: 'Khí Hải' },
  { code: 'CV4', name: 'Quan Nguyên' },
  { code: 'CV3', name: 'Trung Cực' },
  { code: 'ST29', name: 'Quy Lai' },
  { code: 'LU1', name: 'Trung Phủ' },
  { code: 'LR14', name: 'Kỳ Môn' },

  // 4. Vai - Khuỷu - Cổ tay - Bàn tay (8 huyệt)
  { code: 'LI15', name: 'Kiên Ngung' },
  { code: 'LI11', name: 'Khúc Trì' },
  { code: 'TE5', name: 'Ngoại Quan' },
  { code: 'PC6', name: 'Nội Quan' },
  { code: 'LU7', name: 'Liệt Khuyết' },
  { code: 'HT7', name: 'Thần Môn' },
  { code: 'LI4', name: 'Hợp Cốc' },
  { code: 'SI3', name: 'Hậu Khê' },

  // 5. Hông - Đùi - Cẳng chân - Bàn chân (13 huyệt)
  { code: 'GB30', name: 'Hoàn Khiêu' },
  { code: 'BL36', name: 'Thừa Phù' },
  { code: 'BL40', name: 'Ủy Trung' },
  { code: 'GB34', name: 'Dương Lăng Tuyền' },
  { code: 'ST36', name: 'Túc Tam Lý' },
  { code: 'ST40', name: 'Phong Long' },
  { code: 'BL57', name: 'Thừa Sơn' },
  { code: 'SP6', name: 'Tam Âm Giao' },
  { code: 'SP9', name: 'Âm Lăng Tuyền' },
  { code: 'BL60', name: 'Côn Lôn' },
  { code: 'KI3', name: 'Thái Khê' },
  { code: 'LR3', name: 'Thái Xung' },
  { code: 'KI1', name: 'Dũng Tuyền' },
];

const OUTPUT_DIR = path.join(process.cwd(), 'public', 'huyet');

const HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function slugifyVi(str) {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function isCleanAnatomyImage(url) {
  const lower = url.toLowerCase();
  const blocked = [
    'logo',
    'icon',
    'banner',
    'avatar',
    'button',
    'footer',
    'header',
    'zalo',
    'facebook',
    'messenger',
    'phone',
    'hotline',
    'cart',
    'sale',
    'khuyen-mai',
    '16x16',
    '32x32',
  ];
  return !blocked.some((kw) => lower.includes(kw));
}

/**
 * Nguồn 1: Tìm sơ đồ vị trí huyệt Tiếng Việt trên Trị Liệu Gia Bảo
 */
async function findFromTriLieuGiaBao(name) {
  const slug = slugifyVi(name);
  const compact = slug.replace(/-/g, '');

  // Thử tìm qua trang Search bài viết
  const searchUrl = `https://trilieugiabao.com/search?type=article&q=${encodeURIComponent('huyệt ' + name)}`;
  const res = await fetch(searchUrl, { headers: HEADERS, signal: AbortSignal.timeout(8000) });
  if (!res.ok) return null;

  const html = await res.text();
  const links = Array.from(html.matchAll(/href=["'](\/blogs\/[^"'\s?#]+)["']/gi));

  let articlePath = '';
  for (const m of links) {
    const href = m[1];
    const normHref = slugifyVi(decodeURIComponent(href)).replace(/-/g, '');
    if (normHref.includes(compact)) {
      articlePath = href;
      break;
    }
  }

  if (!articlePath) return null;

  const artRes = await fetch(`https://trilieugiabao.com${articlePath}`, {
    headers: HEADERS,
    signal: AbortSignal.timeout(8000),
  });
  if (!artRes.ok) return null;

  const artHtml = await artRes.text();

  // Ưu tiên ảnh nội dung bài viết lưu trên CDN hstatic
  const contentImgs = Array.from(
    artHtml.matchAll(
      /src=["']((?:https?:)?\/\/(?:file|product)\.hstatic\.net\/[^"'\s>]+?\.(?:jpg|jpeg|png|webp)[^"'\s>]*)["']/gi
    )
  );

  for (const im of contentImgs) {
    const raw = im[1].startsWith('//') ? `https:${im[1]}` : im[1];
    if (isCleanAnatomyImage(raw)) {
      return raw;
    }
  }

  // Dự phòng ảnh đại diện og:image của bài viết chuyên đề huyệt đó
  const ogMatch = artHtml.match(/property=["']og:image["']\s+content=["']([^"']+)["']/i);
  if (ogMatch && ogMatch[1] && isCleanAnatomyImage(ogMatch[1])) {
    return ogMatch[1].startsWith('//') ? `https:${ogMatch[1]}` : ogMatch[1];
  }

  return null;
}

/**
 * Nguồn 2 (Dự phòng Quốc tế): Yin Yang House chuẩn mã WHO nếu có huyệt hiếm chưa viết bài Tiếng Việt
 */
async function findFromYinYangHouse(code) {
  const cleanCode = code.toLowerCase().replace(/[^a-z0-9]/g, '');
  const pageUrl = `https://theory.yinyanghouse.com/acupuncturepoints/${cleanCode}`;
  try {
    const res = await fetch(pageUrl, { headers: HEADERS, signal: AbortSignal.timeout(7000) });
    if (!res.ok) return null;
    const html = await res.text();
    const imgMatches = Array.from(
      html.matchAll(/src=["']([^"']+?\.(?:jpg|jpeg|png|webp))["']/gi)
    );
    for (const m of imgMatches) {
      const src = m[1];
      if (
        isCleanAnatomyImage(src) &&
        (src.toLowerCase().includes(cleanCode) || src.toLowerCase().includes('point') || src.toLowerCase().includes('meridian'))
      ) {
        return src.startsWith('http') ? src : `https://theory.yinyanghouse.com${src.startsWith('/') ? '' : '/'}${src}`;
      }
    }
  } catch {
    return null;
  }
  return null;
}

async function downloadImageFile(imageUrl, destBasePath) {
  const res = await fetch(imageUrl, { headers: HEADERS, signal: AbortSignal.timeout(12000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  const arrayBuffer = await res.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // Bỏ qua file lỗi hoặc icon nhỏ dưới 4KB
  if (buffer.byteLength < 4096) {
    throw new Error('Ảnh quá nhỏ (< 4KB), bỏ qua để tránh icon rác.');
  }

  let ext = 'jpg';
  if (contentType.includes('png') || imageUrl.toLowerCase().includes('.png')) ext = 'png';
  else if (contentType.includes('webp') || imageUrl.toLowerCase().includes('.webp')) ext = 'webp';

  const finalPath = `${destBasePath}.${ext}`;
  fs.writeFileSync(finalPath, buffer);
  return finalPath;
}

async function run() {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  console.log(`\n============================================================`);
  console.log(`🚀 BẮT ĐẦU TẢI BỘ 52 HUYỆT CỐT LÕI VÀO: ${OUTPUT_DIR}`);
  console.log(`============================================================\n`);

  let downloaded = 0;
  let skipped = 0;
  const missingList = [];

  for (let i = 0; i < CORE_ACUPOINTS.length; i++) {
    const pt = CORE_ACUPOINTS[i];
    const progress = `[${String(i + 1).padStart(2, '0')}/${CORE_ACUPOINTS.length}]`;

    // Kiểm tra xem huyệt này đã có sẵn trong public/huyet chưa
    const existing = ['jpg', 'jpeg', 'png', 'webp'].find((ext) =>
      fs.existsSync(path.join(OUTPUT_DIR, `${pt.code}.${ext}`))
    );

    if (existing) {
      console.log(`${progress} ⏭️  Đã có sẵn: ${pt.code}.${existing} (${pt.name})`);
      skipped++;
      continue;
    }

    try {
      let imgUrl = await findFromTriLieuGiaBao(pt.name);
      let sourceName = 'Trị Liệu Gia Bảo';

      if (!imgUrl) {
        imgUrl = await findFromYinYangHouse(pt.code);
        sourceName = 'YinYangHouse WHO';
      }

      if (!imgUrl) {
        console.log(`${progress} ⚠️  Chưa tìm thấy ảnh tự động cho: ${pt.name} (${pt.code})`);
        missingList.push(`${pt.code} (${pt.name})`);
        await sleep(350);
        continue;
      }

      const savedFile = await downloadImageFile(imgUrl, path.join(OUTPUT_DIR, pt.code));
      console.log(`${progress} ✅ Đã lưu: ${path.basename(savedFile)} — Huyệt ${pt.name} [${sourceName}]`);
      downloaded++;
    } catch (err) {
      console.log(`${progress} ❌ Lỗi tải ${pt.code} (${pt.name}): ${err.message}`);
      missingList.push(`${pt.code} (${pt.name})`);
    }

    // Nghỉ nhẹ 400ms giữa mỗi huyệt để không làm nghẽn mạng
    await sleep(400);
  }

  console.log(`\n============================================================`);
  console.log(`🎉 HOÀN TẤT!`);
  console.log(`   - Tải mới thành công : ${downloaded} ảnh`);
  console.log(`   - Đã có sẵn từ trước : ${skipped} ảnh`);
  console.log(`   - Cần bổ sung tay    : ${missingList.length} ảnh`);
  if (missingList.length > 0) {
    console.log(`   📌 Danh sách huyệt bạn có thể lưu tay thêm nếu cần: ${missingList.join(', ')}`);
  }
  console.log(`============================================================\n`);
}

run();