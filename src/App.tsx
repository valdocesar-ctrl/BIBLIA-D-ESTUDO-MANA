/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  BibleVersion,
  ReaderSettings,
  UserAnnotation,
  HighlightColor,
  Bookmark,
  VerseData,
  FilamentTab,
  FilamentStudyNote,
  ChapterData,
  ReadingPlanProgress,
} from './types';
import { BIBLE_BOOKS } from './data/books';
import { VERSION_KEYS, resolveVerseText } from './data/versions';
import { getChapterData } from './data/biblePassages';
import { getChapterHighlight } from './data/chapterHighlights';
import { loadFullChapter, getLoadedChapter, preloadAdjacentBooks } from './services/bibleService';
import { getBestMalePortugueseVoice } from './services/audioVoiceService';
import { fetchHumanMaleAudioUrl, prefetchHumanMaleAudio } from './services/humanAudioService';
import { FILAMENT_STUDY_NOTES } from './data/filamentData';
import {
  READING_PLANS,
  PLANO_CRONOLOGICO,
  DEFAULT_PLAN_ID,
  getPlanStats,
  getTodayDateStr,
  calculateUpdatedStreak,
  findMatchingSegmentsForChapter,
} from './data/readingPlans';
import { Header } from './components/Header';
import { BibleReader } from './components/BibleReader';
import { FilamentPanel } from './components/FilamentPanel';
import { BookChapterPicker } from './components/BookChapterPicker';
import { ReaderSettingsModal } from './components/ReaderSettingsModal';
import { VerseActionModal } from './components/VerseActionModal';
import { SearchModal } from './components/SearchModal';
import { AnnotationsModal } from './components/AnnotationsModal';
import { AudioFloatingBar } from './components/AudioFloatingBar';
import { ReadingPlanModal } from './components/ReadingPlanModal';
import { ContributionModal } from './components/ContributionModal';
import { VerseOfTheDayModal } from './components/VerseOfTheDayModal';
import { PrayerJournalModal } from './components/PrayerJournalModal';
import { BibleDictionaryModal } from './components/BibleDictionaryModal';
import { SplashScreen } from './components/SplashScreen';
import { PWAInstallBanner } from './components/PWAInstallBanner';
import { MobileBottomNav, NavTab } from './components/MobileBottomNav';
import { HomeScreen } from './components/HomeScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { CoverModal } from './components/CoverModal';
import { ChronologicalReadingModal } from './components/ChronologicalReadingModal';
import { INITIAL_PRAYERS } from './data/prayers';
import { PrayerItem } from './types';
import { DailyVerse } from './data/verseOfTheDay';

