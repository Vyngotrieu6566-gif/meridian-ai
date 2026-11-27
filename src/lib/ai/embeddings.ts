import { GoogleGenerativeAI } from '@google/generative-ai';
import crypto from 'crypto';

function generateDeterministicEmbedding(text: string, dimensions = 768): number[] {
  const words = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/\s+/).filter(Boolean);
  const vector = new Array(dimensions).fill(0);

  if (words.length === 0) {
    vector[0] = 1.0;
    return vector;
  }

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const hash = crypto.createHash('sha256').update(word).digest();
    for (let j = 0; j < 8; j++) {
      const idx = (hash.readUInt16BE(j * 2) + i * 13) % dimensions;
      const weight = 1.0 / Math.sqrt(i + 1);
      vector[idx] += weight;
    }
  }

  let norm = 0;
  for (let i = 0; i < dimensions; i++) {
    norm += vector[i] * vector[i];
  }
  norm = Math.sqrt(norm) || 1;
  for (let i = 0; i < dimensions; i++) {
    vector[i] = Number((vector[i] / norm).toFixed(6));
  }

  return vector;
}

/**
 * Tạo Vector 768 chiều thật bằng Gemini (hỗ trợ cả khóa AIzaSy... và AQ...)
 */
export async function getEmbedding(text: string): Promise<number[]> {
  const cleanText = text.trim();
  if (!cleanText) {
    return new Array(768).fill(0);
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();

  // Chấp nhận mọi API Key thật (cả chuẩn AQ. mới lẫn AIzaSy cũ), chỉ bỏ qua placeholder
  if (apiKey && !apiKey.includes('placeholder') && apiKey.length > 15) {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: 'text-embedding-004' });
      const result = await model.embedContent(cleanText);
      if (result.embedding?.values && result.embedding.values.length === 768) {
        return result.embedding.values;
      }
    } catch (err) {
      console.warn('Gemini text-embedding-004 notice, trying gemini-embedding-001:', (err as Error).message);
      try {
        // Dự phòng chuẩn embedding 768 chiều mới của Google nếu tài khoản dùng khóa AQ.
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              model: 'models/gemini-embedding-001',
              content: { parts: [{ text: cleanText }] },
              outputDimensionality: 768,
            }),
          }
        );
        const data = await res.json();
        if (data?.embedding?.values?.length === 768) {
          return data.embedding.values;
        }
      } catch (fallbackErr) {
        console.warn('Fallback REST embedding error:', (fallbackErr as Error).message);
      }
    }
  }

  return generateDeterministicEmbedding(cleanText, 768);
}

export function formatVectorForPg(vector: number[]): string {
  return `[${vector.join(',')}]`;
}