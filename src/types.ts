export type BibleVersion = 'NVT' | 'NVI' | 'ARA' | 'ARC' | 'ACF' | 'KJV' | 'GEN' | 'NAA';

export interface VersionInfo {
  id: BibleVersion;
  name: string;
  fullName: string;
  description: string;
  badge: string;
  characteristics: string;
}

export interface BibleBook {
  id: string;
  name: string;
  abbrev: string;
  testament: 'AT' | 'NT';
  category: string;
  chaptersCount: number;
  aliases?: string[];
  theme?: string;
}

export interface VerseData {
  number: number;
  text: Partial<Record<BibleVersion, string>> & Record<'NVT' | 'NVI' | 'ARA' | 'ACF' | 'KJV', string>;
}

export interface ChapterData {
  bookId: string;
  chapterNumber: number;
  title?: string;
  summary?: string;
  verses: VerseData[];
}

export interface FilamentStudyNote {
  id: string;
  bookId: string;
  chapter: number;
  verseRange: string;
  title: string;
  category: 'Contexto Histórico' | 'Significado Original' | 'Teologia' | 'Palavra-Chave' | 'Conexão Messiânica';
  content: string;
  tags?: string[];
}

export interface FilamentDevotional {
  id: string;
  bookId: string;
  chapter: number;
  verseRef: string;
  title: string;
  content: string;
  reflectionQuestion: string;
  prayerPrompt: string;
}

export interface VisualPoint {
  id: string;
  x: number;
  y: number;
  label: string;
  detail: string;
}

export interface FilamentVisual {
  id: string;
  type: 'map' | 'infographic' | 'timeline' | 'architecture';
  title: string;
  subtitle: string;
  bookId: string;
  chapter: number;
  description: string;
  svgType: 'jerusalem' | 'tabernacle' | 'pauls_journey' | 'exodus' | 'galilee' | 'timeline';
  points?: VisualPoint[];
}

export interface FilamentPerson {
  id: string;
  name: string;
  hebrewOrGreekName: string;
  meaning: string;
  era: string;
  role: string;
  keyPassages: string[];
  bio: string;
  spiritualLessons: string[];
  relatedBooks: string[];
}

export interface FilamentTheme {
  id: string;
  title: string;
  symbol: string;
  summary: string;
  developmentOT: string;
  fulfillmentNT: string;
  keyVerses: string[];
}

export type HighlightColor = 'yellow' | 'green' | 'blue' | 'pink' | 'orange' | 'glass';

export interface UserAnnotation {
  id: string;
  bookId: string;
  chapter: number;
  verse: number;
  color?: HighlightColor;
  note?: string;
  createdAt: number;
}

export interface Bookmark {
  id: string;
  bookId: string;
  chapter: number;
  verse?: number; // Optional: if undefined, it is a bookmark for the entire chapter
  timestamp: number;
  label?: string;
}

export type HumanMaleVoiceId = 'Charon' | 'Fenrir' | 'Puck';

export interface ReaderSettings {
  fontFamily:
    | 'serif' // Lora
    | 'crimson' // Crimson Pro
    | 'garamond' // EB Garamond
    | 'literata' // Literata
    | 'merriweather' // Merriweather
    | 'source-serif' // Source Serif 4
    | 'playfair' // Playfair Display
    | 'sans' // Plus Jakarta Sans
    | 'inter'; // Inter
  fontSize: number;
  theme:
    | 'branco'
    | 'branco-suave'
    | 'areia'
    | 'palha'
    | 'sepia'
    | 'grafite'
    | 'azul'
    | 'marrom'
    | 'preto'
    | 'escuro'
    | 'light'
    | 'dark';
  lineHeight: 'normal' | 'relaxed' | 'spacious';
  verseSpacing: 'ultra-compact' | 'compact' | 'normal' | 'spacious'; // Espaçamento entre linhas
  verseGap?: 'compact' | 'normal' | 'comfortable' | 'spacious'; // Espaço entre versículos
  highContrastText: boolean; // Fontes pretas mais vibrantes / alto contraste
  liquidGlassHover?: boolean; // Efeito Liquid Glass ao passar o mouse sobre os versículos
  verseLayout: 'verse-by-verse' | 'paragraph';
  showVerseNumbers: boolean;
  compareMode: boolean;
  wordsOfChristInRed?: boolean; // Palavras de Jesus destacadas em vermelho carmesim
  headerColor?: string; // Cor personalizada da faixa superior (todas as cores)
  audioVoiceGender?: 'male' | 'female' | 'system';
  audioVoiceName?: string; // Nome específico da voz preferida
  humanVoiceId?: HumanMaleVoiceId; // Voz masculina neural natural (Charon, Fenrir, Puck)
  audioPitch?: number; // Timbre da voz (0.8 = mais grave/masculino solene, 1.0 = normal)
  audioSpeed?: number;
  primaryVersion: BibleVersion;
  secondaryVersion: BibleVersion;
  showGenevaNotes?: boolean; // Exibir comentários integrados da Bíblia de Estudo de Genebra
  autoAdaptPageFormat?: boolean; // Adaptação automática da fonte ao formato da página e tela
  continuousReading?: boolean; // Leitura contínua automática ao chegar no fim do capítulo
}

export interface PrayerItem {
  id: string;
  title: string;
  description: string;
  category: 'família' | 'saúde' | 'espiritual' | 'gratidão' | 'finanças' | 'outros';
  verseRef?: string;
  createdAt: number;
  answered: boolean;
  answeredAt?: number;
  testimony?: string;
}

export interface DictionaryEntry {
  id: string;
  term: string;
  category: 'Conceito Teológico' | 'Lugar Bíblico' | 'Personagem' | 'Objeto Sagrado' | 'Termo Hebraico/Grego';
  originalWord?: string;
  definition: string;
  biblicalSignificance: string;
  keyPassages: string[];
}

export type FilamentTab = 'estudo' | 'reflexao' | 'visual' | 'pessoas' | 'comparador';

export interface ReadingSegment {
  id: string;
  dayNumber: number;
  bookId: string;
  bookName: string;
  startChapter: number;
  endChapter: number;
  label: string;
  focusTheme?: string;
}

export interface ReadingPlan {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  durationDays: number;
  category: 'anual' | 'nt' | 'evangelhos' | 'sabedoria' | 'epistolas' | 'cronologico';
  badge: string;
  segments: ReadingSegment[];
}

export interface ReadingPlanProgress {
  planId: string;
  startedAt: number;
  lastReadAt?: number;
  completedSegmentIds: string[];
  completedDates?: Record<string, string>;
  streakDays: number;
  lastActiveDateStr?: string;
}
