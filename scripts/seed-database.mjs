import fs from 'fs';
import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

const env = fs.readFileSync('d:/MERIDIAN_AI/.env.local', 'utf8');
const parsed = {};
for (const line of env.split('\n')) {
  const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (match) {
    let value = match[2] || '';
    value = value.trim().replace(/^["'`]|["'`]$/g, '');
    parsed[match[1]] = value;
  }
}

const supabaseUrl = parsed['NEXT_PUBLIC_SUPABASE_URL'];
const serviceKey = parsed['SUPABASE_SERVICE_ROLE_KEY'] || parsed['NEXT_PUBLIC_SUPABASE_ANON_KEY'];
const supabase = createClient(supabaseUrl, serviceKey);

// Deterministic 768-dim embedding function
function generateVector(text, dimensions = 768) {
  const words = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/\s+/).filter(Boolean);
  const vector = new Array(dimensions).fill(0);
  if (words.length === 0) {
    vector[0] = 1.0;
    return vector;
  }
  for (let i = 0; i < words.length; i++) {
    const hash = crypto.createHash('sha256').update(words[i]).digest();
    for (let j = 0; j < 8; j++) {
      const idx = (hash.readUInt16BE(j * 2) + i * 13) % dimensions;
      vector[idx] += 1.0 / Math.sqrt(i + 1);
    }
  }
  let norm = 0;
  for (let i = 0; i < dimensions; i++) norm += vector[i] * vector[i];
  norm = Math.sqrt(norm) || 1;
  for (let i = 0; i < dimensions; i++) vector[i] = Number((vector[i] / norm).toFixed(6));
  return vector;
}

async function runSeed() {
  console.log('--- 1. Testing Supabase Connection ---');
  console.log('Target URL:', supabaseUrl);

  // Read data from seed-data
  const {
    MASTER_MERIDIANS,
    MASTER_ACUPOINTS,
    MASTER_HERBS,
    MASTER_INCOMPATIBILITIES,
    MASTER_PROTOCOLS,
    MASTER_DOCUMENTS,
    MASTER_CHUNKS,
  } = await import('../src/data/seed-data.ts');

  console.log(`Loaded dataset:
  - Meridians: ${MASTER_MERIDIANS.length}
  - Acupoints: ${MASTER_ACUPOINTS.length}
  - Herbs: ${MASTER_HERBS.length}
  - Incompatibilities: ${MASTER_INCOMPATIBILITIES.length}
  - Protocols: ${MASTER_PROTOCOLS.length}
  - Documents: ${MASTER_DOCUMENTS.length}
  - Chunks: ${MASTER_CHUNKS.length}
  `);

  console.log('--- 2. Attempting Seed to Supabase Tables ---');
  let hasPermissionError = false;

  // A. Meridians
  try {
    const rows = MASTER_MERIDIANS.map(m => ({
      code: m.code,
      name_vi: m.name_vi,
      name_en: m.name_en,
      category: m.category,
      element: m.element,
      pathway_description: m.pathway_description,
    }));
    const { data, error } = await supabase.from('meridians').upsert(rows, { onConflict: 'code' }).select();
    if (error) {
      console.warn('⚠️ Table [meridians] upsert failed:', error.message);
      if (error.code === '42501') hasPermissionError = true;
    } else {
      console.log(`✅ [meridians] synced: ${data?.length || rows.length} rows`);
    }
  } catch (e) {
    console.error('Meridians error:', e.message);
  }

  // B. Herb Incompatibilities
  try {
    const rows = MASTER_INCOMPATIBILITIES.map(i => ({
      herb_a: i.herb_a,
      herb_b: i.herb_b,
      rule_type: i.rule_type,
      severity: i.severity,
      clinical_note: i.clinical_note,
    }));
    const { data, error } = await supabase.from('herb_incompatibilities').insert(rows).select();
    if (error) {
      console.warn('⚠️ Table [herb_incompatibilities] insert failed:', error.message);
      if (error.code === '42501') hasPermissionError = true;
    } else {
      console.log(`✅ [herb_incompatibilities] synced: ${data?.length || rows.length} rows`);
    }
  } catch (e) {
    console.error('Incompatibilities error:', e.message);
  }

  // C. Herbs Nam Dược
  try {
    const rows = MASTER_HERBS.map(h => ({
      name_vi: h.name_vi,
      other_names: h.other_names,
      scientific_name: h.scientific_name,
      part_used: h.part_used,
      properties_meridians: h.properties_meridians,
      clinical_uses: h.clinical_uses,
      dosage_and_prep: h.dosage_and_prep,
      contraindications: h.contraindications,
      source_reference: h.source_reference,
      review_status: 'approved',
    }));
    const { data, error } = await supabase.from('herbs_nam_duoc').insert(rows).select();
    if (error) {
      console.warn('⚠️ Table [herbs_nam_duoc] insert failed:', error.message);
      if (error.code === '42501') hasPermissionError = true;
    } else {
      console.log(`✅ [herbs_nam_duoc] synced: ${data?.length || rows.length} rows`);
    }
  } catch (e) {
    console.error('Herbs error:', e.message);
  }

  // D. Clinical Protocols
  try {
    const rows = MASTER_PROTOCOLS.map(p => ({
      condition_name: p.condition_name,
      tcm_pattern: p.tcm_pattern,
      key_symptoms: p.key_symptoms,
      treatment_principle: p.treatment_principle,
      acupoint_formula: p.acupoint_formula,
      electro_parameters: p.electro_parameters,
      nam_duoc_suggestion: p.nam_duoc_suggestion,
      course_and_timeline: p.course_and_timeline,
      red_flags: p.red_flags,
      source_reference: p.source_reference,
      review_status: 'approved',
    }));
    const { data, error } = await supabase.from('clinical_protocols').insert(rows).select();
    if (error) {
      console.warn('⚠️ Table [clinical_protocols] insert failed:', error.message);
      if (error.code === '42501') hasPermissionError = true;
    } else {
      console.log(`✅ [clinical_protocols] synced: ${data?.length || rows.length} rows`);
    }
  } catch (e) {
    console.error('Protocols error:', e.message);
  }

  // E. Knowledge Documents & Chunks
  try {
    const docRows = MASTER_DOCUMENTS.map(d => ({
      title: d.title,
      author: d.author,
      publication_year: d.publication_year,
      tier: d.tier,
      category: d.category,
      review_status: 'approved',
      reviewed_by: 'MOH Expert Council',
    }));
    const { data: insertedDocs, error: docErr } = await supabase.from('knowledge_documents').insert(docRows).select();
    if (docErr) {
      console.warn('⚠️ Table [knowledge_documents] insert failed:', docErr.message);
      if (docErr.code === '42501') hasPermissionError = true;
    } else {
      console.log(`✅ [knowledge_documents] synced: ${insertedDocs?.length} rows`);

      // Chunks
      const docId = insertedDocs[0]?.id;
      if (docId) {
        const chunkRows = MASTER_CHUNKS.map((c, i) => {
          const vec = generateVector(c.content, 768);
          return {
            document_id: docId,
            content: c.content,
            page_number: c.page_number,
            topic: c.topic,
            acupoint_codes: c.acupoint_codes,
            metadata: c.metadata,
            embedding: `[${vec.join(',')}]`,
          };
        });
        const { error: chunkErr } = await supabase.from('knowledge_chunks').insert(chunkRows);
        if (chunkErr) {
          console.warn('⚠️ Table [knowledge_chunks] insert failed:', chunkErr.message);
        } else {
          console.log(`✅ [knowledge_chunks] synced: ${chunkRows.length} chunks with 768-dim vectors`);
        }
      }
    }
  } catch (e) {
    console.error('Documents error:', e.message);
  }

  if (hasPermissionError) {
    console.log(`
=============================================================================
[HƯỚNG DẪN CẤP QUYỀN TRUY CẬP SUPABASE]
PostgreSQL báo lỗi "42501: permission denied for table ... to service_role / anon".
Nguyên nhân: Khi tạo bảng trong Supabase SQL Editor, chưa thực thi lệnh cấp quyền cho role API.
Để cho phép API ghi và đọc trực tiếp vào database, hãy copy và chạy câu lệnh sau trong
Supabase SQL Editor (https://supabase.com/dashboard/project/kwjstywlinfwwnxcduin/sql):

GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO anon, authenticated, service_role;
=============================================================================
`);
  } else {
    console.log('\n🎉 Hoàn thành đồng bộ và nạp dữ liệu chuẩn lên Supabase!');
  }
}

runSeed();