export default function App() {
  // Navigation State with persistence of last read position and active tab
  const [activeTab, setActiveTab] = useState<NavTab>(() => {
    try {
      const saved = localStorage.getItem('mana_active_nav_tab');
      if (saved === 'inicio' || saved === 'biblia' || saved === 'planos' || saved === 'favoritos' || saved === 'perfil') {
        return saved;
      }
    } catch {}
    return 'biblia';
  });

  useEffect(() => {
    try {
      localStorage.setItem('mana_active_nav_tab', activeTab);
    } catch {}
  }, [activeTab]);

  const [currentBookId, setCurrentBookId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('mana_last_read_position');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.bookId && BIBLE_BOOKS.some((b) => b.id === parsed.bookId)) {
          return parsed.bookId;
        }
      }
    } catch {}
    return 'jo';
  });

  const [currentChapter, setCurrentChapter] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('mana_last_read_position');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.chapter && typeof parsed.chapter === 'number') {
          return parsed.chapter;
        }
      }
    } catch {}
    return 1;
  });

  // Salvar última posição de leitura
  useEffect(() => {
    try {
      localStorage.setItem(
        'mana_last_read_position',
        JSON.stringify({ bookId: currentBookId, chapter: currentChapter })
      );
    } catch {}
  }, [currentBookId, currentChapter]);

  // Reader Settings State with LocalStorage persistence
  const [settings, setSettings] = useState<ReaderSettings>(() => {
    const normalizeTheme = (t?: string): ReaderSettings['theme'] => {
      if (
        t === 'branco' ||
        t === 'branco-suave' ||
        t === 'areia' ||
        t === 'palha' ||
        t === 'sepia' ||
        t === 'grafite' ||
        t === 'azul' ||
        t === 'marrom' ||
        t === 'preto'
      ) return t;
      if (t === 'light') return 'branco';
      if (t === 'escuro' || t === 'dark') return 'grafite';
      return 'branco';
    };

    const saved = localStorage.getItem('filament_reader_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        delete parsed.headerColor;
        parsed.theme = normalizeTheme(parsed.theme);
        if (
          parsed.verseGap !== 'compact' &&
          parsed.verseGap !== 'normal' &&
          parsed.verseGap !== 'comfortable' &&
          parsed.verseGap !== 'spacious'
        ) {
          parsed.verseGap = 'comfortable';
          parsed.verseLayout = 'verse-by-verse';
        }
        if (typeof parsed.showGenevaNotes !== 'boolean') {
          parsed.showGenevaNotes = true;
        }
        if (
          parsed.humanVoiceId !== 'Charon' &&
          parsed.humanVoiceId !== 'Fenrir' &&
          parsed.humanVoiceId !== 'Puck'
        ) {
          parsed.humanVoiceId = 'Charon';
        }
        return parsed;
      } catch {
        // Fallback to default
      }
    }
    return {
      fontFamily: 'serif',
      fontSize: 18,
      theme: 'azul',
      lineHeight: 'normal',
      verseSpacing: 'normal',
      verseGap: 'comfortable',
      highContrastText: false,
      liquidGlassHover: false,
      verseLayout: 'verse-by-verse',
      showVerseNumbers: true,
      compareMode: false,
      wordsOfChristInRed: false,
      primaryVersion: 'NVT',
      secondaryVersion: 'ARA',
      showGenevaNotes: true,
      humanVoiceId: 'Charon',
    };
  });

  // Sync Tailwind .dark class & theme wallpaper class on <html>/<body> for smooth full-viewport theme transitions
  useEffect(() => {
    const isDarkTheme =
      settings.theme === 'preto' ||
      settings.theme === 'escuro' ||
      settings.theme === 'grafite' ||
      settings.theme === 'azul' ||
      settings.theme === 'marrom' ||
      settings.theme === 'dark';
    document.documentElement.classList.toggle('dark', isDarkTheme);

    const themeClasses = [
      'wallpaper-branco',
      'wallpaper-areia',
      'wallpaper-palha',
      'wallpaper-sepia',
      'wallpaper-grafite',
      'wallpaper-azul',
      'wallpaper-marrom',
      'wallpaper-preto',
    ];
    document.body.classList.remove(...themeClasses);
    const activeClass =
      settings.theme === 'branco' || settings.theme === 'branco-suave'
        ? 'wallpaper-branco'
        : settings.theme === 'areia' || settings.theme === 'light'
        ? 'wallpaper-areia'
        : settings.theme === 'palha'
        ? 'wallpaper-palha'
        : settings.theme === 'sepia'
        ? 'wallpaper-sepia'
        : settings.theme === 'grafite'
        ? 'wallpaper-grafite'
        : settings.theme === 'azul'
        ? 'wallpaper-azul'
        : settings.theme === 'marrom'
        ? 'wallpaper-marrom'
        : 'wallpaper-preto';
    document.body.classList.add(activeClass);
  }, [settings.theme]);

  // User Annotations State with LocalStorage (starts clean without pre-painted rainbow colors)
  const [annotations, setAnnotations] = useState<Record<string, UserAnnotation>>(() => {
    const saved = localStorage.getItem('filament_user_annotations');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // Fallback
      }
    }
    return {};
  });

  // Chapter and Verse Bookmarks State with LocalStorage
  const [bookmarks, setBookmarks] = useState<Record<string, Bookmark>>(() => {
    const saved = localStorage.getItem('filament_user_bookmarks');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // Fallback
      }
    }
    return {
      'ch-jo-1': {
        id: 'ch-jo-1',
        bookId: 'jo',
        chapter: 1,
        timestamp: Date.now() - 3600000,
        label: 'Evangelho de João - O Prólogo da Vida',
      },
      'ch-sl-23': {
        id: 'ch-sl-23',
        bookId: 'sl',
        chapter: 23,
        timestamp: Date.now() - 86400000,
        label: 'Salmo do Bom Pastor',
      },
    };
  });

  // UI Modals & Panels State
  const [isFilamentOpen, setIsFilamentOpen] = useState<boolean>(false);
  const [filamentTab, setFilamentTab] = useState<FilamentTab>('estudo');
  const [isBookPickerOpen, setIsBookPickerOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isAnnotationsOpen, setIsAnnotationsOpen] = useState<boolean>(false);
  const [isReadingPlanOpen, setIsReadingPlanOpen] = useState<boolean>(false);
  const [isChronologicalOpen, setIsChronologicalOpen] = useState<boolean>(false);
  const [isContributionOpen, setIsContributionOpen] = useState<boolean>(false);
  const [isVerseOfTheDayOpen, setIsVerseOfTheDayOpen] = useState<boolean>(false);
  const [selectedDailyVerse, setSelectedDailyVerse] = useState<DailyVerse | undefined>(undefined);
  const [isPrayerJournalOpen, setIsPrayerJournalOpen] = useState<boolean>(false);
  const [isDictionaryOpen, setIsDictionaryOpen] = useState<boolean>(false);
  const [isCoverOpen, setIsCoverOpen] = useState<boolean>(false);
  const [isFocusMode, setIsFocusMode] = useState<boolean>(false);
  const [selectedVerseForModal, setSelectedVerseForModal] = useState<VerseData | null>(null);
  const [selectedVersesForModal, setSelectedVersesForModal] = useState<VerseData[]>([]);
  const [selectedVerseLocation, setSelectedVerseLocation] = useState<{ bookId: string; chapter: number } | null>(null);

  // Global Keyboard Shortcuts (Escape to exit Focus Mode, 'F' key to toggle Focus Mode)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable
      ) {
        return;
      }

      if (e.key === 'Escape' && isFocusMode) {
        e.preventDefault();
        setIsFocusMode(false);
      } else if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setIsFocusMode((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFocusMode]);

  // Prayer Journal State with LocalStorage persistence
  const [prayers, setPrayers] = useState<PrayerItem[]>(() => {
    const saved = localStorage.getItem('filament_prayer_journal');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    return INITIAL_PRAYERS;
  });

  const handleAddPrayer = (newPrayer: Omit<PrayerItem, 'id' | 'createdAt' | 'answered'>) => {
    const item: PrayerItem = {
      ...newPrayer,
      id: `prayer-${Date.now()}`,
      createdAt: Date.now(),
      answered: false,
    };
    setPrayers((prev) => {
      const updated = [item, ...prev];
      try {
        localStorage.setItem('filament_prayer_journal', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const handleToggleAnsweredPrayer = (id: string, testimony?: string) => {
    setPrayers((prev) => {
      const updated = prev.map((p) => {
        if (p.id === id) {
          const nextAnswered = !p.answered;
          return {
            ...p,
            answered: nextAnswered,
            answeredAt: nextAnswered ? Date.now() : undefined,
            testimony: nextAnswered ? (testimony || p.testimony) : undefined,
          };
        }
        return p;
      });
      try {
        localStorage.setItem('filament_prayer_journal', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const handleDeletePrayer = (id: string) => {
    setPrayers((prev) => {
      const updated = prev.filter((p) => p.id !== id);
      try {
        localStorage.setItem('filament_prayer_journal', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  // Daily Reading Plan State with LocalStorage
  const [activePlanId, setActivePlanId] = useState<string>(() => {
    return localStorage.getItem('filament_reading_plan_active') || DEFAULT_PLAN_ID;
  });
  const [planProgressMap, setPlanProgressMap] = useState<Record<string, ReadingPlanProgress>>(() => {
    const saved = localStorage.getItem('filament_reading_plan_progress');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    return {
      'anual-365': {
        planId: 'anual-365',
        startedAt: Date.now() - 86400000 * 2,
        lastReadAt: Date.now() - 3600000,
        completedSegmentIds: ['anual-365-d1-1'],
        streakDays: 1,
        lastActiveDateStr: getTodayDateStr(),
      },
    };
  });

  const handleTogglePlanSegment = (planId: string, segmentId: string) => {
    setPlanProgressMap((prev) => {
      const todayStr = getTodayDateStr();
      const existing = prev[planId] || {
        planId,
        startedAt: Date.now(),
        completedSegmentIds: [],
        streakDays: 0,
      };
      const isAlreadyDone = existing.completedSegmentIds.includes(segmentId);
      const updatedIds = isAlreadyDone
        ? existing.completedSegmentIds.filter((id) => id !== segmentId)
        : [...existing.completedSegmentIds, segmentId];

      let newStreak = existing.streakDays || 0;
      let lastActiveDate = existing.lastActiveDateStr;
      if (!isAlreadyDone) {
        newStreak = calculateUpdatedStreak(existing.streakDays || 0, existing.lastActiveDateStr, todayStr);
        lastActiveDate = todayStr;
      }

      const updated: ReadingPlanProgress = {
        ...existing,
        completedSegmentIds: updatedIds,
        lastReadAt: Date.now(),
        streakDays: newStreak,
        lastActiveDateStr: lastActiveDate,
      };

      const newMap = { ...prev, [planId]: updated };
      try {
        localStorage.setItem('filament_reading_plan_progress', JSON.stringify(newMap));
      } catch {}
      return newMap;
    });
  };

  const handleSelectActivePlan = (planId: string) => {
    setActivePlanId(planId);
    try {
      localStorage.setItem('filament_reading_plan_active', planId);
    } catch {}
  };

  const handleResetPlanProgress = (planId: string) => {
    setPlanProgressMap((prev) => {
      const updated: ReadingPlanProgress = {
        planId,
        startedAt: Date.now(),
        completedSegmentIds: [],
        streakDays: 0,
        lastActiveDateStr: undefined,
      };
      const newMap = { ...prev, [planId]: updated };
      try {
        localStorage.setItem('filament_reading_plan_progress', JSON.stringify(newMap));
      } catch {}
      return newMap;
    });
  };

  const handleMarkDaySegmentsComplete = (planId: string, segmentIds: string[]) => {
    if (segmentIds.length === 0) return;
    setPlanProgressMap((prev) => {
      const todayStr = getTodayDateStr();
      const existing = prev[planId] || {
        planId,
        startedAt: Date.now(),
        completedSegmentIds: [],
        streakDays: 0,
      };
      const mergedIds = Array.from(new Set([...existing.completedSegmentIds, ...segmentIds]));
      const newStreak = calculateUpdatedStreak(
        existing.streakDays || 0,
        existing.lastActiveDateStr,
        todayStr
      );

      const updated: ReadingPlanProgress = {
        ...existing,
        completedSegmentIds: mergedIds,
        lastReadAt: Date.now(),
        streakDays: newStreak,
        lastActiveDateStr: todayStr,
      };
      const newMap = { ...prev, [planId]: updated };
      try {
        localStorage.setItem('filament_reading_plan_progress', JSON.stringify(newMap));
      } catch {}
      return newMap;
    });
  };

  const chronologicalStats = getPlanStats(
    PLANO_CRONOLOGICO,
    planProgressMap[PLANO_CRONOLOGICO.id]
  );

  // Audio Narration State (Neural Human Male Voice + Web Speech fallback)
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [isAudioPaused, setIsAudioPaused] = useState<boolean>(false);
  const [isAudioBuffering, setIsAudioBuffering] = useState<boolean>(false);
  const [speakingVerseNumber, setSpeakingVerseNumber] = useState<number | null>(null);
  const [verseModalTab, setVerseModalTab] = useState<'comparar' | 'anotar' | 'compartilhar' | 'comentario'>('anotar');
  const audioIndexRef = useRef<number>(0);
  const isCancelledRef = useRef<boolean>(false);
  const playbackSessionRef = useRef<number>(0);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const isAudioUnlockedRef = useRef<boolean>(false);
  const ttsAbortControllerRef = useRef<AbortController | null>(null);
  const heartbeatTimerRef = useRef<number | null>(null);

  // Pre-load speech synthesis voices
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      const onVoicesChanged = () => {
        window.speechSynthesis.getVoices();
      };
      window.speechSynthesis.addEventListener('voiceschanged', onVoicesChanged);
      return () => {
        window.speechSynthesis.removeEventListener('voiceschanged', onVoicesChanged);
      };
    }
  }, []);

  // Sync settings to localStorage
  useEffect(() => {
    localStorage.setItem('filament_reader_settings', JSON.stringify(settings));
  }, [settings]);

  // Sync annotations to localStorage
  useEffect(() => {
    localStorage.setItem('filament_user_annotations', JSON.stringify(annotations));
  }, [annotations]);

  // Sync bookmarks to localStorage
  useEffect(() => {
    localStorage.setItem('filament_user_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  // Dynamic Chapter Data state & loading
  const [chapterData, setChapterData] = useState<ChapterData>(() => {
    return getLoadedChapter(currentBookId, currentChapter) || getChapterData(currentBookId, currentChapter);
  });
  const [isChapterLoading, setIsChapterLoading] = useState<boolean>(false);
  const [extraChapters, setExtraChapters] = useState<ChapterData[]>([]);
  const [isLoadingNextChapter, setIsLoadingNextChapter] = useState<boolean>(false);
  const skipNextChapterLoadRef = useRef<boolean>(false);

  // Load complete chapter from full 66-book dataset whenever book or chapter changes
  useEffect(() => {
    if (skipNextChapterLoadRef.current) {
      skipNextChapterLoadRef.current = false;
      return;
    }

    let isCancelled = false;
    setExtraChapters([]);

    // First check memory cache
    const cached = getLoadedChapter(currentBookId, currentChapter);
    if (cached) {
      setChapterData(cached);
    } else {
      setIsChapterLoading(true);
    }

    // Load full canonical chapter data
    loadFullChapter(currentBookId, currentChapter)
      .then((fullData) => {
        if (!isCancelled) {
          setChapterData(fullData);
          setIsChapterLoading(false);
          // Preload adjacent books for instantaneous navigation
          preloadAdjacentBooks(currentBookId);
        }
      })
      .catch((err) => {
        console.error('Failed to load chapter data', err);
        if (!isCancelled) {
          setIsChapterLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [currentBookId, currentChapter]);

  const getNextChapterRef = (bookId: string, chapter: number): { bookId: string; chapter: number } | null => {
    const bookIdx = BIBLE_BOOKS.findIndex((b) => b.id === bookId);
    if (bookIdx === -1) return null;
    const book = BIBLE_BOOKS[bookIdx];
    if (chapter < book.chaptersCount) {
      return { bookId, chapter: chapter + 1 };
    }
    if (bookIdx < BIBLE_BOOKS.length - 1) {
      return { bookId: BIBLE_BOOKS[bookIdx + 1].id, chapter: 1 };
    }
    return null;
  };

  const hasNextChapter = !!getNextChapterRef(currentBookId, currentChapter);

  const handleLoadNextChapterContinuous = async () => {
    if (isLoadingNextChapter || isChapterLoading) return;
    const last = extraChapters.length > 0 ? extraChapters[extraChapters.length - 1] : chapterData;
    const nextRef = getNextChapterRef(last.bookId, last.chapterNumber);
    if (!nextRef) return;

    setIsLoadingNextChapter(true);
    try {
      const nextData = await loadFullChapter(nextRef.bookId, nextRef.chapter);
      setExtraChapters((prev) => {
        const alreadyExists =
          (chapterData.bookId === nextData.bookId && chapterData.chapterNumber === nextData.chapterNumber) ||
          prev.some((c) => c.bookId === nextData.bookId && c.chapterNumber === nextData.chapterNumber);
        if (alreadyExists) return prev;
        return [...prev, nextData];
      });
      preloadAdjacentBooks(nextRef.bookId);
    } catch (err) {
      console.error('Failed to load next continuous chapter', err);
    } finally {
      setIsLoadingNextChapter(false);
    }
  };

  const handleActiveChapterVisible = (bookId: string, chapterNumber: number) => {
    if (bookId === currentBookId && chapterNumber === currentChapter) return;
    skipNextChapterLoadRef.current = true;
    setCurrentBookId(bookId);
    setCurrentChapter(chapterNumber);
  };

  // Current Book Info
  const currentBook = BIBLE_BOOKS.find((b) => b.id === currentBookId) || BIBLE_BOOKS[0];

  // Current Chapter Filament Notes
  const currentChapterNotes = FILAMENT_STUDY_NOTES.filter(
    (n) => n.bookId === currentBookId && n.chapter === currentChapter
  );

  // Filter current chapter user annotations
  const currentChapterAnnotations = Object.values(annotations).reduce<Record<number, UserAnnotation>>(
    (acc, item) => {
      if (item.bookId === currentBookId && item.chapter === currentChapter) {
        acc[item.verse] = item;
      }
      return acc;
    },
    {}
  );

  // Check if current chapter is bookmarked
  const currentChapterKey = `ch-${currentBookId}-${currentChapter}`;
  const isCurrentChapterBookmarked = !!bookmarks[currentChapterKey];

  // Active Reading Plan and Chapter Matching Segment
  const activePlan = READING_PLANS.find((p) => p.id === activePlanId) || READING_PLANS[0];
  const activePlanStats = getPlanStats(activePlan, planProgressMap[activePlan.id]);
  const matchingPlanSegments = findMatchingSegmentsForChapter(activePlan, currentBookId, currentChapter);
  const currentMatchingPlanSegment = matchingPlanSegments[0] || null;
  const isCurrentMatchingSegmentCompleted = currentMatchingPlanSegment
    ? (planProgressMap[activePlan.id]?.completedSegmentIds || []).includes(currentMatchingPlanSegment.id)
    : false;

  // Stop audio narration (neural WAV audio element & speechSynthesis cleanup)
  const stopAudio = () => {
    isCancelledRef.current = true;
    playbackSessionRef.current += 1;
    if (ttsAbortControllerRef.current) {
      try {
        ttsAbortControllerRef.current.abort();
      } catch {}
      ttsAbortControllerRef.current = null;
    }
    if (audioElementRef.current) {
      try {
        audioElementRef.current.onended = null;
        audioElementRef.current.onerror = null;
        audioElementRef.current.pause();
        audioElementRef.current.removeAttribute('src');
        audioElementRef.current.load();
      } catch {}
    }
    if (heartbeatTimerRef.current) {
      clearInterval(heartbeatTimerRef.current);
      heartbeatTimerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
    setIsAudioPlaying(false);
    setIsAudioPaused(false);
    setIsAudioBuffering(false);
    setSpeakingVerseNumber(null);
  };

  // Start audio reading current chapter with 100% human male voice & tap-unlocked audio element
  const startAudio = (fromIndex = 0, voiceOverride?: ReaderSettings['humanVoiceId']) => {
    if (chapterData.verses.length === 0) return;

    // Clean up any previous playback without resetting playing UI prematurely
    playbackSessionRef.current += 1;
    const sessionId = playbackSessionRef.current;

    if (ttsAbortControllerRef.current) {
      try {
        ttsAbortControllerRef.current.abort();
      } catch {}
      ttsAbortControllerRef.current = null;
    }
    if (heartbeatTimerRef.current) {
      clearInterval(heartbeatTimerRef.current);
      heartbeatTimerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }

    // Reuse and synchronously unlock a single HTMLAudioElement inside user tap gesture
    if (!audioElementRef.current) {
      audioElementRef.current = new Audio();
    }
    const player = audioElementRef.current;
    player.onended = null;
    player.onerror = null;
    player.pause();

    if (!isAudioUnlockedRef.current) {
      try {
        player.muted = true;
        player.src =
          'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAA==';
        const unlockPromise = player.play();
        if (unlockPromise && typeof unlockPromise.then === 'function') {
          unlockPromise
            .then(() => {
              isAudioUnlockedRef.current = true;
            })
            .catch(() => {});
        } else {
          isAudioUnlockedRef.current = true;
        }
      } catch {}
    }

    isCancelledRef.current = false;
    setIsAudioPlaying(true);
    setIsAudioPaused(false);
    audioIndexRef.current = Math.max(0, Math.min(fromIndex, chapterData.verses.length - 1));

    const activeVoice = voiceOverride || settings.humanVoiceId || 'Charon';

    const getSpokenTextForIndex = (idx: number): string => {
      const v = chapterData.verses[idx];
      if (!v) return '';
      const raw = resolveVerseText(v.text, settings.primaryVersion).trim();
      if (!raw) return '';
      if (idx === 0 && fromIndex === 0) {
        return `${currentBook.name}, capítulo ${currentChapter}. ${raw}`;
      }
      return raw;
    };

    const prefetchNextSingleVerse = (currentIdx: number) => {
      const nextIdx = currentIdx + 1;
      if (nextIdx < chapterData.verses.length) {
        const nextText = getSpokenTextForIndex(nextIdx);
        if (nextText) {
          prefetchHumanMaleAudio(nextText, activeVoice);
        }
      }
    };

    const speakStrictOfflineMaleVoice = (text: string, index: number): boolean => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return false;
      }

      // Only permit browser speech when offline AND an explicitly male Portuguese voice exists
      const maleVoice = getBestMalePortugueseVoice(settings.audioVoiceName, true);
      if (!maleVoice) {
        return false;
      }

      if (!heartbeatTimerRef.current) {
        heartbeatTimerRef.current = window.setInterval(() => {
          if ('speechSynthesis' in window && window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
            window.speechSynthesis.pause();
            window.speechSynthesis.resume();
          }
        }, 7000);
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'pt-BR';
      utterance.voice = maleVoice;
      utterance.pitch = settings.audioPitch || 0.92;
      utterance.rate = settings.audioSpeed || 1.0;
      utterance.volume = 1.0;

      (window as unknown as { __bibleActiveUtterance: SpeechSynthesisUtterance }).__bibleActiveUtterance = utterance;

      utterance.onend = () => {
        if (isCancelledRef.current || playbackSessionRef.current !== sessionId) return;
        playVerseAtIndex(index + 1);
      };

      utterance.onerror = (e) => {
        if (isCancelledRef.current || playbackSessionRef.current !== sessionId) return;
        if (e.error === 'interrupted' || e.error === 'canceled') return;
        setIsAudioPaused(true);
      };

      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        window.speechSynthesis.speak(utterance);
        return true;
      } catch {
        return false;
      }
    };

    const playVerseAtIndex = async (index: number) => {
      if (isCancelledRef.current || playbackSessionRef.current !== sessionId) return;

      if (index >= chapterData.verses.length) {
        stopAudio();
        return;
      }

      audioIndexRef.current = index;
      const v = chapterData.verses[index];
      if (!v) {
        stopAudio();
        return;
      }

      setSpeakingVerseNumber(v.number);
      const el = document.getElementById(`verse-row-${v.number}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });

      const spokenText = getSpokenTextForIndex(index);
      if (!spokenText) {
        playVerseAtIndex(index + 1);
        return;
      }

      const controller = new AbortController();
      ttsAbortControllerRef.current = controller;
      setIsAudioBuffering(true);

      let wavUrl = await fetchHumanMaleAudioUrl(spokenText, activeVoice, controller.signal);

      // Single clean retry if online to guarantee 100% human male narration without switching voice
      if (!wavUrl && !isCancelledRef.current && playbackSessionRef.current === sessionId && navigator.onLine !== false) {
        await new Promise((r) => setTimeout(r, 650));
        if (isCancelledRef.current || playbackSessionRef.current !== sessionId) return;
        wavUrl = await fetchHumanMaleAudioUrl(spokenText, activeVoice, controller.signal);
      }

      if (isCancelledRef.current || playbackSessionRef.current !== sessionId) {
        return;
      }

      setIsAudioBuffering(false);

      if (wavUrl) {
        const activePlayer = audioElementRef.current || new Audio();
        audioElementRef.current = activePlayer;
        activePlayer.onended = null;
        activePlayer.onerror = null;
        activePlayer.muted = false;
        activePlayer.volume = 1.0;
        activePlayer.src = wavUrl;
        activePlayer.playbackRate = settings.audioSpeed || 1.0;
        activePlayer.preservesPitch = true;

        activePlayer.onended = () => {
          if (isCancelledRef.current || playbackSessionRef.current !== sessionId) return;
          playVerseAtIndex(index + 1);
        };

        activePlayer.onerror = () => {
          if (isCancelledRef.current || playbackSessionRef.current !== sessionId) return;
          setIsAudioPaused(true);
        };

        try {
          await activePlayer.play();
          isAudioUnlockedRef.current = true;
          // Staggered prefetch of ONLY the next single verse after current playback begins
          prefetchNextSingleVerse(index);
          return;
        } catch {
          if (isCancelledRef.current || playbackSessionRef.current !== sessionId) return;
          setIsAudioPaused(true);
          return;
        }
      }

      // Only allow offline fallback if device explicitly has a male Portuguese voice
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        const started = speakStrictOfflineMaleVoice(spokenText, index);
        if (started) return;
      }

      // Pause cleanly instead of ever mixing in a female or robotic voice
      setIsAudioPaused(true);
    };

    void playVerseAtIndex(audioIndexRef.current);
  };

  const toggleAudio = () => {
    if (isAudioPlaying) {
      if (isAudioPaused) {
        const player = audioElementRef.current;
        if (player && player.src && !player.src.startsWith('data:') && !player.ended) {
          player.muted = false;
          player.volume = 1.0;
          player.play().catch(() => {
            startAudio(audioIndexRef.current);
          });
          setIsAudioPaused(false);
        } else if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.paused) {
          try {
            window.speechSynthesis.resume();
          } catch {}
          setIsAudioPaused(false);
        } else {
          startAudio(audioIndexRef.current);
        }
      } else {
        if (audioElementRef.current && !audioElementRef.current.paused) {
          audioElementRef.current.pause();
        } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          try {
            window.speechSynthesis.pause();
          } catch {}
        }
        setIsAudioPaused(true);
      }
    } else {
      startAudio(0);
    }
  };

  const handleSeekVerse = (verseNumber: number) => {
    const targetIdx = chapterData.verses.findIndex((v) => v.number === verseNumber);
    if (targetIdx >= 0) {
      startAudio(targetIdx);
    }
  };

  const handlePrevVerse = () => {
    if (audioIndexRef.current > 0) {
      startAudio(audioIndexRef.current - 1);
    }
  };

  const handleNextVerse = () => {
    if (audioIndexRef.current < chapterData.verses.length - 1) {
      startAudio(audioIndexRef.current + 1);
    }
  };

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    if (tab === 'planos') {
      setIsReadingPlanOpen(true);
    } else if (tab === 'favoritos') {
      setIsAnnotationsOpen(true);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Navigation handlers
  const handleSelectPassage = (bookId: string, chapter: number, verse?: number) => {
    stopAudio();
    try {
      localStorage.removeItem('mana_exact_scroll_position');
    } catch {}
    setCurrentBookId(bookId);
    setCurrentChapter(chapter);
    setActiveTab('biblia');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (verse) {
      setTimeout(() => {
        const verseEl =
          document.getElementById(`verse-row-${verse}`) ||
          document.getElementById(`verse-${verse}`);
        if (verseEl) {
          verseEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 350);
    }
  };

  const handlePrevChapter = () => {
    stopAudio();
    if (currentChapter > 1) {
      handleSelectPassage(currentBookId, currentChapter - 1);
    } else {
      const currentIndex = BIBLE_BOOKS.findIndex((b) => b.id === currentBookId);
      if (currentIndex > 0) {
        const prevBook = BIBLE_BOOKS[currentIndex - 1];
        handleSelectPassage(prevBook.id, prevBook.chaptersCount);
      }
    }
  };

  const handleNextChapter = () => {
    stopAudio();
    if (currentChapter < currentBook.chaptersCount) {
      handleSelectPassage(currentBookId, currentChapter + 1);
    } else {
      const currentIndex = BIBLE_BOOKS.findIndex((b) => b.id === currentBookId);
      if (currentIndex < BIBLE_BOOKS.length - 1) {
        const nextBook = BIBLE_BOOKS[currentIndex + 1];
        handleSelectPassage(nextBook.id, 1);
      }
    }
  };

  // Annotation Save / Remove
  const handleSaveAnnotation = (
    color?: HighlightColor,
    note?: string
  ) => {
    if (!selectedVerseForModal) return;
    const targetBookId = selectedVerseLocation?.bookId || currentBookId;
    const targetChapter = selectedVerseLocation?.chapter || currentChapter;
    const targetVerses =
      selectedVersesForModal.length > 0 ? selectedVersesForModal : [selectedVerseForModal];

    setAnnotations((prev) => {
      const next = { ...prev };
      targetVerses.forEach((v, idx) => {
        const key = `${targetBookId}-${targetChapter}-${v.number}`;
        const existing = next[key];
        const verseNote = idx === 0 ? note : existing?.note;
        if (!color && !verseNote) {
          delete next[key];
        } else {
          next[key] = {
            id: key,
            bookId: targetBookId,
            chapter: targetChapter,
            verse: v.number,
            color,
            note: verseNote,
            createdAt: existing?.createdAt || Date.now(),
          };
        }
      });
      return next;
    });
  };

  const handleRemoveAnnotationByKey = (key: string) => {
    setAnnotations((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleSaveInlineNote = (
    verseNumber: number,
    noteText: string,
    color?: HighlightColor
  ) => {
    const key = `${currentBookId}-${currentChapter}-${verseNumber}`;
    const existing = annotations[key];
    const finalColor = color !== undefined ? color : existing?.color;
    const trimmed = noteText.trim();

    if (!finalColor && !trimmed) {
      const next = { ...annotations };
      delete next[key];
      setAnnotations(next);
      return;
    }

    setAnnotations((prev) => ({
      ...prev,
      [key]: {
        id: key,
        bookId: currentBookId,
        chapter: currentChapter,
        verse: verseNumber,
        color: finalColor,
        note: trimmed || undefined,
        createdAt: existing?.createdAt || Date.now(),
      },
    }));
  };

  // Quick Verse Marker toggle
  const handleQuickHighlightVerse = (
    verse: VerseData,
    color: HighlightColor,
    bookId?: string,
    chapter?: number
  ) => {
    const targetBookId = bookId || currentBookId;
    const targetChapter = chapter || currentChapter;
    const key = `${targetBookId}-${targetChapter}-${verse.number}`;
    const existing = annotations[key];

    if (existing?.color === color) {
      if (!existing.note) {
        const next = { ...annotations };
        delete next[key];
        setAnnotations(next);
      } else {
        setAnnotations((prev) => ({
          ...prev,
          [key]: {
            ...existing,
            color: undefined,
          },
        }));
      }
      return;
    }

    setAnnotations((prev) => ({
      ...prev,
      [key]: {
        id: key,
        bookId: targetBookId,
        chapter: targetChapter,
        verse: verse.number,
        color,
        note: existing?.note,
        createdAt: existing?.createdAt || Date.now(),
      },
    }));
  };

  const handleApplyHighlightToVerses = (
    verses: VerseData[],
    color: HighlightColor | undefined,
    bookId?: string,
    chapter?: number
  ) => {
    const targetBookId = bookId || currentBookId;
    const targetChapter = chapter || currentChapter;
    setAnnotations((prev) => {
      const next = { ...prev };
      for (const v of verses) {
        const key = `${targetBookId}-${targetChapter}-${v.number}`;
        const existing = next[key];
        if (!color) {
          if (existing?.note) {
            next[key] = { ...existing, color: undefined };
          } else {
            delete next[key];
          }
        } else {
          next[key] = {
            id: key,
            bookId: targetBookId,
            chapter: targetChapter,
            verse: v.number,
            color,
            note: existing?.note,
            createdAt: existing?.createdAt || Date.now(),
          };
        }
      }
      return next;
    });
  };

  // Chapter Bookmark Toggle / Remove
  const handleToggleChapterBookmark = (bookId: string, chapter: number) => {
    const key = `ch-${bookId}-${chapter}`;
    setBookmarks((prev) => {
      const next = { ...prev };
      if (next[key]) {
        delete next[key];
      } else {
        const book = BIBLE_BOOKS.find((b) => b.id === bookId);
        const highlight = getChapterHighlight(bookId, chapter);
        next[key] = {
          id: key,
          bookId,
          chapter,
          timestamp: Date.now(),
          label: `${book?.name || bookId} ${chapter} — ${highlight}`,
        };
      }
      return next;
    });
  };

  // Versículo Bookmark Toggle / Salvar Versículo nos Favoritos
  const handleToggleVerseBookmark = (bookId: string, chapter: number, verseNumber: number) => {
    const key = `verse-${bookId}-${chapter}-${verseNumber}`;
    setBookmarks((prev) => {
      const next = { ...prev };
      if (next[key]) {
        delete next[key];
      } else {
        const book = BIBLE_BOOKS.find((b) => b.id === bookId);
        next[key] = {
          id: key,
          bookId,
          chapter,
          verse: verseNumber,
          timestamp: Date.now(),
          label: `${book?.name || bookId} ${chapter}:${verseNumber}`,
        };
      }
      return next;
    });
  };

  const handleToggleVersesBookmark = (bookId: string, chapter: number, verseNumbers: number[]) => {
    if (verseNumbers.length === 0) return;
    const book = BIBLE_BOOKS.find((b) => b.id === bookId);
    setBookmarks((prev) => {
      const next = { ...prev };
      const allSaved = verseNumbers.every((vn) => !!next[`verse-${bookId}-${chapter}-${vn}`]);
      for (const vn of verseNumbers) {
        const key = `verse-${bookId}-${chapter}-${vn}`;
        if (allSaved) {
          delete next[key];
        } else if (!next[key]) {
          next[key] = {
            id: key,
            bookId,
            chapter,
            verse: vn,
            timestamp: Date.now(),
            label: `${book?.name || bookId} ${chapter}:${vn}`,
          };
        }
      }
      return next;
    });
  };

  const handleRemoveBookmark = (id: string) => {
    setBookmarks((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  // Auto-hiding Bars on scroll (desaparecem ao rolar para baixo, reaparecem ao rolar para cima ou tocar)
  const [areBarsVisible, setAreBarsVisible] = useState<boolean>(true);
  const lastScrollYRef = useRef<number>(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const diff = currentScrollY - lastScrollYRef.current;

      if (currentScrollY < 60) {
        setAreBarsVisible(true);
      } else if (diff > 12 && currentScrollY > 70) {
        setAreBarsVisible(false);
      } else if (diff < -15) {
        setAreBarsVisible(true);
      }

      lastScrollYRef.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Screen Wake Lock API (Manter tela do celular sempre acesa durante a leitura)
  const [wakeLockActive, setWakeLockActive] = useState<boolean>(false);
  const wakeLockSentinelRef = useRef<WakeLockSentinel | null>(null);

  const requestWakeLock = async () => {
    if ('wakeLock' in navigator) {
      try {
        const sentinel = await navigator.wakeLock.request('screen');
        wakeLockSentinelRef.current = sentinel;
        setWakeLockActive(true);
        sentinel.addEventListener('release', () => {
          setWakeLockActive(false);
          wakeLockSentinelRef.current = null;
        });
      } catch (err) {
        console.warn('Screen Wake Lock request failed:', err);
        setWakeLockActive(false);
      }
    }
  };

  const releaseWakeLock = () => {
    if (wakeLockSentinelRef.current) {
      wakeLockSentinelRef.current.release().catch(() => {});
      wakeLockSentinelRef.current = null;
    }
    setWakeLockActive(false);
  };

  const handleToggleWakeLock = () => {
    if (wakeLockActive) {
      releaseWakeLock();
    } else {
      requestWakeLock();
    }
  };

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && wakeLockActive) {
        requestWakeLock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      releaseWakeLock();
    };
  }, [wakeLockActive]);

  // Tactile editorial wallpapers: Branco Suave, Areia, Palha, Sépia, Grafite, Azul-Marinho, Marrom e Preto Puro
  const getThemeClass = () => {
    switch (settings.theme) {
      case 'branco':
      case 'branco-suave':
        return 'wallpaper-branco';
      case 'areia':
      case 'light':
        return 'wallpaper-areia';
      case 'palha':
        return 'wallpaper-palha';
      case 'sepia':
        return 'wallpaper-sepia';
      case 'grafite':
        return 'wallpaper-grafite';
      case 'azul':
        return 'wallpaper-azul';
      case 'marrom':
        return 'wallpaper-marrom';
      case 'preto':
      case 'escuro':
      case 'dark':
        return 'wallpaper-preto';
      default:
        return 'wallpaper-branco';
    }
  };

  const handleToggleNightMode = () => {
    setSettings((prev) => {
      const isCurrentlyDark =
        prev.theme === 'preto' ||
        prev.theme === 'escuro' ||
        prev.theme === 'grafite' ||
        prev.theme === 'azul' ||
        prev.theme === 'marrom' ||
        prev.theme === 'dark';

      return {
        ...prev,
        theme: isCurrentlyDark ? 'branco' : 'grafite',
      };
    });
  };

  const totalBookmarksCount = Object.keys(bookmarks).length;
  const activePrayersCount = prayers.filter((p) => !p.answered).length;

  return (
    <div className={`min-h-screen flex flex-col font-sans mana-theme-shell ${getThemeClass()}`}>
      {/* Top Application Header - Oculto no Modo Foco para leitura imersiva completa */}
      {!isFocusMode && (
        <Header
          bookName={currentBook.name}
          chapterNumber={currentChapter}
          settings={settings}
          isAudioPlaying={isAudioPlaying}
          isAudioPaused={isAudioPaused}
          isFilamentOpen={isFilamentOpen}
          notesCount={currentChapterNotes.length}
          isChapterBookmarked={isCurrentChapterBookmarked}
          bookmarksCount={totalBookmarksCount}
          activePrayersCount={activePrayersCount}
          readingPlanProgressPercent={activePlanStats.percent}
          isFocusMode={isFocusMode}
          onToggleFocusMode={() => setIsFocusMode(!isFocusMode)}
          onOpenVerseOfTheDay={() => setIsVerseOfTheDayOpen(true)}
          onOpenPrayerJournal={() => setIsPrayerJournalOpen(true)}
          onOpenDictionary={() => setIsDictionaryOpen(true)}
          onOpenReadingPlan={() => setIsReadingPlanOpen(true)}
          onOpenBookPicker={() => setIsBookPickerOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenAnnotations={() => setIsAnnotationsOpen(true)}
          onToggleFilament={() => setIsFilamentOpen(!isFilamentOpen)}
          onToggleAudio={toggleAudio}
          onToggleChapterBookmark={() => handleToggleChapterBookmark(currentBookId, currentChapter)}
          onSelectVersion={(v) =>
            setSettings((s) => ({
              ...s,
              primaryVersion: v,
              secondaryVersion:
                s.secondaryVersion === v
                  ? VERSION_KEYS.find((k) => k !== v) || 'ARA'
                  : s.secondaryVersion,
            }))
          }
          onSelectTheme={(theme) => setSettings((s) => ({ ...s, theme }))}
          onUpdateSettings={(newSettings) => setSettings((s) => ({ ...s, ...newSettings }))}
          onToggleNightMode={handleToggleNightMode}
          onOpenContribution={() => setIsContributionOpen(true)}
          areBarsVisible={areBarsVisible}
          wakeLockActive={wakeLockActive}
          onToggleWakeLock={handleToggleWakeLock}
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          onBack={() => setActiveTab('inicio')}
          onOpenChronologicalPlan={() => setIsChronologicalOpen(true)}
        />
      )}

      {/* Main Container Layout */}
      <main className="flex-1 flex overflow-x-hidden relative pb-16 sm:pb-0">
        {activeTab === 'inicio' ? (
          <HomeScreen
            currentBookId={currentBookId}
            currentChapter={currentChapter}
            settings={settings}
            activePlan={activePlan}
            activePlanProgress={planProgressMap[activePlan.id]}
            bookmarks={bookmarks}
            annotations={annotations}
            activePrayersCount={activePrayersCount}
            onContinueReading={() => {
              setActiveTab('biblia');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenBookPicker={() => setIsBookPickerOpen(true)}
            onOpenSearch={() => setIsSearchOpen(true)}
            onOpenReadingPlan={() => {
              setActiveTab('planos');
              setIsReadingPlanOpen(true);
            }}
            onOpenBookmarks={() => {
              setActiveTab('favoritos');
              setIsAnnotationsOpen(true);
            }}
            onOpenPrayerJournal={() => setIsPrayerJournalOpen(true)}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onSelectPassage={(bId, ch, v) => {
              handleSelectPassage(bId, ch, v);
            }}
            onToggleVerseBookmark={handleToggleVerseBookmark}
            onOpenCoverModal={() => setIsCoverOpen(true)}
            onOpenChronologicalPlan={() => setIsChronologicalOpen(true)}
            chronologicalCurrentDay={chronologicalStats.currentDay}
            chronologicalPercent={chronologicalStats.percent}
            onOpenVerseOfTheDay={(verse) => {
              setSelectedDailyVerse(verse);
              setIsVerseOfTheDayOpen(true);
            }}
            onShareVerse={(text, ref) => {
              if (navigator.share) {
                navigator.share({ title: ref, text: `"${text}" — ${ref}` }).catch(() => {});
              } else {
                navigator.clipboard.writeText(`"${text}" — ${ref}`);
              }
            }}
          />
        ) : activeTab === 'perfil' ? (
          <ProfileScreen
            settings={settings}
            streakDays={activePlanStats.streak}
            totalBookmarksCount={totalBookmarksCount}
            totalAnnotationsCount={Object.keys(annotations).length}
            activePrayersCount={activePrayersCount}
            onUpdateSettings={(newSettings) => setSettings((s) => ({ ...s, ...newSettings }))}
            onOpenReadingPlan={() => {
              setActiveTab('planos');
              setIsReadingPlanOpen(true);
            }}
            onOpenPrayerJournal={() => setIsPrayerJournalOpen(true)}
            onOpenDictionary={() => setIsDictionaryOpen(true)}
            onOpenContribution={() => setIsContributionOpen(true)}
            onOpenBookmarks={() => {
              setActiveTab('favoritos');
              setIsAnnotationsOpen(true);
            }}
            onOpenSettingsModal={() => setIsSettingsOpen(true)}
            onOpenCoverModal={() => setIsCoverOpen(true)}
          />
        ) : (
          <>
            <div className={`flex-1 transition-all duration-300 ${isFilamentOpen && !isFocusMode ? 'xl:mr-[500px]' : ''}`}>
              <BibleReader
                chapterData={chapterData}
                settings={settings}
                bookmarks={bookmarks}
                onBackToHome={() => setActiveTab('inicio')}
                annotations={currentChapterAnnotations}
                allAnnotations={annotations}
                studyNotes={currentChapterNotes}
                speakingVerseNumber={speakingVerseNumber}
                isLoading={isChapterLoading}
                isChapterBookmarked={isCurrentChapterBookmarked}
                isAudioPlaying={isAudioPlaying}
                isFocusMode={isFocusMode}
                onToggleFocusMode={() => setIsFocusMode((prev) => !prev)}
                activePlanTitle={activePlan.title}
                activePlanSegment={currentMatchingPlanSegment}
                isPlanSegmentCompleted={isCurrentMatchingSegmentCompleted}
                onVerseClick={(verse, bId, ch) => {
                  setSelectedVerseForModal(verse);
                  setSelectedVersesForModal([verse]);
                  setSelectedVerseLocation({ bookId: bId || currentBookId, chapter: ch || currentChapter });
                  setVerseModalTab('anotar');
                }}
                onShareVerse={(verse, bId, ch) => {
                  setSelectedVerseForModal(verse);
                  setSelectedVersesForModal([verse]);
                  setSelectedVerseLocation({ bookId: bId || currentBookId, chapter: ch || currentChapter });
                  setVerseModalTab('compartilhar');
                }}
                onShareVerses={(verses, bId, ch) => {
                  if (verses.length === 0) return;
                  setSelectedVerseForModal(verses[0]);
                  setSelectedVersesForModal(verses);
                  setSelectedVerseLocation({ bookId: bId || currentBookId, chapter: ch || currentChapter });
                  setVerseModalTab('compartilhar');
                }}
                onOpenVerseNote={(verse, bId, ch) => {
                  setSelectedVerseForModal(verse);
                  setSelectedVersesForModal([verse]);
                  setSelectedVerseLocation({ bookId: bId || currentBookId, chapter: ch || currentChapter });
                  setVerseModalTab('anotar');
                }}
                onOpenVersesNote={(verses, bId, ch) => {
                  if (verses.length === 0) return;
                  setSelectedVerseForModal(verses[0]);
                  setSelectedVersesForModal(verses);
                  setSelectedVerseLocation({ bookId: bId || currentBookId, chapter: ch || currentChapter });
                  setVerseModalTab('anotar');
                }}
                onOpenPastorCommentary={(verse, bId, ch) => {
                  setSelectedVerseForModal(verse);
                  setSelectedVersesForModal([verse]);
                  setSelectedVerseLocation({ bookId: bId || currentBookId, chapter: ch || currentChapter });
                  setVerseModalTab('comentario');
                }}
                onPrevChapter={handlePrevChapter}
                onNextChapter={handleNextChapter}
                onToggleAudio={toggleAudio}
                onOpenFilamentNote={(note) => {
                  setIsFilamentOpen(true);
                  setFilamentTab('estudo');
                }}
                onUpdateSettings={(newSettings) => setSettings((s) => ({ ...s, ...newSettings }))}
                onQuickHighlightVerse={handleQuickHighlightVerse}
                onApplyHighlightToVerses={handleApplyHighlightToVerses}
                onRemoveAnnotation={(verseNumber, bId, ch) =>
                  handleRemoveAnnotationByKey(`${bId || currentBookId}-${ch || currentChapter}-${verseNumber}`)
                }
                onSaveInlineNote={handleSaveInlineNote}
                onToggleChapterBookmark={handleToggleChapterBookmark}
                onToggleVerseBookmark={handleToggleVerseBookmark}
                onToggleVersesBookmark={handleToggleVersesBookmark}
                onTogglePlanSegment={(segId) => handleTogglePlanSegment(activePlan.id, segId)}
                onOpenReadingPlan={() => setIsReadingPlanOpen(true)}
                wakeLockActive={wakeLockActive}
                onToggleWakeLock={handleToggleWakeLock}
                areBarsVisible={areBarsVisible}
                onToggleBarsVisibility={() => setAreBarsVisible((prev) => !prev)}
                extraChapters={extraChapters}
                isLoadingNextChapter={isLoadingNextChapter}
                hasNextChapter={hasNextChapter}
                onLoadNextChapterContinuous={handleLoadNextChapterContinuous}
                onActiveChapterVisible={handleActiveChapterVisible}
                onSelectPassage={handleSelectPassage}
              />
            </div>

            {/* Filament Companion Sidebar Panel */}
            <FilamentPanel
              isOpen={isFilamentOpen && !isFocusMode}
              onClose={() => setIsFilamentOpen(false)}
              activeTab={filamentTab}
              onChangeTab={setFilamentTab}
              chapterData={chapterData}
              bookName={currentBook.name}
              theme={settings.theme}
              onSelectPassage={handleSelectPassage}
            />
          </>
        )}
      </main>

      {/* Modals */}
      <BookChapterPicker
        isOpen={isBookPickerOpen}
        onClose={() => setIsBookPickerOpen(false)}
        currentBookId={currentBookId}
        currentChapter={currentChapter}
        currentVersion={settings.primaryVersion}
        onSelectPassage={handleSelectPassage}
      />

      <ReaderSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={(newSettings) => setSettings((s) => ({ ...s, ...newSettings }))}
      />

      <VerseActionModal
        isOpen={!!selectedVerseForModal}
        onClose={() => {
          setSelectedVerseForModal(null);
          setSelectedVersesForModal([]);
          setSelectedVerseLocation(null);
        }}
        verse={selectedVerseForModal}
        selectedVerses={selectedVersesForModal}
        bookName={
          (BIBLE_BOOKS.find((b) => b.id === (selectedVerseLocation?.bookId || currentBookId)) || currentBook).name
        }
        bookId={selectedVerseLocation?.bookId || currentBookId}
        chapterNumber={selectedVerseLocation?.chapter || currentChapter}
        currentVersion={settings.primaryVersion}
        initialTab={verseModalTab}
        existingAnnotation={
          selectedVerseForModal
            ? annotations[
                `${selectedVerseLocation?.bookId || currentBookId}-${selectedVerseLocation?.chapter || currentChapter}-${selectedVerseForModal.number}`
              ]
            : undefined
        }
        onSaveAnnotation={handleSaveAnnotation}
        onRemoveAnnotation={() => {
          if (selectedVerseForModal) {
            const bId = selectedVerseLocation?.bookId || currentBookId;
            const ch = selectedVerseLocation?.chapter || currentChapter;
            handleRemoveAnnotationByKey(`${bId}-${ch}-${selectedVerseForModal.number}`);
          }
        }}
        onOpenFilamentTab={(tab) => {
          setIsFilamentOpen(true);
          setFilamentTab(tab);
        }}
        onSelectPassage={(bookId, chapter, verse) => {
          handleSelectPassage(bookId, chapter);
          if (verse) {
            setTimeout(() => {
              const el = document.getElementById(`verse-row-${verse}`);
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 300);
          }
        }}
      />

      <ContributionModal
        isOpen={isContributionOpen}
        onClose={() => setIsContributionOpen(false)}
      />

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        currentVersion={settings.primaryVersion}
        onSelectPassage={handleSelectPassage}
      />

      <AnnotationsModal
        isOpen={isAnnotationsOpen}
        onClose={() => setIsAnnotationsOpen(false)}
        annotations={annotations}
        bookmarks={bookmarks}
        currentBookId={currentBookId}
        currentChapter={currentChapter}
        onSelectPassage={handleSelectPassage}
        onRemoveAnnotation={handleRemoveAnnotationByKey}
        onToggleChapterBookmark={handleToggleChapterBookmark}
        onRemoveBookmark={handleRemoveBookmark}
      />

      <ReadingPlanModal
        isOpen={isReadingPlanOpen}
        onClose={() => setIsReadingPlanOpen(false)}
        activePlanId={activePlanId}
        planProgressMap={planProgressMap}
        onSelectPassage={handleSelectPassage}
        onToggleSegment={handleTogglePlanSegment}
        onSelectActivePlan={handleSelectActivePlan}
        onResetPlanProgress={handleResetPlanProgress}
      />

      <ChronologicalReadingModal
        isOpen={isChronologicalOpen}
        onClose={() => setIsChronologicalOpen(false)}
        progress={planProgressMap[PLANO_CRONOLOGICO.id]}
        onSelectPassage={(bId, ch) => {
          handleSelectActivePlan(PLANO_CRONOLOGICO.id);
          handleSelectPassage(bId, ch);
        }}
        onToggleSegment={handleTogglePlanSegment}
        onMarkDayComplete={handleMarkDaySegmentsComplete}
        onResetProgress={handleResetPlanProgress}
      />

      <VerseOfTheDayModal
        isOpen={isVerseOfTheDayOpen}
        onClose={() => {
          setIsVerseOfTheDayOpen(false);
          setSelectedDailyVerse(undefined);
        }}
        onSelectPassage={handleSelectPassage}
        initialVerse={selectedDailyVerse}
      />

      <PrayerJournalModal
        isOpen={isPrayerJournalOpen}
        onClose={() => setIsPrayerJournalOpen(false)}
        prayers={prayers}
        onAddPrayer={handleAddPrayer}
        onToggleAnswered={handleToggleAnsweredPrayer}
        onDeletePrayer={handleDeletePrayer}
        onSelectPassage={handleSelectPassage}
      />

      <BibleDictionaryModal
        isOpen={isDictionaryOpen}
        onClose={() => setIsDictionaryOpen(false)}
        onSelectPassage={handleSelectPassage}
      />

      {/* Capa Oficial da Bíblia de Estudo Maná */}
      <CoverModal
        isOpen={isCoverOpen}
        onClose={() => setIsCoverOpen(false)}
        onStartReading={() => {
          setIsCoverOpen(false);
          setActiveTab('biblia');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        currentBookName={currentBook.name}
        currentChapter={currentChapter}
        currentVersion={settings.primaryVersion}
      />

      {/* Persistent Floating Audio Player when listening */}
      {isAudioPlaying && (
        <AudioFloatingBar
          isPlaying={isAudioPlaying}
          isPaused={isAudioPaused}
          isBuffering={isAudioBuffering}
          currentBookName={currentBook.name}
          currentChapter={currentChapter}
          speakingVerseNumber={speakingVerseNumber}
          totalVerses={chapterData.verses.length}
          settings={settings}
          onTogglePlay={toggleAudio}
          onStop={stopAudio}
          onPrevVerse={handlePrevVerse}
          onNextVerse={handleNextVerse}
          onSeekVerse={handleSeekVerse}
          onUpdateSettings={(newSettings) => {
            setSettings((s) => ({ ...s, ...newSettings }));
            if (newSettings.audioSpeed !== undefined) {
              if (audioElementRef.current) {
                audioElementRef.current.playbackRate = newSettings.audioSpeed;
              } else if (!isAudioPaused) {
                setTimeout(() => {
                  startAudio(audioIndexRef.current);
                }, 60);
              }
            }
            if (newSettings.humanVoiceId !== undefined) {
              setTimeout(() => {
                startAudio(audioIndexRef.current, newSettings.humanVoiceId);
              }, 40);
            }
          }}
        />
      )}

      {/* Mobile Bottom Navigation Bar (Início, Bíblia, Planos, Favoritos, Perfil) */}
      {!isFocusMode && (
        <MobileBottomNav
          isVisible={areBarsVisible}
          activeTab={activeTab}
          bookmarksCount={totalBookmarksCount}
          annotationsCount={Object.keys(annotations).length}
          settings={settings}
          onSelectTab={handleSelectTab}
        />
      )}

      {/* PWA Install discrete prompt & iOS modal guide */}
      <PWAInstallBanner />

      {/* Splash Screen de abertura rápida com logo dourado Maná */}
      <SplashScreen />
    </div>
  );
}
