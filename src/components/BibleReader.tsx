import React, { useState, useEffect, useLayoutEffect, useCallback, useRef } from 'react';
import {
  ChapterData,
  VerseData,
  ReaderSettings,
  UserAnnotation,
  HighlightColor,
  FilamentStudyNote,
  ReadingSegment,
  Bookmark as BookmarkType,
} from '../types';
import { BIBLE_BOOKS } from '../data/books';
import { resolveVerseText } from '../data/versions';
import { getVerseTopic } from '../data/bibleTopics';
import { getPastorCommentary } from '../data/hernandesDiasLopesData';
import { getGenevaChapterCommentary, getGenevaVerseNote } from '../data/genevaStudyNotes';
import { getCrossReferences } from '../data/crossReferences';
import { splitWordsOfChrist } from '../data/wordsOfChrist';
import { getBookCoverData } from '../data/bookCovers';
import { BookCoverPage } from './BookCoverPage';
import { hapticTap, hapticSoft, hapticChapter, hapticSuccess } from '../utils/haptics';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Check,
  Trash2,
  Heart,
  X,
  Highlighter,
  Compass,
  ArrowRight,
  BookMarked,
  Eye,
  EyeOff,
  Copy,
  Share2,
  Pencil,
} from 'lucide-react';

interface Props {
  chapterData: ChapterData;
  settings: ReaderSettings;
  onBackToHome?: () => void;
  annotations: Record<number, UserAnnotation>;
  studyNotes: FilamentStudyNote[];
  speakingVerseNumber: number | null;
  isLoading?: boolean;
  isChapterBookmarked?: boolean;
  isAudioPlaying?: boolean;
  activePlanTitle?: string;
  activePlanSegment?: ReadingSegment | null;
  isPlanSegmentCompleted?: boolean;
  bookmarks?: Record<string, BookmarkType>;
  onVerseClick: (verse: VerseData, bookId?: string, chapterNumber?: number) => void;
  onPrevChapter: () => void;
  onNextChapter: () => void;
  onOpenFilamentNote: (note: FilamentStudyNote) => void;
  onUpdateSettings?: (newSettings: Partial<ReaderSettings>) => void;
  onQuickHighlightVerse?: (
    verse: VerseData,
    color: HighlightColor,
    bookId?: string,
    chapterNumber?: number
  ) => void;
  onApplyHighlightToVerses?: (
    verses: VerseData[],
    color: HighlightColor | undefined,
    bookId?: string,
    chapterNumber?: number
  ) => void;
  onRemoveAnnotation?: (verseNumber: number, bookId?: string, chapterNumber?: number) => void;
  onSaveInlineNote?: (
    verseNumber: number,
    noteText: string,
    color?: HighlightColor
  ) => void;
  onToggleChapterBookmark?: (bookId: string, chapter: number) => void;
  onToggleVerseBookmark?: (bookId: string, chapter: number, verseNumber: number) => void;
  onToggleVersesBookmark?: (bookId: string, chapter: number, verseNumbers: number[]) => void;
  onTogglePlanSegment?: (segmentId: string) => void;
  onOpenReadingPlan?: () => void;
  onToggleAudio?: () => void;
  onShareVerse?: (verse: VerseData, bookId?: string, chapterNumber?: number) => void;
  onShareVerses?: (verses: VerseData[], bookId?: string, chapterNumber?: number) => void;
  onOpenVerseNote?: (verse: VerseData, bookId?: string, chapterNumber?: number) => void;
  onOpenVersesNote?: (verses: VerseData[], bookId?: string, chapterNumber?: number) => void;
  onOpenPastorCommentary?: (verse: VerseData, bookId?: string, chapterNumber?: number) => void;
  onSelectPassage?: (bookId: string, chapter: number, verse?: number) => void;
  isFocusMode?: boolean;
  onToggleFocusMode?: () => void;
  wakeLockActive?: boolean;
  onToggleWakeLock?: () => void;
  areBarsVisible?: boolean;
  onToggleBarsVisibility?: () => void;
  extraChapters?: ChapterData[];
  isLoadingNextChapter?: boolean;
  hasNextChapter?: boolean;
  onLoadNextChapterContinuous?: () => void;
  onActiveChapterVisible?: (bookId: string, chapterNumber: number) => void;
  allAnnotations?: Record<string, UserAnnotation>;
}

const EXACT_SCROLL_STORAGE_KEY = 'mana_exact_scroll_position';

/** Novo ícone refinado de Estudo (luz / inspiração nas Escrituras) — substitui o livro antigo */
const StudyInsightIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M9 18h6" />
    <path d="M10 21h4" />
    <path d="M12 3a6 6 0 0 0-4 10.48c.67.61 1.07 1.44 1.13 2.34L9.2 17h5.6l.07-1.18c.06-.9.46-1.73 1.13-2.34A6 6 0 0 0 12 3Z" />
    <path d="M12 7v3" />
    <path d="M10.5 8.5h3" />
  </svg>
);

