import React, { useState, useRef } from 'react';
import {
  Play,
  Pause,
  Volume2,
  SkipBack,
  SkipForward,
  ChevronUp,
  ChevronDown,
  X,
  Loader2,
} from 'lucide-react';
import { ReaderSettings } from '../types';
import { HUMAN_MALE_VOICES, getHumanVoiceLabel } from '../services/humanAudioService';

interface AudioFloatingBarProps {
  isPlaying: boolean;
  isPaused?: boolean;
  isBuffering?: boolean;
  currentBookName: string;
  currentChapter: number;
  speakingVerseNumber: number | null;
  totalVerses: number;
  settings: ReaderSettings;
  onTogglePlay: () => void;
  onStop: () => void;
  onUpdateSettings: (settings: Partial<ReaderSettings>) => void;
  onPrevVerse?: () => void;
  onNextVerse?: () => void;
  onSeekVerse?: (verseNumber: number) => void;
}

export const AudioFloatingBar: React.FC<AudioFloatingBarProps> = ({
  isPlaying,
  isPaused = false,
  isBuffering = false,
  currentBookName,
  currentChapter,
  speakingVerseNumber,
  totalVerses,
  settings,
  onTogglePlay,
  onStop,
  onUpdateSettings,
  onPrevVerse,
  onNextVerse,
  onSeekVerse,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const currentSpeed = settings.audioSpeed || 1.0;
  const activeVoiceId = settings.humanVoiceId || 'Charon';
  const activeVoiceLabel = getHumanVoiceLabel(activeVoiceId);

  const speedOptions = [
    { label: '0.75x', val: 0.75 },
    { label: '0.9x', val: 0.9 },
    { label: '1.0x', val: 1.0 },
    { label: '1.25x', val: 1.25 },
    { label: '1.5x', val: 1.5 },
  ];

  const currentVerseIdx = speakingVerseNumber ? Math.max(1, speakingVerseNumber) : 1;
  const progressPercent =
    totalVerses > 0 ? Math.min(100, Math.round((currentVerseIdx / totalVerses) * 100)) : 0;

  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressBarRef.current || !onSeekVerse || totalVerses <= 0) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, clickX / rect.width));
    const targetVerse = Math.max(1, Math.min(totalVerses, Math.round(ratio * totalVerses)));
    onSeekVerse(targetVerse);
  };

  return (
    <aside
      aria-label="Reprodutor de Áudio Bíblico"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-lg animate-in fade-in duration-150 pointer-events-auto"
    >
      <div className="bg-white/95 dark:bg-stone-900/95 backdrop-blur-md border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 rounded-xl shadow-xl p-3.5">
        <div className="mb-2.5">
          <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-stone-500 dark:text-stone-400 mb-1">
            <span>
              Versículo {currentVerseIdx} de {totalVerses}
            </span>
            <span>{progressPercent}%</span>
          </div>

          <div
            ref={progressBarRef}
            onClick={handleProgressBarClick}
            className="w-full h-1.5 bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden cursor-pointer"
            title="Clique para saltar para outro versículo"
          >
            <div
              className="h-full bg-stone-800 dark:bg-stone-200 rounded-full transition-all duration-200"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-lg bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-700 dark:text-stone-200 shrink-0">
              {isBuffering ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#C9A24D]" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="font-serif font-bold text-sm text-stone-900 dark:text-stone-100 truncate">
                {currentBookName} {currentChapter} · {settings.primaryVersion}
              </div>
              <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
                {isBuffering
                  ? `Preparando voz (${activeVoiceLabel})...`
                  : isPaused
                  ? `Pausado · Voz ${activeVoiceLabel}`
                  : `Voz humana · ${activeVoiceLabel}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onPrevVerse && (
              <button
                onClick={onPrevVerse}
                disabled={currentVerseIdx <= 1}
                className="p-2 rounded-lg text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-30 transition cursor-pointer"
                title="Versículo anterior"
              >
                <SkipBack className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={onTogglePlay}
              className="w-9 h-9 rounded-full bg-stone-900 hover:bg-stone-800 dark:bg-stone-100 dark:hover:bg-white text-white dark:text-stone-900 flex items-center justify-center transition cursor-pointer"
              title={isPlaying && !isPaused ? 'Pausar áudio' : 'Reproduzir áudio'}
            >
              {isBuffering ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isPlaying && !isPaused ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>

            {onNextVerse && (
              <button
                onClick={onNextVerse}
                disabled={currentVerseIdx >= totalVerses}
                className="p-2 rounded-lg text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-30 transition cursor-pointer"
                title="Próximo versículo"
              >
                <SkipForward className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="px-2 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 font-mono tabular-nums text-xs transition flex items-center gap-1 cursor-pointer"
              title="Ajustar voz e velocidade"
            >
              <span>{currentSpeed}x</span>
              {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
            </button>

            <button
              onClick={onStop}
              className="p-2 rounded-lg text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
              title="Fechar reprodutor"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {isExpanded && (
          <div className="mt-3 pt-3 border-t border-stone-200 dark:border-stone-800 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-stone-500 dark:text-stone-400 shrink-0">
                Voz Masculina:
              </span>
              <div className="flex items-center gap-1 flex-wrap justify-end">
                {HUMAN_MALE_VOICES.map((v) => {
                  const selected = activeVoiceId === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => onUpdateSettings({ humanVoiceId: v.id })}
                      className={`px-2.5 py-1 rounded-md text-xs transition cursor-pointer ${
                        selected
                          ? 'bg-[#0B1426] text-[#E8CB7D] dark:bg-[#C9A24D] dark:text-[#0B1426] font-semibold'
                          : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
                      }`}
                      title={v.subtitle}
                    >
                      {v.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-stone-500 dark:text-stone-400">Velocidade:</span>
              <div className="flex items-center gap-1">
                {speedOptions.map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => onUpdateSettings({ audioSpeed: opt.val })}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono tabular-nums transition cursor-pointer ${
                      Math.abs(currentSpeed - opt.val) < 0.05
                        ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 font-semibold'
                        : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
