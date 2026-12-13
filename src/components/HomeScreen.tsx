import React, { useState } from 'react';
import {
  BookOpen,
  Share2,
  Bookmark,
  CalendarCheck,
  Flame,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  Sliders,
  Search,
  Sparkles,
  HeartHandshake,
  Check,
  Image as ImageIcon,
  Loader2,
  CalendarClock,
} from 'lucide-react';
import { ReaderSettings, ReadingPlan, ReadingPlanProgress, Bookmark as BookmarkType, UserAnnotation } from '../types';
import { BIBLE_BOOKS } from '../data/books';
import { BIBLE_VERSIONS } from '../data/versions';
import { getChapterHighlight } from '../data/chapterHighlights';
import {
  getTodayVerse,
  DAILY_VERSES,
  VERSE_ILLUSTRATIONS,
  DailyVerse,
} from '../data/verseOfTheDay';
import { shareOrDownloadVerseImage } from '../utils/verseImageShare';
import { hapticTap, hapticSoft, hapticChapter, hapticSuccess } from '../utils/haptics';
import coverImageUrl from '../assets/images/capa_biblia_titulo_aceso_1795287508574.jpg';

interface Props {
  currentBookId: string;
  currentChapter: number;
  settings: ReaderSettings;
  activePlan: ReadingPlan;
  activePlanProgress?: ReadingPlanProgress;
  bookmarks: Record<string, BookmarkType>;
  annotations: Record<string, UserAnnotation>;
  activePrayersCount: number;
  onContinueReading: () => void;
  onOpenBookPicker: () => void;
  onOpenSearch: () => void;
  onOpenReadingPlan: () => void;
  onOpenBookmarks: () => void;
  onOpenPrayerJournal: () => void;
  onOpenSettings: () => void;
  onSelectPassage: (bookId: string, chapter: number, verse?: number) => void;
  onToggleVerseBookmark: (bookId: string, chapter: number, verseNumber: number) => void;
  onShareVerse?: (verseText: string, reference: string) => void;
  onOpenCoverModal?: () => void;
  onOpenVerseOfTheDay?: (verse?: DailyVerse) => void;
  onOpenChronologicalPlan?: () => void;
  chronologicalCurrentDay?: number;
  chronologicalPercent?: number;
}

