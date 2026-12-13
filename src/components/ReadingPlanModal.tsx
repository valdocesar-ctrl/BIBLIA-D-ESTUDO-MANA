import React, { useState, useMemo } from 'react';
import { ReadingPlanProgress, ReadingSegment } from '../types';
import {
  READING_PLANS,
  getPlanStats,
} from '../data/readingPlans';
import {
  X,
  CheckCircle2,
  Circle,
  BookOpen,
  ArrowRight,
  Search,
  RotateCcw,
  ChevronDown,
  Check,
  Compass,
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  activePlanId: string;
  planProgressMap: Record<string, ReadingPlanProgress>;
  onSelectPassage: (bookId: string, chapter: number) => void;
  onToggleSegment: (planId: string, segmentId: string) => void;
  onSelectActivePlan: (planId: string) => void;
  onResetPlanProgress: (planId: string) => void;
}

export const ReadingPlanModal: React.FC<Props> = ({
  isOpen,
  onClose,
  activePlanId,
  planProgressMap,
  onSelectPassage,
  onToggleSegment,
  onSelectActivePlan,
  onResetPlanProgress,
}) => {
  const [selectedPlanId, setSelectedPlanId] = useState<string>(activePlanId);
  const [filterMode, setFilterMode] = useState<'todos' | 'pendentes' | 'concluidos'>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [isPlanDropdownOpen, setIsPlanDropdownOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  React.useEffect(() => {
    if (isOpen) {
      setSelectedPlanId(activePlanId);
      setConfirmReset(false);
    }
  }, [isOpen, activePlanId]);

  const currentPlan = useMemo(
    () => READING_PLANS.find((p) => p.id === selectedPlanId) || READING_PLANS[0],
    [selectedPlanId]
  );

  const currentProgress = planProgressMap[currentPlan.id];
  const completedIds = currentProgress?.completedSegmentIds || [];

  const stats = useMemo(
    () => getPlanStats(currentPlan, currentProgress),
    [currentPlan, currentProgress]
  );

  const filteredSegments = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return currentPlan.segments.filter((seg) => {
      const isCompleted = completedIds.includes(seg.id);
      if (filterMode === 'pendentes' && isCompleted) return false;
      if (filterMode === 'concluidos' && !isCompleted) return false;

      if (q) {
        const matchesBook = seg.bookName.toLowerCase().includes(q);
        const matchesLabel = seg.label.toLowerCase().includes(q);
        const matchesDay = `dia ${seg.dayNumber}`.includes(q) || `${seg.dayNumber}` === q;
        return matchesBook || matchesLabel || matchesDay;
      }
      return true;
    });
  }, [currentPlan, completedIds, filterMode, searchQuery]);

  const groupedByDay = useMemo(() => {
    const map = new Map<number, ReadingSegment[]>();
    filteredSegments.forEach((seg) => {
      const list = map.get(seg.dayNumber) || [];
      list.push(seg);
      map.set(seg.dayNumber, list);
    });
    return Array.from(map.entries()).sort(([a], [b]) => a - b);
  }, [filteredSegments]);

  if (!isOpen) return null;

  const handleStartReading = (bookId: string, chapter: number) => {
    onSelectPassage(bookId, chapter);
    onClose();
  };

  const handleMarkTodayAllDone = () => {
    stats.currentDaySegments.forEach((seg) => {
      if (!completedIds.includes(seg.id)) {
        onToggleSegment(currentPlan.id, seg.id);
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Top Header */}
        <div className="px-5 py-4 border-b border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-700 dark:text-stone-200 border border-stone-200 dark:border-stone-700 shrink-0">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-stone-900 dark:text-stone-100">
                Planos de Leitura Diária
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {currentPlan.badge} · Acompanhe os capítulos lidos a cada dia
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
            title="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Plan Switcher Bar */}
        <div className="px-5 py-2.5 bg-stone-100/70 dark:bg-stone-950/70 border-b border-stone-200 dark:border-stone-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="relative">
            <button
              onClick={() => setIsPlanDropdownOpen(!isPlanDropdownOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white dark:bg-stone-900 hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-900 dark:text-stone-100 border border-stone-200 dark:border-stone-700 text-xs font-medium transition cursor-pointer"
            >
              <span>Plano: <strong>{currentPlan.title}</strong></span>
              <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
            </button>

            {isPlanDropdownOpen && (
              <div className="absolute top-full left-0 mt-1 w-72 sm:w-80 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 shadow-xl p-2 z-50">
                <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-stone-500 border-b border-stone-200 dark:border-stone-800 mb-1">
                  Escolha um Plano
                </div>
                {READING_PLANS.map((plan) => {
                  const isSelected = plan.id === currentPlan.id;
                  const isActive = plan.id === activePlanId;
                  const pStats = getPlanStats(plan, planProgressMap[plan.id]);

                  return (
                    <button
                      key={plan.id}
                      onClick={() => {
                        setSelectedPlanId(plan.id);
                        setIsPlanDropdownOpen(false);
                      }}
                      className={`w-full flex items-start justify-between p-2.5 rounded-lg text-left text-xs transition mb-1 cursor-pointer ${
                        isSelected
                          ? 'bg-stone-100 dark:bg-stone-800 text-stone-900 dark:text-stone-100 font-medium'
                          : 'text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800/60'
                      }`}
                    >
                      <div className="pr-2">
                        <div className="font-serif font-bold text-sm">
                          {plan.title}
                          {isActive ? ' · Ativo' : ''}
                        </div>
                        <div className="text-[11px] text-stone-500 dark:text-stone-400 line-clamp-1 mt-0.5">
                          {plan.subtitle}
                        </div>
                        <div className="text-[10px] text-stone-500 mt-1 font-mono tabular-nums">
                          {pStats.percent}% lido · {pStats.completedCount}/{pStats.totalSegments}
                        </div>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-stone-700 dark:text-stone-200 shrink-0 mt-1" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {currentPlan.id !== activePlanId && (
              <button
                onClick={() => onSelectActivePlan(currentPlan.id)}
                className="px-3 py-1.5 rounded-lg bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-semibold transition cursor-pointer"
              >
                Tornar Plano Ativo
              </button>
            )}

            {!confirmReset ? (
              <button
                onClick={() => setConfirmReset(true)}
                className="p-1.5 text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200 hover:bg-stone-200/60 dark:hover:bg-stone-800 rounded-lg text-xs transition cursor-pointer"
                title="Reiniciar progresso deste plano"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            ) : (
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-stone-600 dark:text-stone-300 text-[11px]">Reiniciar?</span>
                <button
                  onClick={() => {
                    onResetPlanProgress(currentPlan.id);
                    setConfirmReset(false);
                  }}
                  className="px-2 py-0.5 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 rounded font-semibold text-[11px] cursor-pointer"
                >
                  Sim
                </button>
                <button
                  onClick={() => setConfirmReset(false)}
                  className="px-2 py-0.5 bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300 rounded text-[11px] cursor-pointer"
                >
                  Não
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto flex-1 p-5 sm:p-6 space-y-5">
          {/* Progress Overview Card */}
          <div className="bg-white dark:bg-stone-950/80 border border-stone-200 dark:border-stone-800 rounded-xl p-4 sm:p-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 font-semibold">
                  {currentPlan.category} · {currentPlan.durationDays} dias
                </span>
                <h4 className="font-serif font-bold text-lg sm:text-xl text-stone-900 dark:text-stone-100 mt-0.5">
                  {currentPlan.title}
                </h4>
                <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mt-1 max-w-xl leading-relaxed">
                  {currentPlan.description}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0">
                <div className="bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-lg p-2.5 text-center">
                  <div className="text-[11px] text-stone-500 dark:text-stone-400">Sequência</div>
                  <div className="font-serif font-bold text-base text-stone-900 dark:text-stone-100 mt-0.5 tabular-nums">
                    {stats.streak} {stats.streak === 1 ? 'dia' : 'dias'}
                  </div>
                </div>

                <div className="bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-lg p-2.5 text-center">
                  <div className="text-[11px] text-stone-500 dark:text-stone-400">Dia Atual</div>
                  <div className="font-serif font-bold text-base text-stone-900 dark:text-stone-100 mt-0.5 tabular-nums">
                    Dia {stats.currentDay}
                  </div>
                </div>

                <div className="bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-lg p-2.5 text-center">
                  <div className="text-[11px] text-stone-500 dark:text-stone-400">Lidos</div>
                  <div className="font-serif font-bold text-base text-stone-900 dark:text-stone-100 mt-0.5 tabular-nums">
                    {stats.completedCount}/{stats.totalSegments}
                  </div>
                </div>

                <div className="bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-lg p-2.5 text-center">
                  <div className="text-[11px] text-stone-500 dark:text-stone-400">Progresso</div>
                  <div className="font-serif font-bold text-base text-stone-900 dark:text-stone-100 mt-0.5 tabular-nums">
                    {stats.percent}%
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-stone-200 dark:border-stone-800">
              <div className="flex items-center justify-between text-xs text-stone-600 dark:text-stone-400 mb-1.5">
                <span>Conclusão geral</span>
                <span className="font-mono tabular-nums">{stats.percent}%</span>
              </div>
              <div className="w-full h-2 bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-stone-800 dark:bg-stone-200 transition-all duration-300"
                  style={{ width: `${Math.max(stats.percent, 1)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Today's Reading Card */}
          {stats.currentDaySegments.length > 0 && !stats.isFinished && (
            <div className="bg-white dark:bg-stone-950/80 border border-stone-300 dark:border-stone-700 rounded-xl p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-semibold text-stone-500 dark:text-stone-400 uppercase tracking-wider">
                    Próxima Leitura · Dia {stats.currentDay} de {currentPlan.durationDays}
                  </div>
                  <h5 className="font-serif font-bold text-base sm:text-lg text-stone-900 dark:text-stone-100 mt-1">
                    {stats.currentDaySegments.map((s) => s.label).join(' · ')}
                  </h5>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {!stats.currentDayCompleted && (
                    <button
                      onClick={handleMarkTodayAllDone}
                      className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 border border-stone-200 dark:border-stone-700 text-xs font-medium flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Marcar dia lido</span>
                    </button>
                  )}

                  <button
                    onClick={() =>
                      handleStartReading(
                        stats.currentDaySegments[0].bookId,
                        stats.currentDaySegments[0].startChapter
                      )
                    }
                    className="px-4 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 dark:bg-stone-100 dark:hover:bg-white text-white dark:text-stone-900 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Ler Dia {stats.currentDay}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 pt-3 border-t border-stone-200 dark:border-stone-800">
                {stats.currentDaySegments.map((seg) => {
                  const isDone = completedIds.includes(seg.id);
                  return (
                    <div
                      key={seg.id}
                      className="flex items-center justify-between p-2.5 rounded-lg border border-stone-200 dark:border-stone-800 bg-[#FAF9F6] dark:bg-stone-900"
                    >
                      <button
                        onClick={() => onToggleSegment(currentPlan.id, seg.id)}
                        className="flex items-center gap-2.5 text-left flex-1 cursor-pointer"
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4 text-stone-700 dark:text-stone-300 shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-stone-400 shrink-0" />
                        )}
                        <span className={`text-xs font-medium ${isDone ? 'line-through text-stone-400' : 'text-stone-800 dark:text-stone-200'}`}>
                          {seg.label}
                        </span>
                      </button>

                      <button
                        onClick={() => handleStartReading(seg.bookId, seg.startChapter)}
                        className="px-2.5 py-1 text-[11px] rounded-md bg-white dark:bg-stone-800 hover:bg-stone-100 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 border border-stone-200 dark:border-stone-700 transition shrink-0 ml-2 cursor-pointer"
                      >
                        Ler
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Segment Filter & Search Bar */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="flex items-center p-1 rounded-lg bg-stone-200/70 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-xs self-start">
                {(
                  [
                    { id: 'todos', label: `Todos (${currentPlan.segments.length})` },
                    { id: 'pendentes', label: `Pendentes (${currentPlan.segments.length - completedIds.length})` },
                    { id: 'concluidos', label: `Concluídos (${completedIds.length})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setFilterMode(tab.id)}
                    className={`px-3 py-1 rounded-md transition cursor-pointer whitespace-nowrap ${
                      filterMode === tab.id
                        ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 font-semibold shadow-xs'
                        : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative flex-1 sm:max-w-xs">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  placeholder="Buscar dia ou livro..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-lg pl-8 pr-8 py-1.5 text-xs text-stone-900 dark:text-stone-200 placeholder-stone-400 focus:outline-none focus:border-stone-500"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            {groupedByDay.length === 0 ? (
              <div className="text-center py-12 text-stone-500 text-xs border border-dashed border-stone-300 dark:border-stone-800 rounded-xl">
                Nenhum segmento encontrado para os filtros selecionados.
              </div>
            ) : (
              <div className="space-y-2.5">
                {groupedByDay.map(([dayNumber, segments]) => {
                  const allDayDone = segments.every((s) => completedIds.includes(s.id));
                  const isCurrentDay = dayNumber === stats.currentDay;

                  return (
                    <div
                      key={dayNumber}
                      className={`rounded-xl border p-3.5 transition ${
                        isCurrentDay
                          ? 'bg-white dark:bg-stone-950 border-stone-400 dark:border-stone-600'
                          : 'bg-white/70 dark:bg-stone-950/50 border-stone-200 dark:border-stone-800'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-serif font-bold text-sm text-stone-900 dark:text-stone-100">
                            Dia {dayNumber}
                          </span>
                          {isCurrentDay && (
                            <span className="text-stone-500 dark:text-stone-400">· Meta atual</span>
                          )}
                          {allDayDone && (
                            <span className="text-stone-500 dark:text-stone-400">· Concluído</span>
                          )}
                        </div>

                        <span className="text-[11px] font-mono tabular-nums text-stone-500">
                          {segments.filter((s) => completedIds.includes(s.id)).length}/{segments.length}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {segments.map((seg) => {
                          const isDone = completedIds.includes(seg.id);
                          return (
                            <div
                              key={seg.id}
                              className="flex items-center justify-between p-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-[#FAF9F6] dark:bg-stone-900 text-xs"
                            >
                              <button
                                onClick={() => onToggleSegment(currentPlan.id, seg.id)}
                                className="flex items-center gap-2 text-left flex-1 mr-2 cursor-pointer"
                              >
                                {isDone ? (
                                  <CheckCircle2 className="w-4 h-4 text-stone-600 dark:text-stone-400 shrink-0" />
                                ) : (
                                  <Circle className="w-4 h-4 text-stone-400 shrink-0" />
                                )}
                                <span className={`font-medium ${isDone ? 'line-through text-stone-400' : 'text-stone-800 dark:text-stone-200'}`}>
                                  {seg.label}
                                </span>
                              </button>

                              <button
                                onClick={() => handleStartReading(seg.bookId, seg.startChapter)}
                                className="px-2 py-1 rounded bg-white dark:bg-stone-800 hover:bg-stone-100 dark:hover:bg-stone-700 text-[11px] text-stone-700 dark:text-stone-200 border border-stone-200 dark:border-stone-700 shrink-0 transition cursor-pointer"
                              >
                                Ler
                              </button>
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
