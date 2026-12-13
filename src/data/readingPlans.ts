import { BIBLE_BOOKS } from './books';
import { BibleBook, ReadingPlan, ReadingSegment, ReadingPlanProgress } from '../types';

/**
 * Helper to build a linear sequential reading plan across a list of Bible books
 */
function buildLinearPlan(
  planId: string,
  title: string,
  subtitle: string,
  description: string,
  durationDays: number,
  category: ReadingPlan['category'],
  badge: string,
  books: BibleBook[]
): ReadingPlan {
  // Flatten all chapters into a linear list of (bookId, bookName, chapter)
  const allChapters: Array<{ bookId: string; bookName: string; chapter: number }> = [];
  books.forEach((b) => {
    for (let c = 1; c <= b.chaptersCount; c++) {
      allChapters.push({ bookId: b.id, bookName: b.name, chapter: c });
    }
  });

  const totalChapters = allChapters.length;
  const segments: ReadingSegment[] = [];

  for (let day = 1; day <= durationDays; day++) {
    const startIndex = Math.floor(((day - 1) * totalChapters) / durationDays);
    const endIndex = Math.min(
      Math.floor((day * totalChapters) / durationDays) - 1,
      totalChapters - 1
    );

    if (startIndex > endIndex) continue;

    const daySlice = allChapters.slice(startIndex, endIndex + 1);
    if (daySlice.length === 0) continue;

    // Group chapters by book in case the segment spans across book boundaries
    const bookGroups: Array<{ bookId: string; bookName: string; chapters: number[] }> = [];
    daySlice.forEach((item) => {
      const last = bookGroups[bookGroups.length - 1];
      if (last && last.bookId === item.bookId) {
        last.chapters.push(item.chapter);
      } else {
        bookGroups.push({ bookId: item.bookId, bookName: item.bookName, chapters: [item.chapter] });
      }
    });

    bookGroups.forEach((group, gIdx) => {
      const startCh = group.chapters[0];
      const endCh = group.chapters[group.chapters.length - 1];
      const label =
        startCh === endCh
          ? `${group.bookName} ${startCh}`
          : `${group.bookName} ${startCh}–${endCh}`;

      segments.push({
        id: `${planId}-d${day}-${gIdx + 1}`,
        dayNumber: day,
        bookId: group.bookId,
        bookName: group.bookName,
        startChapter: startCh,
        endChapter: endCh,
        label,
        focusTheme: day === 1 ? 'Início da jornada' : undefined,
      });
    });
  }

  return {
    id: planId,
    title,
    subtitle,
    description,
    durationDays,
    category,
    badge,
    segments,
  };
}

/**
 * Sabedoria em 30 Dias: 150 Salmos e 31 Provérbios
 */
function buildWisdomPlan(): ReadingPlan {
  const segments: ReadingSegment[] = [];

  for (let day = 1; day <= 30; day++) {
    // 5 Psalms per day
    const psalmStart = (day - 1) * 5 + 1;
    const psalmEnd = Math.min(day * 5, 150);
    segments.push({
      id: `sabedoria-d${day}-sl`,
      dayNumber: day,
      bookId: 'sl',
      bookName: 'Salmos',
      startChapter: psalmStart,
      endChapter: psalmEnd,
      label: `Salmos ${psalmStart}–${psalmEnd}`,
      focusTheme: 'Louvor, adoração e refúgio',
    });

    // 1 Proverb per day (day 30 gets 30 & 31)
    if (day <= 29) {
      segments.push({
        id: `sabedoria-d${day}-pv`,
        dayNumber: day,
        bookId: 'pv',
        bookName: 'Provérbios',
        startChapter: day,
        endChapter: day,
        label: `Provérbios ${day}`,
        focusTheme: 'Sabedoria para o cotidiano',
      });
    } else {
      segments.push({
        id: `sabedoria-d30-pv`,
        dayNumber: 30,
        bookId: 'pv',
        bookName: 'Provérbios',
        startChapter: 30,
        endChapter: 31,
        label: 'Provérbios 30–31',
        focusTheme: 'Palavras de Agur e a mulher virtuosa',
      });
    }
  }

  return {
    id: 'sabedoria-30',
    title: 'Sabedoria: Salmos & Provérbios',
    subtitle: '150 Salmos e 31 Provérbios em 30 Dias',
    description:
      'Uma dieta diária de oração, louvor e discernimento prático lendo 5 Salmos e 1 capítulo de Provérbios a cada dia.',
    durationDays: 30,
    category: 'sabedoria',
    badge: '30 Dias • Oração & Sabedoria',
    segments,
  };
}

/**
 * Ordem Cronológica dos livros e blocos históricos (365 dias)
 * Começando por Gênesis -> Jó -> Êxodo até Apocalipse, cobrindo todos os 1.189 capítulos.
 */
