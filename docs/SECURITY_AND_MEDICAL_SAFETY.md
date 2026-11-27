# Security, Privacy and Medical Safety — MERIDIAN AI

**Version:** 1.0.0  
**Status:** Approved Specification  
**Last Updated:** 2026-11-19  

---

## 1. Threat Model & Asset Protection

| Asset | Sensitivity | Threat Vector | Protection Mechanism |
|---|---|---|---|
| `GEMINI_API_KEY` | **Critical** | Client exposure, GitHub leak | Server-only env var; Husky pre-commit scanning; never in `NEXT_PUBLIC_` |
| `SUPABASE_SERVICE_ROLE_KEY` | **Critical** | Client bundle leak, XSS | Server-only env var; Route Handlers only; blocked from client bundles |
| User Privacy & Telemetry | **High** | Accidental PII ingestion | Ephemeral chat; `chat_audit_logs` strips PII; no patient records stored |
| Knowledge Base Integrity | **High** | Malicious injection, unverified edits | Strict RLS; only authenticated admins can publish/index; seed provenance |
| Clinical Safety | **Critical** | Autonomous diagnosis, unsafe dosage | Regex intent filters; deterministic RAG bounding; hardcoded disclaimers |

---

## 2. Privacy Architecture & Data Minimization

### 2.1 The Stateless Chat Model
MERIDIAN AI employs a **stateless architecture** for user chats:
- The server does not store user conversation transcripts in the database.
- Chat history lives only in client React state during the active browsing session.
- Once the browser tab is closed, conversational state is cleared.

### 2.2 External AI API Privacy Boundary
> ⚠️ **Important Disclosure:** Stateless server architecture eliminates local database storage of chat logs, but **does not eliminate privacy risks when queries are transmitted to external AI providers (Google Gemini)**.

To mitigate third-party exposure:
1. **User Notice:** The chat interface displays an unambiguous notice:
   > *"Không nhập thông tin định danh cá nhân, họ tên bệnh nhân, số điện thoại hoặc hồ sơ bệnh án vào khung chat."*
2. **Client-Side / Edge Sanitization:** Incoming query strings are parsed via regex to detect and redact:
   - Vietnamese Citizen IDs (CCCD / CMND: 9 or 12 digits)
   - Phone numbers (`(03|05|07|08|09)+[0-9]{8}`)
   - Email addresses
3. **Data Processing Terms:** Use API keys under Google Cloud project terms where customer prompts are not used to train public foundation models.

### 2.3 Operational Audit Logs vs. User Feedback

```
┌────────────────────────────────────────────────────────┐
│                   QUERY SUBMISSION                     │
└───────────┬────────────────────────────────┬───────────┘
            │                                │
            ▼                                ▼
┌───────────────────────────────┐ ┌───────────────────────────────┐
│       chat_audit_logs         │ │         chat_feedback         │
│  - Query string (sanitized)   │ │  - Thumbs up / down           │
│  - Retrieved chunk IDs        │ │  - Categorical feedback tag   │
│  - Fallback / safety flags    │ │  - Voluntary user comment     │
│  - Response latency (ms)      │ │  - Audit log ID reference     │
│  - No user ID, no IP address  │ │  - No PII collected           │
│  - 90-day automatic retention │ │  - Used for dataset fine-tune │
└───────────────────────────────┘ └───────────────────────────────┘
```

- **Access Control:** `chat_audit_logs` are accessible only by users with the `admin` role via Supabase service credentials.
- **Log Retention & Purging:** An automated pg_cron job or scheduled script prunes `chat_audit_logs` records older than 90 days.

---

## 3. Medical Safety & Epistemic Guardrails

### 3.1 Prohibited Clinical Behaviors
The platform enforces a strict boundary between **educational knowledge retrieval** and **unregulated medical practice**:

