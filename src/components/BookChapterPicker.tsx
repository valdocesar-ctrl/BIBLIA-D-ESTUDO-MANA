import React, { useState, useEffect } from 'react';
import { BIBLE_BOOKS, CATEGORIES_AT, CATEGORIES_NT, normalizeSearch, getBookById } from '../data/books';
import { resolveVerseText } from '../data/versions';
import { getChapterHighlight, searchChapterHighlights } from '../data/chapterHighlights';
import { loadFullChapter, getLoadedChapter } from '../services/bibleService';
import { getBookTopics, getVerseTopic } from '../data/bibleTopics';
import { BibleBook, BibleVersion, VerseData } from '../types';
import { Search, X, ChevronRight, BookOpen, List, LayoutGrid, Loader2, ArrowLeft } from 'lucide-react';
import { hapticTap } from '../utils/haptics';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  currentBookId: string;
  currentChapter: number;
  currentVersion?: BibleVersion;
  onSelectPassage: (bookId: string, chapter: number, verse?: number) => void;
}

export const BookChapterPicker: React.FC<Props> = ({
  isOpen,
  onClose,
  currentBookId,
  currentChapter,
  currentVersion = 'NVT',
  onSelectPassage,
}) => {
  const currentBook = getBookById(currentBookId);
  const [testament, setTestament] = useState<'AT' | 'NT'>(currentBook.testament);
  const [selectedBook, setSelectedBook] = useState<BibleBook>(currentBook);
  const [selectedChapter, setSelectedChapter] = useState<number>(currentChapter);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('todos');
  const [chapterViewMode, setChapterViewMode] = useState<'highlights' | 'grid'>('grid');
  const [verseViewMode, setVerseViewMode] = useState<'list' | 'grid'>('list');
  const [sideVerses, setSideVerses] = useState<VerseData[]>([]);
  const [isLoadingVerses, setIsLoadingVerses] = useState(false);
  const [mobilePanel, setMobilePanel] = useState<'books' | 'chapters' | 'verses'>('books');

  useEffect(() => {
    if (isOpen) {
      const book = getBookById(currentBookId);
      setSelectedBook(book);
      setSelectedChapter(currentChapter);
      setTestament(book.testament);
      setCategoryFilter('todos');
      setSearchQuery('');
      setMobilePanel('books');
    }
  }, [isOpen, currentBookId, currentChapter]);

  // Carrega automaticamente os versículos do livro/capítulo selecionado para exibir na lateral
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    const cached = getLoadedChapter(selectedBook.id, selectedChapter);
    if (cached && cached.verses.length > 0) {
      setSideVerses(cached.verses);
      setIsLoadingVerses(false);
    } else {
      setIsLoadingVerses(true);
    }

    loadFullChapter(selectedBook.id, selectedChapter)
      .then((data) => {
        if (!cancelled) {
          setSideVerses(data.verses);
          setIsLoadingVerses(false);
        }
      })
      .catch(() => {
        if (!cancelled) setIsLoadingVerses(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, selectedBook.id, selectedChapter]);

  if (!isOpen) return null;

  const normQuery = normalizeSearch(searchQuery);

  const filteredBooks = BIBLE_BOOKS.filter((book) => {
    const matchesSearch =
      !normQuery ||
      normalizeSearch(book.name).includes(normQuery) ||
      normalizeSearch(book.abbrev).includes(normQuery) ||
      book.aliases?.some((a) => normalizeSearch(a).includes(normQuery));

    if (normQuery) {
      return matchesSearch;
    }

    const matchesTestament = book.testament === testament;
    const matchesCategory = categoryFilter === 'todos' || book.category === categoryFilter;
    return matchesTestament && matchesCategory;
  });

  const matchingHighlights = normQuery.length >= 2 ? searchChapterHighlights(normQuery, 20) : [];
  const categories = testament === 'AT' ? CATEGORIES_AT : CATEGORIES_NT;
  const bookTopics = getBookTopics(selectedBook.id);

  const quickPicks = [
    { bookId: 'gn', chapter: 1, label: 'Gênesis 1 · Criação' },
    { bookId: 'gn', chapter: 3, label: 'Gênesis 3 · Queda do Homem' },
    { bookId: 'ex', chapter: 20, label: 'Êxodo 20 · Dez Mandamentos' },
    { bookId: 'sl', chapter: 23, label: 'Salmos 23 · Bom Pastor' },
    { bookId: 'sl', chapter: 91, label: 'Salmos 91 · Proteção' },
    { bookId: 'is', chapter: 53, label: 'Isaías 53 · Servo Sofredor' },
    { bookId: 'mt', chapter: 5, label: 'Mateus 5 · Sermão do Monte' },
    { bookId: 'lc', chapter: 15, label: 'Lucas 15 · Filho Pródigo' },
    { bookId: 'jo', chapter: 1, label: 'João 1 · O Verbo' },
    { bookId: 'jo', chapter: 2, label: 'João 2 · Água em Vinho' },
    { bookId: 'rm', chapter: 8, label: 'Romanos 8 · Vida no Espírito' },
    { bookId: '1co', chapter: 13, label: '1 Coríntios 13 · O Amor' },
  ];

  const handleSelectBook = (book: BibleBook) => {
    hapticTap();
    setSelectedBook(book);
    setTestament(book.testament);
    setSelectedChapter(book.id === currentBookId ? currentChapter : 1);
    setMobilePanel('chapters');
    if (normQuery) setSearchQuery('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 md:p-5 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-[#FAF9F6] dark:bg-stone-900 border-0 sm:border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 rounded-none sm:rounded-2xl w-full h-full sm:h-auto max-w-6xl sm:max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-4 sm:px-5 py-3 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between bg-white dark:bg-stone-950">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-700 dark:text-teal-300 flex items-center justify-center border border-teal-500/20 shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <h3 className="font-serif font-bold text-base sm:text-lg text-stone-900 dark:text-stone-100 tracking-tight">
              Escolher Livro, Capítulo e Versículo
            </h3>
          </div>
          <button
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center p-2 rounded-lg text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
            title="Fechar navegador bíblico"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Testament Switch & Search Bar */}
        <div className="px-4 sm:px-5 py-2.5 border-b border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row gap-2 items-stretch sm:items-center justify-between bg-white/80 dark:bg-stone-900/60">
          <div className="flex rounded-lg bg-stone-200/70 dark:bg-stone-950 p-1 border border-stone-200 dark:border-stone-800 gap-1">
            <button
              onClick={() => {
                setTestament('AT');
                setCategoryFilter('todos');
                const firstAT = BIBLE_BOOKS.find((b) => b.testament === 'AT')!;
                handleSelectBook(firstAT);
              }}
              className={`flex-1 sm:flex-initial min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-md transition cursor-pointer whitespace-nowrap ${
                testament === 'AT'
                  ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              Antigo Testamento
            </button>
            <button
              onClick={() => {
                setTestament('NT');
                setCategoryFilter('todos');
                const firstNT = BIBLE_BOOKS.find((b) => b.testament === 'NT')!;
                handleSelectBook(firstNT);
              }}
              className={`flex-1 sm:flex-initial min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-md transition cursor-pointer whitespace-nowrap ${
                testament === 'NT'
                  ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              Novo Testamento
            </button>
          </div>

          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              placeholder="Buscar livro..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#FAF9F6] dark:bg-stone-950 text-stone-900 dark:text-stone-100 text-xs sm:text-sm pl-9 pr-8 py-2 rounded-lg border border-stone-200 dark:border-stone-800 focus:outline-none focus:border-teal-600 transition placeholder-stone-400"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
                title="Limpar busca"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Abas no celular: Livros | Capítulos | Versículos (tela inteira organizada) */}
        <div className="grid grid-cols-3 md:hidden border-b border-stone-200 dark:border-stone-800 bg-stone-100/80 dark:bg-stone-950 p-1.5 gap-1">
          <button
            type="button"
            onClick={() => setMobilePanel('books')}
            className={`min-h-[42px] rounded-lg text-xs font-semibold transition cursor-pointer ${
              mobilePanel === 'books'
                ? 'bg-white dark:bg-stone-800 text-teal-700 dark:text-teal-300 shadow-xs'
                : 'text-stone-600 dark:text-stone-400'
            }`}
          >
            Livros
          </button>
          <button
            type="button"
            onClick={() => setMobilePanel('chapters')}
            className={`min-h-[42px] rounded-lg text-xs font-semibold transition cursor-pointer truncate px-1 ${
              mobilePanel === 'chapters'
                ? 'bg-white dark:bg-stone-800 text-teal-700 dark:text-teal-300 shadow-xs'
                : 'text-stone-600 dark:text-stone-400'
            }`}
          >
            Capítulos ({selectedBook.abbrev})
          </button>
          <button
            type="button"
            onClick={() => setMobilePanel('verses')}
            className={`min-h-[42px] rounded-lg text-xs font-semibold transition cursor-pointer truncate px-1 ${
              mobilePanel === 'verses'
                ? 'bg-white dark:bg-stone-800 text-teal-700 dark:text-teal-300 shadow-xs'
                : 'text-stone-600 dark:text-stone-400'
            }`}
          >
            Versículos ({selectedChapter})
          </button>
        </div>

        {/* 3-Panel Body: Livros | Capítulos | Versículos na Lateral */}
        <div className="flex-1 min-h-0 overflow-hidden grid grid-cols-1 md:grid-cols-12 md:divide-x divide-stone-200 dark:divide-stone-800">
          {/* Coluna 1: Lista de Livros (3 cols) */}
          <div
            className={`${
              mobilePanel === 'books' ? 'block' : 'hidden md:block'
            } md:col-span-3 overflow-y-auto h-full p-3 sm:p-2.5 space-y-1 bg-stone-50/60 dark:bg-stone-900`}
          >
            <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 px-3 py-1 flex items-center justify-between">
              <span>1. Livros</span>
              <span className="font-mono tabular-nums">{filteredBooks.length}</span>
            </div>

            {filteredBooks.length === 0 ? (
              <p className="px-3 py-4 text-xs text-stone-500 dark:text-stone-400">
                {matchingHighlights.length > 0
                  ? 'Veja ao lado os capítulos encontrados.'
                  : 'Nenhum livro encontrado.'}
              </p>
            ) : (
              filteredBooks.map((book) => {
                const isSelected = selectedBook.id === book.id && !normQuery;
                return (
                  <button
                    key={book.id}
                    onClick={() => handleSelectBook(book)}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left transition cursor-pointer ${
                      isSelected
                        ? 'bg-teal-600 text-white font-semibold shadow-xs'
                        : 'text-stone-700 dark:text-stone-200 hover:bg-stone-200/60 dark:hover:bg-stone-800/70'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-8 text-center font-mono text-[10px] font-semibold shrink-0 ${
                          isSelected ? 'text-teal-100' : 'text-stone-500 dark:text-stone-400'
                        }`}
                      >
                        {book.abbrev}
                      </span>
                      <span className="truncate text-xs sm:text-sm">{book.name}</span>
                    </div>
                    <div
                      className={`flex items-center gap-1 text-[11px] shrink-0 ${
                        isSelected ? 'text-teal-100' : 'text-stone-400'
                      }`}
                    >
                      <span className="font-mono tabular-nums">{book.chaptersCount}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Coluna 2: Capítulos (4 cols) */}
          <div
            className={`${
              mobilePanel === 'chapters' ? 'flex' : 'hidden md:flex'
            } md:col-span-4 overflow-y-auto h-full p-4 flex-col bg-white dark:bg-stone-950/70`}
          >
            {normQuery.length >= 2 && matchingHighlights.length > 0 ? (
              <div className="space-y-3">
                <div className="pb-2 border-b border-stone-200 dark:border-stone-800">
                  <div className="text-[11px] uppercase tracking-wider font-semibold text-stone-500 dark:text-stone-400">
                    Destaques encontrados ({matchingHighlights.length})
                  </div>
                  <h4 className="font-serif font-bold text-lg text-stone-900 dark:text-stone-100 mt-0.5">
                    "{searchQuery}"
                  </h4>
                </div>
                <div className="space-y-2">
                  {matchingHighlights.map((match) => (
                    <button
                      key={`${match.bookId}-${match.chapter}`}
                      onClick={() => {
                        const b = getBookById(match.bookId);
                        setSelectedBook(b);
                        setSelectedChapter(match.chapter);
                      }}
                      className="w-full p-3 rounded-xl bg-[#FAF9F6] dark:bg-stone-900 hover:bg-stone-100 dark:hover:bg-stone-800 border border-stone-200 dark:border-stone-800 text-left flex items-center justify-between gap-2 transition cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="font-serif font-bold text-xs sm:text-sm text-stone-900 dark:text-stone-100">
                          {match.bookName} {match.chapter}
                        </div>
                        <p className="text-xs text-stone-600 dark:text-stone-300 mt-0.5 line-clamp-2">
                          {match.highlight}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div className="mb-3 pb-2.5 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase tracking-wider font-semibold text-stone-500 dark:text-stone-400">
                      2. Capítulos · {selectedBook.chaptersCount}
                    </div>
                    <h4 className="font-serif font-bold text-lg text-stone-900 dark:text-stone-100 truncate">
                      {selectedBook.name}
                    </h4>
                  </div>

                  <div className="flex items-center p-0.5 rounded-lg bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shrink-0">
                    <button
                      type="button"
                      onClick={() => setChapterViewMode('highlights')}
                      className={`p-1.5 rounded-md text-xs transition cursor-pointer ${
                        chapterViewMode === 'highlights'
                          ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-2xs'
                          : 'text-stone-500 hover:text-stone-900 dark:hover:text-stone-200'
                      }`}
                      title="Ver temas dos capítulos"
                    >
                      <List className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setChapterViewMode('grid')}
                      className={`p-1.5 rounded-md text-xs transition cursor-pointer ${
                        chapterViewMode === 'grid'
                          ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-2xs'
                          : 'text-stone-500 hover:text-stone-900 dark:hover:text-stone-200'
                      }`}
                      title="Ver apenas números"
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {chapterViewMode === 'highlights' ? (
                  <div className="space-y-1.5">
                    {Array.from({ length: selectedBook.chaptersCount }, (_, i) => i + 1).map(
                      (chNum) => {
                        const isSelectedChap = selectedChapter === chNum;
                        const highlight = getChapterHighlight(selectedBook.id, chNum);

                        return (
                          <button
                            key={chNum}
                            onClick={() => setSelectedChapter(chNum)}
                            className={`w-full p-2.5 rounded-xl flex items-start gap-2.5 text-left transition cursor-pointer border ${
                              isSelectedChap
                                ? 'bg-teal-600/10 border-teal-600 text-stone-900 dark:text-white ring-1 ring-teal-600/40'
                                : 'bg-[#FAF9F6] dark:bg-stone-900/90 text-stone-900 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 border-stone-200 dark:border-stone-800'
                            }`}
                          >
                            <span
                              className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono tabular-nums text-xs font-bold shrink-0 ${
                                isSelectedChap
                                  ? 'bg-teal-600 text-white'
                                  : 'bg-stone-200/80 dark:bg-stone-800 text-stone-700 dark:text-stone-200'
                              }`}
                            >
                              {chNum}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
                                Capítulo {chNum}
                              </div>
                              <p className="text-xs font-serif leading-snug text-stone-800 dark:text-stone-200 line-clamp-2">
                                {highlight}
                              </p>
                            </div>
                          </button>
                        );
                      }
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-5 gap-2.5 sm:gap-1.5">
                    {Array.from({ length: selectedBook.chaptersCount }, (_, i) => i + 1).map(
                      (chNum) => {
                        const isSelectedChap = selectedChapter === chNum;
                        return (
                          <button
                            key={chNum}
                            onClick={() => {
                              hapticTap();
                              setSelectedChapter(chNum);
                              setMobilePanel('verses');
                            }}
                            className={`h-12 sm:h-10 rounded-xl sm:rounded-lg flex items-center justify-center font-mono tabular-nums font-semibold text-base sm:text-sm transition cursor-pointer ${
                              isSelectedChap
                                ? 'bg-teal-600 text-white font-bold shadow-xs'
                                : 'bg-[#FAF9F6] dark:bg-stone-900 text-stone-800 dark:text-stone-200 hover:bg-stone-200/70 dark:hover:bg-stone-800 border border-stone-200 dark:border-stone-800'
                            }`}
                          >
                            {chNum}
                          </button>
                        );
                      }
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Coluna 3 (Lateral): Versículos do Capítulo Selecionado (5 cols) */}
          <div
            className={`${
              mobilePanel === 'verses' ? 'flex' : 'hidden md:flex'
            } md:col-span-5 overflow-y-auto h-full p-4 flex-col bg-[#FAF9F6]/60 dark:bg-stone-900/40`}
          >
            <div className="mb-3 pb-2.5 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-wider font-semibold text-teal-700 dark:text-teal-400">
                  Versículos · {sideVerses.length || '...'}
                </div>
                <h4 className="font-serif font-bold text-base sm:text-lg text-stone-900 dark:text-stone-100 truncate">
                  {selectedBook.name} {selectedChapter}
                </h4>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <div className="flex items-center p-0.5 rounded-lg bg-stone-200/70 dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                  <button
                    type="button"
                    onClick={() => setVerseViewMode('list')}
                    className={`p-1.5 rounded-md text-xs transition cursor-pointer ${
                      verseViewMode === 'list'
                        ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-2xs'
                        : 'text-stone-500 hover:text-stone-900 dark:hover:text-stone-200'
                    }`}
                    title="Ver versículos com texto"
                  >
                    <List className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setVerseViewMode('grid')}
                    className={`p-1.5 rounded-md text-xs transition cursor-pointer ${
                      verseViewMode === 'grid'
                        ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-2xs'
                        : 'text-stone-500 hover:text-stone-900 dark:hover:text-stone-200'
                    }`}
                    title="Ver grade de números"
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onSelectPassage(selectedBook.id, selectedChapter);
                    onClose();
                  }}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition cursor-pointer whitespace-nowrap shadow-xs"
                >
                  Ler cap.
                </button>
              </div>
            </div>

            {isLoadingVerses && sideVerses.length === 0 ? (
              <div className="flex-1 flex items-center justify-center py-10 text-xs text-stone-500 gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-teal-600" />
                <span>Carregando versículos...</span>
              </div>
            ) : verseViewMode === 'grid' ? (
              <div className="grid grid-cols-5 sm:grid-cols-6 gap-1.5">
                {sideVerses.map((v) => (
                  <button
                    key={v.number}
                    onClick={() => {
                      onSelectPassage(selectedBook.id, selectedChapter, v.number);
                      onClose();
                    }}
                    className="h-10 rounded-lg bg-white dark:bg-stone-900 hover:bg-teal-600 hover:text-white border border-stone-200 dark:border-stone-800 font-mono tabular-nums text-xs sm:text-sm font-semibold transition cursor-pointer"
                    title={`Ir para ${selectedBook.name} ${selectedChapter}:${v.number}`}
                  >
                    {v.number}
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-1.5">
                {sideVerses.map((v) => {
                  const text = resolveVerseText(v.text, currentVersion);
                  const topic = getVerseTopic(selectedBook.id, selectedChapter, v.number);
                  return (
                    <React.Fragment key={v.number}>
                      {topic && (
                        <div className="pt-2 pb-0.5 px-1 font-serif font-bold italic text-xs text-amber-800 dark:text-amber-300">
                          {topic}
                        </div>
                      )}
                      <button
                        onClick={() => {
                          onSelectPassage(selectedBook.id, selectedChapter, v.number);
                          onClose();
                        }}
                        className="w-full p-2.5 rounded-xl bg-white dark:bg-stone-900 hover:bg-teal-50 dark:hover:bg-teal-950/40 border border-stone-200 dark:border-stone-800 hover:border-teal-500/40 text-left flex items-start gap-2.5 transition cursor-pointer group"
                      >
                        <span className="font-mono tabular-nums text-xs font-bold text-teal-700 dark:text-teal-400 w-6 shrink-0 text-right pt-0.5">
                          {v.number}
                        </span>
                        <span className="text-xs font-serif leading-relaxed text-stone-800 dark:text-stone-200 line-clamp-2 group-hover:text-stone-950 dark:group-hover:text-white">
                          {text}
                        </span>
                      </button>
                    </React.Fragment>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