export interface ChronologicalBlock {
  bookId: string;
  startChapter?: number;
  endChapter?: number;
  era: string;
}

export const CHRONOLOGICAL_SEQUENCE: ChronologicalBlock[] = [
  // 1. Criação, Patriarcas e Jó
  { bookId: 'gn', era: 'Origens e Patriarcas' },
  { bookId: 'jo_at', era: 'Era Patriarcal · Livro de Jó' },

  // 2. Êxodo, Lei e Peregrinação no Deserto
  { bookId: 'ex', era: 'Êxodo e Aliança no Sinai' },
  { bookId: 'lv', era: 'Lei e Santidade no Deserto' },
  { bookId: 'nm', era: 'Peregrinação pelo Deserto' },
  { bookId: 'dt', era: 'Renovação da Aliança' },

  // 3. Conquista e Período dos Juízes
  { bookId: 'js', era: 'Conquista da Terra Prometida' },
  { bookId: 'jz', era: 'Tempo dos Juízes' },
  { bookId: 'rt', era: 'Tempo dos Juízes · Rute' },

  // 4. Reino Unido: Samuel, Davi, Salmos e Salomão
  { bookId: '1sm', era: 'Transição para a Monarquia' },
  { bookId: '2sm', era: 'Reinado de Davi' },
  { bookId: '1cr', era: 'Crônicas do Reino de Davi' },
  { bookId: 'sl', era: 'Louvores e Orações de Israel' },
  { bookId: '1rs', startChapter: 1, endChapter: 11, era: 'Reinado de Salomão' },
  { bookId: 'pv', era: 'Sabedoria de Salomão' },
  { bookId: 'ec', era: 'Sabedoria de Salomão' },
  { bookId: 'ct', era: 'Sabedoria de Salomão' },

  // 5. Reino Dividido e Profetas Pré-Exílicos
  { bookId: '1rs', startChapter: 12, endChapter: 22, era: 'Reino Dividido' },
  { bookId: '2cr', era: 'Reis de Judá' },
  { bookId: '2rs', era: 'Reino Dividido e Queda' },
  { bookId: 'ob', era: 'Profetas Pré-Exílicos' },
  { bookId: 'jl', era: 'Profetas Pré-Exílicos' },
  { bookId: 'jn', era: 'Profetas Pré-Exílicos' },
  { bookId: 'am', era: 'Profetas Pré-Exílicos' },
  { bookId: 'os', era: 'Profetas Pré-Exílicos' },
  { bookId: 'is', era: 'Profetas Pré-Exílicos · Isaías' },
  { bookId: 'mq', era: 'Profetas Pré-Exílicos' },
  { bookId: 'na', era: 'Profetas Pré-Exílicos' },
  { bookId: 'sf', era: 'Profetas Pré-Exílicos' },
  { bookId: 'hc', era: 'Profetas Pré-Exílicos' },
  { bookId: 'jr', era: 'Últimos Dias de Judá · Jeremias' },
  { bookId: 'lm', era: 'Lamento sobre Jerusalém' },

  // 6. Exílio Babilônico
  { bookId: 'ez', era: 'Exílio na Babilônia' },
  { bookId: 'dn', era: 'Exílio na Babilônia · Daniel' },

  // 7. Retorno do Exílio e Período Persa
  { bookId: 'ed', era: 'Retorno e Reconstrução' },
  { bookId: 'ag', era: 'Profetas da Restauração' },
  { bookId: 'zc', era: 'Profetas da Restauração' },
  { bookId: 'et', era: 'Preservação na Pérsia · Ester' },
  { bookId: 'ne', era: 'Muros de Jerusalém · Neemias' },
  { bookId: 'ml', era: 'Último Profeta do AT' },

  // 8. Vida e Ministério de Jesus Cristo
  { bookId: 'lc', era: 'Vida e Ministério de Jesus' },
  { bookId: 'mt', era: 'Evangelho do Reino' },
  { bookId: 'mc', era: 'Ministério do Servo' },
  { bookId: 'jo', era: 'O Verbo Encarnado' },

  // 9. Igreja Primitiva e Epístolas em Ordem Histórica
  { bookId: 'at', era: 'Expansão da Igreja Primitiva' },
  { bookId: 'tg', era: 'Primeiras Cartas Apostólicas' },
  { bookId: 'gl', era: 'Viagens Missionárias · Cartas' },
  { bookId: '1ts', era: 'Viagens Missionárias · Cartas' },
  { bookId: '2ts', era: 'Viagens Missionárias · Cartas' },
  { bookId: '1co', era: 'Viagens Missionárias · Cartas' },
  { bookId: '2co', era: 'Viagens Missionárias · Cartas' },
  { bookId: 'rm', era: 'Viagens Missionárias · Romanos' },
  { bookId: 'ef', era: 'Cartas da Prisão' },
  { bookId: 'fp', era: 'Cartas da Prisão' },
  { bookId: 'cl', era: 'Cartas da Prisão' },
  { bookId: 'fm', era: 'Cartas da Prisão' },
  { bookId: '1tm', era: 'Cartas Pastorais e Gerais' },
  { bookId: 'tt', era: 'Cartas Pastorais e Gerais' },
  { bookId: '1pe', era: 'Cartas Pastorais e Gerais' },
  { bookId: '2pe', era: 'Cartas Pastorais e Gerais' },
  { bookId: '2tm', era: 'Últimas Cartas Apostólicas' },
  { bookId: 'hb', era: 'Supremacia de Cristo · Hebreus' },
  { bookId: 'jd', era: 'Cartas Gerais' },
  { bookId: '1jo', era: 'Cartas de João' },
  { bookId: '2jo', era: 'Cartas de João' },
  { bookId: '3jo', era: 'Cartas de João' },

  // 10. Consumação Profética
  { bookId: 'ap', era: 'Consumação e Nova Jerusalém' },
];

