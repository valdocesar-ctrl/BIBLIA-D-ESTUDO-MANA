import React, { useMemo, useState } from 'react';
import { ReadingPlanProgress, ReadingSegment } from '../types';
import { PLANO_CRONOLOGICO, getPlanStats } from '../data/readingPlans';
import { hapticTap, hapticSoft, hapticSuccess } from '../utils/haptics';
import {
  X,
  CheckCircle2,
  Circle,
  BookOpen,
  ArrowRight,
  Search,
  RotateCcw,
  Check,
  CalendarClock,
  Play,
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  progress?: ReadingPlanProgress;
  onSelectPassage: (bookId: string, chapter: number) => void;
  onToggleSegment: (planId: string, segmentId: string) => void;
  onMarkDayComplete: (planId: string, segmentIds: string[]) => void;
  onResetProgress: (planId: string) => void;
}

const ERA_FILTERS = [
  { id: 'all', label: 'Toda a Bíblia' },
  { id: 'patriarcas', label: 'Gênesis & Jó', books: ['gn', 'jo_at'] },
  { id: 'exodo', label: 'Êxodo & Lei', books: ['ex', 'lv', 'nm', 'dt'] },
  { id: 'historia', label: 'Juízes & Reis', books: ['js', 'jz', 'rt', '1sm', '2sm', '1cr', '1rs', '2cr', '2rs'] },
  { id: 'sabedoria', label: 'Salmos & Sabedoria', books: ['sl', 'pv', 'ec', 'ct'] },
  {
    id: 'profetas',
    label: 'Profetas & Exílio',
    books: ['ob', 'jl', 'jn', 'am', 'os', 'is', 'mq', 'na', 'sf', 'hc', 'jr', 'lm', 'ez', 'dn', 'ed', 'ag', 'zc', 'et', 'ne', 'ml'],
  },
  { id: 'evangelhos', label: 'Evangelhos', books: ['lc', 'mt', 'mc', 'jo'] },
  {
    id: 'igreja',
    label: 'Atos & Cartas',
    books: ['at', 'tg', 'gl', '1ts', '2ts', '1co', '2co', 'rm', 'ef', 'fp', 'cl', 'fm', '1tm', 'tt', '1pe', '2pe', '2tm', 'hb', 'jd', '1jo', '2jo', '3jo'],
  },
  { id: 'apocalipse', label: 'Apocalipse', books: ['ap'] },
] as const;

function countChaptersInSegments(segments: ReadingSegment[]): number {
  return segments.reduce((acc, s) => acc + (s.endChapter - s.startChapter + 1), 0);
}

function getSegmentChapters(seg: ReadingSegment): number[] {
  const arr: number[] = [];
  for (let c = seg.startChapter; c <= seg.endChapter; c++) {
    arr.push(c);
  }
  return arr;
}

