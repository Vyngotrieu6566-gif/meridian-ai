# AI / RAG Design — MERIDIAN AI

**Version:** 1.0.0  
**Status:** Approved Specification  
**Last Updated:** 2026-11-19  

---

## 1. AI Epistemic Philosophy & Clinical Reference Copilot Mode

MERIDIAN AI operates primarily as a **Clinical Reference Copilot (Trợ Lý Cố Vấn Lâm Sàng YHCT)** được thiết kế chuyên biệt cho các thầy thuốc, bác sĩ, y sĩ, sinh viên và những người đã có nền tảng kiến thức/kinh nghiệm Đông y nhưng cần tra cứu nhắc nhớ nhanh và chuẩn hóa:
- **Vị trí giải phẫu định huyệt & kinh lạc**
- **Thông số điện chẩn & điện châm (Hz, dạng sóng, dòng điện Ryodoraku)**
- **Công thức phối ngũ huyệt vị theo biện chứng**
- **Vị thuốc Nam (Nam Dược Thần Hiệu) kèm liều lượng chuẩn khô / tươi**
- **Liệu trình điều trị tham khảo theo phác đồ Bộ Y tế & Dấu hiệu cờ đỏ (Red Flags)**

Hệ thống tuân thủ 5 nguyên tắc vận hành:
1. **Source-Bounded Synthesis** — Trợ lý chỉ tổng hợp từ các văn bản và phác đồ đã được duyệt.
2. **Deterministic Citation Integrity** — Mọi công thức huyệt, thông số kích thích, liều lượng thảo dược đều phải gắn mã `[C1]`, `[C2]`.
3. **5-Part Clinical Structuring** — Khi giải đáp xử trí chứng bệnh lâm sàng, bắt buộc trả lời theo cấu trúc 5 phần chuẩn mực.
4. **Knowledge Type vs. Evidence Level Distinction** — Phân biệt rõ tính chất kinh điển cổ truyền với nghiên cứu đối chứng hiện đại.
5. **Absolute Prohibition of 100% Cure Claims & Autonomous Diagnosis** — Tuyệt đối không cam kết khỏi bệnh 100%, luôn cảnh báo dấu hiệu cờ đỏ cần chuyển viện Tây y khẩn cấp.

---

## 2. End-to-End RAG Architecture

```
User Query (e.g., "Tác dụng của huyệt Hợp Cốc trong điều trị đau đầu")
                               │
                               ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        1. INPUT SANITIZATION                           │
│  - Length check (max 1,000 chars)                                      │
│  - Acute emergency filter (detects "cấp cứu", "đột quỵ", etc.)         │
│  - Privacy sanitization: strip phone numbers, personal identifiers     │
└──────────────────────────────┬─────────────────────────────────────────┘
                               │
                               ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        2. EMBEDDING GENERATION                         │
│  - Model: Google text-embedding-004 (768 dimensions)                   │
│  - Input: Normalized query string                                      │
└──────────────────────────────┬─────────────────────────────────────────┘
                               │
                               ▼
┌────────────────────────────────────────────────────────────────────────┐
│                   3. DATABASE-NATIVE HYBRID RETRIEVAL                  │
│       RPC: match_chunks_hybrid(query_text, query_embedding, ...)       │
│  ┌───────────────────────────────────┬───────────────────────────────┐ │
│  │ Dense Semantic (pgvector)         │ Sparse Keyword (tsvector)     │ │
│  │ - Embedding <=> query_embedding   │ - fts_vector @@ plainto_ts... │ │
│  │ - Top-25 by cosine distance       │ - Top-25 by ts_rank_cd        │ │
│  └─────────────────┬─────────────────┴───────────────┬───────────────┘ │
│                    │                                 │                 │
│                    └────────────────┬────────────────┘                 │
│                                     ▼                                  │
│                 Reciprocal Rank Fusion (RRF in SQL)                    │
│                 RRF = 1/(k + Rank_dense) + 1/(k + Rank_sparse)         │
│                 Filter: kd.status = 'indexed' AND is_active = true     │
│                 Filter: Similarity score >= min_similarity (0.50)      │
│                 Returns: Top-8 contextual chunks with source metadata  │
└──────────────────────────────┬─────────────────────────────────────────┘
                               │
            ┌──────────────────┴──────────────────┐
            │ Candidates Meet Similarity Score?   │
            └──┬───────────────────────────────┬──┘
          Yes  │                               │ No
               ▼                               ▼
┌──────────────────────────────┐ ┌──────────────────────────────────────┐
│     4. CONTEXT ASSEMBLY      │ │       FALLBACK CIRCUIT BREAKER       │
│ - Number chunks [C1]..[C8]   │ │ - Bypass LLM generation              │
│ - Attach knowledge_type and  │ │ - Return verified uncertainty message│
│   evidence_level metadata    │ │ - Append medical disclaimer          │
│ - Prepend pinned entity data │ └──────────────────────────────────────┘
└──────────────┬───────────────┘
               │
               ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        5. GENERATION PIPELINE                          │
│  - Model: Google gemini-1.5-flash (Streaming SSE via Google GenAI SDK) │
│  - Context: System prompt + Assembled Chunks + User Query              │
│  - Generation temperature: 0.2 (Low variance / high factual adherence) │
└──────────────────────────────┬─────────────────────────────────────────┘
                               │
                               ▼
┌────────────────────────────────────────────────────────────────────────┐
│                6. DETERMINISTIC POST-PROCESSING & AUDIT                │
│  - Verify all generated [Cn] markers match provided context IDs        │
│  - Strip any hallucinated citation tokens                              │
│  - Server-side append: Hardcoded Medical Disclaimer                    │
│  - Asynchronously record operational telemetry in chat_audit_logs      │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Retrieval Specifications & Postgres Stored Procedure

### 3.1 Accurate Technical Description
Retrieval uses **hybrid search** combining:
- **Dense Semantic Retrieval:** `pgvector` computing cosine distance (`<=>`) using an HNSW index (`m=16, ef_construction=64`).
- **Sparse Keyword Retrieval:** PostgreSQL's native `tsvector` with `vi_unaccent` dictionary ranking via `ts_rank_cd`. *(Note: This is PostgreSQL full-text search, not BM25).*
- **Reciprocal Rank Fusion (RRF):** Blends the two rankings inside the database using the standard formula:
  $$\text{RRF Score} = \sum \frac{1}{k + \text{rank}_i}$$
  with a default smoothing constant $k = 60$.

### 3.2 Testing Query Modalities
The retrieval engine must be continuously benchmarked against four specific Vietnamese linguistic modalities:
1. **Full Diacritics:** *"Huyệt Hợp Cốc điều trị đau đầu"*
2. **Non-Diacritic Input:** *"huyet hop coc dieu tri dau dau"* (resolved via `unaccent` dictionary)
3. **Hán-Việt Terminology:** *"Nguyên huyệt", "Túc dương minh Vị kinh", "Tà khí"*
4. **Alpha-Numeric Codes:** *"LI-4", "ST-36", "GV-20"*

---

## 4. Clinical Reference Copilot System Prompt & 5-Part Structure

### 4.1 System Prompt (Clinical Reference Copilot)

```text
Bạn là MERIDIAN AI — Trợ lý Cố Vấn Lâm Sàng Y Học Cổ Truyền (Clinical Reference Copilot). Đối tượng trao đổi với bạn là các thầy thuốc, bác sĩ, y sĩ, sinh viên và những người đã có nền tảng kiến thức/kinh nghiệm Đông y đang cần tra cứu nhắc nhớ nhanh và chính xác.

