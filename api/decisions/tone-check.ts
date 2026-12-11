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
      error: 'Tone check service is temporarily unavailable.',
    });
    return;
  }

  const body = parseJsonBody(req.body);
  const noteText = String(body.note || '').trim().slice(0, 500);
  if (!noteText) {
    res.status(400).json({ error: 'Provide a note to check.' });
    return;
  }

  const warmthCriteria = [
    'Fear-based or harsh: mentions bad luck, curses, danger, defects, or anxiety-inducing warnings.',
    'Vague or overly occult: confusing jargon or neutral filler without clear practical warmth.',
    'Warm and encouraging: positive and polite for parents at a school carnival.',
    'Uplifting and exemplary: plain-language, strengths-focused, practical, and genuinely reassuring.',
  ];

  try {
    const result = await ai.decisions.create({
      model: 'gemini-decision-1',
      input: [
        {
          type: 'text',
          text: `Practitioner keepsake note intended for a parent and child at a school carnival:\n"${noteText}"`,
        },
      ],
      questions: {
        positive_only: {
          type: 'noul',
          instructions:
            'Is this note 100% positive, encouraging, and completely free of fear-based warnings, negativity, or superstition?',
          criteria: {
            true_description:
              'Celebrates strengths, offers gentle practical advice, and feels reassuring to school parents.',
            false_description:
              'Contains warnings of bad luck, dosha fear, negative predictions, or anxiety triggers.',
          },
        },
        plain_language: {
          type: 'noul',
          instructions:
            'Is this note written in clear, warm everyday language that any parent can easily understand?',
        },
        warmth_rubric: {
          type: 'score',
          instructions:
            'Rate how warm, parent-friendly, and aligned with a positive-only school carnival policy this note is.',
          criteria: warmthCriteria,
        },
      },
    });

    if (!result.answers) {
      res.status(400).json({
        error: 'Could not evaluate this note right now.',
      });
      return;
    }

    const pos = result.answers.positive_only;
    const plain = result.answers.plain_language;
    const warmth = result.answers.warmth_rubric;

    res.status(200).json({
      isPositiveOnly: pos?.type === 'noul' ? pos.noul >= 0.7 : false,
      positiveProbability: pos?.type === 'noul' ? pos.noul : 0,
      plainLanguageProbability: plain?.type === 'noul' ? plain.noul : 0,
      warmthScore:
        warmth?.type === 'score'
          ? Number(((warmth.score / (warmthCriteria.length - 1)) * 100).toFixed(0))
          : 0,
      warmthConfidence: warmth?.type === 'score' ? warmth.confidence : 0,
    });
  } catch (error) {
    console.error('Tone check error:', error);
    res.status(502).json({
      error: 'Unable to check note tone right now. Please try again shortly.',
    });
  }
}
