import type {
  Lead,
  LeadTriageResult,
  ToneCheckResult,
} from '../types';
import { auth } from './firebase';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Please sign in to the staff portal to use this tool.');
  }
  const idToken = await currentUser.getIdToken();

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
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
  if (key === 'geetha_sree') return 'Geitasre';
  if (key === 'leena_jain') return 'Leena Jain';
  return 'Geitasre or Leena Jain';
}