export const BibleReader: React.FC<Props> = ({
  chapterData,
  settings,
  annotations,
  studyNotes,
  speakingVerseNumber,
  isLoading = false,
  activePlanTitle,
  activePlanSegment,
  isPlanSegmentCompleted = false,
  bookmarks = {},
  onVerseClick,
  onPrevChapter,
  onNextChapter,
  onUpdateSettings,
  onQuickHighlightVerse,
  onApplyHighlightToVerses,
  onRemoveAnnotation,
  onSaveInlineNote,
  onToggleVerseBookmark,
  onToggleVersesBookmark,
  onTogglePlanSegment,
  onOpenReadingPlan,
  onShareVerse,
  onShareVerses,
  onOpenVerseNote,
  onOpenVersesNote,
  onSelectPassage,
  areBarsVisible = true,
  onToggleBarsVisibility,
  hasNextChapter = true,
  allAnnotations,
}) => {
  const currentBook = BIBLE_BOOKS.find((b) => b.id === chapterData.bookId) || BIBLE_BOOKS[0];
  const currentBookIndex = BIBLE_BOOKS.findIndex((b) => b.id === currentBook.id);

  const [selectionRange, setSelectionRange] = useState<{
    bookId: string;
    chapterNumber: number;
    anchorVerse: number;
    startVerse: number;
    endVerse: number;
  } | null>(null);
  const [isHighlightPaletteOpen, setIsHighlightPaletteOpen] = useState(false);
  const [isStudySheetOpen, setIsStudySheetOpen] = useState(false);
  const [copiedFeedback, setCopiedFeedback] = useState(false);
  const [floatingBarTop, setFloatingBarTop] = useState<number | null>(null);
  const [spotlightDimming, setSpotlightDimming] = useState<boolean>(() => {
    try {
      return localStorage.getItem('mana_spotlight_dimming_v2') === 'true';
    } catch {
      return false;
    }
  });
  const [studyTab, setStudyTab] = useState<'explicacao' | 'referencias' | 'anotacoes'>('explicacao');
  const [inlineNoteDraft, setInlineNoteDraft] = useState('');
  const [noteSavedFeedback, setNoteSavedFeedback] = useState(false);
  const [readProgress, setReadProgress] = useState<number>(0);
  const [isGenevaIntroExpanded, setIsGenevaIntroExpanded] = useState<boolean>(true);

  // Gestos de toque & refs
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const studySheetTouchStartYRef = useRef<number | null>(null);
  const readerCanvasRef = useRef<HTMLElement | null>(null);
  const floatingBarRef = useRef<HTMLDivElement | null>(null);
  const restoredForChapterRef = useRef<string | null>(null);
  const scrollSaveTimeoutRef = useRef<number | null>(null);

  // Limpa seleção ao mudar de capítulo
  useEffect(() => {
    setSelectionRange(null);
    setIsHighlightPaletteOpen(false);
    setIsStudySheetOpen(false);
    setCopiedFeedback(false);
  }, [chapterData.bookId, chapterData.chapterNumber]);

  // Progresso de leitura no topo + salvamento contínuo da posição exata de rolagem (protegido contra reset no carregamento)
  useEffect(() => {
    const chapterKey = `${chapterData.bookId}-${chapterData.chapterNumber}`;

    const updateProgressAndSavePosition = () => {
      const scrollY = window.scrollY;
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct =
        totalHeight > 0
          ? Math.min(100, Math.max(0, Math.round((scrollY / totalHeight) * 100)))
          : 0;
      setReadProgress(pct);

      if (isLoading || restoredForChapterRef.current !== chapterKey) {
        return;
      }

      if (scrollSaveTimeoutRef.current) {
        window.clearTimeout(scrollSaveTimeoutRef.current);
      }
      scrollSaveTimeoutRef.current = window.setTimeout(() => {
        try {
          localStorage.setItem(
            EXACT_SCROLL_STORAGE_KEY,
            JSON.stringify({
              bookId: chapterData.bookId,
              chapterNumber: chapterData.chapterNumber,
              scrollY: Math.max(0, Math.round(window.scrollY)),
            })
          );
        } catch {}
      }, 140);
    };

    window.addEventListener('scroll', updateProgressAndSavePosition, { passive: true });
    updateProgressAndSavePosition();

    return () => {
      window.removeEventListener('scroll', updateProgressAndSavePosition);
      if (scrollSaveTimeoutRef.current) {
        window.clearTimeout(scrollSaveTimeoutRef.current);
      }
      if (!isLoading && restoredForChapterRef.current === chapterKey) {
        try {
          localStorage.setItem(
            EXACT_SCROLL_STORAGE_KEY,
            JSON.stringify({
              bookId: chapterData.bookId,
              chapterNumber: chapterData.chapterNumber,
              scrollY: Math.max(0, Math.round(window.scrollY)),
            })
          );
        } catch {}
      }
    };
  }, [isLoading, chapterData.bookId, chapterData.chapterNumber, chapterData.verses.length]);

  // Restaura o ponto exato de leitura ao abrir/reabrir o app
  useEffect(() => {
    if (isLoading || chapterData.verses.length === 0) return;
    const chapterKey = `${chapterData.bookId}-${chapterData.chapterNumber}`;
    if (restoredForChapterRef.current === chapterKey) return;
    restoredForChapterRef.current = chapterKey;

    try {
      const raw = localStorage.getItem(EXACT_SCROLL_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        parsed.bookId === chapterData.bookId &&
        parsed.chapterNumber === chapterData.chapterNumber &&
        typeof parsed.scrollY === 'number' &&
        parsed.scrollY > 20
      ) {
        requestAnimationFrame(() => {
          setTimeout(() => {
            window.scrollTo({ top: parsed.scrollY, behavior: 'auto' });
          }, 60);
        });
      }
    } catch {}
  }, [isLoading, chapterData.bookId, chapterData.chapterNumber, chapterData.verses.length]);

  const getVerseAnnotation = (
    bookId: string,
    chapterNumber: number,
    verseNumber: number
  ): UserAnnotation | undefined => {
    if (allAnnotations) {
      return allAnnotations[`${bookId}-${chapterNumber}-${verseNumber}`];
    }
    if (bookId === chapterData.bookId && chapterNumber === chapterData.chapterNumber) {
      return annotations[verseNumber];
    }
    return undefined;
  };

  // Deduplicação estrita de versículos do capítulo atual
  const uniqueVerses = Array.from(
    new Map(chapterData.verses.map((v) => [v.number, v])).values()
  );

  const selectedVerses =
    selectionRange &&
    selectionRange.bookId === chapterData.bookId &&
    selectionRange.chapterNumber === chapterData.chapterNumber
      ? uniqueVerses.filter(
          (v) => v.number >= selectionRange.startVerse && v.number <= selectionRange.endVerse
        )
      : [];

  const activeVerse = selectedVerses[0] || null;
  const activeAnnotation =
    selectionRange && activeVerse
      ? getVerseAnnotation(selectionRange.bookId, selectionRange.chapterNumber, activeVerse.number)
      : null;

  const selectionRangeLabel =
    selectionRange && selectedVerses.length > 0
      ? selectionRange.startVerse === selectionRange.endVerse
        ? `${currentBook.name} ${selectionRange.chapterNumber}:${selectionRange.startVerse}`
        : `${currentBook.name} ${selectionRange.chapterNumber}:${selectionRange.startVerse}-${selectionRange.endVerse}`
      : '';

  const activeRangeHighlightColor: HighlightColor | undefined = (() => {
    if (!selectionRange || selectedVerses.length === 0) return undefined;
    const colors = selectedVerses.map(
      (v) => getVerseAnnotation(selectionRange.bookId, selectionRange.chapterNumber, v.number)?.color
    );
    const first = colors.find((c) => c && c !== 'glass');
    if (first && colors.every((c) => c === first)) return first;
    return activeAnnotation?.color;
  })();

  const hasAnyHighlightInRange = Boolean(
    selectionRange &&
      selectedVerses.some(
        (v) => !!getVerseAnnotation(selectionRange.bookId, selectionRange.chapterNumber, v.number)?.color
      )
  );

  // Posiciona a barra flutuante perto da seleção sem cobrir os versículos ou as barras do sistema
  const updateFloatingBarPosition = useCallback(() => {
    if (!selectionRange || isStudySheetOpen) {
      setFloatingBarTop(null);
      return;
    }

    const startEl = document.getElementById(`verse-row-${selectionRange.startVerse}`);
    const endEl = document.getElementById(`verse-row-${selectionRange.endVerse}`);
    if (!startEl || !endEl) {
      setFloatingBarTop(null);
      return;
    }

    const startRect = startEl.getBoundingClientRect();
    const endRect = endEl.getBoundingClientRect();

    const barHeight = floatingBarRef.current?.offsetHeight || (isHighlightPaletteOpen ? 166 : 114);
    const topSafe = areBarsVisible ? 64 : 14;
    const bottomReserve = window.innerWidth < 640 ? 92 : 24;
    const maxTop = window.innerHeight - bottomReserve - barHeight;

    const belowPos = endRect.bottom + 10;
    const abovePos = startRect.top - barHeight - 10;

    let chosenTop: number;
    if (belowPos <= maxTop) {
      chosenTop = Math.max(topSafe, belowPos);
    } else if (abovePos >= topSafe) {
      chosenTop = Math.min(maxTop, abovePos);
    } else {
      chosenTop = Math.max(topSafe, Math.min(maxTop, window.innerHeight - bottomReserve - barHeight));
    }

    setFloatingBarTop(Math.round(chosenTop));
  }, [selectionRange, isStudySheetOpen, isHighlightPaletteOpen, areBarsVisible]);

  useLayoutEffect(() => {
    updateFloatingBarPosition();
  }, [updateFloatingBarPosition]);

  useEffect(() => {
    if (!selectionRange || isStudySheetOpen) return;
    const onScrollOrResize = () => {
      requestAnimationFrame(updateFloatingBarPosition);
    };
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);
    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [selectionRange, isStudySheetOpen, updateFloatingBarPosition]);

  // Sincroniza rascunho da anotação pessoal ao trocar versículo selecionado
  useEffect(() => {
    setInlineNoteDraft(activeAnnotation?.note || '');
    setNoteSavedFeedback(false);
  }, [selectionRange?.startVerse, activeAnnotation?.note]);

  const isSelectedVerseFavorited =
    selectionRange && selectedVerses.length > 0
      ? selectedVerses.every(
          (v) =>
            !!bookmarks[`verse-${selectionRange.bookId}-${selectionRange.chapterNumber}-${v.number}`]
        )
      : false;

  // Temas: Noite, Sépia, Claro
  const isPreto = settings.theme === 'preto' || settings.theme === 'escuro';
  const isGrafite = settings.theme === 'grafite' || settings.theme === 'dark';
  const isAzul = settings.theme === 'azul';
  const isMarrom = settings.theme === 'marrom';
  const isDark = isPreto || isGrafite || isAzul || isMarrom;
  const isSepia = settings.theme === 'sepia' || settings.theme === 'palha';
  const hasChapterSpotlight = Boolean(
    (spotlightDimming &&
      selectionRange &&
      selectionRange.bookId === chapterData.bookId &&
      selectionRange.chapterNumber === chapterData.chapterNumber) ||
      speakingVerseNumber !== null
  );
  const markedCountInChapter = uniqueVerses.filter((v) =>
    Boolean(getVerseAnnotation(chapterData.bookId, chapterData.chapterNumber, v.number)?.color)
  ).length;

  const toggleSpotlightDimming = () => {
    hapticTap();
    setSpotlightDimming((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('mana_spotlight_dimming_v2', String(next));
      } catch {}
      return next;
    });
  };

  // Tipografia serifada elegante
  const getFontFamilyClass = (family: ReaderSettings['fontFamily']) => {
    switch (family) {
      case 'crimson':
        return "font-['Crimson_Pro',serif]";
      case 'garamond':
        return "font-['EB_Garamond',serif]";
      case 'literata':
        return "font-['Literata',serif]";
      case 'source-serif':
        return "font-['Source_Serif_4',serif]";
      case 'playfair':
        return "font-['Playfair_Display',serif]";
      case 'merriweather':
        return "font-['Merriweather',serif]";
      case 'inter':
        return "font-['Inter',sans-serif]";
      case 'sans':
        return "font-['Plus_Jakarta_Sans',sans-serif]";
      case 'serif':
      default:
        return "font-['Lora',serif]";
    }
  };

  const fontClass = getFontFamilyClass(settings.fontFamily);

  // Espaçamento entre linhas ideal para leitura bíblica (1.75 padrão)
  const lineHeightValue =
    settings.verseSpacing === 'spacious'
      ? 1.9
      : settings.verseSpacing === 'compact'
      ? 1.6
      : 1.75;

  // Distância entre versículos (padrão: Confortável com mais respiro)
  const activeVerseGap = settings.verseGap || 'comfortable';
  const verseGapPx =
    activeVerseGap === 'compact'
      ? 6
      : activeVerseGap === 'normal'
      ? 12
      : activeVerseGap === 'spacious'
      ? 28
      : 18;
  const inlineVerseGapPx =
    activeVerseGap === 'compact'
      ? 0
      : activeVerseGap === 'normal'
      ? 6
      : activeVerseGap === 'spacious'
      ? 16
      : 10;

  const textColorClass = isDark
    ? 'text-[#EDE8DC]'
    : isSepia
    ? 'text-[#3B2F20]'
    : 'text-[#1F1F1F]';

  // Tamanho da fonte confortável (padrão mínimo 18px)
  const effectiveFontSize = Math.max(16, settings.fontSize || 18);

  // Cores de marca-texto suaves e translúcidas (amarelo, verde, azul, rosa) adaptadas aos 3 temas
  const getHighlightClass = (color?: string) => {
    const ink = isDark ? 'text-[#EDE8DC]' : isSepia ? 'text-[#3B2F20]' : 'text-[#1F1F1F]';
    switch (color) {
      case 'yellow':
        return isDark
          ? `bg-[#EAB308]/[0.20] ${ink} rounded-[5px] px-1 py-0.5`
          : `bg-[#FACC15]/[0.32] ${ink} rounded-[5px] px-1 py-0.5`;
      case 'green':
        return isDark
          ? `bg-[#34D399]/[0.18] ${ink} rounded-[5px] px-1 py-0.5`
          : `bg-[#4ADE80]/[0.26] ${ink} rounded-[5px] px-1 py-0.5`;
      case 'blue':
        return isDark
          ? `bg-[#38BDF8]/[0.18] ${ink} rounded-[5px] px-1 py-0.5`
          : `bg-[#60A5FA]/[0.24] ${ink} rounded-[5px] px-1 py-0.5`;
      case 'pink':
        return isDark
          ? `bg-[#FB7185]/[0.18] ${ink} rounded-[5px] px-1 py-0.5`
          : `bg-[#F472B6]/[0.24] ${ink} rounded-[5px] px-1 py-0.5`;
      case 'orange':
        return isDark
          ? `bg-[#F59E0B]/[0.20] ${ink} rounded-[5px] px-1 py-0.5`
          : `bg-[#FB923C]/[0.26] ${ink} rounded-[5px] px-1 py-0.5`;
      default:
        return '';
    }
  };

  const getVerseText = (verse: VerseData, version = settings.primaryVersion): string => {
    return resolveVerseText(verse.text, version);
  };

  // Mantém o versículo selecionado visível acima da barra flutuante ou do painel de estudo
  const ensureVerseVisibleAboveBottomArea = (verseNumber: number, reservedBottomPx: number) => {
    requestAnimationFrame(() => {
      const el = document.getElementById(`verse-row-${verseNumber}`);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const maxAllowedBottom = window.innerHeight - reservedBottomPx;
      if (rect.bottom > maxAllowedBottom) {
        const delta = rect.bottom - maxAllowedBottom + 24;
        window.scrollBy({ top: delta, behavior: 'smooth' });
      } else if (rect.top < 72) {
        const delta = rect.top - 84;
        window.scrollBy({ top: delta, behavior: 'smooth' });
      }
    });
  };

  // Gestos de toque horizontal (Swipe) para mudar de capítulo
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    const deltaY = e.changedTouches[0].clientY - touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;

    if (Math.abs(deltaX) > 65 && Math.abs(deltaX) > Math.abs(deltaY) * 1.5) {
      hapticChapter();
      if (deltaX < 0) {
        onNextChapter();
      } else {
        onPrevChapter();
      }
    }
  };

  // Seleção de um ou vários versículos em sequência
  const handleVerseTap = (verse: VerseData, bookId: string, chapterNumber: number) => {
    hapticTap();
    setCopiedFeedback(false);

    if (
      !selectionRange ||
      selectionRange.bookId !== bookId ||
      selectionRange.chapterNumber !== chapterNumber
    ) {
      setSelectionRange({
        bookId,
        chapterNumber,
        anchorVerse: verse.number,
        startVerse: verse.number,
        endVerse: verse.number,
      });
      setIsHighlightPaletteOpen(false);
      setIsStudySheetOpen(false);
      ensureVerseVisibleAboveBottomArea(verse.number, 170);
      return;
    }

    const isSingleSame =
      selectionRange.startVerse === selectionRange.endVerse &&
      selectionRange.startVerse === verse.number;

    if (isSingleSame) {
      setSelectionRange(null);
      setIsHighlightPaletteOpen(false);
      setIsStudySheetOpen(false);
      return;
    }

    if (verse.number === selectionRange.anchorVerse && selectionRange.startVerse < selectionRange.endVerse) {
      setSelectionRange({
        bookId,
        chapterNumber,
        anchorVerse: verse.number,
        startVerse: verse.number,
        endVerse: verse.number,
      });
      return;
    }

    const nextStart = Math.min(selectionRange.anchorVerse, verse.number);
    const nextEnd = Math.max(selectionRange.anchorVerse, verse.number);
    setSelectionRange({
      bookId,
      chapterNumber,
      anchorVerse: selectionRange.anchorVerse,
      startVerse: nextStart,
      endVerse: nextEnd,
    });
    setIsStudySheetOpen(false);
  };

  const handleCopySelectedVerses = async () => {
    if (!selectionRange || selectedVerses.length === 0) return;
    hapticSuccess();
    const textBody =
      selectedVerses.length === 1
        ? getVerseText(selectedVerses[0])
        : selectedVerses.map((v) => `${v.number} ${getVerseText(v)}`).join(' ');
    const formatted = `"${textBody}" — ${selectionRangeLabel} (${settings.primaryVersion})`;
    try {
      await navigator.clipboard.writeText(formatted);
    } catch {}
    setCopiedFeedback(true);
    setTimeout(() => setCopiedFeedback(false), 1800);
  };

  const handleApplyHighlight = (color: HighlightColor) => {
    if (!selectionRange || selectedVerses.length === 0) return;
    hapticTap();
    const shouldClear = activeRangeHighlightColor === color;
    if (onApplyHighlightToVerses) {
      onApplyHighlightToVerses(
        selectedVerses,
        shouldClear ? undefined : color,
        selectionRange.bookId,
        selectionRange.chapterNumber
      );
    } else if (onQuickHighlightVerse) {
      selectedVerses.forEach((v) =>
        onQuickHighlightVerse(v, color, selectionRange.bookId, selectionRange.chapterNumber)
      );
    }
  };

  const handleClearHighlight = () => {
    if (!selectionRange || selectedVerses.length === 0) return;
    hapticTap();
    if (onApplyHighlightToVerses) {
      onApplyHighlightToVerses(
        selectedVerses,
        undefined,
        selectionRange.bookId,
        selectionRange.chapterNumber
      );
    } else if (onRemoveAnnotation) {
      selectedVerses.forEach((v) =>
        onRemoveAnnotation(v.number, selectionRange.bookId, selectionRange.chapterNumber)
      );
    }
  };

  // Renderiza o texto do versículo com Letra Capitular (no v.1) e Palavras de Jesus opcionais
  const renderVerseContent = (
    verse: VerseData,
    text: string,
    isInteractive: boolean
  ) => {
    const showRedLetters = settings.wordsOfChristInRed === true;
    const redLetterColor = isDark ? 'text-[#F09A9A]' : 'text-[#990000]';
    const goldColor = isDark ? 'text-[#C9A24B]' : isSepia ? 'text-[#8A6518]' : 'text-[#9A7420]';

    const renderTextWithOptionalRed = (snippet: string, isFirstVersePart: boolean) => {
      if (!showRedLetters) {
        return snippet;
      }
      const segments = splitWordsOfChrist(
        chapterData.bookId,
        chapterData.chapterNumber,
        verse.number,
        isFirstVersePart ? text : snippet
      );

      // Se houver letra capitular no v.1, ajusta o primeiro segmento para pular a letra inicial já renderizada
      if (isFirstVersePart && segments.length > 0 && snippet.length < text.length) {
        const consumed = text.length - snippet.length;
        let offset = 0;
        return segments.map((seg, idx) => {
          const segStart = offset;
          const segEnd = offset + seg.text.length;
          offset = segEnd;
          if (segEnd <= consumed) return null;
          const visibleText = segStart < consumed ? seg.text.slice(consumed - segStart) : seg.text;
          return (
            <span key={idx} className={seg.isRed ? redLetterColor : undefined}>
              {visibleText}
            </span>
          );
        });
      }

      return segments.map((seg, idx) => (
        <span key={idx} className={seg.isRed ? redLetterColor : undefined}>
          {seg.text}
        </span>
      ));
    };

    // Letra Capitular dourada na primeira letra de cada capítulo (versículo 1)
    if (verse.number === 1 && text.length > 1) {
      const capMatch = text.match(/^([^\p{L}\p{N}]*)([\p{L}\p{N}])([\s\S]*)$/u);
      if (capMatch) {
        const leadingPunct = capMatch[1];
        const firstLetter = capMatch[2];
        const restOfText = capMatch[3];

        return (
          <>
            <span
              className={`bible-drop-cap float-left font-semibold text-[2.9em] leading-[0.84] mr-2.5 mt-1 select-none ${goldColor}`}
            >
              {leadingPunct}
              {firstLetter}
            </span>
            {renderTextWithOptionalRed(restOfText, true)}
          </>
        );
      }
    }

    return renderTextWithOptionalRed(text, false);
  };

  // Agrupamento natural em parágrafos (quebra em subtítulos ou a cada ~5 versículos)
  const buildParagraphs = (verses: VerseData[]): VerseData[][] => {
    const groups: VerseData[][] = [];
    let currentGroup: VerseData[] = [];

    verses.forEach((verse) => {
      const topic = getVerseTopic(chapterData.bookId, chapterData.chapterNumber, verse.number);
      if (topic && currentGroup.length > 0) {
        groups.push(currentGroup);
        currentGroup = [verse];
      } else {
        currentGroup.push(verse);
        if (currentGroup.length >= 5) {
          groups.push(currentGroup);
          currentGroup = [];
        }
      }
    });

    if (currentGroup.length > 0) {
      groups.push(currentGroup);
    }
    return groups;
  };

  const verseParagraphs = buildParagraphs(uniqueVerses);

  // Dados de Estudo para o Bottom Sheet e Comentários de Genebra
  const bookCoverInfo = getBookCoverData(currentBook);
  const pastorCommentary = getPastorCommentary(chapterData.bookId, chapterData.chapterNumber);
  const genevaChapterCommentary = getGenevaChapterCommentary(
    chapterData.bookId,
    chapterData.chapterNumber
  );
  const activeGenevaVerseNote = activeVerse
    ? getGenevaVerseNote(chapterData.bookId, chapterData.chapterNumber, activeVerse.number)
    : null;
  const showGenevaInReader = settings.showGenevaNotes !== false;
  const isGenevaPrimary = settings.primaryVersion === 'GEN';
  const hasGenevaVisible =
    isGenevaPrimary || (settings.compareMode && settings.secondaryVersion === 'GEN');

  const matchingStudyNotes = activeVerse
    ? studyNotes.filter((sn) => {
        if (sn.bookId !== chapterData.bookId || sn.chapter !== chapterData.chapterNumber) return false;
        if (sn.verseRange.includes('-')) {
          const [start, end] = sn.verseRange.split('-').map(Number);
          return activeVerse.number >= start && activeVerse.number <= end;
        }
        return (
          sn.verseRange.includes(`:${activeVerse.number}`) ||
          sn.verseRange === String(activeVerse.number)
        );
      })
    : [];
  const verseCrossRefs = activeVerse
    ? getCrossReferences(chapterData.bookId, chapterData.chapterNumber, activeVerse.number)
    : [];

  // Gestos de deslizar para fechar o Bottom Sheet de Estudo
  const handleStudyTouchStart = (e: React.TouchEvent) => {
    studySheetTouchStartYRef.current = e.touches[0].clientY;
  };
  const handleStudyTouchMove = (e: React.TouchEvent) => {
    if (studySheetTouchStartYRef.current === null) return;
    if (e.touches[0].clientY - studySheetTouchStartYRef.current > 65) {
      setIsStudySheetOpen(false);
      studySheetTouchStartYRef.current = null;
    }
  };
  const handleStudyTouchEnd = () => {
    studySheetTouchStartYRef.current = null;
  };

  const renderVerseByVerse = (
    versionCode: ReaderSettings['primaryVersion'],
    isInteractive: boolean
  ) => {
    const hasSpotlight = isInteractive && hasChapterSpotlight;
    const selectedCardSurfaceClass = isDark
      ? 'bg-[#C9A24B]/[0.14] border-[#C9A24B]/30 shadow-[0_10px_28px_rgba(3,6,16,0.36)] bible-verse-spotlight-dark'
      : isSepia
      ? 'bg-[#8A6518]/[0.12] border-[#8A6518]/35 shadow-[0_8px_22px_rgba(59,47,32,0.10)] bible-verse-spotlight-light'
      : 'bg-[#9A7420]/[0.11] border-[#9A7420]/30 shadow-[0_8px_22px_rgba(15,23,42,0.08)] bible-verse-spotlight-light';

    return (
      <div
        className={`max-w-[65ch] mx-auto text-left font-normal bible-scripture-text adaptive-verse-text ${fontClass}`}
        style={{
          fontSize: `${effectiveFontSize}px`,
          lineHeight: lineHeightValue,
          fontWeight: 400,
          hyphens: 'none',
          WebkitHyphens: 'none',
          overflowWrap: 'break-word',
          wordBreak: 'normal',
        }}
      >
        {uniqueVerses.map((verse, idx) => {
          const annotation = isInteractive
            ? getVerseAnnotation(chapterData.bookId, chapterData.chapterNumber, verse.number)
            : undefined;
          const isSpeaking = isInteractive && speakingVerseNumber === verse.number;
          const isSelected =
            isInteractive &&
            selectionRange?.bookId === chapterData.bookId &&
            selectionRange?.chapterNumber === chapterData.chapterNumber &&
            verse.number >= selectionRange.startVerse &&
            verse.number <= selectionRange.endVerse;
          const hasGlassHighlight = isInteractive && annotation?.color === 'glass';
          const isActiveSelection = isSelected || isSpeaking;
          const showGlassCard = isActiveSelection || hasGlassHighlight;
          const topic = isInteractive
            ? getVerseTopic(chapterData.bookId, chapterData.chapterNumber, verse.number)
            : undefined;
          const verseText = getVerseText(verse, versionCode);
          const genevaInlineNote =
            versionCode === 'GEN' && showGenevaInReader
              ? genevaChapterCommentary.verseNotes.find((vn) => vn.verse === verse.number)
              : undefined;
          const rowMarginBottom = genevaInlineNote ? 6 : Math.max(2, verseGapPx - 12);

          return (
            <React.Fragment key={`${versionCode}-v-${verse.number}`}>
              {topic && (
                <div
                  className={`${
                    verse.number === 1 ? 'mt-0 mb-3' : 'mt-7 mb-3'
                  } transition-opacity duration-200 ${
                    hasSpotlight && !showGlassCard
                      ? isDark
                        ? 'opacity-[0.78]'
                        : 'opacity-[0.82]'
                      : 'opacity-100'
                  }`}
                >
                  {verse.number > 1 && (
                    <div aria-hidden="true" className="mana-gold-hairline mb-3.5 opacity-80" />
                  )}
                  <h3
                    className={`font-serif font-semibold italic text-[17px] leading-snug tracking-tight ${
                      isDark ? 'text-[#EDE8DC]' : isSepia ? 'text-[#3B2F20]' : 'text-[#1F1F1F]'
                    }`}
                  >
                    {topic}
                  </h3>
                </div>
              )}
              <div
                id={isInteractive ? `verse-row-${verse.number}` : undefined}
                onClick={
                  isInteractive
                    ? (e) => {
                        e.stopPropagation();
                        handleVerseTap(verse, chapterData.bookId, chapterData.chapterNumber);
                      }
                    : undefined
                }
                style={{
                  marginBottom: idx < uniqueVerses.length - 1 || genevaInlineNote ? `${rowMarginBottom}px` : '0px',
                  transition:
                    'margin-bottom 260ms cubic-bezier(0.16, 1, 0.3, 1), background-color 200ms cubic-bezier(0.16, 1, 0.3, 1), border-color 200ms ease, opacity 200ms ease, box-shadow 200ms ease',
                }}
                className={`rounded-[16px] border -mx-3 sm:-mx-4 px-3.5 sm:px-4 py-2.5 ${
                  isInteractive ? 'cursor-pointer' : ''
                } ${verse.number === 1 ? 'flow-root' : ''} ${
                  showGlassCard
                    ? `relative opacity-100 backdrop-blur-sm ${selectedCardSurfaceClass}`
                    : hasSpotlight
                    ? `border-transparent ${isInteractive ? 'bible-verse-liquid-hover' : ''} ${
                        isDark ? 'opacity-[0.78] hover:opacity-100' : 'opacity-[0.82] hover:opacity-100'
                      }`
                    : `border-transparent ${isInteractive ? 'bible-verse-liquid-hover' : ''}`
                }`}
              >
                {settings.showVerseNumbers && verse.number > 1 && (
                  <sup
                    className="text-[0.7em] font-serif font-normal align-super mr-[5px] select-none tabular-nums"
                    style={{
                      color: isDark
                        ? 'rgba(201, 162, 75, 0.85)'
                        : isSepia
                        ? 'rgba(138, 101, 24, 0.9)'
                        : 'rgba(154, 116, 32, 0.88)',
                    }}
                  >
                    {verse.number}
                  </sup>
                )}
                <span className={getHighlightClass(annotation?.color)}>
                  {renderVerseContent(verse, verseText, isInteractive)}
                </span>
              </div>

              {genevaInlineNote && (
                <aside
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isInteractive) {
                      hapticSoft();
                      setSelectionRange({
                        bookId: chapterData.bookId,
                        chapterNumber: chapterData.chapterNumber,
                        anchorVerse: verse.number,
                        startVerse: verse.number,
                        endVerse: verse.number,
                      });
                      setStudyTab('explicacao');
                      setIsStudySheetOpen(true);
                    }
                  }}
                  style={{
                    marginBottom: idx < uniqueVerses.length - 1 ? `${verseGapPx}px` : '0px',
                  }}
                  className={`rounded-xl border px-3.5 py-3 text-left transition-all duration-200 ${
                    isInteractive ? 'cursor-pointer' : ''
                  } ${
                    hasSpotlight && !showGlassCard
                      ? isDark
                        ? 'opacity-[0.78]'
                        : 'opacity-[0.82]'
                      : 'opacity-100'
                  } ${
                    isDark
                      ? 'bg-[#C9A24D]/[0.09] border-[rgba(201,162,77,0.34)] hover:bg-[#C9A24D]/[0.14] text-[#FFFFFF]'
                      : isSepia
                      ? 'bg-[#EFE3C8]/90 border-[#B8985A]/50 hover:bg-[#EFE3C8] text-[#000000]'
                      : 'bg-[#FAF6EC] border-[#C9A24D]/45 hover:bg-[#F5EFE0] text-[#000000]'
                  }`}
                >
                  <div
                    className={`flex items-center gap-1.5 text-[11px] font-sans font-semibold tracking-wide mb-1 ${
                      isDark ? 'text-[#FFE082]' : 'text-[#5E400C]'
                    }`}
                  >
                    <BookMarked className="w-3.5 h-3.5 shrink-0" />
                    <span>Genebra {genevaInlineNote.verseRange}</span>
                    <span aria-hidden="true" className="opacity-65">·</span>
                    <span className="truncate">{genevaInlineNote.theme}</span>
                  </div>
                  <p
                    className={`font-serif text-[14px] leading-[1.6] ${
                      isDark ? 'text-[#FFFFFF]' : 'text-[#000000]'
                    }`}
                  >
                    {genevaInlineNote.commentary}
                  </p>
                </aside>
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  const renderContinuousVerses = (
    versionCode: ReaderSettings['primaryVersion'],
    isInteractive: boolean
  ) => {
    const hasSpotlight = isInteractive && hasChapterSpotlight;
    const inlineSelectedSurfaceClass = isDark
      ? 'bg-[#C9A24B]/[0.14] border-[#C9A24B]/30 shadow-[0_6px_18px_rgba(3,6,16,0.34)] bible-verse-spotlight-dark'
      : isSepia
      ? 'bg-[#8A6518]/[0.12] border-[#8A6518]/35 shadow-[0_6px_16px_rgba(59,47,32,0.10)] bible-verse-spotlight-light'
      : 'bg-[#9A7420]/[0.11] border-[#9A7420]/30 shadow-[0_6px_16px_rgba(15,23,42,0.08)] bible-verse-spotlight-light';

    return (
      <div
        className={`max-w-[65ch] mx-auto text-left font-normal bible-scripture-text adaptive-verse-text ${fontClass}`}
        style={{
          fontSize: `${effectiveFontSize}px`,
          lineHeight: lineHeightValue,
          fontWeight: 400,
          hyphens: 'none',
          WebkitHyphens: 'none',
          overflowWrap: 'break-word',
          wordBreak: 'normal',
        }}
      >
        {verseParagraphs.map((group, groupIdx) => {
          const hasVerseOne = group.some((v) => v.number === 1);
          return (
            <p
              key={`${versionCode}-p-${groupIdx}`}
              style={{
                marginBottom:
                  groupIdx < verseParagraphs.length - 1 ? `${verseGapPx + 4}px` : '0px',
                transition: 'margin-bottom 260ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className={`m-0 leading-inherit ${hasVerseOne ? 'flow-root' : ''}`}
            >
              {group.map((verse, vIdx) => {
                const annotation = isInteractive
                  ? getVerseAnnotation(chapterData.bookId, chapterData.chapterNumber, verse.number)
                  : undefined;
                const isSpeaking = isInteractive && speakingVerseNumber === verse.number;
                const isSelected =
                  isInteractive &&
                  selectionRange?.bookId === chapterData.bookId &&
                  selectionRange?.chapterNumber === chapterData.chapterNumber &&
                  verse.number >= selectionRange.startVerse &&
                  verse.number <= selectionRange.endVerse;
                const hasGlassHighlight = isInteractive && annotation?.color === 'glass';
                const isActiveSelection = isSelected || isSpeaking;
                const showGlassCard = isActiveSelection || hasGlassHighlight;
                const topic = isInteractive
                  ? getVerseTopic(chapterData.bookId, chapterData.chapterNumber, verse.number)
                  : undefined;
                const verseText = getVerseText(verse, versionCode);

                return (
                  <React.Fragment key={`${versionCode}-v-${verse.number}`}>
                    {topic && (
                      <span
                        className={`block transition-opacity duration-200 ${
                          verse.number === 1 ? 'mt-0 mb-3' : 'mt-7 mb-3'
                        } ${
                          hasSpotlight && !showGlassCard
                            ? isDark
                              ? 'opacity-[0.78]'
                              : 'opacity-[0.82]'
                            : 'opacity-100'
                        }`}
                      >
                        {verse.number > 1 && (
                          <span aria-hidden="true" className="block mana-gold-hairline mb-3.5 opacity-80" />
                        )}
                        <span
                          className={`block font-serif font-semibold italic text-[17px] leading-snug tracking-tight ${
                            isDark ? 'text-[#EDE8DC]' : isSepia ? 'text-[#3B2F20]' : 'text-[#1F1F1F]'
                          }`}
                        >
                          {topic}
                        </span>
                      </span>
                    )}
                    <span
                      id={isInteractive ? `verse-row-${verse.number}` : undefined}
                      onClick={
                        isInteractive
                          ? (e) => {
                              e.stopPropagation();
                              handleVerseTap(verse, chapterData.bookId, chapterData.chapterNumber);
                            }
                          : undefined
                      }
                      style={{
                        marginRight: vIdx < group.length - 1 ? `${inlineVerseGapPx}px` : '0px',
                        transition:
                          'margin-right 260ms cubic-bezier(0.16, 1, 0.3, 1), background-color 200ms cubic-bezier(0.16, 1, 0.3, 1), border-color 200ms ease, opacity 200ms ease, box-shadow 200ms ease',
                      }}
                      className={`inline rounded-[8px] ${
                        isInteractive ? 'cursor-pointer' : ''
                      } ${
                        showGlassCard
                          ? `opacity-100 rounded-lg px-2 py-0.5 border box-decoration-clone ${inlineSelectedSurfaceClass}`
                          : hasSpotlight
                          ? `${isInteractive ? 'bible-verse-liquid-hover-inline' : ''} ${
                              isDark ? 'opacity-[0.78] hover:opacity-100' : 'opacity-[0.82] hover:opacity-100'
                            }`
                          : isInteractive
                          ? 'bible-verse-liquid-hover-inline'
                          : ''
                      }`}
                    >
                      {settings.showVerseNumbers && verse.number > 1 && (
                        <sup
                          className="text-[0.7em] font-serif font-normal align-super mr-[4px] select-none tabular-nums"
                          style={{
                            color: isDark
                              ? 'rgba(201, 162, 75, 0.85)'
                              : isSepia
                              ? 'rgba(138, 101, 24, 0.9)'
                              : 'rgba(154, 116, 32, 0.88)',
                          }}
                        >
                          {verse.number}
                        </sup>
                      )}
                      <span className={getHighlightClass(annotation?.color)}>
                        {renderVerseContent(verse, verseText, isInteractive)}
                      </span>{' '}
                    </span>
                  </React.Fragment>
                );
              })}
            </p>
          );
        })}

        {versionCode === 'GEN' &&
          showGenevaInReader &&
          genevaChapterCommentary.verseNotes.length > 0 && (
            <div
              onClick={(e) => e.stopPropagation()}
              className={`mt-6 rounded-2xl border p-4 space-y-3 font-sans transition-opacity duration-200 ${
                hasSpotlight ? (isDark ? 'opacity-[0.78]' : 'opacity-[0.82]') : 'opacity-100'
              } ${
                isDark
                  ? 'bg-[#C9A24D]/[0.09] border-[rgba(201,162,77,0.34)] text-[#FFFFFF]'
                  : isSepia
                  ? 'bg-[#EFE3C8]/90 border-[#B8985A]/50 text-[#000000]'
                  : 'bg-[#FAF6EC] border-[#C9A24D]/45 text-[#000000]'
              }`}
            >
              <div
                className={`flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider ${
                  isDark ? 'text-[#FFE082]' : 'text-[#5E400C]'
                }`}
              >
                <BookMarked className="w-3.5 h-3.5 shrink-0" />
                <span>Notas da Bíblia de Genebra · {currentBook.name} {chapterData.chapterNumber}</span>
              </div>

              <div className="space-y-3 divide-y divide-current/10">
                {genevaChapterCommentary.verseNotes.map((vn) => (
                  <div key={vn.verseRange} className="pt-2.5 first:pt-0">
                    <div className="text-xs font-serif font-bold mb-1">
                      <span className={isDark ? 'text-[#FFE082]' : 'text-[#5E400C]'}>
                        {vn.verseRange}
                      </span>
                      <span aria-hidden="true" className="mx-1.5 opacity-60">·</span>
                      <span>{vn.theme}</span>
                    </div>
                    <p className={`font-serif text-[14px] leading-[1.6] ${isDark ? 'text-[#FFFFFF]' : 'text-[#000000]'}`}>
                      {vn.commentary}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
      </div>
    );
  };

  return (
    <div
      className="bible-reader-adaptive-container w-full select-text"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onClick={() => {
        if (isStudySheetOpen) {
          setIsStudySheetOpen(false);
          return;
        }
        if (selectionRange) {
          setSelectionRange(null);
          setIsHighlightPaletteOpen(false);
          return;
        }
        if (onToggleBarsVisibility) onToggleBarsVisibility();
      }}
    >
      {/* Barra fina dourada de progresso do capítulo no topo */}
      <div
        aria-hidden="true"
        className={`fixed left-0 right-0 z-30 h-[2px] pointer-events-none transition-all duration-200 ${
          areBarsVisible
            ? 'top-[calc(52px+env(safe-area-inset-top,0px))] sm:top-[calc(56px+env(safe-area-inset-top,0px))]'
            : 'top-[env(safe-area-inset-top,0px)]'
        } ${isDark ? 'bg-[#EDE8DC]/[0.06]' : 'bg-black/[0.06]'}`}
      >
        <div
          className={`h-full transition-[width,background-color] duration-150 ease-out ${
            isDark
              ? 'bg-gradient-to-r from-[#C9A24B]/70 to-[#C9A24B]'
              : isSepia
              ? 'bg-gradient-to-r from-[#8A6518]/75 to-[#8A6518]'
              : 'bg-gradient-to-r from-[#9A7420]/75 to-[#9A7420]'
          }`}
          style={{ width: `${readProgress}%` }}
        />
      </div>

      <article
        ref={readerCanvasRef as any}
        id="bible-reader-canvas"
        style={{
          width: '100%',
          boxSizing: 'border-box',
          overflowWrap: 'break-word',
          wordBreak: 'normal',
          hyphens: 'none',
          WebkitHyphens: 'none',
        }}
        className={`w-full box-border px-[22px] sm:px-10 md:px-12 max-w-[740px] mx-auto pt-6 sm:pt-10 pb-24 text-left transition-all duration-200 relative ${fontClass} ${textColorClass}`}
      >
        <section
          key={`${chapterData.bookId}-${chapterData.chapterNumber}`}
          className="mana-chapter-reveal"
        >
          {/* Capa elegante do livro antes do Capítulo 1 */}
          {chapterData.chapterNumber === 1 && !isLoading && (
            <BookCoverPage
              book={currentBook}
              settings={settings}
              onStartChapterOne={() => {
                const target = document.getElementById('chapter-1-start');
                if (target) {
                  const y = target.getBoundingClientRect().top + window.scrollY - 72;
                  window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
                }
              }}
            />
          )}

          {/* Título do Capítulo: 28px serifado + subtítulo + linha fina dourada */}
          <header
            id={chapterData.chapterNumber === 1 ? 'chapter-1-start' : undefined}
            className={`max-w-[65ch] mx-auto mb-7 text-left transition-opacity duration-200 ${
              hasChapterSpotlight
                ? isDark
                  ? 'opacity-[0.78]'
                  : 'opacity-[0.82]'
                : 'opacity-100'
            }`}
          >
            <h1 className={`font-serif font-bold text-[28px] leading-tight tracking-tight ${isDark ? 'text-[#EDE8DC]' : isSepia ? 'text-[#3B2F20]' : 'text-[#1F1F1F]'}`}>
              Capítulo {chapterData.chapterNumber}
            </h1>
            {chapterData.title && (
              <p
                className={`text-sm font-serif font-semibold italic mt-1.5 leading-snug ${
                  isDark ? 'text-[#EDE8DC]/85' : isSepia ? 'text-[#3B2F20]/80' : 'text-[#1F1F1F]/75'
                }`}
              >
                {chapterData.title}
              </p>
            )}
            <div aria-hidden="true" className="mana-gold-hairline mt-4 opacity-75" />
          </header>

          {/* Argumento do Capítulo — Bíblia de Estudo de Genebra */}
          {!isLoading && hasGenevaVisible && (
            <div
              onClick={(e) => e.stopPropagation()}
              className={`mb-6 font-sans transition-opacity duration-200 ${
                hasChapterSpotlight
                  ? isDark
                    ? 'opacity-[0.78]'
                    : 'opacity-[0.82]'
                  : 'opacity-100'
              }`}
            >
              {showGenevaInReader ? (
                <section
                  aria-label="Comentário da Bíblia de Estudo de Genebra"
                  className={`rounded-2xl border p-4 transition-colors ${
                    isDark
                      ? 'bg-[#C9A24D]/[0.09] border-[rgba(201,162,77,0.34)] text-[#FFFFFF]'
                      : isSepia
                      ? 'bg-[#EFE3C8]/90 border-[#B8985A]/50 text-[#000000]'
                      : 'bg-[#FAF6EC] border-[#C9A24D]/45 text-[#000000]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        hapticTap();
                        setIsGenevaIntroExpanded((prev) => !prev);
                      }}
                      className="flex-1 text-left cursor-pointer min-w-0"
                    >
                      <div
                        className={`flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider ${
                          isDark ? 'text-[#FFE082]' : 'text-[#5E400C]'
                        }`}
                      >
                        <BookMarked className="w-3.5 h-3.5 shrink-0" />
                        <span>Bíblia de Estudo de Genebra</span>
                      </div>
                      <div className={`text-xs mt-0.5 truncate ${isDark ? 'text-[#FFFFFF]/90' : 'text-[#000000]/85'}`}>
                        {genevaChapterCommentary.theologicalFocus}
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      {onUpdateSettings && (
                        <button
                          type="button"
                          onClick={() => {
                            hapticTap();
                            onUpdateSettings({ showGenevaNotes: false });
                          }}
                          className="px-2 py-1 rounded-lg text-[11px] font-medium opacity-85 hover:opacity-100 hover:bg-current/5 transition cursor-pointer"
                          title="Ocultar comentários no texto"
                        >
                          Ocultar
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          hapticTap();
                          setIsGenevaIntroExpanded((prev) => !prev);
                        }}
                        className="p-1.5 rounded-lg opacity-85 hover:opacity-100 hover:bg-current/5 transition cursor-pointer"
                        aria-label={
                          isGenevaIntroExpanded
                            ? 'Recolher argumento do capítulo'
                            : 'Expandir argumento do capítulo'
                        }
                      >
                        {isGenevaIntroExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isGenevaIntroExpanded && (
                    <div className="mt-2.5 pt-2.5 border-t border-current/10">
                      <p className={`font-serif text-[14px] leading-[1.6] ${isDark ? 'text-[#FFFFFF]' : 'text-[#000000]'}`}>
                        <strong
                          className={`font-semibold ${
                            isDark ? 'text-[#FFE082]' : 'text-[#5E400C]'
                          }`}
                        >
                          Argumento:{' '}
                        </strong>
                        {genevaChapterCommentary.argument}
                      </p>
                    </div>
                  )}
                </section>
              ) : (
                onUpdateSettings && (
                  <button
                    type="button"
                    onClick={() => {
                      hapticTap();
                      onUpdateSettings({ showGenevaNotes: true });
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition cursor-pointer ${
                      isDark
                        ? 'border-[rgba(201,162,77,0.34)] text-[#FFE082] bg-[#C9A24D]/[0.08] hover:bg-[#C9A24D]/[0.14]'
                        : 'border-[#C9A24D]/45 text-[#5E400C] bg-[#FAF6EC] hover:bg-[#F5EFE0]'
                    }`}
                  >
                    <BookMarked className="w-3.5 h-3.5" />
                    <span>Exibir comentários da Bíblia de Genebra</span>
                  </button>
                )
              )}
            </div>
          )}

          {/* Corpo dos Versículos */}
          {isLoading ? (
            <div className="space-y-4 animate-pulse opacity-40 py-4">
              <div className="h-4 bg-current/15 rounded w-full" />
              <div className="h-4 bg-current/15 rounded w-11/12" />
              <div className="h-4 bg-current/15 rounded w-4/5" />
              <div className="h-4 bg-current/15 rounded w-full" />
              <div className="h-4 bg-current/15 rounded w-3/4" />
            </div>
          ) : !settings.compareMode ? (
            settings.verseLayout === 'paragraph' ? (
              /* Fluxo Contínuo Estilo YouVersion */
              renderContinuousVerses(settings.primaryVersion, true)
            ) : (
              /* Versículo a Versículo com espaçamento ajustável ao vivo */
              renderVerseByVerse(settings.primaryVersion, true)
            )
          ) : (
            /* Duas Versões (Ex.: NVT e ARA) em blocos separados por 32px e traço fino dourado */
            <div className="max-w-[65ch] mx-auto">
              <div>
                <div
                  className={`text-[11px] font-sans font-semibold uppercase tracking-[0.16em] mb-2.5 ${
                    isDark ? 'text-[#EDE8DC]/75' : 'text-[#161412]/75'
                  }`}
                >
                  {settings.primaryVersion}
                </div>
                {settings.verseLayout === 'paragraph'
                  ? renderContinuousVerses(settings.primaryVersion, true)
                  : renderVerseByVerse(settings.primaryVersion, true)}
              </div>

              <div className="mt-8 pt-8">
                <div aria-hidden="true" className="mana-gold-hairline mb-6 opacity-75" />
                <div
                  className={`text-[11px] font-sans font-semibold uppercase tracking-[0.16em] mb-2.5 ${
                    isDark ? 'text-[#EDE8DC]/75' : 'text-[#161412]/75'
                  }`}
                >
                  {settings.secondaryVersion}
                </div>
                {settings.verseLayout === 'paragraph'
                  ? renderContinuousVerses(settings.secondaryVersion, false)
                  : renderVerseByVerse(settings.secondaryVersion, false)}
              </div>
            </div>
          )}
        </section>

        {/* Conclusão de Leitura Programada */}
        {activePlanSegment && (
          <div
            className={`mt-10 p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-sans ${
              isDark
                ? 'border-[rgba(201,162,77,0.28)] bg-white/[0.04] text-[#FFFFFF]'
                : 'border-stone-300 bg-stone-900/[0.03] text-[#000000]'
            }`}
          >
            <div>
              <div className={`text-xs ${isDark ? 'text-[#FFFFFF]/85' : 'text-[#000000]/85'}`}>
                {activePlanTitle || 'Plano de Leitura'} · Dia {activePlanSegment.dayNumber}
              </div>
              <div className="font-serif font-bold text-base mt-0.5">
                {activePlanSegment.label}
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onTogglePlanSegment?.(activePlanSegment.id);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition duration-200 cursor-pointer ${
                  isPlanSegmentCompleted
                    ? 'border border-current/25 opacity-95'
                    : isDark
                    ? 'bg-[#C9A24D] text-[#000000]'
                    : 'bg-[#111317] text-[#FFFFFF]'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                <span>{isPlanSegmentCompleted ? 'Concluído' : 'Marcar como Lido'}</span>
              </button>

              {onOpenReadingPlan && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenReadingPlan();
                  }}
                  className="px-3 py-2 rounded-xl border border-current/25 text-xs font-medium transition duration-200 cursor-pointer hover:bg-current/5"
                >
                  Ver Plano
                </button>
              )}
            </div>
          </div>
        )}

        {/* Dois botões pequenos e discretos no fim do capítulo */}
        <footer className="max-w-[65ch] mx-auto mt-10 pt-6 font-sans">
          <div aria-hidden="true" className="mana-gold-hairline mb-6 opacity-70" />
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                hapticChapter();
                onPrevChapter();
              }}
              disabled={chapterData.chapterNumber <= 1 && currentBookIndex <= 0}
              className={`flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-medium transition-all duration-200 cursor-pointer active:scale-95 disabled:opacity-30 disabled:pointer-events-none ${
                isDark
                  ? 'bg-white/[0.04] hover:bg-white/[0.09] text-[#EDE8DC] border border-[rgba(201,162,75,0.22)]'
                  : 'bg-stone-900/[0.05] hover:bg-stone-900/[0.10] text-[#161412] border border-stone-400/70'
              }`}
              title="Capítulo anterior"
            >
              <ChevronLeft className="w-4 h-4 stroke-[1.75]" />
              <span>Anterior</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                hapticChapter();
                onNextChapter();
              }}
              disabled={!hasNextChapter}
              className={`flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-medium transition-all duration-200 cursor-pointer active:scale-95 disabled:opacity-30 disabled:pointer-events-none ${
                isDark
                  ? 'bg-white/[0.04] hover:bg-white/[0.09] text-[#EDE8DC] border border-[rgba(201,162,75,0.22)]'
                  : 'bg-stone-900/[0.05] hover:bg-stone-900/[0.10] text-[#161412] border border-stone-400/70'
              }`}
              title="Próximo capítulo"
            >
              <span>Próximo</span>
              <ChevronRight className="w-4 h-4 stroke-[1.75]" />
            </button>
          </div>
        </footer>
      </article>

      {/* Barra Flutuante Vidro Fosco perto da Seleção (animação fade + subida 8px) */}
      {activeVerse && selectionRange && !isStudySheetOpen && (
        <aside
          aria-label="Ações da seleção"
          style={
            floatingBarTop !== null
              ? { top: `${floatingBarTop}px` }
              : { bottom: window.innerWidth < 640 ? '88px' : '24px' }
          }
          className="fixed inset-x-0 z-40 flex justify-center px-3.5 sm:px-4 pointer-events-none transition-[top] duration-200 ease-out"
        >
          <div
            ref={floatingBarRef}
            onClick={(e) => e.stopPropagation()}
            className={`mana-float-bar-in pointer-events-auto w-full max-w-[404px] rounded-2xl backdrop-blur-xl px-3 py-2.5 font-sans border ${
              isDark
                ? 'bg-[#0B1A3A]/85 border-[rgba(201,162,75,0.32)] text-[#EDE8DC] shadow-[0_14px_38px_rgba(0,0,0,0.56)]'
                : isSepia
                ? 'bg-[#F4ECD8]/92 border-[#8A6518]/32 text-[#3B2F20] shadow-[0_12px_32px_rgba(59,47,32,0.18)]'
                : 'bg-[#FAF8F3]/92 border-[#9A7420]/28 text-[#1F1F1F] shadow-[0_12px_32px_rgba(15,23,42,0.14)]'
            }`}
          >
            {/* Faixa superior: Referência do versículo ou intervalo + utilitários */}
            <div
              className={`flex items-center justify-between gap-2 pb-1.5 mb-2 border-b ${
                isDark
                  ? 'border-[rgba(201,162,75,0.18)]'
                  : isSepia
                  ? 'border-[#8A6518]/18'
                  : 'border-[#9A7420]/15'
              }`}
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className={`text-[11.5px] font-semibold truncate ${
                    isDark ? 'text-[#C9A24B]' : isSepia ? 'text-[#8A6518]' : 'text-[#9A7420]'
                  }`}
                >
                  {selectionRangeLabel}
                </span>
                {selectedVerses.length > 1 ? (
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-medium tabular-nums shrink-0 border ${
                      isDark
                        ? 'bg-white/[0.06] text-[#EDE8DC]/80 border-[rgba(201,162,75,0.22)]'
                        : isSepia
                        ? 'bg-[#8A6518]/10 text-[#3B2F20] border-[#8A6518]/25'
                        : 'bg-black/[0.05] text-[#1F1F1F] border-black/10'
                    }`}
                  >
                    {selectedVerses.length} vers.
                  </span>
                ) : (
                  markedCountInChapter > 1 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[10px] font-medium tabular-nums shrink-0 border ${
                        isDark
                          ? 'bg-white/[0.06] text-[#EDE8DC]/75 border-[rgba(201,162,75,0.20)]'
                          : 'bg-black/[0.04] border-black/10 opacity-80'
                      }`}
                    >
                      {markedCountInChapter} marcados
                    </span>
                  )
                )}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    hapticSoft();
                    setIsHighlightPaletteOpen(false);
                    setStudyTab('explicacao');
                    setIsStudySheetOpen(true);
                    ensureVerseVisibleAboveBottomArea(
                      activeVerse.number,
                      Math.round(window.innerHeight * 0.54)
                    );
                  }}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10.5px] font-medium transition cursor-pointer border ${
                    isDark
                      ? 'bg-white/[0.05] text-[#EDE8DC]/85 hover:bg-white/[0.10] border-[rgba(201,162,75,0.22)]'
                      : 'bg-black/[0.04] hover:bg-black/[0.08] border-black/10'
                  }`}
                  title="Abrir estudo do versículo"
                >
                  <StudyInsightIcon className="w-3 h-3" />
                  <span>Estudo</span>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleSpotlightDimming();
                  }}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10.5px] font-medium transition cursor-pointer border ${
                    spotlightDimming
                      ? isDark
                        ? 'bg-[#C9A24B]/[0.16] text-[#EDE8DC] border-[rgba(201,162,75,0.34)]'
                        : 'bg-[#8A6518]/15 border-[#8A6518]/35'
                      : isDark
                      ? 'bg-white/[0.05] text-[#EDE8DC]/70 hover:text-[#EDE8DC] border-white/10'
                      : 'bg-black/[0.04] opacity-75 hover:opacity-100 border-black/10'
                  }`}
                  title={
                    spotlightDimming
                      ? 'Foco ligado: toque para não escurecer os outros versículos'
                      : 'Foco desligado: toque para escurecer os outros versículos'
                  }
                >
                  {spotlightDimming ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  <span>Foco</span>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    hapticTap();
                    setSelectionRange(null);
                    setIsHighlightPaletteOpen(false);
                  }}
                  className="w-6 h-6 rounded-lg flex items-center justify-center opacity-70 hover:opacity-100 hover:bg-current/10 transition cursor-pointer"
                  title="Fechar barra"
                  aria-label="Fechar barra"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Paleta de Destaque Translúcido (Amarelo, Verde, Azul, Rosa) */}
            {isHighlightPaletteOpen && (
              <div
                className={`flex items-center justify-between gap-2 pb-2 mb-2 border-b animate-in fade-in duration-150 ${
                  isDark ? 'border-white/10' : 'border-black/10'
                }`}
              >
                <span className="text-[11px] font-medium opacity-80">Destaque:</span>
                <div className="flex items-center gap-2.5">
                  {(
                    [
                      { id: 'yellow', cls: 'bg-[#FACC15]/80', label: 'Amarelo' },
                      { id: 'green', cls: 'bg-[#4ADE80]/75', label: 'Verde' },
                      { id: 'blue', cls: 'bg-[#60A5FA]/75', label: 'Azul' },
                      { id: 'pink', cls: 'bg-[#F472B6]/75', label: 'Rosa' },
                    ] as const
                  ).map((sw) => (
                    <button
                      key={sw.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleApplyHighlight(sw.id);
                      }}
                      className={`w-7 h-7 rounded-full ${sw.cls} border border-white/30 transition-transform duration-150 hover:scale-110 flex items-center justify-center cursor-pointer ${
                        activeRangeHighlightColor === sw.id
                          ? 'ring-2 ring-[#C9A24B] ring-offset-2 ring-offset-transparent scale-105'
                          : 'opacity-90 hover:opacity-100'
                      }`}
                      title={`Destacar (${sw.label})`}
                    >
                      {activeRangeHighlightColor === sw.id && (
                        <Check className="w-3.5 h-3.5 text-[#060B1A] stroke-[2.5]" />
                      )}
                    </button>
                  ))}

                  {hasAnyHighlightInRange && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleClearHighlight();
                      }}
                      className="p-1.5 rounded-lg opacity-70 hover:opacity-100 hover:bg-current/10 transition cursor-pointer"
                      title="Remover destaque"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* 5 Ações Principais: Copiar, Favoritar, Destacar, Anotar e Compartilhar */}
            <div className="grid grid-cols-5 gap-1">
              {/* 1. Copiar */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleCopySelectedVerses();
                }}
                className={`flex flex-col items-center justify-center gap-1 min-h-[46px] py-1.5 px-1 rounded-xl transition-all duration-200 cursor-pointer active:scale-95 ${
                  copiedFeedback
                    ? isDark
                      ? 'text-[#C9A24B] bg-[#C9A24B]/[0.14]'
                      : 'text-[#8A6518] bg-[#8A6518]/15'
                    : 'hover:bg-current/10'
                }`}
                title="Copiar com referência"
              >
                {copiedFeedback ? (
                  <Check className="w-[17px] h-[17px] stroke-[2.1]" />
                ) : (
                  <Copy className="w-[17px] h-[17px] stroke-[1.7]" />
                )}
                <span className="text-[10.5px] font-medium truncate">
                  {copiedFeedback ? 'Copiado' : 'Copiar'}
                </span>
              </button>

              {/* 2. Favoritar */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  hapticChapter();
                  if (onToggleVersesBookmark && selectedVerses.length > 0) {
                    onToggleVersesBookmark(
                      selectionRange.bookId,
                      selectionRange.chapterNumber,
                      selectedVerses.map((v) => v.number)
                    );
                  } else {
                    selectedVerses.forEach((v) =>
                      onToggleVerseBookmark?.(
                        selectionRange.bookId,
                        selectionRange.chapterNumber,
                        v.number
                      )
                    );
                  }
                }}
                className={`flex flex-col items-center justify-center gap-1 min-h-[46px] py-1.5 px-1 rounded-xl transition-all duration-200 cursor-pointer active:scale-95 ${
                  isSelectedVerseFavorited
                    ? isDark
                      ? 'text-[#C9A24B] bg-[#C9A24B]/[0.14]'
                      : 'text-[#8A6518] bg-[#8A6518]/15'
                    : 'hover:bg-current/10'
                }`}
                title="Favoritar seleção"
              >
                <Heart
                  className={`w-[17px] h-[17px] stroke-[1.7] ${
                    isSelectedVerseFavorited ? 'fill-current' : ''
                  }`}
                />
                <span className="text-[10.5px] font-medium truncate">
                  {isSelectedVerseFavorited ? 'Salvo' : 'Favoritar'}
                </span>
              </button>

              {/* 3. Destacar */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  hapticTap();
                  setIsHighlightPaletteOpen((prev) => !prev);
                }}
                className={`flex flex-col items-center justify-center gap-1 min-h-[46px] py-1.5 px-1 rounded-xl transition-all duration-200 cursor-pointer active:scale-95 ${
                  isHighlightPaletteOpen || hasAnyHighlightInRange
                    ? isDark
                      ? 'text-[#C9A24B] bg-[#C9A24B]/[0.14]'
                      : 'text-[#8A6518] bg-[#8A6518]/15'
                    : 'hover:bg-current/10'
                }`}
                title="Destacar em cores"
              >
                <Highlighter className="w-[17px] h-[17px] stroke-[1.7]" />
                <span className="text-[10.5px] font-medium truncate">Destacar</span>
              </button>

              {/* 4. Anotar */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  hapticSoft();
                  if (onOpenVersesNote && selectedVerses.length > 0) {
                    onOpenVersesNote(
                      selectedVerses,
                      selectionRange.bookId,
                      selectionRange.chapterNumber
                    );
                  } else if (onOpenVerseNote) {
                    onOpenVerseNote(
                      activeVerse,
                      selectionRange.bookId,
                      selectionRange.chapterNumber
                    );
                  } else {
                    onVerseClick(
                      activeVerse,
                      selectionRange.bookId,
                      selectionRange.chapterNumber
                    );
                  }
                }}
                className={`flex flex-col items-center justify-center gap-1 min-h-[46px] py-1.5 px-1 rounded-xl transition-all duration-200 cursor-pointer active:scale-95 ${
                  activeAnnotation?.note
                    ? isDark
                      ? 'text-[#C9A24B] bg-[#C9A24B]/[0.14]'
                      : 'text-[#8A6518] bg-[#8A6518]/15'
                    : 'hover:bg-current/10'
                }`}
                title="Anotar seleção"
              >
                <Pencil className="w-[17px] h-[17px] stroke-[1.7]" />
                <span className="text-[10.5px] font-medium truncate">Anotar</span>
              </button>

              {/* 5. Compartilhar */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  hapticSoft();
                  if (onShareVerses && selectedVerses.length > 0) {
                    onShareVerses(
                      selectedVerses,
                      selectionRange.bookId,
                      selectionRange.chapterNumber
                    );
                  } else if (onShareVerse) {
                    onShareVerse(
                      activeVerse,
                      selectionRange.bookId,
                      selectionRange.chapterNumber
                    );
                  }
                }}
                className="flex flex-col items-center justify-center gap-1 min-h-[46px] py-1.5 px-1 rounded-xl hover:bg-current/10 transition-all duration-200 cursor-pointer active:scale-95"
                title="Compartilhar como texto ou imagem"
              >
                <Share2 className="w-[17px] h-[17px] stroke-[1.7]" />
                <span className="text-[10px] tracking-tight font-medium truncate">Compartilhar</span>
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Bottom Sheet de Estudo (máx. 50% da tela + 3 abas pequenas: Explicação, Referências cruzadas, Minhas anotações) */}
      {isStudySheetOpen && activeVerse && selectionRange && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end bg-black/30 animate-in fade-in duration-200"
          onClick={() => setIsStudySheetOpen(false)}
        >
          <section
            aria-label="Painel de Estudo do Versículo"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={handleStudyTouchStart}
            onTouchMove={handleStudyTouchMove}
            onTouchEnd={handleStudyTouchEnd}
            className="w-full max-w-2xl mx-auto max-h-[50dvh] bg-gradient-to-b from-[#0B1A3A]/98 to-[#060B1A]/99 backdrop-blur-xl text-[#EDE8DC] rounded-t-[24px] border-t border-[rgba(201,162,75,0.28)] shadow-[0_-16px_48px_rgba(0,0,0,0.55)] flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-200 pb-[env(safe-area-inset-bottom,0px)]"
          >
            {/* Cabeçalho + 3 Abas pequenas */}
            <div className="px-5 pt-2.5 pb-2.5 border-b border-white/10 shrink-0 space-y-2.5">
              <div
                className="w-10 h-1 rounded-full bg-white/25 mx-auto cursor-grab"
                title="Deslize para baixo para fechar"
              />
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-7 h-7 rounded-full bg-white/[0.06] border border-[rgba(201,162,75,0.24)] text-[#EDE8DC] flex items-center justify-center shrink-0">
                    <StudyInsightIcon className="w-4 h-4" />
                  </span>
                  <h4 className="font-serif font-bold text-base text-[#EDE8DC] truncate">
                    {currentBook.name} {selectionRange.chapterNumber}:{activeVerse.number}
                  </h4>
                </div>

                <button
                  type="button"
                  onClick={() => setIsStudySheetOpen(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#EDE8DC]/75 hover:text-[#EDE8DC] hover:bg-white/[0.08] transition-colors cursor-pointer shrink-0"
                  aria-label="Fechar estudo"
                >
                  <X className="w-4 h-4 stroke-[1.8]" />
                </button>
              </div>

              {/* 3 Abas Pequenas: Explicação, Referências cruzadas e Minhas anotações */}
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-white/[0.05] border border-white/10 font-sans">
                <button
                  type="button"
                  onClick={() => {
                    hapticTap();
                    setStudyTab('explicacao');
                  }}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-all duration-200 cursor-pointer truncate ${
                    studyTab === 'explicacao'
                      ? 'bg-[#C9A24D] text-[#0B1426] shadow-xs'
                      : 'text-[#E8E6E1]/75 hover:text-[#E8E6E1]'
                  }`}
                >
                  Explicação
                </button>
                <button
                  type="button"
                  onClick={() => {
                    hapticTap();
                    setStudyTab('referencias');
                  }}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-all duration-200 cursor-pointer truncate ${
                    studyTab === 'referencias'
                      ? 'bg-[#C9A24D] text-[#0B1426] shadow-xs'
                      : 'text-[#E8E6E1]/75 hover:text-[#E8E6E1]'
                  }`}
                >
                  Referências cruzadas
                </button>
                <button
                  type="button"
                  onClick={() => {
                    hapticTap();
                    setStudyTab('anotacoes');
                  }}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-all duration-200 cursor-pointer truncate ${
                    studyTab === 'anotacoes'
                      ? 'bg-[#C9A24D] text-[#0B1426] shadow-xs'
                      : 'text-[#E8E6E1]/75 hover:text-[#E8E6E1]'
                  }`}
                >
                  Minhas anotações
                </button>
              </div>
            </div>

            {/* Conteúdo Rolável das 3 Abas */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 text-left font-serif">
              {/* Aba 1: Explicação */}
              {studyTab === 'explicacao' && (
                <>
                  {isGenevaPrimary && (
                    <div className="p-3.5 rounded-xl bg-[#C9A24D]/[0.09] border border-[rgba(201,162,77,0.32)] space-y-2">
                      <div className="flex items-center gap-1.5 text-[11px] font-sans font-semibold text-[#E8CB7D] tracking-wide">
                        <BookMarked className="w-3.5 h-3.5 shrink-0" />
                        <span>Bíblia de Estudo de Genebra</span>
                        <span aria-hidden="true" className="opacity-45">·</span>
                        <span className="truncate">{genevaChapterCommentary.theologicalFocus}</span>
                      </div>

                      {activeGenevaVerseNote && (
                        <div className="space-y-1">
                          <h5 className="font-bold text-base text-[#E8E6E1]">
                            {activeGenevaVerseNote.verseRange} — {activeGenevaVerseNote.theme}
                          </h5>
                          <p className="text-[15px] leading-[1.65] text-[#E8E6E1]/92">
                            {activeGenevaVerseNote.commentary}
                          </p>
                        </div>
                      )}

                      <p
                        className={`text-[14px] leading-[1.6] text-[#E8E6E1]/85 ${
                          activeGenevaVerseNote ? 'pt-2 border-t border-white/10' : ''
                        }`}
                      >
                        <strong className="text-[#E8CB7D]">Argumento do capítulo: </strong>
                        {genevaChapterCommentary.argument}
                      </p>
                    </div>
                  )}

                  {matchingStudyNotes.map((note) => (
                    <div key={note.id} className="space-y-1.5">
                      <div className="text-[11px] font-sans font-semibold uppercase tracking-wider text-[#C9A24D]">
                        {note.category} · {note.verseRange}
                      </div>
                      <h5 className="font-bold text-base text-[#E8E6E1]">{note.title}</h5>
                      <p className="text-[15px] leading-[1.65] text-[#E8E6E1]/90">{note.content}</p>
                    </div>
                  ))}

                  {pastorCommentary ? (
                    <div
                      className={
                        matchingStudyNotes.length > 0 || isGenevaPrimary
                          ? 'pt-3 border-t border-[rgba(201,162,77,0.18)] space-y-2'
                          : 'space-y-2'
                      }
                    >
                      <div className="text-[11px] font-sans font-semibold text-[#C9A24D] tracking-wide">
                        {pastorCommentary.author || 'Comentário Expositivo'} ·{' '}
                        {pastorCommentary.versesRef ||
                          `${currentBook.name} ${selectionRange.chapterNumber}`}
                      </div>
                      <h5 className="font-bold text-base text-[#E8E6E1] leading-snug">
                        {pastorCommentary.title}
                      </h5>
                      <p className="text-[15px] leading-[1.65] text-[#E8E6E1]/90">
                        {pastorCommentary.text}
                      </p>

                      {pastorCommentary.points && pastorCommentary.points.length > 0 && (
                        <ul className="space-y-1.5 pt-1 text-[14px] leading-[1.6] text-[#E8E6E1]/85">
                          {pastorCommentary.points.map((pt, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-[#C9A24D] select-none">•</span>
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {pastorCommentary.practicalApplication && (
                        <p className="pt-2 text-sm italic text-[#E8E6E1]/80 border-t border-white/10">
                          “{pastorCommentary.practicalApplication}”
                        </p>
                      )}
                    </div>
                  ) : (
                    matchingStudyNotes.length === 0 && (
                      <p className="text-sm text-[#E8E6E1]/65 font-sans">
                        Nenhuma nota expositiva específica cadastrada para este versículo.
                      </p>
                    )
                  )}

                  {!isGenevaPrimary && (
                    <div className="pt-3 border-t border-[rgba(201,162,77,0.18)] space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-sans font-semibold text-[#E8CB7D] tracking-wide">
                        <BookMarked className="w-3.5 h-3.5 shrink-0" />
                        <span>Comentário · Bíblia de Estudo de Genebra</span>
                      </div>
                      {activeGenevaVerseNote && (
                        <>
                          <h5 className="font-bold text-sm text-[#E8E6E1]">
                            {activeGenevaVerseNote.verseRange} — {activeGenevaVerseNote.theme}
                          </h5>
                          <p className="text-[14px] leading-[1.6] text-[#E8E6E1]/88">
                            {activeGenevaVerseNote.commentary}
                          </p>
                        </>
                      )}
                      <p className="text-[14px] leading-[1.6] text-[#E8E6E1]/80">
                        {genevaChapterCommentary.argument}
                      </p>
                    </div>
                  )}

                  {/* Informações do Livro (movidas da tela inicial do livro para consulta em Estudo) */}
                  <div className="pt-3 border-t border-[rgba(201,162,77,0.18)] space-y-2.5">
                    <div className="text-[11px] font-sans font-semibold uppercase tracking-wider text-[#C9A24D]">
                      Sobre o livro de {currentBook.name} ·{' '}
                      {currentBook.testament === 'AT' ? 'Antigo Testamento' : 'Novo Testamento'}, {currentBook.category}
                    </div>
                    <p className="text-[14px] leading-[1.65] text-[#E8E6E1]/90">
                      {bookCoverInfo.intro}
                    </p>
                    <blockquote className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
                      <p className="italic text-[14px] leading-relaxed text-[#E8E6E1]/90">
                        “{bookCoverInfo.keyVerseQuote}”
                      </p>
                      <footer className="mt-1 text-[11px] font-sans font-semibold text-[#E8CB7D]">
                        Versículo-chave: {bookCoverInfo.keyVerseRef}
                      </footer>
                    </blockquote>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-sans text-[#E8E6E1]/75">
                      <span>
                        <strong className="text-[#E8E6E1] font-semibold">Autor:</strong> {bookCoverInfo.author}
                      </span>
                      <span>
                        <strong className="text-[#E8E6E1] font-semibold">Período:</strong> {bookCoverInfo.period}
                      </span>
                      <span className="tabular-nums">
                        <strong className="text-[#E8E6E1] font-semibold">{currentBook.chaptersCount}</strong>{' '}
                        {currentBook.chaptersCount === 1 ? 'capítulo' : 'capítulos'}
                      </span>
                    </div>
                  </div>
                </>
              )}

              {/* Aba 2: Referências Cruzadas */}
              {studyTab === 'referencias' && (
                <div className="space-y-3 font-sans">
                  {verseCrossRefs.length > 0 ? (
                    verseCrossRefs.map((cr, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-white/[0.04] border border-white/10 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif font-bold text-sm text-[#C9A24D] flex items-center gap-1.5">
                            <Compass className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {cr.targetBookName} {cr.targetChapter}
                              {cr.targetVerse ? `:${cr.targetVerse}` : ''}
                            </span>
                          </span>
                          {onSelectPassage && (
                            <button
                              type="button"
                              onClick={() => {
                                setIsStudySheetOpen(false);
                                setSelectionRange(null);
                                onSelectPassage(cr.targetBookId, cr.targetChapter, cr.targetVerse);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-[#C9A24D]/15 hover:bg-[#C9A24D]/25 text-[#C9A24D] text-[11px] font-semibold flex items-center gap-1 transition cursor-pointer"
                            >
                              <span>Ler</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                        {cr.previewText && (
                          <p className="font-serif italic text-sm leading-relaxed text-[#E8E6E1]/85">
                            “{cr.previewText}”
                          </p>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-[#E8E6E1]/65 py-4 text-center">
                      Nenhuma referência cruzada mapeada diretamente para este versículo.
                    </p>
                  )}
                </div>
              )}

              {/* Aba 3: Minhas Anotações */}
              {studyTab === 'anotacoes' && (
                <div className="space-y-3 font-sans">
                  <textarea
                    value={inlineNoteDraft}
                    onChange={(e) => {
                      setInlineNoteDraft(e.target.value);
                      setNoteSavedFeedback(false);
                    }}
                    placeholder={`Escreva sua anotação pessoal sobre ${currentBook.name} ${selectionRange.chapterNumber}:${activeVerse.number}...`}
                    rows={4}
                    className="w-full p-3.5 rounded-xl bg-white/[0.05] border border-white/15 focus:border-[#C9A24D] focus:outline-none font-serif text-sm leading-relaxed text-[#E8E6E1] placeholder-[#E8E6E1]/40 resize-none"
                  />

                  <div className="flex items-center justify-between gap-2">
                    <div className="text-[11px] text-[#C9A24D] font-medium">
                      {noteSavedFeedback ? 'Anotação salva com sucesso' : ''}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (onSaveInlineNote) {
                          hapticSuccess();
                          onSaveInlineNote(
                            activeVerse.number,
                            inlineNoteDraft,
                            activeAnnotation?.color
                          );
                          setNoteSavedFeedback(true);
                          setTimeout(() => setNoteSavedFeedback(false), 2000);
                        } else if (onOpenVerseNote) {
                          hapticTap();
                          setIsStudySheetOpen(false);
                          onOpenVerseNote(
                            activeVerse,
                            selectionRange.bookId,
                            selectionRange.chapterNumber
                          );
                        }
                      }}
                      className="px-4 py-2 rounded-xl bg-[#C9A24D] hover:bg-[#D4B161] text-[#0B1426] text-xs font-bold flex items-center gap-1.5 transition cursor-pointer active:scale-95"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[2.2]" />
                      <span>Salvar anotação</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
