import { GoogleGenAI } from '@google/genai';
import { verifyStaffRequest } from '../_lib/verifyStaff.js';

interface ServerlessRequest {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
  body?: unknown;
}

interface ServerlessResponse {
  status(code: number): ServerlessResponse;
  json(body: unknown): void;
  setHeader(name: string, value: string): void;
}

function createDecisionsClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function parseJsonBody(body: unknown): Record<string, unknown> {
  if (!body) return {};
  if (typeof body === 'string') {
    try {
      const parsed = JSON.parse(body);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  return typeof body === 'object' ? (body as Record<string, unknown>) : {};
}

export default async function handler(req: ServerlessRequest, res: ServerlessResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const authResult = await verifyStaffRequest(req.headers);
  if (!authResult.ok) {
    res.status(authResult.status).json({ error: authResult.error });
    return;
  }

  const ai = createDecisionsClient();
  if (!ai) {
    res.status(503).json({
      error: 'Priority scoring service is temporarily unavailable.',
    });
    return;
  }

  const body = parseJsonBody(req.body);
  const payload = {
    parentName: String(body.parentName || '').slice(0, 100),
    childName: String(body.childName || '').slice(0, 80),
    checkType: String(body.checkType || 'numerology').slice(0, 32),
    stage: String(body.stage || 'free_check').slice(0, 32),
    source: String(body.source || 'qr_self_serve').slice(0, 32),
    entranceDirection: String(body.entranceDirection || '').slice(0, 10),
    notes: String(body.notes || '').slice(0, 500),
  };

  const readinessCriteria = [
    'Casual browser: minimal engagement, generic free check only, no specific question or follow-up need.',
    'Curious parent: interested in child strengths or home harmony, likely receptive to a gentle follow-up.',
    'Mini-report ready: clear interest in practical guidance, study tips, or personalized card upgrade.',
    'High-intent consultation: explicitly mentions booking, home visit, business launch, or deep family guidance.',
  ];

  try {
    const result = await ai.decisions.create({
      model: 'gemini-decision-1',
      input: [
        {
          type: 'text',
          text: `Carnival stall lead record for Guru Krupa (Numerology, Name Analysis, Business Numerology, Vastu Energy Science & holistic guidance):\n${JSON.stringify(payload)}`,
        },
      ],
      questions: {
        conversion_readiness: {
          type: 'score',
          instructions:
            'How ready is this parent lead to convert into a paid Mini-Report or full 1-on-1 consultation?',
          criteria: readinessCriteria,
        },
        best_service: {
          type: 'choice',
          instructions:
            'Which Guru Krupa service best matches this parent lead and their notes?',
          criteria: {
            business_numerology:
              'Mentions business, startup, shop, venture, company name, or career launch.',
            deeper_holistic:
              'Mentions Tarot cards, Zibu symbols, Sigils, Crystals, Yantras, Healing codes, or Switch words.',
            name_analysis:
              'Focuses on a child name, baby naming, spelling harmony, or student strengths.',
            numerology:
              'General birth-date numerology, life path, or personal year guidance.',
            signature_analysis:
              'Mentions handwriting, autograph, or signature improvement.',
            vastu_energy_science:
              'Focuses on home entrance direction, house layout, study room, or Vastu Energy Science.',
            other: 'Unclear or outside the listed services.',
          },
        },
        expert_route: {
          type: 'choice',
          instructions:
            'Which consultation track should handle this inquiry: Numerology & Name Analysis track (Geitasre), Vastu Energy Science & Holistic Harmony track (Leena Jain), or Joint / Either Expert?',
          criteria: {
            either_expert:
              'General introductory inquiry or balanced mix suitable for either Geitasre or Leena Jain.',
            geetha_sree:
              'Primary focus on Numerology, Child Name Analysis, Business Numerology, or Signature Analysis.',
            leena_jain:
              'Primary focus on Vastu Energy Science, Home Entrance harmony, Crystals, Yantras, or Healing Codes.',
          },
        },
        same_day_priority: {
          type: 'noul',
          instructions:
            'Should stall staff prioritize messaging this parent on WhatsApp the very same day?',
          criteria: {
            true_description:
              'Lead paid for a mini-report, asked a direct question, requested a consultation, or showed high engagement.',
            false_description:
              'Passive free check with no urgent question; standard 48-hour follow-up cadence is fine.',
          },
        },
      },
    });

    if (!result.answers) {
      res.status(400).json({
        error: 'Could not evaluate this lead record right now.',
      });
      return;
    }

    const readiness = result.answers.conversion_readiness;
    const service = result.answers.best_service;
    const expert = result.answers.expert_route;
    const urgent = result.answers.same_day_priority;

    res.status(200).json({
      readinessScore:
        readiness?.type === 'score'
          ? Number(((readiness.score / (readinessCriteria.length - 1)) * 100).toFixed(0))
          : 0,
      readinessRaw: readiness?.type === 'score' ? readiness.score : 0,
      readinessConfidence: readiness?.type === 'score' ? readiness.confidence : 0,
      bestService: service?.type === 'choice' ? service.choice : 'other',
      bestServiceConfidence: service?.type === 'choice' ? service.confidence : 0,
      expertRoute: expert?.type === 'choice' ? expert.choice : 'either_expert',
      expertConfidence: expert?.type === 'choice' ? expert.confidence : 0,
      sameDayPriority: urgent?.type === 'noul' ? urgent.noul : 0,
      sameDayConfidence: urgent?.type === 'noul' ? urgent.confidence : 0,
    });
  } catch (error) {
    console.error('Lead triage error:', error);
    res.status(502).json({
      error: 'Unable to score this lead right now. Please try again shortly.',
    });
  }
}
