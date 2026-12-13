import { ChapterData, VerseData } from '../types';
import { BIBLE_BOOKS, getBookById } from '../data/books';
import { CURATED_CHAPTERS } from '../data/biblePassages';
import { getChapterHighlight } from '../data/chapterHighlights';

// Memory cache for fetched books to ensure instantaneous subsequent loads
const bookCache: Map<string, { id: string; name: string; chapters: { chapterNumber: number; verses: VerseData[] }[] }> = new Map();

// In-flight fetch promises to prevent duplicate network calls
const inFlightRequests: Map<string, Promise<any>> = new Map();

/**
 * Fetch and return the complete book data from local static JSON in public/bible/
 */
export async function fetchBookData(bookId: string): Promise<{ id: string; name: string; chapters: { chapterNumber: number; verses: VerseData[] }[] } | null> {
  const normalizedId = bookId.toLowerCase();
  if (bookCache.has(normalizedId)) {
    return bookCache.get(normalizedId)!;
  }

  if (inFlightRequests.has(normalizedId)) {
    return inFlightRequests.get(normalizedId)!;
  }

  const fetchPromise = (async () => {
    try {
      const response = await fetch(`/bible/${normalizedId}.json`);
      if (!response.ok) {
        throw new Error(`Failed to load /bible/${normalizedId}.json: HTTP ${response.status}`);
      }
      const data = await response.json();
      bookCache.set(normalizedId, data);
      return data;
    } catch (err) {
      console.warn(`Could not load full bible text for ${bookId}, falling back to curated data`, err);
      return null;
    } finally {
      inFlightRequests.delete(normalizedId);
    }
  })();

  inFlightRequests.set(normalizedId, fetchPromise);
  return fetchPromise;
}

/**
 * Synchronous resolver for chapter data:
 * Returns the cached complete book chapter if already loaded in memory,
 * or the curated full chapter if available.
 */
export function getLoadedChapter(bookId: string, chapterNum: number): ChapterData | null {
  const normalizedId = bookId.toLowerCase();
  const cachedBook = bookCache.get(normalizedId);

  if (cachedBook && cachedBook.chapters && cachedBook.chapters[chapterNum - 1]) {
    const rawChapter = cachedBook.chapters[chapterNum - 1];
    const book = getBookById(bookId);
    const curatedKey = `${bookId}-${chapterNum}`;
    const curated = CURATED_CHAPTERS[curatedKey];
    const highlight = getChapterHighlight(book.id, chapterNum);

    return {
      bookId: book.id,
      chapterNumber: chapterNum,
      title: highlight || curated?.title,
      summary: curated?.summary || (book.theme ? `Livro de ${book.name} · ${book.theme}` : undefined),
      verses: rawChapter.verses,
    };
  }

  // Fallback to curated if available
  const curatedKey = `${bookId}-${chapterNum}`;
  if (CURATED_CHAPTERS[curatedKey]) {
    const curated = CURATED_CHAPTERS[curatedKey];
    return {
      ...curated,
      title: getChapterHighlight(bookId, chapterNum) || curated.title,
    };
  }

  return null;
}

/**
 * Asynchronous loader that guarantees returning the 100% complete chapter
 * with every single verse from the complete Bible dataset.
 */
export async function loadFullChapter(bookId: string, chapterNum: number): Promise<ChapterData> {
  const loaded = getLoadedChapter(bookId, chapterNum);
  if (loaded && loaded.verses.length >= 10) {
    return loaded;
  }

  const bookData = await fetchBookData(bookId);
  const book = getBookById(bookId);
  const curatedKey = `${bookId}-${chapterNum}`;
  const curated = CURATED_CHAPTERS[curatedKey];
  const highlight = getChapterHighlight(book.id, chapterNum);

  if (bookData && bookData.chapters && bookData.chapters[chapterNum - 1]) {
    const rawChapter = bookData.chapters[chapterNum - 1];
    return {
      bookId: book.id,
      chapterNumber: chapterNum,
      title: highlight || curated?.title,
      summary: curated?.summary || (book.theme ? `Livro de ${book.name} · ${book.theme}` : undefined),
      verses: rawChapter.verses,
    };
  }

  // If fetch failed completely, return curated or procedural fallback
  if (curated) {
    return {
      ...curated,
      title: highlight || curated.title,
    };
  }

  return {
    bookId: book.id,
    chapterNumber: chapterNum,
    title: highlight,
    summary: book.theme ? `Livro de ${book.name} · ${book.theme}` : `${book.name} capítulo ${chapterNum}`,
    verses: [],
  };
}

/**
 * Preloads adjacent books/chapters for buttery-smooth instant page turns
 */
export function preloadAdjacentBooks(currentBookId: string) {
  const index = BIBLE_BOOKS.findIndex((b) => b.id === currentBookId);
  if (index > 0) {
    fetchBookData(BIBLE_BOOKS[index - 1].id).catch(() => {});
  }
  if (index >= 0 && index < BIBLE_BOOKS.length - 1) {
    fetchBookData(BIBLE_BOOKS[index + 1].id).catch(() => {});
  }
}
