# Multilingual Strategy — MERIDIAN AI

**Version:** 0.1.0
**Status:** Draft — Pending Review
**Last Updated:** 2026-11-19

---

## 1. Overview

MERIDIAN AI launches with **Vietnamese (vi)** as the sole active language. The architecture is designed so that **English (en) and Simplified Chinese (zh-CN) can be activated in Phase 2 without any database schema changes, without any API restructuring, and without any frontend component redesigns.**

This document defines every layer of the multilingual strategy: database, API, frontend, and AI.

---

## 2. Supported Locales

| Code | Language | Script | Status |
|---|---|---|---|
| `vi` | Vietnamese | Latin + diacritics | ✅ Active (MVP default) |
| `en` | English | Latin | 🔒 Inactive (Phase 2) |
| `zh-CN` | Simplified Chinese | Han | 🔒 Inactive (Phase 2) |

Locales are managed in the `locales` database table. Activating a new locale requires setting `is_active = true` — no code change.

---

## 3. Database Layer

### 3.1 Translation Table Pattern

All translatable entities use a **separate `_translations` table** that stores one row per entity per locale. Example:

```sql
-- Core entity (locale-agnostic)
acupoints (id, code, meridian_id, needling_depth_min, ...)

-- Translation rows (one per locale)
acupoint_translations (
  acupoint_id, locale,  -- composite unique key
  name,                 -- 'Hợp Cốc' | 'Hegu' | '合谷'
  location_text,
  indications,
  contraindications,
  ...
)
```

**Why not JSONB columns?**
- JSONB locale columns (`name_vi`, `name_en`, `name_zh`) are hard to query, index, and validate
- The translation table pattern allows per-locale full-text search indexes
- Adding a new locale requires inserting rows, not altering column structure

### 3.2 Adding a New Locale (Phase 2 Procedure)

```sql
-- Step 1: Activate the locale
UPDATE locales SET is_active = TRUE WHERE code = 'en';

-- Step 2: Insert translation rows for each acupoint
INSERT INTO acupoint_translations (acupoint_id, locale, name, location_text, indications)
SELECT id, 'en', english_name, english_location, english_indications
FROM import_staging.acupoint_english_data;

-- Step 3: Rebuild FTS indexes (happens automatically via GENERATED ALWAYS AS)
-- No schema change required.
```

### 3.3 Locale Fallback Policy

If a translation does not exist for the requested locale, the API falls back in this order:

```
Requested locale → 'vi' (default) → null (omit field)
```

This prevents 404 errors when navigating to an acupoint that hasn't been translated yet, while clearly indicating to the user that the translation is pending.

```typescript
// API query pattern (TypeScript, Supabase client)
const { data } = await supabase
  .from('acupoint_translations')
  .select('*')
  .eq('acupoint_id', id)
  .in('locale', [requestedLocale, 'vi'])  // request locale + fallback
  .order('locale');  // requested locale first if it exists
```

---

## 4. API Layer

### 4.1 Locale Detection

The API determines the response locale from:

1. `Accept-Language` HTTP header (auto-detected by browser)
2. `locale` query parameter (`?locale=vi`) — explicit override
3. User profile `preferred_locale` (authenticated users)
4. Default: `vi`

### 4.2 Route Structure

The API does **not** embed locale in route paths (e.g., not `/api/vi/acupoints`). Instead, locale is a query parameter:

```
GET /api/acupoints/LI-4?locale=vi
GET /api/search?q=hợp+cốc&locale=vi
POST /api/chat  (locale in request body)
```

### 4.3 Response Structure

All API responses include a `locale` field indicating which locale was used:

```json
{
  "data": {
    "id": "...",
    "code": "LI-4",
    "locale": "vi",
    "name": "Hợp Cốc",
    "locationText": "Trên mu bàn tay...",
    "indications": ["Đau đầu", "Đau răng"],
    "fallbackUsed": false
  }
}
```

If `fallbackUsed: true`, the frontend displays a notice: *"Nội dung này chưa có bản dịch tiếng Anh. Hiển thị bản tiếng Việt."*

---

## 5. Frontend Layer

### 5.1 i18n Library: `next-intl`

```
npm: next-intl ^3.x
```

`next-intl` is the recommended i18n library for Next.js App Router. It supports:
- Server Components and Client Components
- Locale-aware routing without manual prefix management
- TypeScript-safe message keys
- Pluralisation and rich text formatting
- Vietnamese, English, and Chinese are natively supported

### 5.2 Message File Structure

```
apps/web/
└── messages/
    ├── vi.json        # Vietnamese (complete — required)
    ├── en.json        # English (Phase 2)
    └── zh-CN.json     # Simplified Chinese (Phase 2)
```

**Convention:** All UI strings — labels, button text, error messages, disclaimers — must use message keys. No hardcoded Vietnamese strings in JSX.

```typescript
// ✅ Correct
const t = useTranslations('AcupointDetail');
return <h1>{t('locationLabel')}</h1>;

// ❌ Wrong (hardcodes locale)
return <h1>Vị Trí</h1>;
```

### 5.3 Locale-Aware Routing

```typescript
// next-intl configuration
// apps/web/next.config.ts
import createNextIntlPlugin from 'next-intl/plugin';
const withNextIntl = createNextIntlPlugin('./lib/i18n/request.ts');

// Routing: /vi/acupoints/LI-4, /en/acupoints/LI-4
// In MVP: only /vi/ prefix is active; redirect /en/ to /vi/ until Phase 2
```

**URL structure:**
```
/vi/           → Vietnamese homepage (active MVP)
/vi/acupoints/ → Vietnamese acupoint list
/en/           → English homepage (Phase 2, redirects to /vi/ in MVP)
```

### 5.4 Locale Switcher Component

