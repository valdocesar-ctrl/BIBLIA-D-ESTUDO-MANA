import React, { useState, useRef, useEffect } from 'react';
import { BibleVersion, ReaderSettings } from '../types';
import { BIBLE_VERSIONS, VERSION_KEYS } from '../data/versions';
import { hapticTap, hapticSoft } from '../utils/haptics';
import coverIconUrl from '../assets/images/capa_biblia_titulo_aceso_1795287508574.jpg';
import {
  ChevronDown,
  Play,
  Pause,
  X,
  Check,
  Sun,
  Moon,
  Coffee,
  Columns2,
  CalendarClock,
} from 'lucide-react';

interface Props {
  bookName: string;
  chapterNumber: number;
  settings: ReaderSettings;
  isAudioPlaying: boolean;
  isAudioPaused?: boolean;
  isFilamentOpen?: boolean;
  notesCount?: number;
  isChapterBookmarked?: boolean;
  bookmarksCount?: number;
  activePrayersCount?: number;
  readingPlanProgressPercent?: number;
  isFocusMode?: boolean;
  activeTab?: 'inicio' | 'biblia' | 'planos' | 'favoritos' | 'perfil';
  onSelectTab?: (tab: 'inicio' | 'biblia' | 'planos' | 'favoritos' | 'perfil') => void;
  onOpenVerseOfTheDay?: () => void;
  onOpenPrayerJournal?: () => void;
  onOpenDictionary?: () => void;
  onToggleFocusMode?: () => void;
  onOpenReadingPlan?: () => void;
  onOpenBookPicker: () => void;
  onOpenSettings?: () => void;
  onOpenSearch?: () => void;
  onOpenAnnotations?: () => void;
  onToggleFilament?: () => void;
  onToggleAudio: () => void;
  onToggleChapterBookmark?: () => void;
  onSelectVersion: (version: BibleVersion) => void;
  onSelectTheme?: (theme: ReaderSettings['theme']) => void;
  onUpdateSettings?: (newSettings: Partial<ReaderSettings>) => void;
  onUpdateHeaderColor?: (color: string) => void;
  onToggleNightMode?: () => void;
  onOpenContribution?: () => void;
  areBarsVisible?: boolean;
  wakeLockActive?: boolean;
  onToggleWakeLock?: () => void;
  onBack?: () => void;
  onOpenChronologicalPlan?: () => void;
}

