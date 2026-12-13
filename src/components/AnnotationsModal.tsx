import React, { useState } from 'react';
import { UserAnnotation, Bookmark as BookmarkType } from '../types';
import { BIBLE_BOOKS } from '../data/books';
import {
  Bookmark,
  BookmarkCheck,
  Trash2,
  X,
  BookOpen,
  Layers,
  Download,
  FileText,
  Printer,
  FileCode,
  Check,
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  annotations: Record<string, UserAnnotation>;
  bookmarks: Record<string, BookmarkType>;
  currentBookId: string;
  currentChapter: number;
  onSelectPassage: (bookId: string, chapter: number, verse?: number) => void;
  onRemoveAnnotation: (key: string) => void;
  onToggleChapterBookmark: (bookId: string, chapter: number) => void;
  onRemoveBookmark: (id: string) => void;
}

export const AnnotationsModal: React.FC<Props> = ({
  isOpen,
  onClose,
  annotations,
  bookmarks,
  currentBookId,
  currentChapter,
  onSelectPassage,
  onRemoveAnnotation,
  onToggleChapterBookmark,
  onRemoveBookmark,
}) => {
  const [activeTab, setActiveTab] = useState<'bookmarks' | 'annotations'>('bookmarks');
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const [exportedStatus, setExportedStatus] = useState<string | null>(null);

  if (!isOpen) return null;

  const annotationList = Object.entries(annotations);
  const bookmarkList = Object.values(bookmarks).sort((a, b) => b.timestamp - a.timestamp);

  const currentChapterBookmarkKey = `ch-${currentBookId}-${currentChapter}`;
  const isCurrentChapterBookmarked = !!bookmarks[currentChapterBookmarkKey];

  const currentBook = BIBLE_BOOKS.find((b) => b.id === currentBookId);

  const getColorBg = (color?: string) => {
    switch (color) {
      case 'yellow':
        return 'bg-[#D9C78E]';
      case 'green':
        return 'bg-[#9DB8A2]';
      case 'blue':
        return 'bg-[#9CB4CA]';
      case 'pink':
        return 'bg-[#CFA5B0]';
      case 'orange':
        return 'bg-[#D4B08C]';
      case 'glass':
        return 'bg-[#212B3E] border-l-2 border-l-[#E5BE53]';
      default:
        return 'bg-stone-400';
    }
  };

  const formatDate = (ts: number) => {
    try {
      return new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(ts));
    } catch {
      return '';
    }
  };

  // Exportar anotações em formato Word (.doc nativo HTML compatível com Word e Google Docs)
  const handleExportWord = () => {
    const today = new Date().toLocaleDateString('pt-BR');
    let contentHtml = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>Minhas Anotações Bíblicas — O Verbo</title>
        <style>
          body { font-family: 'Calibri', 'Georgia', serif; font-size: 11pt; color: #22262B; line-height: 1.6; margin: 40px; }
          h1 { color: #8A5B29; font-size: 22pt; margin-bottom: 4px; font-family: 'Georgia', serif; }
          .subtitle { color: #666; font-size: 10pt; margin-bottom: 24px; border-bottom: 2px solid #E5DFD3; padding-bottom: 8px; }
          .item-card { margin-bottom: 20px; padding: 14px 18px; border-left: 4px solid #8A5B29; background-color: #FAF8F5; border-radius: 4px; }
          .ref-title { font-size: 13pt; font-weight: bold; color: #1F242B; margin-bottom: 4px; }
          .meta-info { font-size: 9pt; color: #7A7265; margin-bottom: 8px; }
          .user-note { font-size: 11pt; color: #2B2F36; font-style: italic; background: #FFFFFF; padding: 10px; border: 1px solid #EBE4D8; border-radius: 4px; }
          .badge { display: inline-block; padding: 2px 8px; font-size: 8pt; font-weight: bold; text-transform: uppercase; border-radius: 3px; background: #EAE3D4; color: #524738; }
        </style>
      </head>
      <body>
        <h1>Anotações & Estudos Bíblicos</h1>
        <div class="subtitle">Exportado via O Verbo Bíblia de Leitura em ${today} · Estilo James Nota</div>
    `;

    if (annotationList.length === 0) {
      contentHtml += `<p>Nenhuma anotação de versículo registrada até o momento.</p>`;
    } else {
      annotationList.forEach(([, item]) => {
        const book = BIBLE_BOOKS.find((b) => b.id === item.bookId);
        contentHtml += `
          <div class="item-card">
            <div class="ref-title">${book?.name || item.bookId} ${item.chapter}:${item.verse}</div>
            <div class="meta-info">
              <span class="badge">${book?.category || 'Bíblia Sagrada'}</span>
              · Destaque cor: ${item.color || 'padrão'} · Registrado em ${formatDate(item.createdAt)}
            </div>
            ${item.note ? `<div class="user-note">"${item.note.replace(/\n/g, '<br/>')}"</div>` : ''}
          </div>
        `;
      });
    }

    if (bookmarkList.length > 0) {
      contentHtml += `<h2 style="font-size: 16pt; color: #8A5B29; margin-top: 32px; border-bottom: 1px solid #E5DFD3; padding-bottom: 6px;">Capítulos e Marcos de Leitura Guardados</h2>`;
      bookmarkList.forEach((bm) => {
        const book = BIBLE_BOOKS.find((b) => b.id === bm.bookId);
        contentHtml += `
          <p style="margin: 8px 0;">
            <strong>${book?.name || bm.bookId} ${bm.chapter}${bm.verse ? `:${bm.verse}` : ''}</strong>
            ${bm.label ? ` — <em>${bm.label}</em>` : ''}
            <span style="font-size: 9pt; color: #777;">(Salvo em ${formatDate(bm.timestamp)})</span>
          </p>
        `;
      });
    }

    contentHtml += `
        <div style="margin-top: 40px; font-size: 9pt; color: #999; text-align: center; border-top: 1px solid #EEE; padding-top: 12px;">
          Documento gerado por O Verbo — Bíblia de Leitura e Estudo Confortável
        </div>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff', contentHtml], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Anotacoes_Biblicas_JamesNota_${today.replace(/\//g, '-')}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setExportedStatus('Word');
    setTimeout(() => setExportedStatus(null), 2500);
    setIsExportMenuOpen(false);
  };

  // Exportar para PDF / Impressão formatada
  const handleExportPDF = () => {
    setIsExportMenuOpen(false);
    window.print();
  };

  // Exportar em Texto simples (.txt)
  const handleExportTxt = () => {
    const today = new Date().toLocaleDateString('pt-BR');
    let text = `====================================================\n`;
    text += `MINHAS ANOTAÇÕES BÍBLICAS — O VERBO (JAMES NOTA)\n`;
    text += `Exportado em: ${today}\n`;
    text += `====================================================\n\n`;

    text += `--- ANOTAÇÕES E VERSÍCULOS DESTACADOS (${annotationList.length}) ---\n\n`;
    annotationList.forEach(([, item], idx) => {
      const book = BIBLE_BOOKS.find((b) => b.id === item.bookId);
      text += `[${idx + 1}] ${book?.name || item.bookId} ${item.chapter}:${item.verse}\n`;
      text += `Data: ${formatDate(item.createdAt)}\n`;
      if (item.note) {
        text += `Anotação:\n${item.note}\n`;
      }
      text += `----------------------------------------------------\n\n`;
    });

    if (bookmarkList.length > 0) {
      text += `--- CAPÍTULOS MARCADOS (${bookmarkList.length}) ---\n\n`;
      bookmarkList.forEach((bm) => {
        const book = BIBLE_BOOKS.find((b) => b.id === bm.bookId);
        text += `• ${book?.name || bm.bookId} ${bm.chapter}${bm.verse ? `:${bm.verse}` : ''}`;
        if (bm.label) text += ` — "${bm.label}"`;
        text += ` (Salvo em ${formatDate(bm.timestamp)})\n`;
      });
      text += `\n`;
    }

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Anotacoes_Biblicas_${today.replace(/\//g, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setExportedStatus('TXT');
    setTimeout(() => setExportedStatus(null), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 rounded-2xl w-full max-w-xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between bg-white dark:bg-stone-950">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-700 dark:text-stone-200 border border-stone-200 dark:border-stone-700">
              <Bookmark className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-base sm:text-lg text-stone-900 dark:text-stone-100">
                Marcadores & Anotações
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Capítulos salvos e versículos anotados
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {/* Exportar Anotações (Word, PDF, TXT) - Estilo James Nota */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
                className="px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer border border-stone-200 dark:border-stone-700"
                title="Exportar anotações em Word ou PDF (James Nota)"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Exportar</span>
                {exportedStatus && (
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold ml-1 flex items-center gap-0.5">
                    <Check className="w-3 h-3" /> {exportedStatus}
                  </span>
                )}
              </button>

              {isExportMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-56 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xl p-1.5 z-50 text-xs animate-in fade-in">
                  <div className="px-2.5 py-1.5 text-[10px] font-bold text-stone-400 uppercase tracking-wider border-b border-stone-100 dark:border-stone-800 mb-1">
                    Exportar (Estilo James Nota)
                  </div>
                  <button
                    onClick={handleExportWord}
                    className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center gap-2.5 transition cursor-pointer text-stone-800 dark:text-stone-200"
                  >
                    <FileText className="w-4 h-4 text-blue-600" />
                    <div>
                      <div className="font-semibold text-xs leading-none">Microsoft Word (.doc)</div>
                      <div className="text-[10px] text-stone-400 mt-0.5">Editável com formatação e cores</div>
                    </div>
                  </button>
                  <button
                    onClick={handleExportPDF}
                    className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center gap-2.5 transition cursor-pointer text-stone-800 dark:text-stone-200"
                  >
                    <Printer className="w-4 h-4 text-amber-600" />
                    <div>
                      <div className="font-semibold text-xs leading-none">Imprimir / Salvar PDF</div>
                      <div className="text-[10px] text-stone-400 mt-0.5">Layout de impressão limpo</div>
                    </div>
                  </button>
                  <button
                    onClick={handleExportTxt}
                    className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center gap-2.5 transition cursor-pointer text-stone-800 dark:text-stone-200"
                  >
                    <FileCode className="w-4 h-4 text-emerald-600" />
                    <div>
                      <div className="font-semibold text-xs leading-none">Arquivo Texto (.txt)</div>
                      <div className="text-[10px] text-stone-400 mt-0.5">Texto puro sem formatação</div>
                    </div>
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-lg text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Chapter Action Banner */}
        <div className="px-5 py-3 bg-stone-100/70 dark:bg-stone-950/80 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between gap-3">
          <div className="text-xs">
            <span className="font-serif font-bold text-sm text-stone-900 dark:text-stone-100 block">
              {currentBook?.name} {currentChapter}
            </span>
            <span className="text-[11px] text-stone-500 dark:text-stone-400">
              Capítulo atual
            </span>
          </div>
          <button
            onClick={() => onToggleChapterBookmark(currentBookId, currentChapter)}
            className={`px-3.5 py-1.5 rounded-lg font-semibold text-xs flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
              isCurrentChapterBookmarked
                ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                : 'bg-white dark:bg-stone-800 text-stone-800 dark:text-stone-200 border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-700'
            }`}
          >
            {isCurrentChapterBookmarked ? (
              <>
                <BookmarkCheck className="w-3.5 h-3.5" />
                <span>Capítulo Salvo</span>
              </>
            ) : (
              <>
                <Bookmark className="w-3.5 h-3.5" />
                <span>Salvar Capítulo</span>
              </>
            )}
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950">
          <button
            onClick={() => setActiveTab('bookmarks')}
            className={`flex-1 py-3 text-xs font-semibold flex items-center justify-center gap-2 border-b-2 transition cursor-pointer ${
              activeTab === 'bookmarks'
                ? 'border-stone-900 dark:border-stone-100 text-stone-900 dark:text-stone-100'
                : 'border-transparent text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Capítulos Salvos ({bookmarkList.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('annotations')}
            className={`flex-1 py-3 text-xs font-semibold flex items-center justify-center gap-2 border-b-2 transition cursor-pointer ${
              activeTab === 'annotations'
                ? 'border-stone-900 dark:border-stone-100 text-stone-900 dark:text-stone-100'
                : 'border-transparent text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Notas & Destaques ({annotationList.length})</span>
          </button>
        </div>

        {/* Tab Contents */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {activeTab === 'bookmarks' ? (
            bookmarkList.length === 0 ? (
              <div className="text-center py-12 text-stone-500 space-y-2">
                <Bookmark className="w-9 h-9 text-stone-400 dark:text-stone-600 mx-auto stroke-1" />
                <p className="text-xs font-medium text-stone-600 dark:text-stone-400">
                  Nenhum capítulo salvo ainda.
                </p>
                <p className="text-[11px] text-stone-500 max-w-sm mx-auto">
                  Use "Salvar Capítulo" para guardar capítulos de referência rápida.
                </p>
              </div>
            ) : (
              bookmarkList.map((bm) => {
                const book = BIBLE_BOOKS.find((b) => b.id === bm.bookId);
                const isCurrent = bm.bookId === currentBookId && bm.chapter === currentChapter;
                return (
                  <div
                    key={bm.id}
                    className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 text-xs transition ${
                      isCurrent
                        ? 'bg-white dark:bg-stone-950 border-stone-400 dark:border-stone-600'
                        : 'bg-white dark:bg-stone-950/70 border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700'
                    }`}
                  >
                    <div
                      className="flex-1 cursor-pointer"
                      onClick={() => {
                        onSelectPassage(bm.bookId, bm.chapter, bm.verse);
                        onClose();
                      }}
                    >
                      <div className="font-serif font-bold text-sm text-stone-900 dark:text-stone-100">
                        {book?.name || bm.bookId} {bm.chapter}
                        {bm.verse ? `:${bm.verse}` : ''}
                      </div>
                      <div className="text-[11px] text-stone-500 mt-0.5">
                        {book?.category} · Salvo em {formatDate(bm.timestamp)}
                        {isCurrent ? ' · Lendo agora' : ''}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          onSelectPassage(bm.bookId, bm.chapter, bm.verse);
                          onClose();
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-medium transition cursor-pointer"
                      >
                        Abrir
                      </button>
                      <button
                        onClick={() => onRemoveBookmark(bm.id)}
                        className="p-1.5 rounded-lg text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
                        title="Remover marcador"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )
          ) : annotationList.length === 0 ? (
            <div className="text-center py-12 text-stone-500 space-y-2">
              <Layers className="w-9 h-9 text-stone-400 dark:text-stone-600 mx-auto stroke-1" />
              <p className="text-xs font-medium text-stone-600 dark:text-stone-400">
                Nenhum versículo destacado ou anotado.
              </p>
              <p className="text-[11px] text-stone-500 max-w-sm mx-auto">
                Toque em qualquer versículo durante a leitura para sublinhar ou escrever notas pessoais.
              </p>
            </div>
          ) : (
            annotationList.map(([key, item]) => {
              const book = BIBLE_BOOKS.find((b) => b.id === item.bookId);
              return (
                <div
                  key={key}
                  className="p-3.5 rounded-xl bg-white dark:bg-stone-950/70 border border-stone-200 dark:border-stone-800 flex items-start justify-between gap-3 text-xs transition"
                >
                  <div
                    className="flex-1 cursor-pointer"
                    onClick={() => {
                      onSelectPassage(item.bookId, item.chapter, item.verse);
                      onClose();
                    }}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`w-2.5 h-2.5 rounded-full ${getColorBg(item.color)}`} />
                      <span className="font-serif font-bold text-stone-900 dark:text-stone-100 text-sm">
                        {book?.name || item.bookId} {item.chapter}:{item.verse}
                      </span>
                    </div>

                    {item.note && (
                      <div className="bg-[#FAF9F6] dark:bg-stone-900 text-stone-800 dark:text-stone-200 mt-2 p-3 rounded-lg border border-stone-200 dark:border-stone-800 font-serif text-xs leading-relaxed">
                        "{item.note}"
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => onRemoveAnnotation(key)}
                    className="p-1.5 rounded-lg text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
                    title="Excluir destaque"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