A `LocaleSwitcher` component is built in Phase 1 but hidden via feature flag until Phase 2 when English and Chinese are ready. This prevents surprise locale switches to incomplete translations.

```typescript
// Feature flag approach
const LOCALE_SWITCHER_ENABLED = process.env.NEXT_PUBLIC_LOCALE_SWITCHER_ENABLED === 'true';
// In MVP: false. In Phase 2: true.
```

### 5.5 Date, Number, and Currency Formatting

| Data Type | Vietnamese Format | Notes |
|---|---|---|
| Date | `dd/MM/yyyy` (e.g., `19/11/2026`) | Use `Intl.DateTimeFormat` |
| Numbers | Decimal: `,` — Thousands: `.` (e.g., `1.234,56`) | Use `Intl.NumberFormat` |
| Needling depth | `2,5 cm` | Vietnamese decimal notation |

```typescript
// Always use locale-aware formatters
const formatted = new Intl.NumberFormat('vi-VN').format(2.5);  // '2,5'
```

---

## 6. AI Layer

### 6.1 Multilingual Embedding

Gemini `text-embedding-004` is a **multilingual embedding model** that produces comparable vector representations for the same concept in Vietnamese, English, and Chinese. This means:

- A query in English will correctly retrieve Vietnamese document chunks about the same topic
- Cross-lingual retrieval is supported without maintaining separate embedding spaces per language

**Caveat:** Medical Vietnamese terminology may exhibit lower embedding quality vs. a specialised model. The RAG pipeline will be benchmarked for Vietnamese queries specifically in Milestone 2.

### 6.2 AI Response Language

The AI responds in the language of the user's **query**, not the document language:

| User Query Locale | Document Chunk Locale | AI Response Locale |
|---|---|---|
| Vietnamese | Vietnamese | Vietnamese |
| English | Vietnamese | English (translates key facts) |
| Vietnamese | English | Vietnamese (translates key facts) |

This is achieved by:
1. Including the response locale in the system prompt: *"Respond in Vietnamese (Tiếng Việt)."*
2. The AI summarises and translates chunk content into the response language

### 6.3 System Prompt Variants by Locale

```typescript
// lib/rag/prompts.ts
const SYSTEM_PROMPTS = {
  vi: `Bạn là Trợ Lý Tri Thức MERIDIAN...`,    // Vietnamese (MVP)
  en: `You are the MERIDIAN Knowledge Assistant...`,  // Phase 2
  'zh-CN': `您是MERIDIAN知识助手...`,             // Phase 2
};
```

### 6.4 Locale-Aware Retrieval

When searching the vector database, the retrieval pipeline prefers chunks in the user's locale but falls back to other locales:

```typescript
// Retrieval filter order
const localePreference = [userLocale, 'vi', 'en', 'zh-CN'];
// Filter: document chunks where locale IN localePreference
// Rank by: locale match priority (same locale > fallback locale) + cosine similarity
```

---

## 7. Translation Workflow (Phase 2)

### 7.1 Database Content Translation

| Content Type | Method | Responsibility |
|---|---|---|
| Acupoint names and codes | WHO Standard Acupuncture Nomenclature | Knowledge Admin |
| Acupoint location text | Manual translation + expert review | Knowledge Admin + Reviewer |
| Clinical indications | Manual translation + expert review | Knowledge Admin + Reviewer |
| Knowledge documents | Machine pre-translation (DeepL/Gemini) + expert review | Knowledge Admin |

### 7.2 UI String Translation

| Phase | Method |
|---|---|
| Phase 2 launch | Manual translation of all `vi.json` strings to `en.json` and `zh-CN.json` |
| Ongoing | Developers write English first; Vietnamese translation before PR merge |

### 7.3 Translation Quality Assurance

Before activating a locale:

- [ ] 100% of UI strings translated (no missing keys — `next-intl` will warn)
- [ ] All 361 acupoint names verified against WHO standard
- [ ] At least 50% of acupoint detail fields translated
- [ ] Medical disclaimer verified by domain expert in target language
- [ ] Locale fallback tested for untranslated records

---

## 8. Vietnamese Text Handling

Vietnamese uses the Latin script with combining diacritics. Special considerations:

### 8.1 Search Normalisation

```sql
-- PostgreSQL: unaccent extension removes diacritics for fuzzy matching
-- Query "hop coc" should match "Hợp Cốc"
CREATE TEXT SEARCH CONFIGURATION vi_unaccent (COPY = simple);
ALTER TEXT SEARCH CONFIGURATION vi_unaccent
  ALTER MAPPING FOR word WITH unaccent, simple;

-- Applied in FTS vectors:
to_tsvector('vi_unaccent', name)
```

This allows users to search without typing Vietnamese diacritics (a common accessibility need on mobile keyboards).

### 8.2 Sorting

Vietnamese alphabetical order differs from ASCII order due to diacritics. Use `pg_collation` with `vi_VN.UTF-8` collation for sorted lists.

```sql
-- Vietnamese-aware collation for ORDER BY
ORDER BY name COLLATE "vi_VN.UTF-8";
```

### 8.3 Font Requirements

The UI uses a font with full Vietnamese glyph support. Recommended: **Inter** (Google Fonts) — supports all Vietnamese combining characters.

```css
/* globals.css */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
```

---

## 9. Locale Configuration Reference

| Setting | MVP Value | Phase 2 Value |
|---|---|---|
| Default locale | `vi` | `vi` |
| Active locales | `['vi']` | `['vi', 'en', 'zh-CN']` |
| Locale switcher UI | Hidden | Visible |
| URL prefix | `/vi/` | `/vi/`, `/en/`, `/zh/` |
| AI response locale support | `vi` only | `vi`, `en`, `zh-CN` |
| Fallback locale | `vi` | `vi` |