export const HomeScreen: React.FC<Props> = ({
  currentBookId,
  currentChapter,
  settings,
  activePlan,
  activePlanProgress,
  bookmarks,
  activePrayersCount,
  onContinueReading,
  onOpenBookPicker,
  onOpenSearch,
  onOpenReadingPlan,
  onOpenBookmarks,
  onOpenPrayerJournal,
  onOpenSettings,
  onSelectPassage,
  onToggleVerseBookmark,
  onShareVerse,
  onOpenCoverModal,
  onOpenVerseOfTheDay,
  onOpenChronologicalPlan,
  chronologicalCurrentDay = 1,
  chronologicalPercent = 0,
}) => {
  const [verseIndex, setVerseIndex] = useState<number>(() => {
    const today = getTodayVerse();
    const idx = DAILY_VERSES.findIndex((v) => v.id === today.id);
    return idx >= 0 ? idx : 0;
  });
  const [copiedDailyVerse, setCopiedDailyVerse] = useState(false);
  const [isGeneratingVerseImg, setIsGeneratingVerseImg] = useState(false);
  const [verseImgFeedback, setVerseImgFeedback] = useState<'shared' | 'downloaded' | null>(null);

  const todayVerse = DAILY_VERSES[verseIndex] || getTodayVerse();
  const activeIllustration =
    VERSE_ILLUSTRATIONS[todayVerse.illustrationId] || VERSE_ILLUSTRATIONS['olive-dawn'];

  const currentBook = BIBLE_BOOKS.find((b) => b.id === currentBookId) || BIBLE_BOOKS[0];
  const chapterHighlight = getChapterHighlight(currentBookId, currentChapter);

  // Tema
  const isPreto = settings.theme === 'preto' || settings.theme === 'escuro';
  const isGrafite = settings.theme === 'grafite' || settings.theme === 'dark';
  const isAzul = settings.theme === 'azul';
  const isMarrom = settings.theme === 'marrom';
  const isDark = isPreto || isGrafite || isAzul || isMarrom;
  const isSepia = settings.theme === 'sepia' || settings.theme === 'palha';

  // Verificar se o versículo exibido está favoritado
  const todayVerseKey = `verse-${todayVerse.bookId}-${todayVerse.chapter}-${todayVerse.verse}`;
  const isTodayVerseFavorited = !!bookmarks[todayVerseKey];

  // Cálculo de streak e progresso do plano
  const streakDays = activePlanProgress?.streakDays || 1;
  const completedCount = activePlanProgress?.completedSegmentIds.length || 0;
  const planPercent = activePlan.durationDays > 0 ? Math.round((completedCount / activePlan.durationDays) * 100) : 0;

  // Formatar data em português
  const todayFormatted = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  const capitalizeFirstLetter = (str: string) => str.charAt(0).toUpperCase() + str.slice(1);

  const handleCycleVerse = (dir: -1 | 1) => {
    hapticTap();
    setVerseImgFeedback(null);
    setVerseIndex((prev) => (prev + dir + DAILY_VERSES.length) % DAILY_VERSES.length);
  };

  // Compartilhar Versículo do Dia como imagem ilustrada
  const handleShareDailyVerseAsImage = async () => {
    if (isGeneratingVerseImg) return;
    hapticSoft();
    setIsGeneratingVerseImg(true);
    setVerseImgFeedback(null);
    try {
      const result = await shareOrDownloadVerseImage({
        text: todayVerse.text,
        reference: todayVerse.reference,
        versionLabel: settings.primaryVersion,
        themeLabel: todayVerse.theme,
        imageUrl: activeIllustration.imageUrl,
      });
      hapticSuccess();
      setVerseImgFeedback(result);
      setTimeout(() => setVerseImgFeedback(null), 2600);
    } catch (err) {
      console.error('Erro ao compartilhar imagem do versículo:', err);
    } finally {
      setIsGeneratingVerseImg(false);
    }
  };

  // Compartilhar texto rápido
  const handleShareDailyVerseText = () => {
    hapticTap();
    const shareText = `"${todayVerse.text}"\n— ${todayVerse.reference} (${settings.primaryVersion})\nCompartilhado via Maná - Bíblia`;
    if (onShareVerse) {
      onShareVerse(todayVerse.text, `${todayVerse.reference} (${settings.primaryVersion})`);
    } else if (navigator.share) {
      navigator.share({
        title: `Versículo do Dia: ${todayVerse.reference}`,
        text: shareText,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(shareText);
      setCopiedDailyVerse(true);
      setTimeout(() => setCopiedDailyVerse(false), 2000);
    }
  };

  const handleToggleFavoriteDailyVerse = () => {
    hapticChapter();
    onToggleVerseBookmark(todayVerse.bookId, todayVerse.chapter, todayVerse.verse);
  };

  // Cores de superfície
  const cardBg = isPreto
    ? 'bg-[#0B1A3A]/70 border-[rgba(201,162,75,0.20)] text-[#EDE8DC]'
    : isGrafite
    ? 'bg-[#1A202D]/85 border-[#30363D] text-[#EDE8DC]'
    : isAzul
    ? 'bg-[#0B1A3A]/75 border-[rgba(201,162,75,0.20)] text-[#EDE8DC]'
    : isMarrom
    ? 'bg-[#2A1D15] border-[#4A3425] text-[#EDE8DC]'
    : isSepia
    ? 'bg-[#F4EBDB] border-[#DECDB3] text-[#362A1C]'
    : 'bg-white border-[#E8ECEF] text-[#1E293B] shadow-[0_2px_12px_rgba(0,0,0,0.04)]';

  const secondaryCardBg = isPreto
    ? 'bg-[#060B1A]/75 border-[rgba(201,162,75,0.18)] text-[#EDE8DC]'
    : isGrafite
    ? 'bg-[#141821] border-[#2D333B] text-[#EDE8DC]'
    : isAzul
    ? 'bg-[#060B1A]/70 border-[rgba(201,162,75,0.18)] text-[#EDE8DC]'
    : isMarrom
    ? 'bg-[#33231A] border-[#543A2B] text-[#EDE8DC]'
    : isSepia
    ? 'bg-[#ECE1CE] border-[#D4C3A6]'
    : 'bg-[#F8FAFC] border-[#E2E8F0]';

  const accentTealBg = 'bg-[#0F766E] hover:bg-[#0D6861] text-white';

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-6 sm:space-y-8 animate-in fade-in duration-300 pb-24 sm:pb-10">
      {/* Top Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-wider font-semibold opacity-60">
            {capitalizeFirstLetter(todayFormatted)}
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-bold tracking-tight mt-0.5">
            Bíblia de Estudo Maná
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {onOpenCoverModal && (
            <button
              type="button"
              onClick={() => {
                hapticTap();
                onOpenCoverModal();
              }}
              className={`min-h-[40px] px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer flex items-center gap-1.5 active:scale-95 ${
                isDark
                  ? 'border-[#C9A24D]/45 bg-[#C9A24D]/12 text-[#E8CB7D] hover:bg-[#C9A24D]/20'
                  : 'border-[#C9A24D]/50 bg-[#C9A24D]/10 text-[#7A5B21] hover:bg-[#C9A24D]/18'
              }`}
              title="Ver Capa Oficial da Bíblia"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Capa</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              hapticTap();
              onOpenSettings();
            }}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-mono font-bold border transition cursor-pointer flex items-center gap-1.5 active:scale-95 ${
              isDark ? 'border-white/15 bg-white/5 hover:bg-white/10' : 'border-stone-200 bg-white hover:bg-stone-50'
            }`}
            title="Tradução atual"
          >
            <span>{settings.primaryVersion}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              hapticTap();
              onOpenSearch();
            }}
            className={`w-10 h-10 rounded-full flex items-center justify-center border transition cursor-pointer active:scale-95 ${
              isDark ? 'border-white/15 bg-white/5 hover:bg-white/10' : 'border-stone-200 bg-white hover:bg-stone-50'
            }`}
            title="Buscar na Bíblia"
          >
            <Search className="w-4 h-4 opacity-75" />
          </button>
        </div>
      </div>

      {/* 1. Cartão Grande com Versículos do Dia Ilustrados & Compartilhar como Imagem */}
      <section
        aria-label="Versículo do Dia"
        className="relative overflow-hidden rounded-3xl shadow-xl transition-all duration-300 border border-[rgba(201,162,77,0.28)] group min-h-[370px] sm:min-h-[400px] flex flex-col justify-between"
      >
        {/* Fundo ilustrado dinâmico */}
        <div className="absolute inset-0 z-0">
          <img
            src={activeIllustration.imageUrl}
            alt={activeIllustration.label}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080F1D]/92 via-[#0B1426]/58 to-[#0B1426]/38" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-2xl border border-[rgba(201,162,77,0.28)]"
          />
        </div>

        {/* Topo do Cartão: Kicker + Navegação entre Versículos + Ações */}
        <div className="relative z-10 p-5 sm:p-7 flex items-center justify-between gap-2 text-white/95">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[11px] sm:text-xs font-sans uppercase tracking-[0.2em] font-semibold text-[#E8CB7D] truncate">
              Versículo do Dia · {todayVerse.theme}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Anterior / Próximo versículo ilustrado */}
            <button
              type="button"
              onClick={() => handleCycleVerse(-1)}
              className="w-9 h-9 rounded-full bg-black/35 hover:bg-black/55 backdrop-blur-md text-white flex items-center justify-center transition cursor-pointer border border-white/20 active:scale-90"
              title="Versículo anterior"
              aria-label="Versículo anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleCycleVerse(1)}
              className="w-9 h-9 rounded-full bg-black/35 hover:bg-black/55 backdrop-blur-md text-white flex items-center justify-center transition cursor-pointer border border-white/20 active:scale-90"
              title="Próximo versículo"
              aria-label="Próximo versículo"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Favoritar */}
            <button
              type="button"
              onClick={handleToggleFavoriteDailyVerse}
              className="w-9 h-9 rounded-full bg-black/35 hover:bg-black/55 backdrop-blur-md text-white flex items-center justify-center transition cursor-pointer border border-white/20 active:scale-90"
              title={isTodayVerseFavorited ? 'Remover dos favoritos' : 'Guardar nos favoritos'}
            >
              <Heart
                className={`w-4 h-4 transition-colors ${
                  isTodayVerseFavorited ? 'fill-[#C9A24D] text-[#C9A24D]' : 'text-white'
                }`}
              />
            </button>

            {/* Compartilhar texto */}
            <button
              type="button"
              onClick={handleShareDailyVerseText}
              className="w-9 h-9 rounded-full bg-black/35 hover:bg-black/55 backdrop-blur-md text-white flex items-center justify-center transition cursor-pointer border border-white/20 active:scale-90"
              title="Compartilhar texto"
            >
              {copiedDailyVerse ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Centro: Texto Bíblico em Serifa Refinada & Referência */}
        <div
          onClick={() => {
            if (onOpenVerseOfTheDay) {
              hapticTap();
              onOpenVerseOfTheDay(todayVerse);
            }
          }}
          className={`relative z-10 px-6 sm:px-8 py-2 text-white ${onOpenVerseOfTheDay ? 'cursor-pointer' : ''}`}
        >
          <blockquote className="font-serif text-lg sm:text-2xl font-normal leading-relaxed tracking-wide drop-shadow-md text-balance">
            “{todayVerse.text}”
          </blockquote>

          <div className="mt-4 flex items-center gap-2 text-xs sm:text-sm text-[#E8CB7D] font-medium tracking-wide">
            <span className="font-semibold">— {todayVerse.reference}</span>
            <span aria-hidden="true">·</span>
            <span className="opacity-85">{BIBLE_VERSIONS[settings.primaryVersion]?.name || settings.primaryVersion}</span>
          </div>
        </div>

        {/* Rodapé do Cartão: Botão Compartilhar como Imagem + Ler Capítulo */}
        <div className="relative z-10 p-5 sm:p-7 pt-3 flex flex-wrap items-center justify-between gap-2.5 border-t border-white/15">
          <button
            type="button"
            onClick={handleShareDailyVerseAsImage}
            disabled={isGeneratingVerseImg}
            className="flex-1 sm:flex-initial min-h-[44px] px-4 py-2.5 rounded-full bg-[#C9A24D] hover:bg-[#D5B261] text-[#0B1426] font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-md active:scale-95 disabled:opacity-65 whitespace-nowrap"
          >
            {isGeneratingVerseImg ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Gerando...</span>
              </>
            ) : verseImgFeedback ? (
              <>
                <Check className="w-4 h-4 stroke-[2.2]" />
                <span>{verseImgFeedback === 'shared' ? 'Pronto para enviar' : 'Imagem salva'}</span>
              </>
            ) : (
              <>
                <ImageIcon className="w-4 h-4 stroke-[2]" />
                <span>Compartilhar Imagem</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              hapticSoft();
              onSelectPassage(todayVerse.bookId, todayVerse.chapter, todayVerse.verse);
            }}
            className="flex-1 sm:flex-initial min-h-[44px] px-4 py-2.5 rounded-full bg-white/95 hover:bg-white text-stone-950 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-md hover:shadow-lg active:scale-95 whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4 text-[#0F766E]" />
            <span>Ler Capítulo</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* 2. Botão / Cartão "Continuar a Leitura de Onde Parou" (Logo abaixo do Versículo) */}
      <section
        aria-label="Continuar Leitura"
        className={`p-5 sm:p-6 rounded-3xl border transition-all duration-200 ${cardBg}`}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0 border border-teal-500/20">
              <BookOpen className="w-6 h-6 stroke-[2]" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] uppercase tracking-wider font-bold opacity-60">
                  Continuar Lendo
                </span>
                <span aria-hidden="true" className="opacity-40">·</span>
                <span className="text-xs font-mono font-medium opacity-75">
                  {settings.primaryVersion}
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-serif font-bold tracking-tight mt-0.5">
                {currentBook.name} {currentChapter}
              </h3>
              {chapterHighlight && (
                <p className="text-xs italic opacity-70 line-clamp-1 mt-0.5">
                  "{chapterHighlight}"
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
            {onOpenChronologicalPlan && (
              <button
                type="button"
                onClick={() => {
                  hapticTap();
                  onOpenChronologicalPlan();
                }}
                className="px-5 py-3 rounded-full bg-[#0B1426] hover:bg-[#121C33] text-[#E8CB7D] border border-[#C9A24D]/55 hover:border-[#C9A24D] font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-[0_6px_18px_rgba(11,20,38,0.28)] active:scale-95 whitespace-nowrap"
              >
                <CalendarClock className="w-4 h-4 text-[#C9A24D]" />
                <span>Cronológica</span>
                <span className="text-[11px] font-mono opacity-85">
                  Dia {chronologicalCurrentDay} · {chronologicalPercent}%
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                hapticSoft();
                onContinueReading();
              }}
              className={`w-full sm:w-auto px-6 py-3 rounded-full font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-md active:scale-95 ${accentTealBg}`}
            >
              <span>Continuar a leitura</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 2.5. Apresentação da Capa Oficial: Bíblia de Estudo Maná */}
      <section
        aria-label="Capa da Bíblia de Estudo Maná"
        onClick={() => {
          hapticTap();
          onOpenCoverModal?.();
        }}
        className={`p-5 sm:p-6 rounded-3xl border transition-all duration-300 cursor-pointer hover:border-amber-500/50 group relative overflow-hidden ${cardBg}`}
      >
        <div className="flex flex-col sm:flex-row items-center gap-5 sm:gap-6">
          {/* Capa em Miniatura limpa */}
          <div className="w-28 sm:w-32 aspect-[3/4] shrink-0 rounded-xl overflow-hidden shadow-xl border border-amber-400/25 bg-[#1B090E]">
            <img
              src={coverImageUrl}
              alt="Capa vinho da Bíblia de Estudo Maná"
              loading="eager"
              decoding="sync"
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.src = '/capa-biblia-mana.jpg';
              }}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex-1 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2 mb-1.5">
              <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-amber-700 dark:text-amber-400">
                Edição Oficial de Estudo
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl font-serif font-bold tracking-tight mb-1 group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors">
              Bíblia de Estudo Maná
            </h3>

            <p className="text-xs opacity-80 line-clamp-2 max-w-xl leading-relaxed mb-3">
              Capa clássica em couro nobre vinho. Reúne 8 traduções, notas da Bíblia de Genebra, dicionário bíblico, leitura cronológica em 365 dias e uso 100% offline.
            </p>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1 text-xs">
              <span className="font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Ver Apresentação da Edição</span>
              </span>
              <span className="opacity-65 tabular-nums">· 66 livros · Sem anúncios</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Grid de Seções YouVersion: Plano Ativo e Momento de Oração */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {/* Cartão de Plano de Leitura */}
        <div
          onClick={onOpenReadingPlan}
          className={`p-5 rounded-3xl border transition cursor-pointer hover:border-teal-500/40 group flex flex-col justify-between ${cardBg}`}
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider opacity-60">
                <CalendarCheck className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <span>Plano de Leitura</span>
              </div>

              {/* Streak Counter */}
              <div
                className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-300 text-xs font-bold"
                title={`${streakDays} dias de leitura diária`}
              >
                <Flame className="w-3.5 h-3.5 fill-current text-amber-500" />
                <span>{streakDays} dias</span>
              </div>
            </div>

            <h4 className="font-serif font-bold text-base sm:text-lg mb-1 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
              {activePlan.title}
            </h4>
            <p className="text-xs opacity-70 line-clamp-2 mb-4">
              {activePlan.description}
            </p>
          </div>

          <div>
            {/* Barra de Progresso Fina */}
            <div className="flex items-center justify-between text-xs mb-1.5 opacity-80">
              <span>{completedCount} de {activePlan.durationDays} dias concluídos</span>
              <span className="font-mono font-bold">{planPercent}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
              <div
                className="h-full bg-teal-600 dark:bg-teal-400 rounded-full transition-all duration-500"
                style={{ width: `${planPercent}%` }}
              />
            </div>

            <div className="mt-4 flex items-center justify-between text-xs font-semibold text-teal-600 dark:text-teal-400 pt-1">
              <span>Continuar plano hoje</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>

        {/* Cartão de Momento de Oração / Diário Espiritual */}
        <div
          onClick={onOpenPrayerJournal}
          className={`p-5 rounded-3xl border transition cursor-pointer hover:border-teal-500/40 group flex flex-col justify-between ${cardBg}`}
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider opacity-60">
                <HeartHandshake className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <span>Momento de Oração</span>
              </div>

              {activePrayersCount > 0 && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-500/15 text-teal-700 dark:text-teal-300 font-bold">
                  {activePrayersCount} pedidos ativos
                </span>
              )}
            </div>

            <h4 className="font-serif font-bold text-base sm:text-lg mb-1 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
              Diário com Deus
            </h4>
            <p className="text-xs opacity-75 italic line-clamp-3 mb-4 leading-relaxed">
              "{todayVerse.prayer}"
            </p>
          </div>

          <div className="flex items-center justify-between text-xs font-semibold text-teal-600 dark:text-teal-400 pt-1 border-t border-current/10">
            <span>Abrir diário de orações</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>

      {/* 4. Acesso Rápido a Navegação Bíblica & Favoritos */}
      <div className="pt-2">
        <div className="flex items-center justify-between mb-3 px-1">
          <h3 className="text-sm font-bold uppercase tracking-wider opacity-75">
            Acesso Rápido
          </h3>
          <button
            onClick={onOpenBookmarks}
            className="text-xs font-medium text-teal-600 dark:text-teal-400 hover:underline"
          >
            Ver todos os salvos
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            onClick={onOpenBookPicker}
            className={`p-3.5 rounded-2xl border text-left transition hover:scale-[1.02] cursor-pointer ${secondaryCardBg}`}
          >
            <BookOpen className="w-5 h-5 text-teal-600 dark:text-teal-400 mb-2" />
            <div className="font-bold text-xs sm:text-sm">Livros da Bíblia</div>
            <div className="text-[11px] opacity-60 mt-0.5">66 livros canônicos</div>
          </button>

          <button
            onClick={onOpenSearch}
            className={`p-3.5 rounded-2xl border text-left transition hover:scale-[1.02] cursor-pointer ${secondaryCardBg}`}
          >
            <Search className="w-5 h-5 text-teal-600 dark:text-teal-400 mb-2" />
            <div className="font-bold text-xs sm:text-sm">Buscar Palavra</div>
            <div className="text-[11px] opacity-60 mt-0.5">Versículos e temas</div>
          </button>

          <button
            onClick={onOpenBookmarks}
            className={`p-3.5 rounded-2xl border text-left transition hover:scale-[1.02] cursor-pointer ${secondaryCardBg}`}
          >
            <Bookmark className="w-5 h-5 text-teal-600 dark:text-teal-400 mb-2" />
            <div className="font-bold text-xs sm:text-sm">Favoritos & Notas</div>
            <div className="text-[11px] opacity-60 mt-0.5">
              {Object.keys(bookmarks).length} passagens salvas
            </div>
          </button>

          <button
            onClick={onOpenSettings}
            className={`p-3.5 rounded-2xl border text-left transition hover:scale-[1.02] cursor-pointer ${secondaryCardBg}`}
          >
            <Sliders className="w-5 h-5 text-teal-600 dark:text-teal-400 mb-2" />
            <div className="font-bold text-xs sm:text-sm">Personalizar</div>
            <div className="text-[11px] opacity-60 mt-0.5">Fontes, cores e temas</div>
          </button>
        </div>
      </div>
    </div>
  );
};
