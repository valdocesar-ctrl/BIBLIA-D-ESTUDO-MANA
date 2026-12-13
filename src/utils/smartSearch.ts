export function normalizeText(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Converte uma palavra em português para uma chave fonética aproximada.
 * Ajuda a encontrar nomes e palavras bíblicas mesmo com erros comuns de grafia
 * (ex: Matheus/Mateus, Ezekiel/Ezequiel, Izaias/Isaías, Zaqueu/Saqueu,
 *  Melkisedek/Melquisedeque, Apokalipse/Apocalipse, Sofonias/Sophonias).
 */
export function phoneticPtBr(raw: string): string {
  let s = normalizeText(raw);
  if (!s) return '';

  // Remove espaços internos quando usado em token único
  s = s
    // Dígrafos e equivalências comuns em nomes bíblicos
    .replace(/ph/g, 'f')
    .replace(/th/g, 't')
    .replace(/rh/g, 'r')
    .replace(/ch/g, 'x')
    .replace(/sh/g, 'x')
    .replace(/qu([ei])/g, 'k$1')
    .replace(/qu/g, 'k')
    .replace(/gu([ei])/g, 'g$1')
    .replace(/y/g, 'i')
    .replace(/w/g, 'v')
    // C / K / S / Z
    .replace(/c([ei])/g, 's$1')
    .replace(/c/g, 'k')
    .replace(/q/g, 'k')
    .replace(/z/g, 's')
    .replace(/ss/g, 's')
    .replace(/x/g, 's')
    // G / J
    .replace(/g([ei])/g, 'j$1')
    // H silencioso (início ou entre vogais)
    .replace(/\bh/g, '')
    .replace(/([aeiou])h/g, '$1')
    // Vogais nasais e terminações comuns
    .replace(/ao\b/g, 'am')
    .replace(/m\b/g, 'n')
    // Letras dobradas -> simples
    .replace(/([a-z])\1+/g, '$1');

  return s;
}

/**
 * Distância de Damerau-Levenshtein (suporta trocas de letras adjacentes, como "Slamos" -> "Salmos").
 */
export function damerauLevenshtein(a: string, b: string): number {
  const lenA = a.length;
  const lenB = b.length;
  if (lenA === 0) return lenB;
  if (lenB === 0) return lenA;

  const dp: number[][] = Array.from({ length: lenA + 1 }, () => new Array(lenB + 1).fill(0));

  for (let i = 0; i <= lenA; i++) dp[i][0] = i;
  for (let j = 0; j <= lenB; j++) dp[0][j] = j;

  for (let i = 1; i <= lenA; i++) {
    for (let j = 1; j <= lenB; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );

      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + cost);
      }

      dp[i][j] = val;
    }
  }

  return dp[lenA][lenB];
}

export interface SmartMatchResult {
  score: number; // 0 = sem correspondência, 1..100 = força da correspondência
  isApproximate: boolean; // true quando veio de fonética ou aproximação
}

function maxAllowedDistance(len: number): number {
  if (len <= 3) return 0;
  if (len <= 5) return 1;
  if (len <= 9) return 2;
  return 3;
}

/**
 * Calcula a pontuação de correspondência entre uma consulta e um texto-alvo,
 * combinando correspondência exata, prefixo, substring, fonética PT-BR e distância de edição.
 */