function buildChronologicalPlan(): ReadingPlan {
  const planId = 'cronologico-365';
  const durationDays = 365;
  const allChapters: Array<{ bookId: string; bookName: string; chapter: number; era: string }> = [];

  CHRONOLOGICAL_SEQUENCE.forEach((block) => {
    const book = BIBLE_BOOKS.find((b) => b.id === block.bookId);
    if (!book) return;
    const start = block.startChapter ?? 1;
    const end = block.endChapter ?? book.chaptersCount;
    for (let c = start; c <= end; c++) {
      allChapters.push({
        bookId: book.id,
        bookName: book.name,
        chapter: c,
        era: block.era,
      });
    }
  });

  const totalChapters = allChapters.length;
  const segments: ReadingSegment[] = [];

  for (let day = 1; day <= durationDays; day++) {
    const startIndex = Math.floor(((day - 1) * totalChapters) / durationDays);
    const endIndex = Math.min(
      Math.floor((day * totalChapters) / durationDays) - 1,
      totalChapters - 1
    );

    if (startIndex > endIndex) continue;

    const daySlice = allChapters.slice(startIndex, endIndex + 1);
    if (daySlice.length === 0) continue;

    const bookGroups: Array<{ bookId: string; bookName: string; era: string; chapters: number[] }> = [];
    daySlice.forEach((item) => {
      const last = bookGroups[bookGroups.length - 1];
      if (last && last.bookId === item.bookId) {
        last.chapters.push(item.chapter);
      } else {
        bookGroups.push({
          bookId: item.bookId,
          bookName: item.bookName,
          era: item.era,
          chapters: [item.chapter],
        });
      }
    });

    bookGroups.forEach((group, gIdx) => {
      const startCh = group.chapters[0];
      const endCh = group.chapters[group.chapters.length - 1];
      const label =
        startCh === endCh
          ? `${group.bookName} ${startCh}`
          : `${group.bookName} ${startCh}–${endCh}`;

      segments.push({
        id: `${planId}-d${day}-${gIdx + 1}`,
        dayNumber: day,
        bookId: group.bookId,
        bookName: group.bookName,
        startChapter: startCh,
        endChapter: endCh,
        label,
        focusTheme: group.era,
      });
    });
  }

  return {
    id: planId,
    title: 'Leitura Cronológica',
    subtitle: 'Toda a Bíblia na Ordem Histórica dos Acontecimentos (365 Dias)',
    description:
      'Leia as Escrituras na sequência em que os eventos ocorreram — começando por Gênesis, depois Jó, Êxodo, Reino Unido, Profetas, Evangelhos e Atos até o Apocalipse.',
    durationDays,
    category: 'cronologico',
    badge: '365 Dias • Ordem Histórica',
    segments,
  };
}

// 0. Plano Cronológico em 365 Dias
export const PLANO_CRONOLOGICO = buildChronologicalPlan();

// 1. Plano Anual Canônico (365 Dias - Bíblia Completa)
export const PLANO_ANUAL = buildLinearPlan(
  'anual-365',
  'Plano Anual Canônico',
  'Toda a Bíblia em 365 Dias (Gênesis ao Apocalipse)',
  'A clássica jornada sequencial pelos 66 livros da Bíblia Sagrada, lendo de 3 a 4 capítulos por dia para concluir todo o texto sagrado em um ano.',
  365,
  'anual',
  '365 Dias • 1.189 Capítulos',
  BIBLE_BOOKS
);

