import React, { useState, useEffect, useMemo } from 'react';
import { BIBLE_BOOKS, normalizeSearch } from '../data/books';
import { resolveVerseText } from '../data/versions';
import { CURATED_CHAPTERS } from '../data/biblePassages';
import { getChapterHighlight, searchChapterHighlights } from '../data/chapterHighlights';
import { FILAMENT_STUDY_NOTES, FILAMENT_PEOPLE } from '../data/filamentData';
import { fetchBookData } from '../services/bibleService';
import { smartMatchScore, matchVerseText } from '../utils/smartSearch';
import { Search, X, ArrowRight, Sparkles, Loader2 } from 'lucide-react';
import { BibleVersion } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  currentVersion: BibleVersion;
  onSelectPassage: (bookId: string, chapter: number, verse?: number) => void;
}

interface VerseMatch {
  bookId: string;
  chapterNumber: number;
  verseNumber: number;
  bookName: string;
  text: string;
  score: number;
  isApproximate: boolean;
}

export const SearchModal: React.FC<Props> = ({
  isOpen,
  onClose,
  currentVersion,
  onSelectPassage,
}) => {
  const [query, setQuery] = useState('');
  const [fullBibleVerses, setFullBibleVerses] = useState<VerseMatch[]>([]);
  const [isSearchingBible, setIsSearchingBible] = useState(false);

  const trimmed = query.trim();
  const norm = normalizeSearch(trimmed);

  // Referência direta com suporte a aproximação fonética no nome do livro (ex: "matheus 5:3", "ezekiel 37")
  const parsedRef = useMemo(() => {
    if (!norm) return null;
    const match = norm.match(/^(\d?\s*[a-z]+(?:\s+[a-z]+)?)\s+(\d+)(?:[:,\s]+(\d+))?$/);
    if (!match) return null;
    const bookQueryRaw = match[1].trim();
    const bookQueryCompact = bookQueryRaw.replace(/\s+/g, '');
    const chapter = parseInt(match[2], 10);
    const verse = match[3] ? parseInt(match[3], 10) : undefined;

    // 1. Tentativa exata primeiro
    let foundBook = BIBLE_BOOKS.find(
      (b) =>
        b.id.toLowerCase() === bookQueryCompact ||
        normalizeSearch(b.name).replace(/\s+/g, '') === bookQueryCompact ||
        normalizeSearch(b.abbrev).replace(/\s+/g, '') === bookQueryCompact ||
        b.aliases?.some((a) => normalizeSearch(a).replace(/\s+/g, '') === bookQueryCompact)
    );
    let isApproximate = false;

    // 2. Fallback inteligente (fonético / aproximação)
    if (!foundBook && bookQueryCompact.length >= 3) {
      let bestScore = 0;
      for (const b of BIBLE_BOOKS) {
        const res = smartMatchScore(bookQueryRaw, b.name, [b.abbrev, ...(b.aliases || [])]);
        if (res.score >= 65 && res.score > bestScore) {
          bestScore = res.score;
          foundBook = b;
          isApproximate = res.isApproximate;
        }
      }
    }

    if (foundBook && chapter >= 1 && chapter <= foundBook.chaptersCount) {
      return { book: foundBook, chapter, verse, isApproximate };
    }
    return null;
  }, [norm]);

  // Busca inteligente de livros (exata + fonética + aproximação)
  const matchingBooks = useMemo(() => {
    if (!norm) return [];
    return BIBLE_BOOKS.map((b) => {
      const res = smartMatchScore(trimmed, b.name, [b.abbrev, ...(b.aliases || [])]);
      return { book: b, score: res.score, isApproximate: res.isApproximate };
    })
      .filter((item) => item.score >= 60)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);
  }, [norm, trimmed]);

  const matchingChapterHighlights = useMemo(
    () => (norm.length >= 2 ? searchChapterHighlights(norm, 10) : []),
    [norm]
  );

  // Busca síncrona imediata nos capítulos em destaque
  const curatedVerses = useMemo<VerseMatch[]>(() => {
    if (norm.length < 2) return [];
    const results: VerseMatch[] = [];
    Object.values(CURATED_CHAPTERS).forEach((ch) => {
      const book = BIBLE_BOOKS.find((b) => b.id === ch.bookId);
      ch.verses.forEach((v) => {
        const text = resolveVerseText(v.text, currentVersion);
        if (!text) return;
        const m = matchVerseText(trimmed, text);
        if (m.score >= 65) {
          results.push({
            bookId: ch.bookId,
            chapterNumber: ch.chapterNumber,
            verseNumber: v.number,
            bookName: book?.name || ch.bookId,
            text,
            score: m.score,
            isApproximate: m.isApproximate,
          });
        }
      });
    });
    return results.sort((a, b) => b.score - a.score).slice(0, 20);
  }, [norm, trimmed, currentVersion]);

  // Busca assíncrona em todos os 66 livros por palavra ou aproximação fonética
  useEffect(() => {
    if (!isOpen || norm.length < 3 || parsedRef) {
      setFullBibleVerses([]);
      setIsSearchingBible(false);
      return;
    }

    let cancelled = false;
    setIsSearchingBible(true);

    const timer = setTimeout(async () => {
      const collected: VerseMatch[] = [];
      const seen = new Set<string>();

      for (const b of BIBLE_BOOKS) {
        if (cancelled) return;
        const bookData = await fetchBookData(b.id);
        if (!bookData || cancelled) continue;

        for (const ch of bookData.chapters) {
          for (const v of ch.verses) {
            const text = resolveVerseText(v.text, currentVersion);
            if (!text) continue;
            const m = matchVerseText(trimmed, text);
            if (m.score >= 68) {
              const key = `${b.id}-${ch.chapterNumber}-${v.number}`;
              if (!seen.has(key)) {
                seen.add(key);
                collected.push({
                  bookId: b.id,
                  chapterNumber: ch.chapterNumber,
                  verseNumber: v.number,
                  bookName: b.name,
                  text,
                  score: m.score,
                  isApproximate: m.isApproximate,
                });
              }
            }
          }
          if (collected.length >= 60) break;
        }
        if (collected.length >= 60) break;
      }

      if (!cancelled) {
        collected.sort((a, b) => b.score - a.score);
        setFullBibleVerses(collected.slice(0, 30));
        setIsSearchingBible(false);
      }
    }, 260);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isOpen, norm, trimmed, currentVersion, parsedRef]);

  const matchingVerses = useMemo(() => {
    if (fullBibleVerses.length > 0) return fullBibleVerses;
    return curatedVerses;
  }, [fullBibleVerses, curatedVerses]);

  // Notas de estudo com busca inteligente
  const matchingNotes = useMemo(() => {
    if (norm.length < 2) return [];
    return FILAMENT_STUDY_NOTES.map((n) => {
      const titleMatch = smartMatchScore(trimmed, n.title, n.tags || []);
      const contentHit = normalizeSearch(n.content).includes(norm) ? 75 : 0;
      const score = Math.max(titleMatch.score, contentHit);
      return {
        note: n,
        score,
        isApproximate: titleMatch.score >= contentHit && titleMatch.isApproximate,
      };
    })
      .filter((item) => item.score >= 62)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
  }, [norm, trimmed]);

  // Personagens bíblicos com busca fonética e por aproximação
  const matchingPeople = useMemo(() => {
    if (norm.length < 2) return [];
    return FILAMENT_PEOPLE.map((p) => {
      const nameMatch = smartMatchScore(trimmed, p.name, [p.role]);
      const bioHit = normalizeSearch(p.bio).includes(norm) ? 70 : 0;
      const score = Math.max(nameMatch.score, bioHit);
      return {
        person: p,
        score,
        isApproximate: nameMatch.score >= bioHit && nameMatch.isApproximate,
      };
    })
      .filter((item) => item.score >= 60)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
  }, [norm, trimmed]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 sm:pt-24 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Search Input Bar */}
        <div className="p-4 border-b border-stone-200 dark:border-stone-800 flex items-center gap-3 bg-white dark:bg-stone-950">
          <Search className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar palavras, nomes (ex: Ezekiel, Matheus) ou referências..."
            className="flex-1 bg-transparent text-sm sm:text-base text-stone-900 dark:text-stone-100 placeholder-stone-400 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 text-xs px-2 py-1 rounded cursor-pointer"
            >
              Limpar
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 text-xs">
          {!trimmed ? (
            <div className="text-center py-8 text-stone-500 dark:text-stone-400 space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/10 text-teal-700 dark:text-teal-300 text-[11px] font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Busca inteligente por palavra, fonética e aproximação</span>
              </div>
              <p className="max-w-md mx-auto">
                Pesquise palavras em toda a Bíblia, acontecimentos, referências ou nomes bíblicos — mesmo se não souber a grafia exata.
              </p>
              <div className="flex justify-center flex-wrap gap-2 text-xs">
                {[
                  'água em vinho',
                  'Matheus 5',
                  'Ezekiel 37',
                  'bom pastor',
                  'João 3:16',
                ].map((term) => (
                  <button
                    key={term}
                    onClick={() => setQuery(term)}
                    className="px-3 py-1 rounded-md bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-700 transition cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {parsedRef && (
                <button
                  onClick={() => {
                    onSelectPassage(parsedRef.book.id, parsedRef.chapter, parsedRef.verse);
                    onClose();
                  }}
                  className="w-full p-3.5 rounded-xl bg-white dark:bg-stone-950 border border-teal-500/40 hover:border-teal-500 text-left flex items-center justify-between group transition cursor-pointer"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-serif font-bold text-sm text-stone-900 dark:text-stone-100">
                        Abrir {parsedRef.book.name} {parsedRef.chapter}
                        {parsedRef.verse ? `:${parsedRef.verse}` : ''}
                      </span>
                      {parsedRef.isApproximate && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300">
                          aprox.
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-stone-600 dark:text-stone-300 mt-0.5">
                      {getChapterHighlight(parsedRef.book.id, parsedRef.chapter)}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-teal-600 dark:text-teal-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
                </button>
              )}

              {matchingBooks.length > 0 && (
                <div className="space-y-2">
                  <span className="font-semibold text-stone-500 dark:text-stone-400 text-[10px] uppercase tracking-wider block">
                    Livros ({matchingBooks.length})
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {matchingBooks.map(({ book: b, isApproximate }) => (
                      <button
                        key={b.id}
                        onClick={() => {
                          onSelectPassage(b.id, 1);
                          onClose();
                        }}
                        className="p-3 rounded-xl bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600 text-left flex items-center justify-between transition cursor-pointer"
                      >
                        <div className="min-w-0 pr-2">
                          <div className="flex items-center gap-1.5">
                            <span className="font-serif font-bold text-sm text-stone-900 dark:text-stone-100 truncate">
                              {b.name}
                            </span>
                            {isApproximate && (
                              <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 shrink-0">
                                aprox.
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-stone-500">
                            {b.testament} · {b.category}
                          </span>
                        </div>
                        <span className="text-[11px] text-stone-500 shrink-0 font-mono tabular-nums">
                          {b.chaptersCount} cap.
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {matchingPeople.length > 0 && (
                <div className="space-y-2">
                  <span className="font-semibold text-stone-500 dark:text-stone-400 text-[10px] uppercase tracking-wider block">
                    Personagens Bíblicos ({matchingPeople.length})
                  </span>
                  <div className="space-y-2">
                    {matchingPeople.map(({ person: p, isApproximate }) => (
                      <div
                        key={p.id}
                        className="p-3.5 rounded-xl bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <h4 className="font-serif font-bold text-stone-900 dark:text-stone-100">
                              {p.name}
                            </h4>
                            {isApproximate && (
                              <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300">
                                aprox.
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-stone-500">{p.role}</span>
                        </div>
                        <p className="text-stone-600 dark:text-stone-400 line-clamp-2">{p.bio}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {matchingChapterHighlights.length > 0 && (
                <div className="space-y-2">
                  <span className="font-semibold text-stone-500 dark:text-stone-400 text-[10px] uppercase tracking-wider block">
                    Destaques dos Capítulos ({matchingChapterHighlights.length})
                  </span>
                  <div className="space-y-2">
                    {matchingChapterHighlights.map((ch) => (
                      <button
                        key={`${ch.bookId}-${ch.chapter}`}
                        onClick={() => {
                          onSelectPassage(ch.bookId, ch.chapter);
                          onClose();
                        }}
                        className="w-full p-3.5 rounded-xl bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600 text-left flex items-center justify-between gap-3 transition cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="font-serif font-bold text-sm text-stone-900 dark:text-stone-100">
                            {ch.bookName} {ch.chapter}
                          </div>
                          <p className="text-xs text-stone-600 dark:text-stone-300 mt-0.5">
                            {ch.highlight}
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-stone-400 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(matchingVerses.length > 0 || isSearchingBible) && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-stone-500 dark:text-stone-400 text-[10px] uppercase tracking-wider">
                      Versículos ({matchingVerses.length})
                    </span>
                    {isSearchingBible && (
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-teal-600 dark:text-teal-400">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        Buscando em toda a Bíblia...
                      </span>
                    )}
                  </div>
                  <div className="space-y-2">
                    {matchingVerses.map((mv, i) => (
                      <div
                        key={`${mv.bookId}-${mv.chapterNumber}-${mv.verseNumber}-${i}`}
                        onClick={() => {
                          onSelectPassage(mv.bookId, mv.chapterNumber, mv.verseNumber);
                          onClose();
                        }}
                        className="p-3.5 rounded-xl bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600 cursor-pointer space-y-1 transition"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                            {mv.bookName} {mv.chapterNumber}:{mv.verseNumber}{' '}
                            <span className="font-mono font-normal text-stone-400">· {currentVersion}</span>
                          </div>
                          {mv.isApproximate && (
                            <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300">
                              aprox.
                            </span>
                          )}
                        </div>
                        <p className="font-serif text-stone-700 dark:text-stone-300 leading-relaxed">
                          "{mv.text}"
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {matchingNotes.length > 0 && (
                <div className="space-y-2">
                  <span className="font-semibold text-stone-500 dark:text-stone-400 text-[10px] uppercase tracking-wider block">
                    Notas de Estudo ({matchingNotes.length})
                  </span>
                  <div className="space-y-2">
                    {matchingNotes.map(({ note: n, isApproximate }) => (
                      <div
                        key={n.id}
                        onClick={() => {
                          onSelectPassage(n.bookId, n.chapter);
                          onClose();
                        }}
                        className="p-3.5 rounded-xl bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600 cursor-pointer transition space-y-1"
                      >
                        <div className="flex items-center gap-2 text-xs font-serif font-bold text-stone-900 dark:text-stone-100">
                          <span>{n.title}</span>
                          <span className="font-sans font-normal text-stone-400">· {n.category}</span>
                          {isApproximate && (
                            <span className="font-sans text-[9px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300">
                              aprox.
                            </span>
                          )}
                        </div>
                        <p className="text-stone-600 dark:text-stone-400 line-clamp-2">{n.content}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {!parsedRef &&
                !isSearchingBible &&
                matchingChapterHighlights.length === 0 &&
                matchingBooks.length === 0 &&
                matchingVerses.length === 0 &&
                matchingNotes.length === 0 &&
                matchingPeople.length === 0 && (
                  <p className="text-center py-8 text-stone-500">
                    Nenhum resultado encontrado para "{query}".
                  </p>
                )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
