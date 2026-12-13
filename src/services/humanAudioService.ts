import { HumanMaleVoiceId } from '../types';

export interface HumanVoiceProfile {
  id: HumanMaleVoiceId;
  label: string;
  subtitle: string;
}

export const HUMAN_MALE_VOICES: HumanVoiceProfile[] = [
  {
    id: 'Charon',
    label: 'Gabriel',
    subtitle: 'Grave, calma e reverente',
  },
  {
    id: 'Fenrir',
    label: 'Rafael',
    subtitle: 'Firme e expressiva',
  },
  {
    id: 'Puck',
    label: 'Lucas',
    subtitle: 'Acolhedora e clara',
  },
];

export function getHumanVoiceLabel(voiceId?: HumanMaleVoiceId): string {
  const found = HUMAN_MALE_VOICES.find((v) => v.id === voiceId);
  return found ? found.label : 'Gabriel';
}

// Cache de ObjectURLs de áudio WAV prontos para reprodução instantânea
const MAX_CLIENT_CACHE = 45;
const audioUrlCache = new Map<string, string>();
const inFlightTts = new Map<string, Promise<string | null>>();

function makeKey(text: string, voiceId: HumanMaleVoiceId): string {
  return `${voiceId}::${text}`;
}

function base64WavToObjectUrl(base64: string): string {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
}

function rememberAudioUrl(key: string, url: string) {
  if (audioUrlCache.has(key)) {
    const old = audioUrlCache.get(key);
    if (old && old !== url) {
      try {
        URL.revokeObjectURL(old);
      } catch {}
    }
    audioUrlCache.delete(key);
  } else if (audioUrlCache.size >= MAX_CLIENT_CACHE) {
    const oldestKey = audioUrlCache.keys().next().value;
    if (oldestKey) {
      const oldUrl = audioUrlCache.get(oldestKey);
      if (oldUrl) {
        try {
          URL.revokeObjectURL(oldUrl);
        } catch {}
      }
      audioUrlCache.delete(oldestKey);
    }
  }
  audioUrlCache.set(key, url);
}

/**
 * Busca ou gera narração WAV com voz masculina humana via /api/tts.
 * Retorna ObjectURL pronto para <audio> ou null caso offline/indisponível (permitindo fallback suave).
 */
export async function fetchHumanMaleAudioUrl(
  text: string,
  voiceId: HumanMaleVoiceId = 'Charon',
  signal?: AbortSignal
): Promise<string | null> {
  const cleaned = text.trim();
  if (!cleaned) return null;

  const key = makeKey(cleaned, voiceId);
  const cachedUrl = audioUrlCache.get(key);
  if (cachedUrl) {
    // Atualiza ordem LRU
    audioUrlCache.delete(key);
    audioUrlCache.set(key, cachedUrl);
    return cachedUrl;
  }

  const existingPromise = inFlightTts.get(key);
  if (existingPromise) {
    return existingPromise;
  }

  const requestPromise = (async (): Promise<string | null> => {
    try {
      for (let attempt = 0; attempt < 2; attempt += 1) {
        if (signal?.aborted) return null;
        if (attempt > 0) {
          await new Promise((r) => setTimeout(r, 450));
          if (signal?.aborted) return null;
        }

        const response = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: cleaned, voiceName: voiceId }),
          signal,
        });

        if (response.ok) {
          const data = (await response.json()) as { audioBase64?: string };
          if (data?.audioBase64) {
            const objectUrl = base64WavToObjectUrl(data.audioBase64);
            rememberAudioUrl(key, objectUrl);
            return objectUrl;
          }
        }
        if (response.status >= 400 && response.status < 429) {
          return null;
        }
      }
      return null;
    } catch {
      return null;
    } finally {
      inFlightTts.delete(key);
    }
  })();

  inFlightTts.set(key, requestPromise);
  return requestPromise;
}

/**
 * Pré-carrega próximos versículos em segundo plano para transições sem silêncio longo.
 */
export function prefetchHumanMaleAudio(
  text: string,
  voiceId: HumanMaleVoiceId = 'Charon'
): void {
  const cleaned = text.trim();
  if (!cleaned) return;
  const key = makeKey(cleaned, voiceId);
  if (audioUrlCache.has(key) || inFlightTts.has(key)) return;
  void fetchHumanMaleAudioUrl(cleaned, voiceId);
}