// 2. Novo Testamento em 90 Dias
const NT_BOOKS = BIBLE_BOOKS.filter((b) => b.testament === 'NT');
export const PLANO_NT_90 = buildLinearPlan(
  'nt-90',
  'Novo Testamento em 90 Dias',
  'De Mateus ao Apocalipse em um Trimestre',
  'Explore a vida de Cristo, o nascimento da Igreja em Atos, as cartas apostólicas e a consumação profética em 3 capítulos por dia.',
  90,
  'nt',
  '90 Dias • 260 Capítulos',
  NT_BOOKS
);

// 3. Os 4 Evangelhos em 30 Dias
const GOSPEL_BOOKS = BIBLE_BOOKS.filter((b) =>
  ['mt', 'mc', 'lc', 'jo'].includes(b.id)
);
export const PLANO_EVANGELHOS_30 = buildLinearPlan(
  'evangelhos-30',
  'Os 4 Evangelhos em 30 Dias',
  'A Vida, Palavras e Ministério de Jesus',
  'Mateus, Marcos, Lucas e João em 30 dias. Uma imersão profunda nos passos do Salvador, Suas parábolas, milagres, morte e ressurreição.',
  30,
  'evangelhos',
  '30 Dias • 89 Capítulos',
  GOSPEL_BOOKS
);

// 4. Sabedoria em 30 Dias
export const PLANO_SABEDORIA_30 = buildWisdomPlan();

// 5. Epístolas Paulinas em 30 Dias
const PAULINE_BOOKS = BIBLE_BOOKS.filter((b) =>
  ['rm', '1co', '2co', 'gl', 'ef', 'fp', 'cl', '1ts', '2ts', '1tm', '2tm', 'tt', 'fm'].includes(
    b.id
  )
);
export const PLANO_EPISTOLAS_30 = buildLinearPlan(
  'epistolas-30',
  'Epístolas de Paulo em 30 Dias',
  'Fundamentos da Graça, Teologia e Vida Cristã',
  'Estudo das 13 cartas do apóstolo Paulo para edificar a fé, doutrina, amor fraterno e maturidade espiritual.',
  30,
  'epistolas',
  '30 Dias • 100 Capítulos',
  PAULINE_BOOKS
);

export const READING_PLANS: ReadingPlan[] = [
  PLANO_CRONOLOGICO,
  PLANO_ANUAL,
  PLANO_NT_90,
  PLANO_EVANGELHOS_30,
  PLANO_SABEDORIA_30,
  PLANO_EPISTOLAS_30,
];

export const DEFAULT_PLAN_ID = 'anual-365';

/**
 * Returns today's ISO date string 'YYYY-MM-DD'
 */
export function getTodayDateStr(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Calculates current streak in days based on last active completion date
 */
export function calculateUpdatedStreak(
  currentStreak: number,
  lastActiveDateStr: string | undefined,
  todayStr: string
): number {
  if (!lastActiveDateStr) return 1;
  if (lastActiveDateStr === todayStr) return Math.max(1, currentStreak);

  const lastDate = new Date(lastActiveDateStr);
  const todayDate = new Date(todayStr);
  const diffTime = todayDate.getTime() - lastDate.getTime();
  const diffDays = Math.round(diffTime / (1000 * 3600 * 24));

  if (diffDays === 1) {
    // Consecutive day
    return currentStreak + 1;
  } else if (diffDays > 1) {
    // Streak was broken
    return 1;
  }
  return currentStreak;
}

/**
 * Computes plan statistics
 */
export function getPlanStats(plan: ReadingPlan, progress?: ReadingPlanProgress) {
  const totalSegments = plan.segments.length;
  const completedIds = progress?.completedSegmentIds || [];
  const completedCount = completedIds.length;
  const percent = totalSegments > 0 ? Math.round((completedCount / totalSegments) * 100) : 0;
  const isFinished = completedCount >= totalSegments && totalSegments > 0;

  // Find next uncompleted segment
  const nextPendingSegment = plan.segments.find((s) => !completedIds.includes(s.id));
  const currentDay = nextPendingSegment ? nextPendingSegment.dayNumber : plan.durationDays;

  // Segments for current day
  const currentDaySegments = plan.segments.filter((s) => s.dayNumber === currentDay);
  const currentDayCompleted = currentDaySegments.every((s) => completedIds.includes(s.id));

  return {
    totalSegments,
    completedCount,
    percent,
    isFinished,
    currentDay,
    currentDaySegments,
    currentDayCompleted,
    streak: progress?.streakDays || 0,
  };
}

/**
 * Checks if a specific passage (book & chapter) matches any segment in the plan
 */
export function findMatchingSegmentsForChapter(
  plan: ReadingPlan,
  bookId: string,
  chapter: number
): ReadingSegment[] {
  return plan.segments.filter(
    (s) => s.bookId === bookId && chapter >= s.startChapter && chapter <= s.endChapter
  );
}
