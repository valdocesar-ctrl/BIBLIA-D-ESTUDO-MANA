/**
 * Audio Speech Synthesis helper for Portuguese Bible reading
 * Selects natural, human-sounding Portuguese voices for clean, silent verse transitions
 */

export interface AvailableVoiceInfo {
  voice: SpeechSynthesisVoice;
  isMale: boolean;
  score: number;
}

// Ensure voices are loaded and cached
let cachedVoices: SpeechSynthesisVoice[] = [];

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  const loadVoices = () => {
    try {
      const v = window.speechSynthesis.getVoices();
      if (v && v.length > 0) {
        cachedVoices = v;
      }
    } catch {}
  };

  loadVoices();
  if (window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }
}

/**
 * Searches and selects the best natural Portuguese voice available on the user's browser/system.
 * Prioritizes natural/online voices (e.g. Microsoft Antonio Online, Microsoft Daniel, Google português, etc.)
 */
export function getBestMalePortugueseVoice(
  customVoiceName?: string,
  strictMaleOnly = false
): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;

  let voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) {
    voices = cachedVoices;
  }
  if (!voices || voices.length === 0) return null;

  // Keywords that identify masculine / male human voices
  const maleKeywords = [
    'antonio',
    'daniel',
    'thiago',
    'felipe',
    'ricardo',
    'gustavo',
    'joao',
    'carlos',
    'male',
    'homem',
    'masculin',
    'george',
    'lucas',
    'fabio',
    'julio',
    'andre',
    'brazil male',
    'pt-br male',
    'portuguese male',
    'pt male',
    'guy',
  ];

  // Keywords that identify feminine voices to strictly avoid
  const femaleKeywords = [
    'maria',
    'luciana',
    'francisca',
    'helena',
    'leticia',
    'fernanda',
    'camila',
    'raquel',
    'thalita',
    'vitoria',
    'vitória',
    'joana',
    'catarina',
    'ines',
    'inês',
    'female',
    'mulher',
    'feminine',
    'zira',
    'yalda',
    'victoria',
    'google português',
    'google portugues',
  ];

  if (customVoiceName) {
    const found = voices.find((v) => v.name === customVoiceName);
    if (found) {
      const lower = found.name.toLowerCase();
      const isFemale = femaleKeywords.some((kw) => lower.includes(kw));
      if (!isFemale) return found;
    }
  }

  // Portuguese voices (pt-BR, pt-PT, or lang starting with pt)
  const ptVoices = voices.filter((v) => {
    const l = (v.lang || '').toLowerCase().replace('_', '-');
    return l.startsWith('pt');
  });

  if (ptVoices.length === 0) {
    if (strictMaleOnly) return null;
    const namedPt = voices.filter((v) => v.name.toLowerCase().includes('portug'));
    if (namedPt.length > 0) return namedPt[0];
    return voices.find((v) => v.default) || voices[0] || null;
  }

  // Score candidate voices — strictly prefer male voices
  const scored = ptVoices.map((voice) => {
    const nameLower = voice.name.toLowerCase();
    let score = 0;

    if (voice.lang.toLowerCase().includes('br')) {
      score += 20;
    }

    if (nameLower.includes('natural') || nameLower.includes('neural') || nameLower.includes('online')) {
      score += 50;
    }
    if (nameLower.includes('antonio') || nameLower.includes('daniel')) {
      score += 80;
    }
    if (nameLower.includes('microsoft')) {
      score += 15;
    }

    const isExplicitMale = maleKeywords.some((kw) => nameLower.includes(kw));
    const isExplicitFemale = femaleKeywords.some((kw) => nameLower.includes(kw));

    if (isExplicitMale) {
      score += 200;
    }
    if (isExplicitFemale) {
      score -= 500;
    }

    return { voice, score, isExplicitMale, isExplicitFemale };
  });

  scored.sort((a, b) => b.score - a.score);

  const explicitMale = scored.find((s) => s.isExplicitMale && !s.isExplicitFemale);
  if (explicitMale) return explicitMale.voice;
  if (strictMaleOnly) return null;

  const nonFemale = scored.find((s) => !s.isExplicitFemale);
  return nonFemale?.voice || null;
}

/**
 * Returns all available Portuguese voices so the user can see and pick their preferred voice
 */
export function getAllPortugueseVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  return voices.filter(
    (v) => v.lang.toLowerCase().startsWith('pt') || v.lang.toLowerCase().replace('_', '-').includes('pt-br')
  );
}
