import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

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

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  // 1. Lead & Booking Smart Triage (Priority Rubric + Service Classification + Expert Routing)
  app.post('/api/decisions/triage-lead', async (req, res) => {
    const ai = createDecisionsClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server.',
      });
      return;
    }

    const { parentName, childName, checkType, stage, source, notes, entranceDirection } =
      req.body ?? {};
    const payload = {
      parentName: String(parentName || '').slice(0, 100),
      childName: String(childName || '').slice(0, 80),
      checkType: String(checkType || 'numerology').slice(0, 32),
      stage: String(stage || 'free_check').slice(0, 32),
      source: String(source || 'qr_self_serve').slice(0, 32),
      entranceDirection: String(entranceDirection || '').slice(0, 10),
      notes: String(notes || '').slice(0, 500),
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
            text: `Carnival stall lead record for Guru Kripa (Numerology, Name Analysis, Business Numerology, Vastu Energy Science & holistic guidance):\n${JSON.stringify(payload)}`,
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
              'Which Guru Kripa service best matches this parent lead and their notes?',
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
              'Which consultation track should handle this inquiry: Numerology & Name Analysis track (Geetha Sree), Vastu Energy Science & Holistic Harmony track (Leena Jain), or Joint / Either Expert?',
            criteria: {
              either_expert:
                'General introductory inquiry or balanced mix suitable for either Geetha Sree or Leena Jain.',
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
          error: 'Decision model could not evaluate this lead payload.',
          promptFeedback: result.prompt_feedback,
        });
        return;
      }

      const readiness = result.answers.conversion_readiness;
      const service = result.answers.best_service;
      const expert = result.answers.expert_route;
      const urgent = result.answers.same_day_priority;

      res.json({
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
      const status =
        typeof (error as { status?: number })?.status === 'number'
          ? (error as { status: number }).status
          : 500;
      res.status(status).json({
        error: error instanceof Error ? error.message : 'Decision evaluation failed.',
      });
    }
  });

  // 2. Positive-Only Parent Tone Guard (for Custom Practitioner Notes on Keepsake Cards)
  app.post('/api/decisions/tone-check', async (req, res) => {
    const ai = createDecisionsClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server.',
      });
      return;
    }

    const noteText = String(req.body?.note || '').trim().slice(0, 500);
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
          error: 'Could not evaluate this note.',
          promptFeedback: result.prompt_feedback,
        });
        return;
      }

      const pos = result.answers.positive_only;
      const plain = result.answers.plain_language;
      const warmth = result.answers.warmth_rubric;

      res.json({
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
      const status =
        typeof (error as { status?: number })?.status === 'number'
          ? (error as { status: number }).status
          : 500;
      res.status(status).json({
        error: error instanceof Error ? error.message : 'Tone check failed.',
      });
    }
  });

  // 3. Multimodal Home Entrance Vastu Photo Harmony Check
  app.post('/api/decisions/entrance-photo', async (req, res) => {
    const ai = createDecisionsClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server.',
      });
      return;
    }

    const { imageBase64, mimeType, direction } = req.body ?? {};
    if (typeof imageBase64 !== 'string' || imageBase64.length < 64) {
      res.status(400).json({ error: 'Valid base64 image is required.' });
      return;
    }

    const allowedMimes = new Set(['image/jpeg', 'image/png', 'image/webp']);
    const safeMime = allowedMimes.has(mimeType) ? mimeType : 'image/jpeg';

    const harmonyCriteria = [
      'Dim or crowded entrance: dim lighting or noticeable clutter near the doorway.',
      'Balanced everyday doorway: clean functional entry with room for simple warmth accents.',
      'Welcoming bright foyer: good illumination, neat doorway, and pleasant atmosphere.',
      'Radiant harmonious entrance: bright, tidy, inviting materials, greenery or warm brass accents.',
    ];

    try {
      const result = await ai.decisions.create({
        model: 'gemini-decision-1',
        input: [
          {
            type: 'text',
            text: `Home main entrance photo shared for a gentle, positive Vastu Energy Science harmony check. Direction: ${String(direction || 'Not specified').slice(0, 20)}.\n`,
          },
          {
            type: 'image',
            data: imageBase64,
            mime_type: safeMime,
            resolution: 'low',
          },
        ],
        questions: {
          bright_lighting: {
            type: 'noul',
            instructions:
              'Does this entrance area appear well-lit with natural daylight or warm welcoming lighting?',
          },
          clutter_free: {
            type: 'noul',
            instructions:
              'Does the doorway threshold look tidy and mostly free of scattered footwear or clutter?',
          },
          natural_warmth: {
            type: 'noul',
            instructions:
              'Does the entryway feature welcoming natural touches such as plants, warm wood, flowers, or decorative accents?',
          },
          harmony_score: {
            type: 'score',
            instructions:
              'Rate the overall welcoming spatial harmony and freshness of this home entrance.',
            criteria: harmonyCriteria,
          },
        },
      });

      if (!result.answers) {
        res.status(400).json({
          error: 'Could not evaluate this entrance photo.',
          promptFeedback: result.prompt_feedback,
        });
        return;
      }

      const light = result.answers.bright_lighting;
      const tidy = result.answers.clutter_free;
      const warmth = result.answers.natural_warmth;
      const score = result.answers.harmony_score;

      res.json({
        brightLightingProb: light?.type === 'noul' ? light.noul : 0,
        clutterFreeProb: tidy?.type === 'noul' ? tidy.noul : 0,
        naturalWarmthProb: warmth?.type === 'noul' ? warmth.noul : 0,
        harmonyScore:
          score?.type === 'score'
            ? Number(((score.score / (harmonyCriteria.length - 1)) * 100).toFixed(0))
            : 0,
        harmonyConfidence: score?.type === 'score' ? score.confidence : 0,
      });
    } catch (error) {
      const status =
        typeof (error as { status?: number })?.status === 'number'
          ? (error as { status: number }).status
          : 500;
      res.status(status).json({
        error: error instanceof Error ? error.message : 'Entrance photo check failed.',
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Guru Kripa server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
