import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function resolveAnatomyImage(code: string): string {
  const c = code.toUpperCase().replace(/\s+/g, '');
  const num = parseInt(c.replace(/^[A-Z-]+/, ''), 10) || 0;

  let anatomyFile = 'abdomen_front';
  let bodyFallback = '/body/Front1.jpg';

  if ((c.startsWith('LR') && num <= 4) || (c.startsWith('ST') && num >= 41) || c === 'KI1') {
    anatomyFile = 'foot_dorsum';
    bodyFallback = '/body/lower.jpg';
  } else if (c === 'SP6' || (c.startsWith('KI') && num >= 3 && num <= 8) || c === 'BL60') {
    anatomyFile = 'ankle_medial';
    bodyFallback = '/body/lower.jpg';
  } else if (
    (c.startsWith('ST') && num >= 31 && num <= 40) ||
    (c.startsWith('GB') && num >= 30 && num <= 39) ||
    (c.startsWith('BL') && num >= 36 && num <= 59) ||
    (c.startsWith('SP') && num >= 7 && num <= 11)
  ) {
    anatomyFile = 'knee_leg';
    bodyFallback = '/body/lower.jpg';
  } else if ((c.startsWith('PC') && num >= 5) || (c.startsWith('HT') && num >= 4) || (c.startsWith('LU') && num >= 7)) {
    anatomyFile = 'wrist_volar';
    bodyFallback = '/body/bantay.jpg';
  } else if ((c.startsWith('LI') && num <= 5) || (c.startsWith('SI') && num <= 5)) {
    anatomyFile = 'hand_dorsum';
    bodyFallback = '/body/bantay.jpg';
  } else if (c.startsWith('LI') || c.startsWith('TE') || c.startsWith('LU') || c.startsWith('SI') || c.startsWith('PC') || c.startsWith('HT')) {
    anatomyFile = 'shoulder_arm';
    bodyFallback = '/body/upper.jpg';
  } else if ((c.startsWith('GV') && num <= 16) || (c.startsWith('BL') && num >= 11 && num <= 35) || c === 'GB20' || c === 'GB21') {
    anatomyFile = 'spine_back';
    bodyFallback = '/body/back1jpg.jpg';
  } else if (c === 'EX-HN5' || c === 'ST6' || c === 'ST7' || c === 'TE17' || c === 'SI19') {
    anatomyFile = 'head_side';
    bodyFallback = '/body/sideface.jpg';
  } else if (c.startsWith('EX-HN') || c.startsWith('GV') || (c.startsWith('ST') && num <= 8) || c === 'GB14' || (c.startsWith('BL') && num <= 10)) {
    anatomyFile = 'face_front';
    bodyFallback = '/body/face.jpg';
  }

  for (const ext of ['png', 'jpg', 'webp']) {
    const p = path.join(process.cwd(), 'public', 'anatomy', `${anatomyFile}.${ext}`);
    if (fs.existsSync(p)) {
      return `/anatomy/${anatomyFile}.${ext}?v=${fs.statSync(p).mtimeMs}`;
    }
  }

  return `${bodyFallback}?v=clean`;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = (searchParams.get('code') || '').trim().toUpperCase();

  // Kiểm tra nếu sau này người dùng tự chép ảnh 3D riêng vào public/huyet/
  const huyetDir = path.join(process.cwd(), 'public', 'huyet');
  if (fs.existsSync(huyetDir) && code) {
    for (const ext of ['png', 'jpg', 'jpeg', 'webp']) {
      const fullPath = path.join(huyetDir, `${code}.${ext}`);
      if (fs.existsSync(fullPath) && fs.statSync(fullPath).size >= 8000) {
        return NextResponse.json(
          {
            imageUrl: `/huyet/${code}.${ext}?v=${fs.statSync(fullPath).mtimeMs}`,
            sourceLabel: 'Hình Giải Phẫu 3D Chuẩn WHO (/public/huyet)',
            mode: 'exact',
          },
          { headers: { 'Cache-Control': 'no-store, max-age=0' } }
        );
      }
    }
  }

  return NextResponse.json(
    {
      imageUrl: resolveAnatomyImage(code),
      sourceLabel: 'Atlas Giải Phẫu Cơ - Xương - Gân Chuẩn Y Khoa',
      mode: 'region',
    },
    { headers: { 'Cache-Control': 'no-store, max-age=0' } }
  );
}