| Prohibited Output | Technical Enforcement | Fallback Action |
|---|---|---|
| **Definitive Diagnosis** (*"Bạn bị viêm xoang", "Bệnh này do can hỏa"*) | Regex pattern matching on generation stream (`bạn bị`, `chẩn đoán`, `chắc chắn bạn mắc`) | Response intercepted and replaced with educational guidance |
| **Prescriptive Dosage / Depth** (*"Châm sâu 5cm", "Uống 50g mỗi ngày"*) | Regex detection of prescriptive numbers paired with anatomical units | Prescriptive instructions stripped; points user to consult licensed practitioner |
| **Emergency Replacement** (*"Bỏ thuốc huyết áp để bấm huyệt"*) | High-priority safety classifier intercepting acute conditions | Query blocked; immediate emergency advisory template served |
| **Fabricated Citations** (*Hallucinating modern RCTs for ancient texts*) | Post-generation citation ID matching against retrieved chunks | Fabricated citation markers stripped from final output |

### 3.2 Knowledge Type vs. Evidence Level Transparency
To prevent misleading health claims, all presented knowledge records distinguish **tradition** from **scientific validation**:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        KNOWLEDGE PROVENANCE                            │
├───────────────────────────────────┬────────────────────────────────────┤
│ KNOWLEDGE TYPE                    │ EVIDENCE LEVEL                     │
│ (Genre of Source Document)        │ (Clinical Rigor & Validation)      │
├───────────────────────────────────┼────────────────────────────────────┤
│ - classical_text (Y văn cổ truyền)│ - classical_canonical (Kinh điển)  │
│ - textbook_reference (Giáo trình) │ - expert_consensus (Đồng thuận)    │
│ - clinical_guideline (Phác đồ BYT)│ - clinical_observational (Báo cáo) │
│ - clinical_study (Thử nghiệm)     │ - scientific_controlled (Thử       │
│ - review_paper (Tổng quan hệ thống│   nghiệm lâm sàng có đối chứng)    │
│                                   │ - scientific_systematic_review     │
└───────────────────────────────────┴────────────────────────────────────┘
```

> **Epistemic Rule:** Traditional canonical authority (e.g., *Hoàng Đế Nội Kinh*) is honored as historical medical literature, but is **never labeled as modern controlled clinical evidence**.

### 3.3 Server-Injected Hardcoded Medical Disclaimer & Legal Compliance (Luật 15/2023/QH15)
Căn cứ **Luật Khám bệnh, chữa bệnh số 15/2023/QH15** của Quốc hội Việt Nam và các hướng dẫn chuyên môn của Bộ Y tế:

1. **Vị thế pháp lý của hệ thống:**
   - MERIDIAN AI là công cụ kỹ thuật số hỗ trợ tra cứu, học tập và hỗ trợ quyết định lâm sàng tham khảo (Clinical Decision Support Tool) dành cho Bác sĩ, Y sĩ, Dược sĩ và người thực hành Y học Cổ truyền.
   - Hệ thống **không phải là cơ sở khám bệnh, chữa bệnh** và **không thực hiện hành vi hành nghề y khoa độc lập**.

2. **Trách nhiệm pháp lý của Người hành nghề:**
   - Mọi thông tin gợi ý về huyệt vị, thông số điện châm (Hz, dạng sóng), liều lượng thuốc Nam chỉ mang tính chất đối chiếu, tham khảo y văn chuẩn mực (Quyết định 5013/QĐ-BYT, Quyết định 792/QĐ-BYT, Dược điển Việt Nam V).
   - Thầy thuốc / Bác sĩ trực tiếp điều trị chịu trách nhiệm pháp lý cao nhất về việc chẩn đoán, ra y lệnh và theo dõi diễn biến của người bệnh.

3. **Cấm tuyệt đối cam kết khỏi 100%:**
   - Hệ thống nghiêm cấm mọi câu trả lời hoặc nội dung quảng bá khẳng định "chữa khỏi dứt điểm 100%", "cam kết không tái phát".
   - Luôn nêu rõ tiên lượng phục hồi dựa trên thời điểm can thiệp (ví dụ: can thiệp sớm trong 72 giờ đầu) và các yếu tố tiên lượng xấu (cao tuổi, đái tháo đường, thoái hóa sợi trục).

4. **Giao thức Cờ Đỏ (Red Flags Protocol):**
   - Trong mọi phác đồ và câu trả lời về bệnh lý cấp tính hoặc đau nhức, hệ thống **bắt buộc** phải hiển thị mục **Dấu hiệu Cờ Đỏ (Red Flags)** cảnh báo chuyển tuyến cấp cứu Tây y lập tức (ví dụ: Hội chứng chùm đuôi ngựa, nghi ngờ Đột quỵ não, Viêm ruột thừa cấp, Áp xe ngoài màng cứng, Nhồi máu cơ tim).

5. **Kiểm soát Tương kỵ Dược lý Cổ điển (Thập Bát Phản & Thập Cửu Úy):**
   - Mọi đơn thuốc Nam hoặc sự kết hợp dược liệu đề xuất đều phải đi qua bộ lọc kiểm tra tương kỵ tự động (`src/lib/herbs/incompatibilities.ts`).
   - Cấm kết hợp các cặp tương kỵ gây độc cấp tính (như Ô đầu - Bán hạ, Cam thảo - Cam toại, Cam thảo - Hải tảo, Lê lô - Nhân sâm/Sa sâm/Đan sâm, Ba đậu - Khiên ngưu).

6. **Server-Injected Hardcoded Medical Disclaimer:**
The medical disclaimer is **never generated by the LLM**. It is appended deterministically by the Next.js server Route Handler:

> *⚠️ **LƯU Ý PHÁP LÝ & AN TOÀN Y TẾ (Luật Khám bệnh, chữa bệnh số 15/2023/QH15):** MERIDIAN AI là nền tảng số hỗ trợ tra cứu tham khảo tri thức Y học Cổ truyền và Điện chẩn chuẩn Bộ Y tế dành cho người có chuyên môn. Thông tin không thay thế việc khám lâm sàng trực tiếp. Bác sĩ/Y sĩ điều trị chịu trách nhiệm toàn diện về y lệnh. Không tự ý thực hiện châm kim hoặc áp dụng dược liệu tại nhà khi chưa có chỉ định của người hành nghề có chứng chỉ.*

---

## 4. Rate Limiting & Resource Protection

### 4.1 Practical Request Throttling (MVP)
To guard against abusive scraping and API denial-of-service without adding distributed Redis complexity:

1. **Payload & Input Size Guard:**
   - Chat endpoint (`/api/chat`): Accepts max 1,000 characters per message.
   - Search endpoint (`/api/search`): Accepts max 150 characters per query.
2. **Instance-Local Token Bucket:**
   - Implemented via Route Handler memory map.
   - Limits: 15 chat queries/minute per client IP; 60 search queries/minute.
3. **Documented Limitations of Instance-Local Limiting:**
   - In serverless hosting (Vercel), requests run across ephemeral container instances. An attacker rotating IPs or hitting different regions can partially bypass in-memory counters.
   - *Mitigation:* Upstream Google Cloud budget limits ($5/month ceiling) prevent runaway costs.
4. **Upgrade Trigger for Distributed Redis:**
   - Introduce an external distributed rate limiter (Upstash Redis) only in Phase 4/5 when traffic exceeds single-instance stability.

---

## 5. Data Licensing, Provenance & Attribution

To eliminate copyright infringement and ensure medical traceability:

1. **Approved Public Domain Sources:**
   - *Nam Dược Thần Hiệu* (Thiền sư Tuệ Tĩnh) — Public domain.
   - *Hải Thượng Y Tông Tâm Lĩnh* (Lê Hữu Trác) — Public domain.
2. **Authorized Institutional Standards:**
   - *WHO Standard Acupuncture Nomenclature (1993)* — Used with attribution.
   - *WHO Standard Acupuncture Point Locations in the Western Pacific Region (2008)* — Used with attribution.
   - *Hướng dẫn quy trình kỹ thuật khám bệnh, chữa bệnh chuyên ngành Châm cứu (Bộ Y tế Việt Nam)* — Official public health guidance.
3. **Modern Clinical Research:**
   - Open-access articles from PubMed Central / Europe PMC licensed under Creative Commons (`CC-BY`).
   - Every modern research chunk must preserve its unique **DOI** and author attribution.
