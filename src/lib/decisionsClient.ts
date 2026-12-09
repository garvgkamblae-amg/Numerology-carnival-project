import type {
  EntrancePhotoResult,
  Lead,
  LeadTriageResult,
  ToneCheckResult,
} from '../types';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      (data as { error?: string })?.error || `Decision service returned ${res.status}`
    );
  }
  return data as T;
}

export async function scoreLeadWithDecisions(
  lead: Pick<
    Lead,
    'parentName' | 'childName' | 'checkType' | 'stage' | 'source' | 'notes' | 'entranceDirection'
  >
): Promise<LeadTriageResult> {
  return postJson<LeadTriageResult>('/api/decisions/triage-lead', lead);
}

export async function checkPractitionerNoteTone(note: string): Promise<ToneCheckResult> {
  return postJson<ToneCheckResult>('/api/decisions/tone-check', { note });
}

export async function evaluateEntrancePhoto(
  imageBase64: string,
  mimeType: string,
  direction?: string
): Promise<EntrancePhotoResult> {
  return postJson<EntrancePhotoResult>('/api/decisions/entrance-photo', {
    imageBase64,
    mimeType,
    direction,
  });
}

export function formatDecisionServiceLabel(key: string): string {
  const labels: Record<string, string> = {
    numerology: 'Numerology',
    name_analysis: 'Name Analysis',
    business_numerology: 'Business Numerology',
    vastu_energy_science: 'Vastu Energy Science',
    signature_analysis: 'Signature Analysis',
    deeper_holistic: 'Zibu / Sigils / Crystals / Tarot',
    other: 'General Consultation',
  };
  return labels[key] || 'General Consultation';
}

export function formatExpertRouteLabel(key: string): string {
  if (key === 'geetha_sree') return 'Geetha Sree';
  if (key === 'leena_jain') return 'Leena Jain';
  return 'Geetha Sree or Leena Jain';
}
