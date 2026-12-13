import React, { useState } from 'react';
import { VerseData, BibleVersion, UserAnnotation, HighlightColor } from '../types';
import { BIBLE_VERSIONS, VERSION_KEYS, resolveVerseText } from '../data/versions';
import { getPastorCommentary } from '../data/hernandesDiasLopesData';
import { getGenevaChapterCommentary, getGenevaVerseNote } from '../data/genevaStudyNotes';
import { getCrossReferences } from '../data/crossReferences';
import { shareOrDownloadVerseImage, VerseCardFormat } from '../utils/verseImageShare';
import { hapticSoft, hapticSuccess, hapticTap } from '../utils/haptics';
import {
  X,
  Copy,
  Check,
  Highlighter,
  Share2,
  Trash2,
  Download,
  BookOpen,
  Scroll,
  Columns,
  ZoomIn,
  ZoomOut,
  Compass,
  ArrowRight,
  Square,
  Smartphone,
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  verse: VerseData | null;
  selectedVerses?: VerseData[];
  bookName: string;
  bookId?: string;
  chapterNumber: number;
  currentVersion: BibleVersion;
  initialTab?: 'comparar' | 'anotar' | 'compartilhar' | 'comentario' | 'referencias';
  existingAnnotation?: UserAnnotation;
  onSaveAnnotation: (color?: HighlightColor, note?: string) => void;
  onRemoveAnnotation: () => void;
  onOpenFilamentTab?: (tab: 'estudo' | 'reflexao' | 'comparador') => void;
  onSelectPassage?: (bookId: string, chapter: number, verse?: number) => void;
}

function formatVerseNumbersRef(numbers: number[]): string {
  if (numbers.length === 0) return '';
  const sorted = [...new Set(numbers)].sort((a, b) => a - b);
  if (sorted.length === 1) return String(sorted[0]);
  const isContiguous = sorted.every((num, idx) => idx === 0 || num === sorted[idx - 1] + 1);
  if (isContiguous) return `${sorted[0]}-${sorted[sorted.length - 1]}`;
  return sorted.join(', ');
}

