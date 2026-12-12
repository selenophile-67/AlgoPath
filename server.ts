import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Live Codeforces handle sync proxy
  app.get('/api/codeforces/sync', async (req, res) => {
    const handle = String(req.query.handle ?? '').trim();
    if (!handle || !/^[a-zA-Z0-9_.\-]{1,40}$/.test(handle)) {
      res.status(400).json({ error: 'Please enter a valid Codeforces handle.' });
      return;
    }

    try {
      const [infoRes, statusRes, ratingRes] = await Promise.all([
        fetch(`https://codeforces.com/api/user.info?handles=${encodeURIComponent(handle)}`),
        fetch(`https://codeforces.com/api/user.status?handle=${encodeURIComponent(handle)}&from=1&count=120`),
        fetch(`https://codeforces.com/api/user.rating?handle=${encodeURIComponent(handle)}`),
      ]);

      const infoJson = (await infoRes.json()) as {
        status: string;
        comment?: string;
        result?: Array<{
          handle: string;
          rating?: number;
          maxRating?: number;
          rank?: string;
        }>;
      };

      if (infoJson.status !== 'OK' || !infoJson.result?.[0]) {
        res.status(404).json({
          error: infoJson.comment || `Codeforces user "${handle}" was not found.`,
        });
        return;
      }

      const statusJson = (await statusRes.json()) as {
        status: string;
        result?: Array<{
          id: number;
          creationTimeSeconds: number;
          verdict?: string;
          timeConsumedMillis?: number;
          problem: {
            contestId?: number;
            index: string;
            name: string;
            rating?: number;
            tags?: string[];
          };
        }>;
      };

      const ratingJson = (await ratingRes.json()) as {
        status: string;
        result?: Array<{
          contestId: number;
          contestName: string;
          rank: number;
          oldRating: number;
          newRating: number;
          ratingUpdateTimeSeconds: number;
        }>;
      };

      // Group submissions by problem key so attempts & final verdict are accurate
      const problemMap = new Map<
        string,
        {
          id: string;
          problemId: string;
          problemTitle: string;
          tags: string[];
          rating: number;
          attempts: number;
          hasAC: boolean;
          lastVerdict: string;
          submittedAt: string;
        }
      >();

      const rawSubs = statusJson.status === 'OK' && statusJson.result ? statusJson.result : [];
      for (const s of rawSubs) {
        const key = `${s.problem.contestId ?? 'GYM'}-${s.problem.index}`;
        const existing = problemMap.get(key);
        const cfVerdict =
          s.verdict === 'OK'
            ? 'AC'
            : s.verdict === 'TIME_LIMIT_EXCEEDED'
              ? 'TLE'
              : s.verdict === 'RUNTIME_ERROR'
                ? 'RE'
                : s.verdict === 'MEMORY_LIMIT_EXCEEDED'
                  ? 'MLE'
                  : 'WA';
        const isoDate = new Date(s.creationTimeSeconds * 1000).toISOString().slice(0, 10);

        if (!existing) {
          problemMap.set(key, {
            id: `cf-${s.id}`,
            problemId: `CF-${key}`,
            problemTitle: s.problem.name,
            tags: s.problem.tags ?? [],
            rating: s.problem.rating ?? 1200,
            attempts: 1,
            hasAC: cfVerdict === 'AC',
            lastVerdict: cfVerdict,
            submittedAt: isoDate,
          });
        } else {
          existing.attempts += 1;
          if (cfVerdict === 'AC') {
            existing.hasAC = true;
            existing.lastVerdict = 'AC';
          }
        }
      }

      const contests =
        ratingJson.status === 'OK' && ratingJson.result
          ? ratingJson.result.slice(-8).map((c) => ({
              contestId: `CF-${c.contestId}`,
              contestName: c.contestName,
              date: new Date(c.ratingUpdateTimeSeconds * 1000).toISOString().slice(0, 10),
              oldRating: c.oldRating,
              newRating: c.newRating,
              rank: c.rank,
              solvedCount: 3,
              totalProblems: 6,
            }))
          : [];

      const user = infoJson.result[0];
      res.json({
        user: {
          handle: user.handle,
          rating: user.rating ?? 1200,
          maxRating: user.maxRating ?? user.rating ?? 1200,
          rank: user.rank ?? 'pupil',
        },
        problems: Array.from(problemMap.values()).slice(0, 80),
        contests,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to connect to Codeforces API.';
      res.status(502).json({ error: `Codeforces sync failed: ${message}` });
    }
  });

  // Server-side Gemini AI Mentor Explanation Endpoint
  app.post('/api/ai/explain', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured in server secrets. Check Settings > Secrets.',
      });
      return;
    }

    const {
      programmerName,
      currentRating,
      targetRating,
      targetConcept,
      rootPrerequisite,
      dependencyChain,
      evidence,
      verdicts,
    } = req.body ?? {};

    if (!targetConcept?.name) {
      res.status(400).json({ error: 'Missing targetConcept telemetry for AI analysis.' });
      return;
    }

    try {
      const prompt = `Analyze this competitive programmer's real telemetry and produce a concise, evidence-grounded mentorship diagnosis.

Programmer: ${programmerName ?? 'Competitor'} (Current Rating: ${currentRating ?? 1400}, Target Rating: ${targetRating ?? 1800})
Target Struggling Concept: ${targetConcept.name} (Mastery: ${targetConcept.masteryScore}%, Accuracy: ${targetConcept.successRatePct}%, Avg Attempts: ${targetConcept.avgAttempts}, Avg Solve Time: ${targetConcept.avgSolveTimeMin} min)
Detected Root Prerequisite: ${rootPrerequisite?.name ?? targetConcept.name} (Mastery: ${rootPrerequisite?.masteryScore ?? targetConcept.masteryScore}%, Accuracy: ${rootPrerequisite?.successRatePct ?? targetConcept.successRatePct}%)
Dependency Chain: ${(dependencyChain ?? []).join(' -> ')}
Verdict Distribution on Target: AC=${verdicts?.AC ?? 0}, WA=${verdicts?.WA ?? 0}, TLE=${verdicts?.TLE ?? 0}, RE=${verdicts?.RE ?? 0}
Observed Evidence: ${evidence ?? ''}

Requirements:
- Cite the exact percentages, verdict counts, and prerequisite chain in your diagnosis.
- Never invent external numbers not present in the telemetry above.
- Keep every field sharp, technical, and immediately actionable for a competitive programmer.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are a grandmaster-level competitive programming coach. Ground every explanation strictly in the supplied telemetry metrics and algorithmic invariants.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              rootCauseSummary: {
                type: Type.STRING,
                description: '2-3 sentence diagnosis linking the observed telemetry and verdict pattern to the earliest weak prerequisite.',
              },
              concreteMentalModel: {
                type: Type.STRING,
                description: 'The exact algorithmic invariant, state definition rule, or complexity insight the programmer is missing.',
              },
              debuggingChecklist: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 concrete pre-submission checks targeting their dominant WA/TLE/RE pattern.',
              },
              nextPracticeAdvice: {
                type: Type.STRING,
                description: 'Actionable 1-2 sentence practice plan specifying target rating band and completion target.',
              },
            },
            required: [
              'rootCauseSummary',
              'concreteMentalModel',
              'debuggingChecklist',
              'nextPracticeAdvice',
            ],
          },
        },
      });

      const text = (response.text ?? '').trim();
      const parsed = JSON.parse(text);
      res.json(parsed);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gemini request failed.';
      res.status(500).json({ error: msg });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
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
    console.log(`AlgoPath server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