export const Header: React.FC<Props> = ({
  bookName,
  chapterNumber,
  settings,
  isAudioPlaying,
  isAudioPaused = false,
  onOpenBookPicker,
  onToggleAudio,
  onSelectVersion,
  onSelectTheme,
  onUpdateSettings,
  areBarsVisible = true,
  onSelectTab,
  onBack,
  onOpenChronologicalPlan,
}) => {
  const [isVersionMenuOpen, setIsVersionMenuOpen] = useState<boolean>(false);
  const [isAaSheetOpen, setIsAaSheetOpen] = useState<boolean>(false);

  const versionDropdownRef = useRef<HTMLDivElement>(null);
  const touchStartYRef = useRef<number | null>(null);

  // Fecha o dropdown de versões ao clicar ou tocar fora
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (
        versionDropdownRef.current &&
        !versionDropdownRef.current.contains(e.target as Node)
      ) {
        setIsVersionMenuOpen(false);
      }
    };
    if (isVersionMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside, { passive: true });
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isVersionMenuOpen]);

  // Fecha o menu de versões caso a barra superior seja ocultada ao rolar no iPhone
  useEffect(() => {
    if (!areBarsVisible && isVersionMenuOpen) {
      setIsVersionMenuOpen(false);
    }
  }, [areBarsVisible, isVersionMenuOpen]);

  // Gestos para fechar o Bottom Sheet deslizando para baixo
  const handleSheetTouchStart = (e: React.TouchEvent) => {
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleSheetTouchMove = (e: React.TouchEvent) => {
    if (touchStartYRef.current === null) return;
    const currentY = e.touches[0].clientY;
    const deltaY = currentY - touchStartYRef.current;
    if (deltaY > 70) {
      setIsAaSheetOpen(false);
      touchStartYRef.current = null;
    }
  };

  const handleSheetTouchEnd = () => {
    touchStartYRef.current = null;
  };

  // Determinar tema ativo simplificado (Claro, Escuro, Sépia)
  const isDarkTheme =
    settings.theme === 'escuro' ||
    settings.theme === 'dark' ||
    settings.theme === 'preto' ||
    settings.theme === 'grafite' ||
    settings.theme === 'azul' ||
    settings.theme === 'marrom';

  const isSepiaTheme = settings.theme === 'sepia' || settings.theme === 'palha';
  const isLightTheme = !isDarkTheme && !isSepiaTheme;

  const currentThemeKey: 'claro' | 'escuro' | 'sepia' = isDarkTheme
    ? 'escuro'
    : isSepiaTheme
    ? 'sepia'
    : 'claro';

  const handleApplyTheme = (themeKey: 'claro' | 'escuro' | 'sepia') => {
    hapticTap();
    if (themeKey === 'claro') {
      onSelectTheme?.('branco');
      onUpdateSettings?.({ theme: 'branco' });
    } else if (themeKey === 'escuro') {
      onSelectTheme?.('azul');
      onUpdateSettings?.({ theme: 'azul' });
    } else {
      onSelectTheme?.('sepia');
      onUpdateSettings?.({ theme: 'sepia' });
    }
  };

  return (
    <>
      {/* Barra Superior Fixa Única — ajustada para iPhone (notch/Dynamic Island, Safe Area e largura responsiva) */}
      <header
        id="filament-app-header"
        className={`fixed top-0 left-0 right-0 z-40 w-full backdrop-blur-md border-b pt-[env(safe-area-inset-top,0px)] transform-gpu transition-[transform,background-color,color,border-color] duration-300 ease-out select-none ${
          isDarkTheme
            ? 'bg-[#0B1A3A]/92 border-[rgba(201,162,75,0.22)] text-[#EDE8DC]'
            : isSepiaTheme
            ? 'bg-[#F4ECD8]/94 border-[#8A6518]/22 text-[#3B2F20]'
            : 'bg-[#FAF8F3]/94 border-[#1F1F1F]/10 text-[#1F1F1F]'
        } ${
          areBarsVisible ? 'translate-y-0' : '-translate-y-full pointer-events-none'
        }`}
      >
        <div className="w-full max-w-7xl mx-auto h-[52px] sm:h-[56px] pl-[max(0.625rem,env(safe-area-inset-left,0px))] pr-[max(0.625rem,env(safe-area-inset-right,0px))] sm:px-4 flex items-center justify-between gap-1.5 sm:gap-2 overflow-visible">
          {/* Zona Esquerda: Ícone do app */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                hapticTap();
                if (onBack) onBack();
                else if (onSelectTab) onSelectTab('inicio');
                else onOpenBookPicker();
              }}
              className={`w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center transition-all duration-200 hover:opacity-90 active:scale-95 cursor-pointer touch-manipulation bg-[#1B090E] border shadow-xs shrink-0 ${
                isDarkTheme
                  ? 'border-[#C9A24B]/45'
                  : isSepiaTheme
                  ? 'border-[#8A6518]/45'
                  : 'border-[#9A7420]/40'
              }`}
              title="Ir para o Início"
              aria-label="Ir para o Início"
            >
              <img
                src="/pwa-192x192.png?v=8"
                alt="Maná"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.src = coverIconUrl;
                }}
                className="w-full h-full object-cover"
              />
            </button>
          </div>

          {/* Zona Centro: Menu de leitura (“Gênesis 5 ▾”) e botão de destaque Leitura Cronológica ao lado */}
          <div className="flex-1 flex justify-center items-center gap-1 sm:gap-2 px-0.5 sm:px-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                hapticSoft();
                onOpenBookPicker();
              }}
              className={`flex items-center justify-center gap-1 font-serif font-semibold text-[14px] sm:text-lg transition-colors duration-200 cursor-pointer touch-manipulation active:scale-95 min-w-0 max-w-full sm:max-w-xs h-9 py-1 px-1.5 sm:px-2.5 rounded-full ${
                isDarkTheme
                  ? 'text-[#EDE8DC] hover:text-[#EDE8DC]/85 hover:bg-white/[0.05]'
                  : isSepiaTheme
                  ? 'text-[#3B2F20] hover:bg-[#3B2F20]/[0.06]'
                  : 'text-[#1F1F1F] hover:bg-black/[0.05]'
              }`}
              title="Escolher livro e capítulo"
            >
              <span className="truncate">
                {bookName} {chapterNumber}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 stroke-[1.75] shrink-0 ${
                  isDarkTheme ? 'text-[#EDE8DC]/65' : 'opacity-65'
                }`}
              />
            </button>

            {onOpenChronologicalPlan && (
              <button
                type="button"
                onClick={() => {
                  hapticTap();
                  onOpenChronologicalPlan();
                }}
                className={`shrink-0 h-8 sm:h-9 px-2 sm:px-3 rounded-full border flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-medium transition-all duration-200 cursor-pointer touch-manipulation active:scale-95 whitespace-nowrap ${
                  isDarkTheme
                    ? 'bg-white/[0.05] hover:bg-white/[0.10] border-[rgba(201,162,75,0.28)] hover:border-[rgba(201,162,75,0.48)] text-[#EDE8DC]'
                    : isSepiaTheme
                    ? 'bg-[#3B2F20]/[0.05] hover:bg-[#3B2F20]/[0.10] border-[#8A6518]/30 text-[#3B2F20]'
                    : 'bg-black/[0.04] hover:bg-black/[0.08] border-[#9A7420]/30 text-[#1F1F1F]'
                }`}
                title="Abrir Leitura Cronológica (365 dias)"
                aria-label="Abrir Leitura Cronológica"
              >
                <CalendarClock className="w-3.5 h-3.5 opacity-75 shrink-0" />
                <span className="hidden sm:inline">Cronológica</span>
                <span className="sm:hidden max-[350px]:hidden">Crono</span>
              </button>
            )}
          </div>

          {/* Zona Direita: Três botões compactos no iPhone (36px) e 40px em telas maiores */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Botão 1: Versão (texto curto "NVT" com ▾) */}
            <div className="relative" ref={versionDropdownRef}>
              <button
                type="button"
                onClick={() => {
                  hapticTap();
                  setIsVersionMenuOpen((prev) => !prev);
                }}
                className={`min-w-[42px] sm:min-w-[46px] h-9 sm:h-10 px-2 rounded-full flex items-center justify-center gap-0.5 font-mono text-[11px] font-medium transition-all duration-200 cursor-pointer touch-manipulation active:scale-95 ${
                  isVersionMenuOpen
                    ? isDarkTheme
                      ? 'bg-[#EDE8DC]/15 text-[#EDE8DC] ring-1 ring-[rgba(201,162,75,0.45)]'
                      : isSepiaTheme
                      ? 'bg-[#8A6518]/15 text-[#3B2F20] ring-1 ring-[#8A6518]/45'
                      : 'bg-[#9A7420]/15 text-[#1F1F1F] ring-1 ring-[#9A7420]/45'
                    : isDarkTheme
                    ? 'bg-white/[0.06] hover:bg-white/[0.12] text-[#EDE8DC]'
                    : isSepiaTheme
                    ? 'bg-[#3B2F20]/[0.06] hover:bg-[#3B2F20]/[0.12] text-[#3B2F20]'
                    : 'bg-black/[0.05] hover:bg-black/[0.10] text-[#1F1F1F]'
                }`}
                title="Trocar tradução bíblica"
                aria-label="Trocar tradução bíblica"
                aria-expanded={isVersionMenuOpen}
              >
                <span>{settings.primaryVersion}</span>
                <ChevronDown className={`w-3 h-3 stroke-[1.5] opacity-65 transition-transform duration-200 ${isVersionMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Menu Dropdown de Versões — largura segura para não cortar nas bordas do iPhone */}
              {isVersionMenuOpen && (
                <div
                  className="fixed left-3 right-3 top-[calc(58px+env(safe-area-inset-top,0px))] sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-72 max-h-[68dvh] overflow-y-auto overscroll-contain rounded-2xl border border-[rgba(201,162,77,0.35)] bg-[#121C33] shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150 backdrop-blur-md"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsVersionMenuOpen(false);
                  }}
                >
                  <div className="px-3 py-1.5 text-[11px] font-semibold text-[#C9A24D] border-b border-white/10 uppercase tracking-wider flex items-center justify-between">
                    <span>Traduções Bíblicas</span>
                    <span className="text-[10px] font-mono opacity-75">{VERSION_KEYS.length} liberadas</span>
                  </div>
                  <div className="mt-1.5 space-y-1">
                    {VERSION_KEYS.map((vKey) => {
                      const isSelected = settings.primaryVersion === vKey;
                      const info = BIBLE_VERSIONS[vKey];
                      return (
                        <button
                          key={vKey}
                          type="button"
                          onClick={() => {
                            hapticTap();
                            onSelectVersion(vKey);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs transition-all duration-200 cursor-pointer touch-manipulation ${
                            isSelected
                              ? 'bg-[#C9A24D] text-[#0B1426] font-bold shadow-xs'
                              : 'text-[#E8E6E1] hover:bg-white/[0.08]'
                          }`}
                        >
                          <div className="min-w-0 pr-2">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold">{vKey}</span>
                              <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                                isSelected ? 'bg-[#0B1426]/15 text-[#0B1426]' : 'bg-white/10 text-[#C9A24D]'
                              }`}>
                                {info.badge}
                              </span>
                            </div>
                            <div className="text-[11px] opacity-85 truncate mt-0.5">{info.fullName}</div>
                          </div>
                          {isSelected && <Check className="w-4 h-4 shrink-0 stroke-[2.2]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Botão 2: ▶ Ouvir (Play / Pause) */}
            <button
              type="button"
              onClick={() => {
                hapticSoft();
                onToggleAudio();
              }}
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer touch-manipulation active:scale-95 ${
                isAudioPlaying && !isAudioPaused
                  ? isDarkTheme
                    ? 'bg-[#EDE8DC]/15 text-[#EDE8DC] ring-1 ring-[rgba(201,162,75,0.45)]'
                    : isSepiaTheme
                    ? 'bg-[#8A6518]/15 text-[#3B2F20] ring-1 ring-[#8A6518]/45'
                    : 'bg-[#9A7420]/15 text-[#1F1F1F] ring-1 ring-[#9A7420]/45'
                  : isDarkTheme
                  ? 'bg-white/[0.06] hover:bg-white/[0.12] text-[#EDE8DC]'
                  : isSepiaTheme
                  ? 'bg-[#3B2F20]/[0.06] hover:bg-[#3B2F20]/[0.12] text-[#3B2F20]'
                  : 'bg-black/[0.05] hover:bg-black/[0.10] text-[#1F1F1F]'
              }`}
              title={isAudioPlaying && !isAudioPaused ? 'Pausar áudio' : 'Ouvir capítulo'}
              aria-label={isAudioPlaying && !isAudioPaused ? 'Pausar áudio' : 'Ouvir capítulo'}
            >
              {isAudioPlaying && !isAudioPaused ? (
                <Pause className="w-4 h-4 stroke-[1.5]" />
              ) : (
                <Play className="w-4 h-4 stroke-[1.5] ml-0.5" />
              )}
            </button>

            {/* Botão 3: “Aa” (Abre o Bottom Sheet) */}
            <button
              type="button"
              onClick={() => {
                hapticSoft();
                setIsAaSheetOpen(true);
              }}
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer touch-manipulation active:scale-95 ${
                isAaSheetOpen
                  ? isDarkTheme
                    ? 'bg-[#EDE8DC]/15 text-[#EDE8DC] ring-1 ring-[rgba(201,162,75,0.45)]'
                    : isSepiaTheme
                    ? 'bg-[#8A6518]/15 text-[#3B2F20] ring-1 ring-[#8A6518]/45'
                    : 'bg-[#9A7420]/15 text-[#1F1F1F] ring-1 ring-[#9A7420]/45'
                  : isDarkTheme
                  ? 'bg-white/[0.06] hover:bg-white/[0.12] text-[#EDE8DC]'
                  : isSepiaTheme
                  ? 'bg-[#3B2F20]/[0.06] hover:bg-[#3B2F20]/[0.12] text-[#3B2F20]'
                  : 'bg-black/[0.05] hover:bg-black/[0.10] text-[#1F1F1F]'
              }`}
              title="Personalizar texto e leitura (Aa)"
              aria-label="Personalizar texto e leitura"
            >
              <span className="font-serif font-medium text-[13px] sm:text-sm tracking-tight">Aa</span>
            </button>
          </div>
        </div>
      </header>

      {/* Espaçador sincronizado com a altura da barra superior + área segura do iPhone */}
      <div
        className="w-full shrink-0 h-[calc(52px+env(safe-area-inset-top,0px))] sm:h-[calc(56px+env(safe-area-inset-top,0px))]"
        aria-hidden="true"
      />

      {/* Bottom Sheet do Painel “Aa” */}
      {isAaSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end bg-black/30 animate-in fade-in duration-200"
          onClick={() => setIsAaSheetOpen(false)}
        >
          <div
            className="w-full max-w-lg mx-auto bg-[#121C33] text-[#E8E6E1] rounded-t-[24px] border-t border-[rgba(201,162,77,0.25)] shadow-2xl p-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] flex flex-col gap-5 animate-in slide-in-from-bottom duration-200 max-h-[85dvh] overflow-y-auto overscroll-contain"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={handleSheetTouchStart}
            onTouchMove={handleSheetTouchMove}
            onTouchEnd={handleSheetTouchEnd}
          >
            {/* Barra de arrastar / fechar */}
            <div className="flex flex-col items-center">
              <div
                className="w-12 h-1.5 rounded-full bg-white/20 mb-2.5 cursor-grab"
                title="Deslize para baixo para fechar"
              />
              <div className="w-full flex items-center justify-between pb-1 border-b border-white/10">
                <span className="font-serif font-bold text-base text-[#E8E6E1]">
                  Ajustes de Leitura
                </span>
                <button
                  type="button"
                  onClick={() => setIsAaSheetOpen(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#E8E6E1] hover:text-[#C9A24D] hover:bg-white/[0.08] transition-colors cursor-pointer"
                  title="Fechar painel"
                >
                  <X className="w-5 h-5 stroke-[1.5]" />
                </button>
              </div>
            </div>

            {/* 1. Seletor de Tema (Noite, Sépia, Claro) */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#C9A24D]">
                Tema de Leitura
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {/* Noite */}
                <button
                  type="button"
                  onClick={() => handleApplyTheme('escuro')}
                  className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl transition-all duration-200 cursor-pointer border ${
                    currentThemeKey === 'escuro'
                      ? 'bg-white/15 border-[#C9A24D] ring-2 ring-[#C9A24D]/40 text-[#C9A24D]'
                      : 'bg-white/[0.05] border-white/10 text-[#E8E6E1] hover:bg-white/[0.09]'
                  }`}
                >
                  <div className="w-7 h-7 rounded-full bg-gradient-to-b from-[#0B1A3A] to-[#060B1A] border border-[#C9A24B]/45 flex items-center justify-center shadow-xs">
                    <Moon className="w-4 h-4 text-[#C9A24B] stroke-[2]" />
                  </div>
                  <span className="text-xs font-medium">Noite</span>
                </button>

                {/* Sépia */}
                <button
                  type="button"
                  onClick={() => handleApplyTheme('sepia')}
                  className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl transition-all duration-200 cursor-pointer border ${
                    currentThemeKey === 'sepia'
                      ? 'bg-white/15 border-[#C9A24D] ring-2 ring-[#C9A24D]/40 text-[#C9A24D]'
                      : 'bg-white/[0.05] border-white/10 text-[#E8E6E1] hover:bg-white/[0.09]'
                  }`}
                >
                  <div className="w-7 h-7 rounded-full bg-[#F4ECD8] border border-[#8A6518]/45 flex items-center justify-center shadow-xs">
                    <Coffee className="w-4 h-4 text-[#8A6518] stroke-[2]" />
                  </div>
                  <span className="text-xs font-medium">Sépia</span>
                </button>

                {/* Claro */}
                <button
                  type="button"
                  onClick={() => handleApplyTheme('claro')}
                  className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl transition-all duration-200 cursor-pointer border ${
                    currentThemeKey === 'claro'
                      ? 'bg-white/15 border-[#C9A24D] ring-2 ring-[#C9A24D]/40 text-[#C9A24D]'
                      : 'bg-white/[0.05] border-white/10 text-[#E8E6E1] hover:bg-white/[0.09]'
                  }`}
                >
                  <div className="w-7 h-7 rounded-full bg-[#FAF8F3] border border-stone-300 flex items-center justify-center shadow-xs">
                    <Sun className="w-4 h-4 text-[#9A7420] stroke-[2]" />
                  </div>
                  <span className="text-xs font-medium">Claro</span>
                </button>
              </div>
            </div>

            {/* 2. Controle Deslizante de Tamanho da Fonte */}
            {onUpdateSettings && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#C9A24D]">
                    Tamanho da Letra
                  </label>
                  <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#C9A24D]/20 text-[#C9A24D]">
                    {settings.fontSize}px
                  </span>
                </div>

                <div className="flex items-center gap-3 bg-white/[0.04] p-3 rounded-2xl border border-white/10">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ fontSize: Math.max(16, settings.fontSize - 1) })
                    }
                    className="w-10 h-10 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-[#E8E6E1] flex items-center justify-center font-serif font-bold text-sm transition-all duration-200 cursor-pointer active:scale-95 shrink-0"
                    title="Diminuir fonte"
                  >
                    A-
                  </button>

                  <input
                    type="range"
                    min={16}
                    max={32}
                    step={1}
                    value={settings.fontSize}
                    onChange={(e) =>
                      onUpdateSettings({ fontSize: Number(e.target.value) })
                    }
                    className="flex-1 accent-[#C9A24D] cursor-pointer h-2 rounded-lg bg-white/20"
                    aria-label="Controle de tamanho da fonte"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ fontSize: Math.min(32, settings.fontSize + 1) })
                    }
                    className="w-10 h-10 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-[#E8E6E1] flex items-center justify-center font-serif font-bold text-base transition-all duration-200 cursor-pointer active:scale-95 shrink-0"
                    title="Aumentar fonte"
                  >
                    A+
                  </button>
                </div>
              </div>
            )}

            {/* 3. Espaço entre versículos (4 níveis: Compacto, Normal, Confortável, Amplo) */}
            {onUpdateSettings && (
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#C9A24D]">
                  Espaço entre versículos
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(
                    [
                      { id: 'compact', label: 'Compacto' },
                      { id: 'normal', label: 'Normal' },
                      { id: 'comfortable', label: 'Confortável' },
                      { id: 'spacious', label: 'Amplo' },
                    ] as const
                  ).map((opt) => {
                    const currentGap = settings.verseGap || 'comfortable';
                    const isSelected = currentGap === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          hapticTap();
                          onUpdateSettings({
                            verseGap: opt.id,
                            verseLayout: 'verse-by-verse',
                          });
                        }}
                        className={`py-2.5 px-1 rounded-xl text-[11px] sm:text-xs font-medium transition-all duration-200 cursor-pointer border whitespace-nowrap ${
                          isSelected
                            ? 'bg-[#C9A24D] text-[#0B1426] font-bold border-[#C9A24D] shadow-xs'
                            : 'bg-white/[0.05] text-[#E8E6E1] border-white/10 hover:bg-white/[0.09]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 4. Espaçamento entre Linhas */}
            {onUpdateSettings && (
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#C9A24D]">
                  Espaçamento entre Linhas
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'compact', label: 'Compacto' },
                    { id: 'normal', label: 'Normal' },
                    { id: 'spacious', label: 'Amplo' },
                  ].map((spacing) => {
                    const isSelected = settings.verseSpacing === spacing.id;
                    return (
                      <button
                        key={spacing.id}
                        type="button"
                        onClick={() => {
                          hapticTap();
                          onUpdateSettings({
                            verseSpacing: spacing.id as ReaderSettings['verseSpacing'],
                          });
                        }}
                        className={`py-2.5 px-2 rounded-xl text-xs font-medium transition-all duration-200 cursor-pointer border ${
                          isSelected
                            ? 'bg-[#C9A24D] text-[#0B1426] font-bold border-[#C9A24D] shadow-xs'
                            : 'bg-white/[0.05] text-[#E8E6E1] border-white/10 hover:bg-white/[0.09]'
                        }`}
                      >
                        {spacing.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 4. Escolha de Fonte */}
            {onUpdateSettings && (
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#C9A24D]">
                  Estilo da Tipografia
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'serif', label: 'Serifada', fontStyle: 'font-serif' },
                    { id: 'sans', label: 'Sem Serifa', fontStyle: 'font-sans' },
                    { id: 'crimson', label: 'Literária', fontStyle: 'font-serif italic' },
                  ].map((f) => {
                    const isSelected = settings.fontFamily === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() =>
                          onUpdateSettings({
                            fontFamily: f.id as ReaderSettings['fontFamily'],
                          })
                        }
                        className={`py-2.5 px-2 rounded-xl text-xs transition-all duration-200 cursor-pointer border flex flex-col items-center gap-1 ${
                          isSelected
                            ? 'bg-[#C9A24D] text-[#0B1426] font-bold border-[#C9A24D] shadow-xs'
                            : 'bg-white/[0.05] text-[#E8E6E1] border-white/10 hover:bg-white/[0.09]'
                        }`}
                      >
                        <span className={`text-sm ${f.fontStyle}`}>Aa</span>
                        <span>{f.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 5. Palavras de Jesus em vermelho suave */}
            {onUpdateSettings && (
              <div className="pt-1 border-t border-white/10">
                <div className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.04] border border-white/10">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#E57373]/15 text-[#E57373] flex items-center justify-center font-serif font-bold text-sm">
                      J
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#E8E6E1]">
                        Palavras de Jesus
                      </div>
                      <div className="text-[11px] text-white/60">
                        Destacar falas em vermelho suave
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      hapticTap();
                      onUpdateSettings({
                        wordsOfChristInRed: !settings.wordsOfChristInRed,
                      });
                    }}
                    className={`w-12 h-6 rounded-full transition-colors duration-200 p-0.5 cursor-pointer relative ${
                      settings.wordsOfChristInRed === true ? 'bg-[#C9A24D]' : 'bg-white/20'
                    }`}
                    title={
                      settings.wordsOfChristInRed === true
                        ? 'Desativar vermelho nas palavras de Jesus'
                        : 'Ativar vermelho nas palavras de Jesus'
                    }
                    aria-label="Palavras de Jesus em vermelho"
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-[#0B1426] shadow-md transform transition-transform duration-200 ${
                        settings.wordsOfChristInRed === true ? 'translate-x-6' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            )}

            {/* 6. Tradução da Bíblia */}
            <div className="space-y-2 pt-1 border-t border-white/10">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#C9A24D]">
                  Tradução da Bíblia
                </label>
                <span className="text-[11px] text-white/60 truncate max-w-[190px]">
                  {BIBLE_VERSIONS[settings.primaryVersion]?.fullName}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {VERSION_KEYS.map((vk) => {
                  const isChosen = settings.primaryVersion === vk;
                  return (
                    <button
                      key={vk}
                      type="button"
                      onClick={() => {
                        hapticTap();
                        onSelectVersion(vk);
                      }}
                      className={`py-2 px-2 rounded-xl text-xs font-mono font-bold transition-all duration-200 cursor-pointer border ${
                        isChosen
                          ? 'bg-[#C9A24D] text-[#0B1426] border-[#C9A24D] shadow-xs'
                          : 'bg-white/[0.05] text-[#E8E6E1] border-white/10 hover:bg-white/[0.09]'
                      }`}
                    >
                      {vk}
                    </button>
                  );
                })}
              </div>

              {onUpdateSettings &&
                (settings.primaryVersion === 'GEN' ||
                  (settings.compareMode && settings.secondaryVersion === 'GEN')) && (
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-[#C9A24D]/[0.08] border border-[#C9A24D]/30 mt-2">
                    <div className="min-w-0 pr-2">
                      <div className="text-xs font-bold text-[#E8CB7D]">
                        Comentários de Genebra no texto
                      </div>
                      <div className="text-[11px] text-white/65 truncate">
                        Argumentos dos capítulos e notas reformadas
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        hapticTap();
                        onUpdateSettings({
                          showGenevaNotes: settings.showGenevaNotes === false,
                        });
                      }}
                      className={`w-12 h-6 rounded-full transition-colors duration-200 p-0.5 cursor-pointer relative shrink-0 ${
                        settings.showGenevaNotes !== false ? 'bg-[#C9A24D]' : 'bg-white/20'
                      }`}
                      aria-label="Alternar comentários da Bíblia de Genebra"
                    >
                      <div
                        className={`w-5 h-5 rounded-full bg-[#0B1426] shadow-md transform transition-transform duration-200 ${
                          settings.showGenevaNotes !== false ? 'translate-x-6' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                )}
            </div>

            {/* 7. Opção “Comparar Versões” */}
            {onUpdateSettings && (
              <div className="space-y-2 pt-1 border-t border-white/10">
                <div className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.04] border border-white/10">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#C9A24D]/20 text-[#C9A24D] flex items-center justify-center">
                      <Columns2 className="w-4 h-4 stroke-[1.5]" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#E8E6E1]">
                        Comparar Versões
                      </div>
                      <div className="text-[11px] text-white/60">
                        Exibir versículos em paralelo
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      hapticTap();
                      onUpdateSettings({
                        compareMode: !settings.compareMode,
                      });
                    }}
                    className={`w-12 h-6 rounded-full transition-colors duration-200 p-0.5 cursor-pointer relative ${
                      settings.compareMode ? 'bg-[#C9A24D]' : 'bg-white/20'
                    }`}
                    title={settings.compareMode ? 'Desativar comparação' : 'Ativar comparação'}
                    aria-label="Ativar comparação de versões"
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-[#0B1426] shadow-md transform transition-transform duration-200 ${
                        settings.compareMode ? 'translate-x-6' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Seletor da segunda tradução caso comparar versões esteja ativado */}
                {settings.compareMode && (
                  <div className="p-3 rounded-2xl bg-white/[0.04] border border-[#C9A24D]/30 space-y-2 animate-in fade-in duration-150">
                    <span className="text-[11px] font-semibold text-[#C9A24D]">
                      Segunda Tradução para Comparar:
                    </span>
                    <div className="grid grid-cols-4 gap-1.5">
                      {VERSION_KEYS.filter((vk) => vk !== settings.primaryVersion).map((vk) => {
                        const isChosen = settings.secondaryVersion === vk;
                        return (
                          <button
                            key={vk}
                            type="button"
                            onClick={() =>
                              onUpdateSettings({
                                secondaryVersion: vk,
                              })
                            }
                            className={`py-1.5 px-2 rounded-xl text-xs font-mono font-bold transition-all duration-200 cursor-pointer border ${
                              isChosen
                                ? 'bg-[#C9A24D] text-[#0B1426] border-[#C9A24D]'
                                : 'bg-white/[0.05] text-[#E8E6E1] border-white/10 hover:bg-white/[0.09]'
                            }`}
                          >
                            {vk}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