export const ChronologicalReadingModal: React.FC<Props> = ({
  isOpen,
  onClose,
  progress,
  onSelectPassage,
  onToggleSegment,
  onMarkDayComplete,
  onResetProgress,
}) => {
  const [filterMode, setFilterMode] = useState<'todos' | 'pendentes' | 'concluidos'>('todos');
  const [eraFilter, setEraFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const completedIds = progress?.completedSegmentIds || [];

  const stats = useMemo(
    () => getPlanStats(PLANO_CRONOLOGICO, progress),
    [progress]
  );

  const { totalChaptersCount, readChaptersCount, chapterPercent } = useMemo(() => {
    const total = countChaptersInSegments(PLANO_CRONOLOGICO.segments);
    const completedSet = new Set(completedIds);
    const read = PLANO_CRONOLOGICO.segments
      .filter((s) => completedSet.has(s.id))
      .reduce((acc, s) => acc + (s.endChapter - s.startChapter + 1), 0);
    return {
      totalChaptersCount: total,
      readChaptersCount: read,
      chapterPercent: total > 0 ? Math.round((read / total) * 100) : 0,
    };
  }, [completedIds]);

  const groupedByDay = useMemo(() => {
    const map = new Map<number, ReadingSegment[]>();
    PLANO_CRONOLOGICO.segments.forEach((seg) => {
      const list = map.get(seg.dayNumber) || [];
      list.push(seg);
      map.set(seg.dayNumber, list);
    });

    const completedSet = new Set(completedIds);
    const q = searchQuery.toLowerCase().trim();
    const activeEraObj = ERA_FILTERS.find((e) => e.id === eraFilter);

    return Array.from(map.entries())
      .filter(([dayNumber, segments]) => {
        const allDone = segments.every((s) => completedSet.has(s.id));
        if (filterMode === 'pendentes' && allDone) return false;
        if (filterMode === 'concluidos' && !allDone) return false;

        if (activeEraObj && 'books' in activeEraObj) {
          const allowed = activeEraObj.books as readonly string[];
          if (!segments.some((s) => allowed.includes(s.bookId))) return false;
        }

        if (q) {
          const matchesDay =
            `dia ${dayNumber}`.includes(q) || String(dayNumber) === q;
          const matchesSegment = segments.some(
            (s) =>
              s.bookName.toLowerCase().includes(q) ||
              s.label.toLowerCase().includes(q) ||
              (s.focusTheme && s.focusTheme.toLowerCase().includes(q))
          );
          if (!matchesDay && !matchesSegment) return false;
        }
        return true;
      })
      .sort(([a], [b]) => a - b);
  }, [completedIds, filterMode, eraFilter, searchQuery]);

  if (!isOpen) return null;

  const firstPendingOfToday =
    stats.currentDaySegments.find((s) => !completedIds.includes(s.id)) ||
    stats.currentDaySegments[0];

  const handleOpenReading = (bookId: string, chapter: number) => {
    hapticSoft();
    onSelectPassage(bookId, chapter);
    onClose();
  };

  const handleMarkDayAsRead = (segments: ReadingSegment[]) => {
    const pendingIds = segments
      .filter((s) => !completedIds.includes(s.id))
      .map((s) => s.id);
    if (pendingIds.length > 0) {
      hapticSuccess();
      onMarkDayComplete(PLANO_CRONOLOGICO.id, pendingIds);
    }
  };

  const hasAnyProgress = completedIds.length > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[#050A14]/80 backdrop-blur-md animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#0B1426] border border-[rgba(201,162,77,0.32)] text-[#E8E6E1] rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-[0_24px_80px_rgba(0,0,0,0.7)] overflow-hidden"
      >
        {/* Top Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-[rgba(201,162,77,0.2)] bg-[#0E182E] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#121C33] border border-[rgba(201,162,77,0.45)] flex items-center justify-center text-[#C9A24D] shrink-0 shadow-[0_0_16px_rgba(201,162,77,0.16)]">
              <CalendarClock className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-serif font-bold text-lg sm:text-xl text-[#F5F2EA] tracking-tight truncate">
                Leitura Cronológica
              </h3>
              <p className="text-xs text-[#E8E6E1]/65 truncate">
                365 dias na ordem dos fatos · Gênesis, Jó, Êxodo até Apocalipse
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => {
                  hapticTap();
                  setConfirmReset(true);
                }}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full bg-white/[0.05] hover:bg-white/[0.1] text-[#E8E6E1]/70 hover:text-[#C9A24D] transition cursor-pointer"
                title="Reiniciar progresso cronológico"
                aria-label="Reiniciar progresso cronológico"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            ) : (
              <div className="flex items-center gap-1.5 bg-[#121C33] border border-[rgba(201,162,77,0.3)] rounded-full px-3 py-1.5 text-xs">
                <span className="text-[#E8E6E1]/80">Reiniciar?</span>
                <button
                  type="button"
                  onClick={() => {
                    hapticTap();
                    onResetProgress(PLANO_CRONOLOGICO.id);
                    setConfirmReset(false);
                  }}
                  className="px-2 py-0.5 rounded-full bg-[#C9A24D] text-[#0B1426] font-bold cursor-pointer"
                >
                  Sim
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2 py-0.5 rounded-full bg-white/10 text-[#E8E6E1] cursor-pointer"
                >
                  Não
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                hapticTap();
                onClose();
              }}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full bg-white/[0.06] hover:bg-white/[0.14] text-[#E8E6E1]/80 hover:text-[#C9A24D] transition cursor-pointer"
              title="Fechar"
              aria-label="Fechar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto flex-1 p-4 sm:p-6 space-y-5">
          {/* 1. Barra de Progresso & Retomada */}
          <div className="bg-[#121C33] border border-[rgba(201,162,77,0.22)] rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-[#C9A24D]">
                  Progresso da Jornada · {stats.streak} {stats.streak === 1 ? 'dia seguido' : 'dias seguidos'}
                </div>
                <div className="mt-1 flex items-baseline gap-2.5">
                  <span className="font-serif font-bold text-2xl sm:text-3xl text-[#F5F2EA] tabular-nums">
                    {chapterPercent}%
                  </span>
                  <span className="text-xs sm:text-sm text-[#E8E6E1]/70 font-mono tabular-nums">
                    {readChaptersCount} de {totalChaptersCount} capítulos lidos
                  </span>
                </div>
              </div>

              {firstPendingOfToday && !stats.isFinished && (
                <button
                  type="button"
                  onClick={() =>
                    handleOpenReading(
                      firstPendingOfToday.bookId,
                      firstPendingOfToday.startChapter
                    )
                  }
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#C9A24D] hover:bg-[#D5B261] text-[#0B1426] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-[0_6px_20px_rgba(201,162,77,0.28)] active:scale-95 shrink-0"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {hasAnyProgress
                      ? `Continuar do Dia ${stats.currentDay}`
                      : 'Iniciar Dia 1'}
                  </span>
                </button>
              )}
            </div>

            {/* Progress Bar */}
            <div>
              <div className="w-full h-2.5 bg-white/[0.08] rounded-full overflow-hidden border border-white/[0.06]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#C9A24D] via-[#E8CB7D] to-[#C9A24D] transition-all duration-300 shadow-[0_0_10px_rgba(201,162,77,0.5)]"
                  style={{ width: `${Math.max(chapterPercent, readChaptersCount > 0 ? 2 : 0)}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-[#E8E6E1]/60 font-mono tabular-nums">
                <span>Dia atual: {stats.currentDay} / 365</span>
                <span>{stats.completedCount}/{stats.totalSegments} trechos concluídos</span>
              </div>
            </div>
          </div>

          {/* 2. Leitura do Dia em Destaque */}
          {stats.currentDaySegments.length > 0 && !stats.isFinished ? (
            <div className="relative overflow-hidden bg-gradient-to-br from-[#16233F] via-[#121C33] to-[#0E172B] border border-[rgba(201,162,77,0.45)] rounded-2xl p-5 shadow-[0_12px_36px_rgba(0,0,0,0.35)]">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-[#E8CB7D] flex items-center gap-2">
                    <span>Leitura do Dia em Destaque</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">Dia {stats.currentDay} de 365</span>
                  </div>

                  <h4 className="font-serif font-bold text-xl sm:text-2xl text-[#F5F2EA]">
                    {stats.currentDaySegments.map((s) => s.label).join(' · ')}
                  </h4>

                  {stats.currentDaySegments[0]?.focusTheme && (
                    <p className="text-xs text-[#E8E6E1]/70">
                      Período histórico: {stats.currentDaySegments[0].focusTheme}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {!stats.currentDayCompleted && (
                    <button
                      type="button"
                      onClick={() => handleMarkDayAsRead(stats.currentDaySegments)}
                      className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-[rgba(201,162,77,0.45)] text-[#E8CB7D] font-semibold text-xs sm:text-sm flex items-center gap-2 transition cursor-pointer active:scale-95 whitespace-nowrap"
                    >
                      <Check className="w-4 h-4 stroke-[2.2]" />
                      <span>Marcar como lida</span>
                    </button>
                  )}

                  {firstPendingOfToday && (
                    <button
                      type="button"
                      onClick={() =>
                        handleOpenReading(
                          firstPendingOfToday.bookId,
                          firstPendingOfToday.startChapter
                        )
                      }
                      className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#C9A24D] hover:bg-[#D5B261] text-[#0B1426] font-bold text-xs sm:text-sm flex items-center gap-2 transition cursor-pointer shadow-md active:scale-95 whitespace-nowrap"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>Ler agora</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Capítulos do dia destacados e clicáveis */}
              <div className="mt-4 pt-4 border-t border-[rgba(201,162,77,0.2)] space-y-2.5">
                {stats.currentDaySegments.map((seg) => {
                  const isDone = completedIds.includes(seg.id);
                  const chapters = getSegmentChapters(seg);
                  return (
                    <div
                      key={seg.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-xl bg-[#0B1426]/65 border border-white/[0.08]"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          hapticTap();
                          onToggleSegment(PLANO_CRONOLOGICO.id, seg.id);
                        }}
                        className="flex items-center gap-2.5 text-left cursor-pointer"
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-5 h-5 text-[#C9A24D] shrink-0" />
                        ) : (
                          <Circle className="w-5 h-5 text-[#E8E6E1]/40 hover:text-[#C9A24D] shrink-0" />
                        )}
                        <span
                          className={`text-sm font-serif font-semibold ${
                            isDone ? 'line-through text-[#E8E6E1]/50' : 'text-[#F5F2EA]'
                          }`}
                        >
                          {seg.label}
                        </span>
                      </button>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {chapters.map((ch) => (
                          <button
                            key={ch}
                            type="button"
                            onClick={() => handleOpenReading(seg.bookId, ch)}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-mono tabular-nums font-semibold transition cursor-pointer flex items-center gap-1 border ${
                              isDone
                                ? 'bg-[#C9A24D]/15 text-[#E8CB7D] border-[#C9A24D]/40'
                                : 'bg-white/[0.05] hover:bg-[#C9A24D]/20 text-[#E8E6E1] border-white/10 hover:border-[#C9A24D]/45'
                            }`}
                            title={`Abrir ${seg.bookName} ${ch}`}
                          >
                            {isDone && <Check className="w-3 h-3 text-[#C9A24D]" />}
                            <span>Cap. {ch}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : stats.isFinished ? (
            <div className="bg-[#121C33] border border-[#C9A24D]/50 rounded-2xl p-6 text-center space-y-2">
              <div className="font-serif font-bold text-xl text-[#E8CB7D]">
                Parabéns! Você concluiu os 365 dias da Leitura Cronológica.
              </div>
              <p className="text-xs text-[#E8E6E1]/75">
                Todos os 1.189 capítulos de Gênesis ao Apocalipse foram marcados como lidos.
              </p>
            </div>
          ) : null}

          {/* 3. Filtros por Status, Era Histórica e Busca */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="flex items-center p-1 rounded-xl bg-[#121C33] border border-white/10 text-xs self-start">
                {(
                  [
                    { id: 'todos', label: 'Todos os Dias' },
                    { id: 'pendentes', label: 'Pendentes' },
                    { id: 'concluidos', label: 'Lidos' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      hapticTap();
                      setFilterMode(tab.id);
                    }}
                    className={`px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap ${
                      filterMode === tab.id
                        ? 'bg-[#C9A24D] text-[#0B1426] font-bold shadow-xs'
                        : 'text-[#E8E6E1]/75 hover:text-[#E8E6E1]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative flex-1 sm:max-w-xs">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#C9A24D]/75" />
                <input
                  type="text"
                  placeholder="Buscar livro ou dia (ex.: Jó, Êxodo, Dia 16)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#121C33] border border-white/10 focus:border-[#C9A24D]/60 rounded-xl pl-9 pr-8 py-2 text-xs text-[#E8E6E1] placeholder-[#E8E6E1]/45 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#E8E6E1]/50 hover:text-[#E8E6E1] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Navegação por Era Cronológica */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {ERA_FILTERS.map((era) => {
                const isSelected = eraFilter === era.id;
                return (
                  <button
                    key={era.id}
                    type="button"
                    onClick={() => {
                      hapticTap();
                      setEraFilter(era.id);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer whitespace-nowrap border ${
                      isSelected
                        ? 'bg-[#C9A24D]/20 text-[#E8CB7D] border-[#C9A24D]/55 font-semibold'
                        : 'bg-[#121C33]/80 text-[#E8E6E1]/70 border-white/10 hover:text-[#E8E6E1] hover:border-white/20'
                    }`}
                  >
                    {era.label}
                  </button>
                );
              })}
            </div>

            {/* Lista de Dias Cronológicos */}
            {groupedByDay.length === 0 ? (
              <div className="text-center py-12 text-[#E8E6E1]/55 text-xs border border-dashed border-white/15 rounded-2xl">
                Nenhum dia encontrado para os filtros atuais.
              </div>
            ) : (
              <div className="space-y-2.5">
                {groupedByDay.map(([dayNumber, segments]) => {
                  const allDayDone = segments.every((s) => completedIds.includes(s.id));
                  const isCurrentDay = dayNumber === stats.currentDay;
                  const eraLabel = segments[0]?.focusTheme;

                  return (
                    <div
                      key={dayNumber}
                      className={`rounded-2xl border p-3.5 sm:p-4 transition ${
                        isCurrentDay
                          ? 'bg-[#15223F] border-[rgba(201,162,77,0.55)] shadow-[0_0_18px_rgba(201,162,77,0.12)]'
                          : allDayDone
                          ? 'bg-[#0F192E]/85 border-[rgba(201,162,77,0.22)]'
                          : 'bg-[#121C33]/80 border-white/[0.08]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-serif font-bold text-sm sm:text-base text-[#F5F2EA] tabular-nums">
                            Dia {dayNumber}
                          </span>
                          {eraLabel && (
                            <>
                              <span aria-hidden="true" className="text-[#E8E6E1]/35">·</span>
                              <span className="text-[#C9A24D]/90">{eraLabel}</span>
                            </>
                          )}
                          {isCurrentDay && (
                            <>
                              <span aria-hidden="true" className="text-[#E8E6E1]/35">·</span>
                              <span className="text-[#E8CB7D] font-semibold">Leitura atual</span>
                            </>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          {!allDayDone ? (
                            <button
                              type="button"
                              onClick={() => handleMarkDayAsRead(segments)}
                              className="px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-[#C9A24D] hover:text-[#0B1426] text-[#E8CB7D] border border-[rgba(201,162,77,0.3)] text-[11px] font-semibold transition cursor-pointer flex items-center gap-1"
                            >
                              <Check className="w-3 h-3" />
                              <span>Marcar dia</span>
                            </button>
                          ) : (
                            <span className="text-[11px] font-semibold text-[#C9A24D] flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Lido</span>
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        {segments.map((seg) => {
                          const isDone = completedIds.includes(seg.id);
                          const chapters = getSegmentChapters(seg);
                          return (
                            <div
                              key={seg.id}
                              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-xl border text-xs ${
                                isDone
                                  ? 'bg-[#0B1426]/65 border-[#C9A24D]/25'
                                  : 'bg-[#0B1426]/45 border-white/[0.07]'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  hapticTap();
                                  onToggleSegment(PLANO_CRONOLOGICO.id, seg.id);
                                }}
                                className="flex items-center gap-2.5 text-left flex-1 cursor-pointer"
                              >
                                {isDone ? (
                                  <CheckCircle2 className="w-4 h-4 text-[#C9A24D] shrink-0" />
                                ) : (
                                  <Circle className="w-4 h-4 text-[#E8E6E1]/35 hover:text-[#C9A24D] shrink-0" />
                                )}
                                <span
                                  className={`font-medium ${
                                    isDone ? 'line-through text-[#E8E6E1]/50' : 'text-[#E8E6E1]'
                                  }`}
                                >
                                  {seg.label}
                                </span>
                              </button>

                              <div className="flex flex-wrap items-center gap-1.5">
                                {chapters.map((ch) => (
                                  <button
                                    key={ch}
                                    type="button"
                                    onClick={() => handleOpenReading(seg.bookId, ch)}
                                    className={`px-2 py-1 rounded-md text-[11px] font-mono tabular-nums transition cursor-pointer border flex items-center gap-1 ${
                                      isDone
                                        ? 'bg-[#C9A24D]/12 text-[#E8CB7D] border-[#C9A24D]/30'
                                        : 'bg-white/[0.05] hover:bg-[#C9A24D]/20 text-[#E8E6E1] border-white/10 hover:border-[#C9A24D]/45'
                                    }`}
                                    title={`Ler ${seg.bookName} ${ch}`}
                                  >
                                    {isDone && <Check className="w-2.5 h-2.5 text-[#C9A24D]" />}
                                    <span>{ch}</span>
                                  </button>
                                ))}
                                <button
                                  type="button"
                                  onClick={() => handleOpenReading(seg.bookId, seg.startChapter)}
                                  className="px-2.5 py-1 rounded-md bg-[#C9A24D]/15 hover:bg-[#C9A24D] text-[#E8CB7D] hover:text-[#0B1426] border border-[#C9A24D]/35 text-[11px] font-semibold transition cursor-pointer ml-1"
                                >
                                  Ler
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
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
