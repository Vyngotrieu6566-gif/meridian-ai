import { NextRequest, NextResponse } from 'next/server';
import { extractDocumentText, chunkTextWithContext, extractEntitiesFromText } from '@/lib/document/parser';
import { getEmbedding, formatVectorForPg } from '@/lib/ai/embeddings';
import { supabaseServer } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const title = (formData.get('title') as string) || file?.name || 'Tài liệu Y văn mới';
    const author = (formData.get('author') as string) || 'Bộ Y tế / Chuyên gia YHCT';
    const publicationYear = parseInt((formData.get('publication_year') as string) || '2024', 10) || 2024;
    const category = (formData.get('category') as string) || 'Tài liệu chuyên môn YHCT';
    const rawTier = (formData.get('tier') as string) || 'Tier 2';

    // Tự động bóc số nguyên 1, 2, 3 từ chuỗi "Tier 2 - National Guidelines..." để khớp cột INT trên Supabase
    const tierMatch = rawTier.match(/\d+/);
    const tierNumber = tierMatch ? parseInt(tierMatch[0], 10) : 2;

    if (!file) {
      return NextResponse.json({ error: 'Vui lòng chọn một file tài liệu (.docx hoặc .pdf)' }, { status: 400 });
    }

    const filename = file.name;
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 1. Trích xuất văn bản và bảng biểu
    const parsed = await extractDocumentText(buffer, filename);
    if (!parsed.text || parsed.text.trim().length === 0) {
      return NextResponse.json({ error: 'Không thể trích xuất văn bản từ file. File có thể bị hỏng hoặc trống.' }, { status: 400 });
    }

    // 2. Chia nhỏ đoạn giữ ngữ cảnh
    const chunks = chunkTextWithContext(parsed.text, 650, 100);

    // 3. Bóc tách thực thể YHCT
    const entities = extractEntitiesFromText(parsed.text);

    // 4. Lưu vào Supabase (knowledge_documents + knowledge_chunks)
    let savedToSupabase = false;
    let documentId: string | null = null;
    let supabaseMessage = '';

    try {
      const { data: docData, error: docError } = await supabaseServer
        .from('knowledge_documents')
        .insert({
          title,
          author,
          publication_year: publicationYear,
          tier: tierNumber,
          category,
          review_status: 'approved',
          reviewed_by: 'Admin / MOH Council',
        })
        .select()
        .single();

      if (docError) {
        supabaseMessage = `Supabase DB Notice (Doc): ${docError.message}`;
      } else if (docData) {
        documentId = docData.id;

        // Tạo vector embedding cho từng đoạn (chạy song song từng cụm 10 đoạn cho nhanh)
        const chunkInserts = [];
        const EMBED_CONCURRENCY = 10;
        for (let i = 0; i < chunks.length; i += EMBED_CONCURRENCY) {
          const slice = chunks.slice(i, i + EMBED_CONCURRENCY);
          const vectors = await Promise.all(slice.map((c) => getEmbedding(c.content)));

          for (let j = 0; j < slice.length; j++) {
            const c = slice[j];
            const vec = vectors[j];
            chunkInserts.push({
              document_id: documentId,
              content: `[Nguồn: ${title} | Trang ${c.pageNumber || 1}]\n${c.content}`,
              page_number: c.pageNumber || 1,
              topic: category,
              acupoint_codes: c.acupointCodes || [],
              metadata: {
                source_filename: filename,
                doc_title: title,
                char_length: c.content.length,
              },
              embedding: Array.isArray(vec) ? formatVectorForPg(vec) : vec,
            });
          }
        }

        // Chia lô mỗi lần đẩy 50 đoạn lên Supabase để không bị nghẽn mạng với file PDF lớn
        const BATCH_SIZE = 50;
        let hasChunkError = false;

        for (let b = 0; b < chunkInserts.length; b += BATCH_SIZE) {
          const batch = chunkInserts.slice(b, b + BATCH_SIZE);
          const { error: chunkError } = await supabaseServer.from('knowledge_chunks').insert(batch);
          if (chunkError) {
            hasChunkError = true;
            supabaseMessage += ` | Chunks batch ${b / BATCH_SIZE + 1} error: ${chunkError.message}`;
            break;
          }
        }

        if (!hasChunkError) {
          savedToSupabase = true;
        }
      }
    } catch (dbErr) {
      supabaseMessage = (dbErr as Error).message;
    }

    return NextResponse.json({
      success: true,
      message: savedToSupabase
        ? `Đã nạp và tạo vector thành công cho ${chunks.length} đoạn văn bản vào Supabase!`
        : `Đã phân tích, trích xuất bảng biểu và tạo vector cho ${chunks.length} đoạn. (${supabaseMessage})`,
      document: {
        id: documentId || 'local-temp-id',
        title,
        author,
        publicationYear,
        category,
        tier: rawTier,
        filename,
        textLength: parsed.text.length,
        tablesExtracted: parsed.tables?.length || 0,
        pageCount: parsed.pageCount || 1,
        chunksCount: chunks.length,
      },
      chunksSample: chunks.slice(0, 3),
      extractedEntities: entities,
      savedToSupabase,
    });
  } catch (error) {
    console.error('Upload processing error:', error);
    return NextResponse.json(
      { error: `Lỗi xử lý file: ${(error as Error).message}` },
      { status: 500 }
    );
  }
}