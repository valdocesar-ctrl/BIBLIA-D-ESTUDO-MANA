import 'dotenv/config';
import http from 'http';
import express, { type Request, type Response } from 'express';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

type MaleVoiceId = 'Charon' | 'Fenrir' | 'Puck';

const VOICE_STYLE_PROFILES: Record<MaleVoiceId, string> = {
  Charon:
    'Adult Brazilian Portuguese male narrator with a deep, warm, natural baritone voice. Read Sacred Scripture calmly, clearly, and reverently with genuine human breathing, unhurried cadence, and authentic Brazilian Portuguese pronunciation. Strictly adult male voice only.',
  Fenrir:
    'Adult Brazilian Portuguese male narrator with a resonant, confident, expressive voice. Read Sacred Scripture with natural human warmth, clear diction, and authentic Brazilian Portuguese pronunciation. Strictly adult male voice only.',
  Puck:
    'Adult Brazilian Portuguese male narrator with a gentle, clear, welcoming tenor-baritone voice. Read Sacred Scripture smoothly with natural human warmth and authentic Brazilian Portuguese pronunciation. Strictly adult male voice only.',
};

const VALID_MALE_VOICES = new Set<MaleVoiceId>(['Charon', 'Fenrir', 'Puck']);

// In-memory LRU-style cache for generated WAV clips (saves latency & quota on replays)
const MAX_CACHE_ENTRIES = 160;
const ttsCache = new Map<string, { audioBase64: string; voiceName: MaleVoiceId }>();

function setCacheEntry(key: string, value: { audioBase64: string; voiceName: MaleVoiceId }) {
  if (ttsCache.has(key)) {
    ttsCache.delete(key);
  } else if (ttsCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey) ttsCache.delete(oldestKey);
  }
  ttsCache.set(key, value);
}

let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) return null;
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey.trim(),
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

const waitMs = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function generateTtsWithRetry(
  ai: GoogleGenAI,
  text: string,
  voiceName: MaleVoiceId,
  stylePrompt: string
): Promise<string | null> {
  const delays = [0, 450, 1100];
  let lastError: unknown = null;

  for (let attempt = 0; attempt < delays.length; attempt += 1) {
    if (delays[attempt] > 0) {
      await waitMs(delays[attempt]);
    }
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text,
                speechMetadata: {
                  style: stylePrompt,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName,
              },
            },
          },
        },
      });

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (base64Audio && base64Audio.length > 0) {
        return base64Audio;
      }
    } catch (err) {
      lastError = err;
    }
  }

  if (lastError) {
    throw lastError;
  }
  return null;
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      ttsAvailable: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  app.post('/api/tts', async (req: Request, res: Response) => {
    try {
      const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      if (!rawText) {
        res.status(400).json({ error: 'Texto vazio para narração.' });
        return;
      }
      const text = rawText.slice(0, 1800);

      const requestedVoice = req.body?.voiceName as MaleVoiceId | undefined;
      const voiceName: MaleVoiceId =
        requestedVoice && VALID_MALE_VOICES.has(requestedVoice) ? requestedVoice : 'Charon';

      const cacheKey = crypto
        .createHash('sha256')
        .update(`${voiceName}::${text}`)
        .digest('hex');

      const cached = ttsCache.get(cacheKey);
      if (cached) {
        setCacheEntry(cacheKey, cached);
        res.json({
          audioBase64: cached.audioBase64,
          mimeType: 'audio/wav',
          voiceName: cached.voiceName,
          cached: true,
        });
        return;
      }

      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error: 'Chave Gemini não configurada no servidor.',
          fallbackRecommended: true,
        });
        return;
      }

      const stylePrompt = VOICE_STYLE_PROFILES[voiceName];
      const base64Audio = await generateTtsWithRetry(ai, text, voiceName, stylePrompt);

      if (!base64Audio) {
        res.status(502).json({
          error: 'A resposta de áudio veio vazia.',
          fallbackRecommended: true,
        });
        return;
      }

      setCacheEntry(cacheKey, { audioBase64: base64Audio, voiceName });

      res.json({
        audioBase64: base64Audio,
        mimeType: 'audio/wav',
        voiceName,
        cached: false,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro interno ao gerar narração.';
      console.error('[TTS Error]', message);
      res.status(500).json({
        error: message,
        fallbackRecommended: true,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, HOST, () => {
    console.log(`Maná Bible server listening on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