export const VerseActionModal: React.FC<Props> = ({
  isOpen,
  onClose,
  verse,
  selectedVerses,
  bookName,
  bookId = 'jo',
  chapterNumber,
  currentVersion,
  initialTab = 'compartilhar',
  existingAnnotation,
  onSaveAnnotation,
  onRemoveAnnotation,
  onSelectPassage,
}) => {
  const [copied, setCopied] = useState(false);
  const [copiedType, setCopiedType] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<HighlightColor | undefined>(
    existingAnnotation?.color
  );
  const [personalNote, setPersonalNote] = useState(existingAnnotation?.note || '');
  const [activeTab, setActiveTab] = useState<'comparar' | 'anotar' | 'compartilhar' | 'comentario' | 'referencias'>(
    initialTab
  );
  const [shareVersion, setShareVersion] = useState<BibleVersion>(currentVersion);
  const [shareFormat, setShareFormat] = useState<'square' | 'story'>('square');
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

  const [commentaryFontSize, setCommentaryFontSize] = useState<number>(() => {
    const saved = localStorage.getItem('filament_commentary_font_size');
    return saved ? Math.max(14, Math.min(32, Number(saved))) : 18;
  });

  const handleSetCommentaryFontSize = (size: number) => {
    setCommentaryFontSize(size);
    try {
      localStorage.setItem('filament_commentary_font_size', String(size));
    } catch {}
  };

  const handleIncreaseCommentaryFont = () => {
    setCommentaryFontSize((prev) => {
      const next = Math.min(prev + 2, 30);
      try {
        localStorage.setItem('filament_commentary_font_size', String(next));
      } catch {}
      return next;
    });
  };

  const handleDecreaseCommentaryFont = () => {
    setCommentaryFontSize((prev) => {
      const next = Math.max(prev - 2, 14);
      try {
        localStorage.setItem('filament_commentary_font_size', String(next));
      } catch {}
      return next;
    });
  };

  const pastorCommentary = getPastorCommentary(bookId, chapterNumber);
  const genevaChapter = getGenevaChapterCommentary(bookId, chapterNumber);
  const genevaVerseNote = verse ? getGenevaVerseNote(bookId, chapterNumber, verse.number) : null;

  React.useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setShareVersion(currentVersion);
      setSelectedColor(existingAnnotation?.color);
      setPersonalNote(existingAnnotation?.note || '');
    }
  }, [isOpen, initialTab, currentVersion, existingAnnotation]);

  if (!isOpen || !verse) return null;

  const versesList =
    selectedVerses && selectedVerses.length > 0
      ? [...selectedVerses].sort((a, b) => a.number - b.number)
      : [verse];

  const verseRef = `${bookName} ${chapterNumber}:${formatVerseNumbersRef(
    versesList.map((v) => v.number)
  )}`;

  const getJoinedVerseText = (version: BibleVersion) => {
    if (versesList.length === 1) {
      return resolveVerseText(versesList[0].text, version);
    }
    return versesList
      .map((v) => `${v.number} ${resolveVerseText(v.text, version)}`)
      .join(' ');
  };

  const verseText = getJoinedVerseText(shareVersion);

  const handleCopyText = (version: BibleVersion = shareVersion) => {
    const text = getJoinedVerseText(version);
    const formatted = `"${text}"\n\n— ${verseRef} (${version})`;
    navigator.clipboard.writeText(formatted);
    setCopied(true);
    setCopiedType('text');
    setTimeout(() => {
      setCopied(false);
      setCopiedType(null);
    }, 2200);
  };

  const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(
    `*${verseRef} (${shareVersion})*\n\n"${verseText}"`
  )}`;

  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    `"${verseText}" — ${verseRef} (${shareVersion})`
  )}`;

  const handleImageAction = async (forceDownload: boolean) => {
    hapticSoft();
    setIsGeneratingImage(true);
    try {
      const outcome = await shareOrDownloadVerseImage(
        {
          text: verseText,
          reference: verseRef,
          versionLabel: shareVersion,
          themeLabel: 'Bíblia de Estudo Maná',
          format: shareFormat as VerseCardFormat,
          variant: 'editorial',
        },
        forceDownload
      );
      hapticSuccess();
      setCopied(true);
      setCopiedType(outcome === 'shared' ? 'image-shared' : 'image-downloaded');
      setTimeout(() => {
        setCopied(false);
        setCopiedType(null);
      }, 2200);
    } catch (e) {
      console.error('Error generating verse card image:', e);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleSave = () => {
    onSaveAnnotation(selectedColor, personalNote.trim() ? personalNote : undefined);
    onClose();
  };

  const colors: Array<{
    id: HighlightColor;
    label: string;
    bg: string;
  }> = [
    { id: 'glass', label: 'Cartão Dourado', bg: 'bg-[#212B3E] border-l-[3px] border-l-[#E5BE53]' },
    { id: 'yellow', label: 'Camomila', bg: 'bg-[#E9DFBA]' },
    { id: 'green', label: 'Sálvia', bg: 'bg-[#C8DBCB]' },
    { id: 'blue', label: 'Ardósia', bg: 'bg-[#C9D7E6]' },
    { id: 'pink', label: 'Malva', bg: 'bg-[#E6CDD4]' },
    { id: 'orange', label: 'Areia', bg: 'bg-[#E8D2BD]' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 rounded-2xl w-full max-w-xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between bg-white dark:bg-stone-950">
          <div>
            <span className="font-serif font-bold text-base text-stone-900 dark:text-stone-100">
              {verseRef}
            </span>
            <span className="text-xs text-stone-500 dark:text-stone-400 ml-2 hidden sm:inline">
              · Estudo e Anotações
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => handleCopyText()}
              className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 transition cursor-pointer whitespace-nowrap"
              title="Copiar citação com referência"
            >
              {copied && copiedType === 'text' ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span className="font-semibold text-[11px]">Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span className="text-[11px]">Copiar</span>
                </>
              )}
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
              title="Fechar janela"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Action Tabs */}
        <div className="flex border-b border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950 overflow-x-auto scrollbar-none">
          {(
            [
              { id: 'anotar', label: 'Nota & Destaque', icon: Highlighter },
              { id: 'referencias', label: 'Referências', icon: Compass },
              { id: 'comentario', label: 'Exposição', icon: Scroll },
              { id: 'comparar', label: 'Traduções', icon: Columns },
              { id: 'compartilhar', label: 'Compartilhar', icon: Share2 },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-3 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-stone-900 dark:border-stone-100 text-stone-900 dark:text-stone-100'
                    : 'border-transparent text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Modal Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {activeTab === 'compartilhar' ? (
            <div className="space-y-4">
              {/* Seletor de Formato + Tradução */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-white dark:bg-stone-950 p-3 rounded-xl border border-stone-200 dark:border-stone-800">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      hapticTap();
                      setShareFormat('square');
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      shareFormat === 'square'
                        ? 'bg-[#0B1A3A] text-[#C9A24B] border border-[#C9A24B]/40'
                        : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'
                    }`}
                  >
                    <Square className="w-3.5 h-3.5" />
                    <span>Quadrado (1:1)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      hapticTap();
                      setShareFormat('story');
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      shareFormat === 'story'
                        ? 'bg-[#0B1A3A] text-[#C9A24B] border border-[#C9A24B]/40'
                        : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Stories (9:16)</span>
                  </button>
                </div>

                <div className="flex items-center gap-1 flex-wrap">
                  {VERSION_KEYS.map((vKey) => (
                    <button
                      key={vKey}
                      type="button"
                      onClick={() => setShareVersion(vKey)}
                      className={`px-2 py-1 rounded-md text-[11px] font-mono font-semibold transition cursor-pointer ${
                        shareVersion === vKey
                          ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                          : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'
                      }`}
                    >
                      {vKey}
                    </button>
                  ))}
                </div>
              </div>

              {/* Pré-visualização do Cartão Azul-Marinho Editorial */}
              <div className="flex justify-center py-1">
                <div
                  className={`relative w-full rounded-2xl overflow-hidden border border-[#C9A24B]/35 shadow-[0_16px_42px_rgba(6,11,26,0.42)] flex flex-col items-center justify-between text-center transition-all duration-300 ${
                    shareFormat === 'story'
                      ? 'max-w-[225px] aspect-[9/16] px-5 py-7'
                      : 'max-w-[320px] aspect-square px-6 py-6'
                  }`}
                  style={{
                    backgroundImage:
                      'radial-gradient(circle at 50% 44%, rgba(201, 162, 75, 0.08) 0%, transparent 62%), linear-gradient(180deg, #0B1A3A 0%, #060B1A 100%)',
                  }}
                >
                  {/* Moldura interna sutil */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-3 border border-[#C9A24B]/25 rounded-xl"
                  />

                  {/* Pequeno ornamento superior */}
                  <div aria-hidden="true" className="relative z-10 flex items-center justify-center gap-2 w-24 pt-1">
                    <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#C9A24B]/70" />
                    <span className="w-1.5 h-1.5 rotate-45 bg-[#C9A24B]" />
                    <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#C9A24B]/70" />
                  </div>

                  {/* Texto serifado off-white */}
                  <div className="relative z-10 my-auto py-2 overflow-hidden flex items-center justify-center">
                    <p
                      className={`font-serif text-[#EDE8DC] leading-relaxed ${
                        verseText.length > 260
                          ? 'text-[11px]'
                          : verseText.length > 160
                          ? 'text-xs'
                          : shareFormat === 'story'
                          ? 'text-sm'
                          : 'text-[13.5px]'
                      }`}
                    >
                      “{verseText}”
                    </p>
                  </div>

                  {/* Ornamento divisor + Referência em dourado */}
                  <div className="relative z-10 flex flex-col items-center gap-2 pb-1">
                    <div aria-hidden="true" className="flex items-center justify-center gap-2 w-16">
                      <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#C9A24B]/60" />
                      <span className="w-1 h-1 rotate-45 bg-[#C9A24B]" />
                      <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#C9A24B]/60" />
                    </div>
                    <div className="font-serif font-semibold text-xs text-[#C9A24B] tracking-wide">
                      {verseRef} · {shareVersion}
                    </div>
                    <div className="font-sans text-[9px] uppercase tracking-[0.2em] text-[#EDE8DC]/50">
                      Bíblia de Estudo Maná
                    </div>
                  </div>
                </div>
              </div>

              {/* Botões principais de Imagem: Baixar e Compartilhar */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleImageAction(true)}
                  disabled={isGeneratingImage}
                  className="flex items-center justify-center gap-2 p-3 rounded-xl bg-white hover:bg-stone-100 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-900 dark:text-stone-100 font-semibold text-xs transition border border-stone-200 dark:border-stone-700 disabled:opacity-50 cursor-pointer"
                >
                  {copied && copiedType === 'image-downloaded' ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span>Imagem Baixada</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Baixar Imagem</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleImageAction(false)}
                  disabled={isGeneratingImage}
                  className="flex items-center justify-center gap-2 p-3 rounded-xl bg-[#0B1A3A] hover:bg-[#102552] text-[#C9A24B] border border-[#C9A24B]/40 font-semibold text-xs transition disabled:opacity-50 cursor-pointer shadow-sm"
                >
                  {copied && copiedType === 'image-shared' ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Compartilhado</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4" />
                      <span>Compartilhar Imagem</span>
                    </>
                  )}
                </button>
              </div>

              {/* Opções complementares de texto */}
              <div className="grid grid-cols-2 gap-2.5 pt-1 border-t border-stone-200 dark:border-stone-800">
                <button
                  type="button"
                  onClick={() => handleCopyText(shareVersion)}
                  className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-white hover:bg-stone-100 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 font-medium text-xs transition border border-stone-200 dark:border-stone-700 cursor-pointer"
                >
                  {copied && copiedType === 'text' ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Texto Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar Texto</span>
                    </>
                  )}
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 dark:bg-stone-100 dark:hover:bg-white text-white dark:text-stone-900 font-medium text-xs transition"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Enviar no WhatsApp</span>
                </a>
              </div>

              <div className="text-center">
                <a
                  href={twitterUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 transition underline underline-offset-4"
                >
                  Compartilhar no X
                </a>
              </div>
            </div>
          ) : activeTab === 'comparar' ? (
            <div className="space-y-3">
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Compare a formulação deste versículo nas principais traduções:
              </p>

              {VERSION_KEYS.map((vKey) => {
                const info = BIBLE_VERSIONS[vKey];
                const isCurrent = vKey === currentVersion;
                return (
                  <div
                    key={vKey}
                    className={`p-3.5 rounded-xl border transition ${
                      isCurrent
                        ? 'bg-white dark:bg-stone-950 border-stone-400 dark:border-stone-600'
                        : 'bg-white/70 dark:bg-stone-950/50 border-stone-200 dark:border-stone-800'
                    }`}
                  >
                    <div className="text-xs text-stone-500 dark:text-stone-400 mb-1">
                      <strong className="font-mono text-stone-900 dark:text-stone-100">{vKey}</strong> · {info.fullName}
                    </div>
                    <p className="text-sm font-serif text-stone-800 dark:text-stone-200 leading-relaxed">
                      "{resolveVerseText(verse.text, vKey)}"
                    </p>
                  </div>
                );
              })}
            </div>
          ) : activeTab === 'comentario' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800">
                <span className="text-xs font-medium text-stone-600 dark:text-stone-300">
                  Fonte da exposição: <strong className="font-mono">{commentaryFontSize}px</strong>
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handleDecreaseCommentaryFont}
                    disabled={commentaryFontSize <= 14}
                    className="p-1.5 rounded-md bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200 disabled:opacity-30 cursor-pointer"
                    title="Diminuir fonte"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>

                  {[
                    { label: '16', size: 16 },
                    { label: '18', size: 18 },
                    { label: '22', size: 22 },
                  ].map((opt) => (
                    <button
                      key={opt.size}
                      type="button"
                      onClick={() => handleSetCommentaryFontSize(opt.size)}
                      className={`px-2 py-1 rounded-md text-xs font-mono transition cursor-pointer ${
                        commentaryFontSize === opt.size
                          ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 font-semibold'
                          : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={handleIncreaseCommentaryFont}
                    disabled={commentaryFontSize >= 30}
                    className="p-1.5 rounded-md bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200 disabled:opacity-30 cursor-pointer"
                    title="Aumentar fonte"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {currentVersion === 'GEN' && (
                <div className="p-5 rounded-xl bg-[#0B1426] text-[#E8E6E1] border border-[#C9A24D]/40 space-y-3">
                  <div className="pb-2.5 border-b border-white/10">
                    <div className="text-[11px] font-sans font-semibold uppercase tracking-wider text-[#C9A24D]">
                      Bíblia de Estudo de Genebra · {genevaChapter.theologicalFocus}
                    </div>
                    <h4
                      style={{ fontSize: `${Math.min(24, commentaryFontSize + 1)}px` }}
                      className="font-serif font-bold text-[#E8E6E1] mt-1 leading-snug"
                    >
                      {genevaVerseNote ? `${bookName} ${genevaVerseNote.verseRange} — ${genevaVerseNote.theme}` : `Argumento de ${bookName} ${chapterNumber}`}
                    </h4>
                  </div>

                  {genevaVerseNote && (
                    <p
                      style={{ fontSize: `${commentaryFontSize}px`, lineHeight: 1.7 }}
                      className="font-serif text-[#E8E6E1]/95 leading-relaxed"
                    >
                      {genevaVerseNote.commentary}
                    </p>
                  )}

                  <div className={genevaVerseNote ? 'pt-3 border-t border-white/10 space-y-1' : 'space-y-1'}>
                    <div className="text-[11px] font-sans font-semibold text-[#C9A24D]">
                      Argumento do Capítulo ({bookName} {chapterNumber})
                    </div>
                    <p
                      style={{ fontSize: `${Math.max(14, commentaryFontSize - 1)}px`, lineHeight: 1.65 }}
                      className="font-serif text-[#E8E6E1]/85"
                    >
                      {genevaChapter.argument}
                    </p>
                  </div>
                </div>
              )}

              <div className="p-5 rounded-xl bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 space-y-3">
                <div className="pb-3 border-b border-stone-200 dark:border-stone-800">
                  <div className="text-xs text-stone-500 dark:text-stone-400">
                    {pastorCommentary?.author || 'Rev. Hernandes Dias Lopes'} · {pastorCommentary?.versesRef || `${bookName} ${chapterNumber}`}
                  </div>
                  <h4
                    style={{ fontSize: `${Math.min(26, commentaryFontSize + 2)}px` }}
                    className="font-serif font-bold text-stone-900 dark:text-stone-100 mt-1 leading-snug"
                  >
                    {pastorCommentary?.title}
                  </h4>
                </div>

                <p
                  style={{ fontSize: `${commentaryFontSize}px`, lineHeight: 1.75 }}
                  className="font-serif text-stone-800 dark:text-stone-200 leading-relaxed"
                >
                  {pastorCommentary?.text}
                </p>
              </div>

              {currentVersion !== 'GEN' && (
                <div className="p-5 rounded-xl bg-white dark:bg-stone-950 border border-[#C9A24D]/35 space-y-2.5">
                  <div className="text-[11px] font-sans font-semibold uppercase tracking-wider text-[#8C6D37] dark:text-[#C9A24D]">
                    Comentário · Bíblia de Estudo de Genebra
                  </div>
                  {genevaVerseNote && (
                    <>
                      <h5 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100">
                        {genevaVerseNote.verseRange} — {genevaVerseNote.theme}
                      </h5>
                      <p
                        style={{ fontSize: `${Math.max(14, commentaryFontSize - 1)}px`, lineHeight: 1.7 }}
                        className="font-serif text-stone-800 dark:text-stone-200"
                      >
                        {genevaVerseNote.commentary}
                      </p>
                    </>
                  )}
                  <p
                    style={{ fontSize: `${Math.max(14, commentaryFontSize - 1)}px`, lineHeight: 1.65 }}
                    className="font-serif text-stone-700 dark:text-stone-300"
                  >
                    {genevaChapter.argument}
                  </p>
                </div>
              )}

              {pastorCommentary?.points && pastorCommentary.points.length > 0 && (
                <div className="p-5 rounded-xl bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 space-y-2.5">
                  <h6 className="font-semibold text-xs text-stone-500 dark:text-stone-400 uppercase tracking-wider">
                    Pontos da Exposição
                  </h6>
                  <ul
                    style={{ fontSize: `${Math.max(14, commentaryFontSize - 1)}px`, lineHeight: 1.7 }}
                    className="space-y-2 text-stone-800 dark:text-stone-200 font-serif"
                  >
                    {pastorCommentary.points.map((pt, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="text-stone-400 select-none">•</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {pastorCommentary?.practicalApplication && (
                <div className="p-4 rounded-xl bg-stone-100/70 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800 space-y-1.5">
                  <h6 className="font-semibold text-xs text-stone-500 dark:text-stone-400 uppercase tracking-wider">
                    Aplicação Prática
                  </h6>
                  <p
                    style={{ fontSize: `${Math.max(14, commentaryFontSize - 1)}px`, lineHeight: 1.7 }}
                    className="font-serif italic text-stone-700 dark:text-stone-300"
                  >
                    "{pastorCommentary.practicalApplication}"
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-stone-600 dark:text-stone-300 block mb-2">
                  Tom suave de marcação (opcional)
                </label>
                <div className="flex items-center gap-2.5 flex-wrap">
                  {colors.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setSelectedColor(c.id)}
                      className={`w-7 h-7 rounded-full ${c.bg} border border-stone-300 dark:border-stone-600 transition cursor-pointer ${
                        selectedColor === c.id
                          ? 'ring-2 ring-stone-900 dark:ring-stone-100 ring-offset-2 ring-offset-[#FAF9F6] dark:ring-offset-stone-900 scale-105'
                          : 'opacity-80 hover:opacity-100'
                      }`}
                      title={c.label}
                    />
                  ))}
                  {selectedColor && (
                    <button
                      onClick={() => setSelectedColor(undefined)}
                      className="px-2.5 py-1 rounded-md text-xs font-medium text-stone-600 dark:text-stone-300 hover:bg-stone-200/70 dark:hover:bg-stone-800 border border-stone-300 dark:border-stone-700 flex items-center gap-1 transition cursor-pointer ml-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Sem cor</span>
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-stone-700 dark:text-stone-300 flex items-center gap-1.5 mb-2">
                  <BookOpen className="w-3.5 h-3.5 text-stone-500" />
                  <span>Anotação Pessoal</span>
                </label>

                <div className="rounded-xl overflow-hidden border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950">
                  <textarea
                    value={personalNote}
                    onChange={(e) => setPersonalNote(e.target.value)}
                    placeholder="Escreva sua reflexão ou estudo sobre este versículo..."
                    rows={5}
                    className="w-full p-4 font-serif text-[15px] leading-relaxed text-stone-900 dark:text-stone-100 bg-transparent focus:outline-none placeholder-stone-400 resize-y min-h-[150px]"
                  />
                  <div className="bg-stone-50 dark:bg-stone-900 px-3.5 py-2 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between text-xs text-stone-500">
                    <span>Caderno de Estudo</span>
                    <span className="font-mono tabular-nums text-[11px]">
                      {personalNote.length} caracteres
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Referências Cruzadas Tab Content */}
          {activeTab === 'referencias' && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-stone-100/70 dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 flex items-center justify-between gap-2">
                <div className="text-xs text-stone-600 dark:text-stone-400">
                  Versículos paralelos e conexões bíblicas para <strong className="text-stone-900 dark:text-stone-100">{verseRef}</strong>
                </div>
                <Compass className="w-4 h-4 text-stone-400 shrink-0" />
              </div>

              {(() => {
                const crossRefs = getCrossReferences(bookId, chapterNumber, verse.number);
                if (crossRefs.length === 0) {
                  return (
                    <div className="p-8 text-center text-stone-500 text-xs">
                      Nenhuma referência cruzada direta mapeada para este versículo.
                    </div>
                  );
                }

                return (
                  <div className="space-y-2.5">
                    {crossRefs.map((ref, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-white dark:bg-stone-950/80 border border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700 transition"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
                          <div className="flex items-center gap-2">
                            <span className="font-serif font-bold text-sm text-stone-900 dark:text-stone-100">
                              {ref.targetBookName} {ref.targetChapter}{ref.targetVerse ? `:${ref.targetVerse}` : ''}
                            </span>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700">
                              {ref.relationType}
                            </span>
                          </div>

                          {onSelectPassage && (
                            <button
                              type="button"
                              onClick={() => {
                                onSelectPassage(ref.targetBookId, ref.targetChapter, ref.targetVerse);
                                onClose();
                              }}
                              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 hover:opacity-90 flex items-center gap-1 transition cursor-pointer"
                            >
                              <span>Abrir passagem</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                        </div>

                        {ref.previewText && (
                          <div className="font-serif italic text-xs text-stone-700 dark:text-stone-300 mb-1.5 leading-relaxed bg-[#FAF9F6] dark:bg-stone-900/60 p-2.5 rounded-lg border border-stone-200 dark:border-stone-800">
                            "{ref.previewText}"
                          </div>
                        )}

                        <div className="text-[11px] text-stone-500 dark:text-stone-400 leading-normal">
                          {ref.note}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-white dark:bg-stone-950 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between">
          <div>
            {existingAnnotation && (
              <button
                onClick={() => {
                  onRemoveAnnotation();
                  onClose();
                }}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center gap-1.5 transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remover marcação</span>
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg text-xs text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 cursor-pointer"
            >
              Fechar
            </button>
            {activeTab === 'anotar' && (
              <button
                onClick={handleSave}
                className="px-4 py-1.5 rounded-lg bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 font-semibold text-xs hover:opacity-90 transition cursor-pointer"
              >
                Salvar
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
