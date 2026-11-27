import { supabaseServer } from '../supabase/server';
import {
  MASTER_MERIDIANS,
  MASTER_ACUPOINTS,
  MASTER_HERBS,
  MASTER_INCOMPATIBILITIES,
  MASTER_PROTOCOLS,
  MASTER_DOCUMENTS,
  MeridianRecord,
  AcupointRecord,
  HerbRecord,
  HerbIncompatibilityRecord,
  ClinicalProtocolRecord,
  KnowledgeDocumentRecord,
} from '../../data/seed-data';

/**
 * Fetch all 14 meridians with fallback
 */
export async function getMeridians(): Promise<MeridianRecord[]> {
  try {
    const { data, error } = await supabaseServer
      .from('meridians')
      .select('*')
      .order('code', { ascending: true });

    if (!error && data && data.length > 0) {
      return data as MeridianRecord[];
    }
  } catch (err) {
    console.warn('Falling back to local meridians data:', (err as Error).message);
  }
  return MASTER_MERIDIANS;
}

/**
 * Fetch acupoints with live search & meridian filter
 */
export async function getAcupoints(params?: {
  search?: string;
  meridian?: string;
  category?: string;
}): Promise<AcupointRecord[]> {
  let list = MASTER_ACUPOINTS;

  try {
    let query = supabaseServer.from('acupoints').select('*');
    if (params?.meridian && params.meridian !== 'all') {
      query = query.eq('meridian_code', params.meridian);
    }
    const { data, error } = await query;
    if (!error && data && data.length > 0) {
      list = data as AcupointRecord[];
    }
  } catch (err) {
    console.warn('Falling back to local acupoints data:', (err as Error).message);
  }

  // Filter in-memory if search or filter provided
  if (params?.meridian && params.meridian !== 'all') {
    list = list.filter((p) => p.meridian_code.toLowerCase() === params.meridian?.toLowerCase());
  }
  if (params?.category && params.category !== 'all') {
    list = list.filter((p) => p.category?.toLowerCase().includes(params.category!.toLowerCase()));
  }
  if (params?.search && params.search.trim()) {
    const s = params.search.toLowerCase().trim();
    list = list.filter(
      (p) =>
        p.code.toLowerCase().includes(s) ||
        p.name_vi.toLowerCase().includes(s) ||
        p.name_pinyin.toLowerCase().includes(s) ||
        p.aliases?.some((a) => a.toLowerCase().includes(s)) ||
        p.traditional_functions?.some((f) => f.toLowerCase().includes(s)) ||
        p.anatomical_location?.toLowerCase().includes(s)
    );
  }

  return list;
}

/**
 * Fetch herbs Nam Dược with search
 */
export async function getHerbs(search?: string): Promise<HerbRecord[]> {
  let list = MASTER_HERBS;
  try {
    const { data, error } = await supabaseServer.from('herbs_nam_duoc').select('*');
    if (!error && data && data.length > 0) {
      list = data as HerbRecord[];
    }
  } catch (err) {
    console.warn('Falling back to local herbs data:', (err as Error).message);
  }

  if (search && search.trim()) {
    const s = search.toLowerCase().trim();
    list = list.filter(
      (h) =>
        h.name_vi.toLowerCase().includes(s) ||
        h.scientific_name.toLowerCase().includes(s) ||
        h.other_names.some((n) => n.toLowerCase().includes(s)) ||
        h.clinical_uses.some((u) => u.toLowerCase().includes(s))
    );
  }
  return list;
}

/**
 * Fetch herb incompatibilities
 */
export async function getHerbIncompatibilities(): Promise<HerbIncompatibilityRecord[]> {
  try {
    const { data, error } = await supabaseServer.from('herb_incompatibilities').select('*');
    if (!error && data && data.length > 0) {
      return data as HerbIncompatibilityRecord[];
    }
  } catch (err) {
    console.warn('Falling back to local incompatibilities data:', (err as Error).message);
  }
  return MASTER_INCOMPATIBILITIES;
}

/**
 * Fetch clinical protocols
 */
export async function getClinicalProtocols(search?: string): Promise<ClinicalProtocolRecord[]> {
  let list = MASTER_PROTOCOLS;
  try {
    const { data, error } = await supabaseServer.from('clinical_protocols').select('*');
    if (!error && data && data.length > 0) {
      list = data as ClinicalProtocolRecord[];
    }
  } catch (err) {
    console.warn('Falling back to local protocols data:', (err as Error).message);
  }

  if (search && search.trim()) {
    const s = search.toLowerCase().trim();
    list = list.filter(
      (p) =>
        p.condition_name.toLowerCase().includes(s) ||
        p.tcm_pattern.toLowerCase().includes(s) ||
        p.treatment_principle.toLowerCase().includes(s) ||
        p.key_symptoms.some((k) => k.toLowerCase().includes(s))
    );
  }
  return list;
}

/**
 * Fetch knowledge documents
 */
export async function getKnowledgeDocuments(): Promise<KnowledgeDocumentRecord[]> {
  try {
    const { data, error } = await supabaseServer.from('knowledge_documents').select('*');
    if (!error && data && data.length > 0) {
      return data as KnowledgeDocumentRecord[];
    }
  } catch (err) {
    console.warn('Falling back to local documents data:', (err as Error).message);
  }
  return MASTER_DOCUMENTS;
}
