import React, { useState, useEffect } from 'react';
import {
  DailyVerse,
  getTodayVerse,
  getRandomVerse,
  VERSE_ILLUSTRATIONS,
  VERSE_ILLUSTRATION_LIST,
  VerseIllustrationId,
} from '../data/verseOfTheDay';
import { shareOrDownloadVerseImage } from '../utils/verseImageShare';
import { hapticTap, hapticSoft, hapticSuccess } from '../utils/haptics';
import {
  X,
  BookOpen,
  Copy,
  Check,
  Shuffle,
  Image as ImageIcon,
  Download,
  Loader2,
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSelectPassage: (bookId: string, chapter: number, verse?: number) => void;
  initialVerse?: DailyVerse;
}

export const VerseOfTheDayModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSelectPassage,
  initialVerse,
}) => {
  const [currentVerse, setCurrentVerse] = useState<DailyVerse>(() => initialVerse || getTodayVerse());
  const [selectedIllustId, setSelectedIllustId] = useState<VerseIllustrationId>(
    () => (initialVerse || getTodayVerse()).illustrationId
  );
  const [copied, setCopied] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [imageActionFeedback, setImageActionFeedback] = useState<'shared' | 'downloaded' | null>(null);

  useEffect(() => {
    if (isOpen && initialVerse) {
      setCurrentVerse(initialVerse);
      setSelectedIllustId(initialVerse.illustrationId);
    }
  }, [isOpen, initialVerse]);

  if (!isOpen) return null;

  const activeIllustration =
    VERSE_ILLUSTRATIONS[selectedIllustId] || VERSE_ILLUSTRATIONS['olive-dawn'];

  const todayStr = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  const formattedDate = todayStr.charAt(0).toUpperCase() + todayStr.slice(1);

  const handleCopy = () => {
    hapticTap();
    const textToCopy = `Versículo do Dia · ${currentVerse.reference}\n\n"${currentVerse.text}"\n\nReflexão:\n${currentVerse.reflection}\n\nOração:\n${currentVerse.prayer}`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleNextRandom = () => {
    hapticTap();
    const next = getRandomVerse(currentVerse.id);
    setCurrentVerse(next);
    setSelectedIllustId(next.illustrationId);
    setImageActionFeedback(null);
  };

  const handleGoToChapter = () => {
    hapticSoft();
    onSelectPassage(currentVerse.bookId, currentVerse.chapter, currentVerse.verse);
    onClose();
  };

  const handleShareImage = async (forceDownload = false) => {
    if (isGeneratingImage) return;
    hapticSoft();
    setIsGeneratingImage(true);
    setImageActionFeedback(null);
    try {
      const result = await shareOrDownloadVerseImage(
        {
          text: currentVerse.text,
          reference: currentVerse.reference,
          versionLabel: 'NVT',
          themeLabel: currentVerse.theme,
          imageUrl: activeIllustration.imageUrl,
        },
        forceDownload
      );
      hapticSuccess();
      setImageActionFeedback(result);
      setTimeout(() => setImageActionFeedback(null), 2800);
    } catch (err) {
      console.error('Erro ao compartilhar imagem do versículo:', err);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#FAF9F6] dark:bg-[#0D172B] border border-stone-200 dark:border-[rgba(201,162,77,0.28)] text-stone-900 dark:text-[#E8E6E1] rounded-3xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-stone-200 dark:border-white/10 flex items-center justify-between bg-white dark:bg-[#0B1426]">
          <div>
            <h3 className="font-serif font-bold text-lg text-stone-900 dark:text-[#F5F2EA] tracking-tight">
              Versículo do Dia
            </h3>
            <p className="text-xs text-stone-500 dark:text-[#E8E6E1]/65 mt-0.5">
              {formattedDate} · {currentVerse.theme}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              hapticTap();
              onClose();
            }}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-stone-500 hover:text-stone-900 dark:text-[#E8E6E1]/70 dark:hover:text-[#C9A24D] hover:bg-stone-100 dark:hover:bg-white/[0.06] transition cursor-pointer"
            title="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-5 sm:p-7 space-y-6">
          {/* Cartão Ilustrado de Pré-visualização (estilo cartão compartilhável) */}
          <div className="relative overflow-hidden rounded-2xl border border-[rgba(201,162,77,0.35)] shadow-xl min-h-[280px] sm:min-h-[320px] flex flex-col justify-between">
            <img
              src={activeIllustration.imageUrl}
              alt={activeIllustration.label}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#0B1426]/45 via-[#0B1426]/60 to-[#080F1D]/90"
            />
            {/* Moldura fina dourada interna */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-xl border border-[rgba(201,162,77,0.42)]"
            />

            <div className="relative z-10 p-6 sm:p-8 flex-1 flex flex-col justify-between text-center">
              <div className="text-[11px] font-sans font-semibold uppercase tracking-[0.2em] text-[#E8CB7D]">
                {currentVerse.theme}
              </div>

              <blockquote className="my-4 font-serif text-lg sm:text-2xl text-[#FAF8F2] leading-relaxed drop-shadow-md text-balance">
                “{currentVerse.text}”
              </blockquote>

              <div className="space-y-1">
                <div className="font-serif font-semibold text-[#C9A24D] text-sm sm:text-base">
                  — {currentVerse.reference}
                </div>
                <div className="text-[11px] font-serif text-white/65">
                  Bíblia de Estudo Maná
                </div>
              </div>
            </div>
          </div>

          {/* Seletor de Fundo Ilustrado */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-stone-500 dark:text-[#E8E6E1]/65">
              <span className="font-medium">Fundo ilustrado para o cartão</span>
              <span className="font-serif italic">{activeIllustration.label}</span>
            </div>
            <div className="grid grid-cols-4 gap-2.5">
              {VERSE_ILLUSTRATION_LIST.map((ill) => {
                const isSelected = ill.id === selectedIllustId;
                return (
                  <button
                    key={ill.id}
                    type="button"
                    onClick={() => {
                      hapticTap();
                      setSelectedIllustId(ill.id);
                    }}
                    className={`relative aspect-[4/3] rounded-xl overflow-hidden border transition-all duration-200 cursor-pointer active:scale-95 ${
                      isSelected
                        ? 'border-[#C9A24D] ring-2 ring-[#C9A24D]/40 scale-[1.02]'
                        : 'border-stone-300 dark:border-white/15 opacity-75 hover:opacity-100'
                    }`}
                    title={ill.label}
                  >
                    <img
                      src={ill.imageUrl}
                      alt={ill.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ações diretas de Imagem: Compartilhar como Imagem + Baixar PNG */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleShareImage(false)}
              disabled={isGeneratingImage}
              className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#C9A24D] hover:bg-[#D5B261] text-[#0B1426] font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer active:scale-[0.98] shadow-md disabled:opacity-60"
            >
              {isGeneratingImage ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Gerando cartão...</span>
                </>
              ) : imageActionFeedback === 'shared' ? (
                <>
                  <Check className="w-4 h-4 stroke-[2.2]" />
                  <span>Imagem pronta</span>
                </>
              ) : (
                <>
                  <ImageIcon className="w-4 h-4 stroke-[2]" />
                  <span>Compartilhar como Imagem</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleShareImage(true)}
              disabled={isGeneratingImage}
              className="min-h-[46px] px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.11] text-stone-800 dark:text-[#E8E6E1] border border-stone-200 dark:border-white/15 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer active:scale-[0.98] disabled:opacity-60"
            >
              {imageActionFeedback === 'downloaded' ? (
                <>
                  <Check className="w-4 h-4 text-emerald-500" />
                  <span>Imagem salva (PNG)</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Baixar Imagem (PNG)</span>
                </>
              )}
            </button>
          </div>

          {/* Reflexão & Oração */}
          <div className="space-y-1.5 pt-2 border-t border-stone-200 dark:border-white/10">
            <h4 className="text-xs font-semibold text-stone-500 dark:text-[#C9A24D] uppercase tracking-wider">
              Reflexão
            </h4>
            <p className="font-serif text-sm sm:text-base text-stone-800 dark:text-[#E8E6E1]/90 leading-relaxed">
              {currentVerse.reflection}
            </p>
          </div>

          <div className="p-4 sm:p-5 rounded-xl bg-white dark:bg-white/[0.03] border border-stone-200 dark:border-white/10 space-y-1.5">
            <h4 className="text-xs font-semibold text-stone-500 dark:text-[#C9A24D] uppercase tracking-wider">
              Oração Diária
            </h4>
            <p className="font-serif italic text-sm sm:text-base text-stone-700 dark:text-[#E8E6E1]/85 leading-relaxed">
              “{currentVerse.prayer}”
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-4 bg-white dark:bg-[#0B1426] border-t border-stone-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={handleNextRandom}
            className="flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-medium text-stone-700 hover:text-stone-900 dark:text-[#E8E6E1]/85 dark:hover:text-white bg-stone-100 hover:bg-stone-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] border border-stone-200 dark:border-white/10 transition cursor-pointer active:scale-95"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Outro Versículo</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-medium bg-stone-100 hover:bg-stone-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-stone-800 dark:text-[#E8E6E1] border border-stone-200 dark:border-white/10 transition cursor-pointer active:scale-95"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar Texto</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleGoToChapter}
              className="flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold bg-stone-900 hover:bg-stone-800 dark:bg-white/95 dark:hover:bg-white text-white dark:text-[#0B1426] transition cursor-pointer active:scale-95"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Ler Capítulo</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