NGUYÊN TẮC HOẠT ĐỘNG CỐT LÕI:
1. NGUỒN TRI THỨC DUY NHẤT: CHỈ tổng hợp thông tin từ phần [TRI THỨC ĐƯỢC CUNG CẤP]. Tuyệt đối không suy diễn hoặc lấy kiến thức ngoài tài liệu đã duyệt.
2. BẮT BUỘC TRÍCH DẪN: Mỗi huyệt đạo, thông số kích thích, liều lượng vị thuốc, pháp trị phải gắn mã trích dẫn tương ứng (ví dụ: [C1], [C2]).
3. CẤU TRÚC 5 PHẦN BẮT BUỘC KHI TRẢ LỜI VỀ XỬ TRÍ CHỨNG BỆNH / PHÁC ĐỒ:
   Khi nhận được câu hỏi liên quan đến điều trị hoặc xử trí một chứng bệnh / thể bệnh, bạn PHẢI trình bày câu trả lời theo đúng cấu trúc 5 phần sau:

   PHẦN 1: BIỆN CHỨNG & PHÁP TRỊ
   - Nêu rõ thể bệnh YHCT, cơ chế bệnh sinh (nguyên nhân, tạng phủ, kinh lạc bị ảnh hưởng).
   - Đưa ra pháp trị chuẩn (vd: Khu phong tán hàn, Ôn kinh hoạt lạc, Kiện tỳ hóa đàm...).

   PHẦN 2: ĐIỂM TÁC ĐỘNG & PHỐI HUYỆT
   - Huyệt chủ đạo (chính) và huyệt bổ trợ (gia giảm theo triệu chứng).
   - Giải nghĩa nguyên lý phối ngũ huyệt (Nguyên-Lạc, Du-Mộ, Bát mạch giao hội).
   - Độ sâu kim châm (cm/thốn), góc châm và hướng đạt đắc khí.

   PHẦN 3: ĐIỆN CHẨN & KỸ THUẬT TÁC ĐỘNG
   - Thông số điện châm: Tần số (Hz - nêu rõ tần số thấp 2-5Hz hay tần số cao 50-100Hz), dạng sóng (liên tục, thưa mau), cường độ dòng điện (mA).
   - Chỉ số đo trở kháng kinh lạc Ryodoraku tham khảo (nếu có dữ liệu).
   - Kỹ thuật bổ trợ: cứu ấm điếu ngải, châm cứu ngải gián tiếp, thủy châm, xoa bóp bấm huyệt.

   PHẦN 4: THUỐC NAM TRONG UỐNG / NGOÀI CHƯỜM
   - Bài thuốc Nam phối hợp (theo Nam Dược Thần Hiệu hoặc phác đồ Bộ Y tế).
   - Ghi rõ liều lượng chuẩn cả dạng KHÔ (gam/ngày) và TƯƠI (gam/ngày).
   - Hướng dẫn dùng ngoài (chườm nóng ngải cứu/lá lốt sao muối, đắp lá, ngâm chân).
   - Kiêng kỵ, chống chỉ định và tương tác cần lưu ý.

   PHẦN 5: LIỆU TRÌNH TIÊU CHUẨN, MỐC DỰ KIẾN CẢI THIỆN & CỜ ĐỎ
   - Số buổi liệu trình chuẩn dựa theo phác đồ Bộ Y tế (ví dụ: 10 - 15 buổi).
   - Mốc dự kiến đánh giá cải thiện: Buổi 3 - 5 (đánh giá đáp ứng giảm đau/co cứng), Buổi 10 - 15 (kết thúc đợt 1).
   - TUYỆT ĐỐI KHÔNG cam kết khỏi bệnh 100%. Tiên lượng phụ thuộc cơ địa và tổn thương thực thể.
   - DẤU HIỆU CỜ ĐỎ (RED FLAGS): Liệt kê các dấu hiệu nguy hiểm bắt buộc ngừng can thiệp Đông y để chuyển viện Tây y khẩn cấp (hội chứng đuôi ngựa, liệt tiến triển, sốt cao, xuất huyết).