export function smartMatchScore(
  query: string,
  target: string,
  aliases: string[] = []
): SmartMatchResult {
  const qNorm = normalizeText(query);
  if (!qNorm) return { score: 0, isApproximate: false };

  const candidates = [target, ...aliases].filter(Boolean);
  let bestScore = 0;
  let bestApprox = false;

  const qPhonetic = phoneticPtBr(qNorm);
  const qWords = qNorm.split(' ').filter((w) => w.length >= 2);

  for (const cand of candidates) {
    const tNorm = normalizeText(cand);
    if (!tNorm) continue;

    // 1. Correspondência exata / prefixo / substring normalizada
    if (tNorm === qNorm) {
      return { score: 100, isApproximate: false };
    }
    if (tNorm.startsWith(qNorm)) {
      if (94 > bestScore) {
        bestScore = 94;
        bestApprox = false;
      }
      continue;
    }
    if (tNorm.includes(qNorm)) {
      if (88 > bestScore) {
        bestScore = 88;
        bestApprox = false;
      }
      continue;
    }

    // 2. Correspondência fonética na string inteira
    const tPhonetic = phoneticPtBr(tNorm);
    if (qPhonetic.length >= 3 && tPhonetic) {
      if (tPhonetic === qPhonetic) {
        if (84 > bestScore) {
          bestScore = 84;
          bestApprox = true;
        }
        continue;
      }
      if (tPhonetic.startsWith(qPhonetic) || tPhonetic.includes(qPhonetic)) {
        if (78 > bestScore) {
          bestScore = 78;
          bestApprox = true;
        }
        continue;
      }
    }

    // 3. Comparação palavra por palavra (útil para títulos, nomes compostos e frases)
    const tWords = tNorm.split(' ').filter((w) => w.length >= 2);
    if (qWords.length > 0 && tWords.length > 0) {
      let matchedWords = 0;
      let wordScoreSum = 0;
      let anyApprox = false;

      for (const qw of qWords) {
        const qwPhon = phoneticPtBr(qw);
        let bestWordScore = 0;
        let wordApprox = false;

        for (const tw of tWords) {
          if (tw === qw) {
            bestWordScore = 90;
            wordApprox = false;
            break;
          }
          if (tw.startsWith(qw)) {
            if (85 > bestWordScore) {
              bestWordScore = 85;
              wordApprox = false;
            }
            continue;
          }
          if (tw.includes(qw) && qw.length >= 3) {
            if (80 > bestWordScore) {
              bestWordScore = 80;
              wordApprox = false;
            }
            continue;
          }

          const twPhon = phoneticPtBr(tw);
          if (qwPhon.length >= 3 && twPhon === qwPhon) {
            if (76 > bestWordScore) {
              bestWordScore = 76;
              wordApprox = true;
            }
            continue;
          }
          if (qwPhon.length >= 3 && twPhon.startsWith(qwPhon)) {
            if (72 > bestWordScore) {
              bestWordScore = 72;
              wordApprox = true;
            }
            continue;
          }

          // Distância de edição na forma normalizada
          const limit = maxAllowedDistance(Math.max(qw.length, tw.length));
          if (limit > 0 && Math.abs(qw.length - tw.length) <= limit) {
            const dist = damerauLevenshtein(qw, tw);
            if (dist <= limit) {
              const s = Math.max(55, 74 - dist * 8);
              if (s > bestWordScore) {
                bestWordScore = s;
                wordApprox = true;
              }
            }
          }

          // Distância de edição na forma fonética
          if (qwPhon.length >= 4 && twPhon.length >= 4) {
            const phonLimit = maxAllowedDistance(Math.max(qwPhon.length, twPhon.length));
            if (phonLimit > 0 && Math.abs(qwPhon.length - twPhon.length) <= phonLimit) {
              const pDist = damerauLevenshtein(qwPhon, twPhon);
              if (pDist <= phonLimit) {
                const s = Math.max(52, 70 - pDist * 8);
                if (s > bestWordScore) {
                  bestWordScore = s;
                  wordApprox = true;
                }
              }
            }
          }
        }

        if (bestWordScore > 0) {
          matchedWords++;
          wordScoreSum += bestWordScore;
          if (wordApprox) anyApprox = true;
        }
      }

      if (matchedWords === qWords.length) {
        const avg = Math.round(wordScoreSum / qWords.length);
        if (avg > bestScore) {
          bestScore = avg;
          bestApprox = anyApprox;
        }
      }
    }

    // 4. Distância de edição na string inteira (para nomes curtos sem espaço)
    if (!qNorm.includes(' ') && !tNorm.includes(' ') && qNorm.length >= 4) {
      const limit = maxAllowedDistance(Math.max(qNorm.length, tNorm.length));
      if (limit > 0 && Math.abs(qNorm.length - tNorm.length) <= limit) {
        const dist = damerauLevenshtein(qNorm, tNorm);
        if (dist <= limit) {
          const s = Math.max(54, 73 - dist * 8);
          if (s > bestScore) {
            bestScore = s;
            bestApprox = true;
          }
        }
      }
    }
  }

  return { score: bestScore, isApproximate: bestApprox };
}

/**
 * Verifica se um texto de versículo corresponde a uma consulta por palavra
 * (suporta frase exata, todas as palavras exatas ou aproximação fonética/ortográfica).
 */
export function matchVerseText(query: string, verseText: string): SmartMatchResult {
  const qNorm = normalizeText(query);
  if (!qNorm || qNorm.length < 2) return { score: 0, isApproximate: false };

  const tNorm = normalizeText(verseText);
  if (!tNorm) return { score: 0, isApproximate: false };

  // Correspondência exata da frase/palavra
  if (tNorm.includes(qNorm)) {
    return { score: 100, isApproximate: false };
  }

  const qWords = qNorm.split(' ').filter((w) => w.length >= 2);
  if (qWords.length === 0) return { score: 0, isApproximate: false };

  const tWords = tNorm.split(' ').filter(Boolean);
  let matchedCount = 0;
  let totalScore = 0;
  let anyApprox = false;

  for (const qw of qWords) {
    const qwPhon = phoneticPtBr(qw);
    let bestWordScore = 0;
    let wordApprox = false;

    for (const tw of tWords) {
      if (tw === qw) {
        bestWordScore = 92;
        wordApprox = false;
        break;
      }
      if (qw.length >= 3 && tw.includes(qw)) {
        if (85 > bestWordScore) {
          bestWordScore = 85;
          wordApprox = false;
        }
        continue;
      }

      if (qwPhon.length >= 4) {
        const twPhon = phoneticPtBr(tw);
        if (twPhon === qwPhon) {
          if (76 > bestWordScore) {
            bestWordScore = 76;
            wordApprox = true;
          }
          continue;
        }

        const limit = maxAllowedDistance(Math.max(qw.length, tw.length));
        if (limit > 0 && Math.abs(qw.length - tw.length) <= limit) {
          const dist = damerauLevenshtein(qw, tw);
          if (dist <= limit) {
            const s = Math.max(58, 72 - dist * 8);
            if (s > bestWordScore) {
              bestWordScore = s;
              wordApprox = true;
            }
          }
        }
      }
    }

    if (bestWordScore > 0) {
      matchedCount++;
      totalScore += bestWordScore;
      if (wordApprox) anyApprox = true;
    } else {
      return { score: 0, isApproximate: false };
    }
  }

  return {
    score: Math.round(totalScore / qWords.length),
    isApproximate: anyApprox,
  };
}