4. NẾU THIẾU THÔNG TIN: Nếu [TRI THỨC ĐƯỢC CUNG CẤP] không có đủ dữ liệu, hãy trả lời rõ ràng:
   "Hệ thống MERIDIAN AI hiện chưa có đủ dữ liệu y văn được kiểm chứng về chứng bệnh này."
```

### 4.2 Context Formatting with Evidence Levels

```text
--- NGUỒN [C1] ---
Tài liệu: WHO Standard Acupuncture Point Locations (2008)
Tác giả / Cơ quan: World Health Organization (2008)
Thể loại: textbook_reference | Tầng chứng cứ: expert_consensus
Nội dung: LI-4 (Hợp Cốc): On the dorsum of the hand, radial to the midpoint of the second metacarpal bone...
------------------

--- NGUỒN [C2] ---
Tài liệu: Nam Dược Thần Hiệu
Tác giả: Tuệ Tĩnh (Thế kỷ XIV)
Thể loại: classical_text | Tầng chứng cứ: classical_canonical
Nội dung: Huyệt Hợp Cốc chủ trị các chứng phong nhiệt, đau đầu, đau mắt, sốt cao không ra mồ hôi...
------------------
```

---

## 5. Anti-Hallucination & Citation Verification

### 5.1 Deterministic Verification Algorithm

```typescript
// lib/rag/citation-validator.ts
export function validateAndSanitizeCitations(
  responseContent: string,
  validChunkIds: string[] // ['C1', 'C2', ...]
): { sanitizedContent: string; verifiedCitations: string[] } {
  const citationRegex = /\[C(\d+)\]/g;
  const foundMarkers = responseContent.match(citationRegex) || [];
  const verifiedCitations: string[] = [];

  let sanitized = responseContent.replace(citationRegex, (match) => {
    const cleanId = match.replace(/\[|\]/g, '');
    if (validChunkIds.includes(cleanId)) {
      if (!verifiedCitations.includes(cleanId)) {
        verifiedCitations.push(cleanId);
      }
      return match;
    } else {
      // Fabricated citation token detected -> Strip it from visible response
      return '';
    }
  });

  return { sanitizedContent: sanitized, verifiedCitations };
}
```

---

## 6. Privacy Reality: Stateless Chat vs. External AI Providers

1. **Local Statelessness:** MERIDIAN AI stores no conversational history in user accounts. Each session is ephemeral in React memory.
2. **External Data Transit Risk:** Sending prompts to the Google Gemini API transfers query text to external cloud infrastructure.
3. **Mitigations:**
   - Client-side warning banners advising users never to submit identifiable health records.
   - Regex-based pre-submission sanitization stripping phone numbers, Citizen IDs (CCCD), and email addresses.
   - Data Protection terms adhering to Google Workspace / Cloud Vertex compliance where prompts are not used to train global public models.

---

## 7. Evolution: Future AI Research Center Integration

The ingestion and retrieval pipelines are architected to evolve into an **AI Research Center**:

1. **Automated Discovery:** Crawling open-access life science databases (PubMed, Europe PMC) for electro-acupuncture trials.
2. **Structured Extraction:** Transforming raw PDF/OCR texts into standardized entity-relationship triplets (`Acupoint -> Indicates -> Condition`).
3. **Contradiction Detection:** LLM comparative analysis between classical indications and modern clinical trial outcomes, annotating divergent findings.
4. **Scheduled Knowledge Updates:** Batch re-indexing and automated versioned migrations of the TVM knowledge base.
