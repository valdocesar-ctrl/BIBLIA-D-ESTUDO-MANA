import React from 'react';
import { ReaderSettings } from '../types';
import { BIBLE_VERSIONS, VERSION_KEYS } from '../data/versions';
import { HUMAN_MALE_VOICES } from '../services/humanAudioService';
import {
  X,
  Sun,
  Moon,
  Coffee,
  Columns,
  Sliders,
  AlignJustify,
  ListOrdered,
  Minus,
  Plus,
  Volume2,
  Sparkles,
  BookOpen,
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  settings: ReaderSettings;
  onUpdateSettings: (newSettings: Partial<ReaderSettings>) => void;
  wakeLockActive?: boolean;
  onToggleWakeLock?: () => void;
}

export const ReaderSettingsModal: React.FC<Props> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  wakeLockActive = false,
  onToggleWakeLock,
}) => {
  if (!isOpen) return null;

  const activeChip =
    'bg-stone-900 text-white border-stone-900 dark:bg-stone-100 dark:text-stone-900 dark:border-stone-100 font-semibold';
  const idleChip =
    'bg-white text-stone-700 border-stone-200 hover:bg-stone-100 dark:bg-stone-800/70 dark:text-stone-300 dark:border-stone-700/80 dark:hover:bg-stone-800';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 rounded-2xl w-full max-w-md max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between shrink-0 bg-white dark:bg-stone-950">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-stone-500 dark:text-stone-400" />
            <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100">
              Preferências de Leitura
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 text-xs overflow-y-auto flex-1">
          {/* Tradução da Bíblia */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-stone-500 dark:text-stone-400 font-semibold uppercase tracking-wider text-[10px]">
                Tradução da Bíblia
              </label>
              <span className="text-[10px] font-semibold opacity-75">
                {BIBLE_VERSIONS[settings.primaryVersion]?.fullName}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {VERSION_KEYS.map((vKey) => {
                const info = BIBLE_VERSIONS[vKey];
                const isSelected = settings.primaryVersion === vKey;
                return (
                  <button
                    key={vKey}
                    type="button"
                    onClick={() => {
                      const nextSecondary =
                        settings.secondaryVersion === vKey
                          ? VERSION_KEYS.find((k) => k !== vKey) || 'ARA'
                          : settings.secondaryVersion;
                      onUpdateSettings({
                        primaryVersion: vKey,
                        secondaryVersion: nextSecondary,
                      });
                    }}
                    className={`p-2.5 rounded-xl border text-center transition cursor-pointer ${
                      isSelected ? activeChip : idleChip
                    }`}
                  >
                    <span className="font-mono font-bold text-xs block">{vKey}</span>
                    <span className="text-[10px] opacity-70 block truncate mt-0.5">
                      {info.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Wallpaper Palette & Themes */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-stone-500 dark:text-stone-400 font-semibold uppercase tracking-wider text-[10px]">
                Papel de Parede & Modos de Leitura
              </label>
              <span className="text-[10px] font-semibold opacity-70">
                {settings.theme === 'preto'
                  ? 'Preto Puro'
                  : settings.theme === 'grafite'
                  ? 'Cinza Grafite'
                  : settings.theme === 'azul'
                  ? 'Azul-Marinho'
                  : settings.theme === 'marrom'
                  ? 'Marrom Nobre'
                  : settings.theme === 'sepia'
                  ? 'Sépia'
                  : settings.theme === 'palha'
                  ? 'Palha'
                  : settings.theme === 'areia'
                  ? 'Areia'
                  : 'Branco Suave'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                onClick={() => onUpdateSettings({ theme: 'branco' })}
                className={`p-2.5 rounded-xl flex flex-col items-center gap-1.5 border transition cursor-pointer wallpaper-branco ${
                  settings.theme === 'branco' || settings.theme === 'branco-suave'
                    ? 'ring-2 ring-[#000000] dark:ring-[#FFFFFF] border-[#BDB4A1] font-bold shadow-sm'
                    : 'border-[#DCD5C7] opacity-90 hover:opacity-100'
                }`}
              >
                <Sun className="w-4 h-4 text-[#22262B]" />
                <span className="text-[#22262B] font-medium text-center text-xs">Branco Suave</span>
                <span className="text-[9px] text-[#22262B]/70">Creme & Grafite</span>
              </button>

              <button
                onClick={() => onUpdateSettings({ theme: 'sepia' })}
                className={`p-2.5 rounded-xl flex flex-col items-center gap-1.5 border transition cursor-pointer wallpaper-sepia ${
                  settings.theme === 'sepia'
                    ? 'ring-2 ring-[#000000] dark:ring-[#FFFFFF] border-[#8A6D3B] font-bold shadow-sm'
                    : 'border-[#C2AA7E] opacity-90 hover:opacity-100'
                }`}
              >
                <Coffee className="w-4 h-4 text-[#362A1C]" />
                <span className="text-[#362A1C] font-medium text-xs">Sépia</span>
                <span className="text-[9px] text-[#362A1C]/70">Leitura Noturna</span>
              </button>

              <button
                onClick={() => onUpdateSettings({ theme: 'grafite' })}
                className={`p-2.5 rounded-xl flex flex-col items-center gap-1.5 border transition cursor-pointer wallpaper-grafite ${
                  settings.theme === 'grafite' || settings.theme === 'dark' || settings.theme === 'escuro'
                    ? 'ring-2 ring-[#FFFFFF] border-[#7F8C9E] font-bold shadow-sm'
                    : 'border-[#38414D] opacity-90 hover:opacity-100'
                }`}
              >
                <Moon className="w-4 h-4 text-[#E2E6EC]" />
                <span className="text-[#E2E6EC] font-medium text-xs">Cinza Grafite</span>
                <span className="text-[9px] text-[#E2E6EC]/70">Off-white suave</span>
              </button>

              <button
                onClick={() => onUpdateSettings({ theme: 'azul' })}
                className={`p-2.5 rounded-xl flex flex-col items-center gap-1.5 border transition cursor-pointer wallpaper-azul ${
                  settings.theme === 'azul'
                    ? 'ring-2 ring-[#FFFFFF] border-[#5A7BAE] font-bold shadow-sm'
                    : 'border-[#243753] opacity-90 hover:opacity-100'
                }`}
              >
                <Moon className="w-4 h-4 text-[#E1E8F2]" />
                <span className="text-[#E1E8F2] font-medium text-xs">Azul-Marinho</span>
                <span className="text-[9px] text-[#E1E8F2]/70">Celeste noturno</span>
              </button>

              <button
                onClick={() => onUpdateSettings({ theme: 'areia' })}
                className={`p-2.5 rounded-xl flex flex-col items-center gap-1.5 border transition cursor-pointer wallpaper-areia ${
                  settings.theme === 'areia' || settings.theme === 'light'
                    ? 'ring-2 ring-[#000000] dark:ring-[#FFFFFF] border-[#8C7350] font-bold shadow-sm'
                    : 'border-[#C9B99E] opacity-90 hover:opacity-100'
                }`}
              >
                <Sun className="w-4 h-4 text-[#24282E]" />
                <span className="text-[#24282E] font-medium text-xs">Areia</span>
                <span className="text-[9px] text-[#24282E]/70">Textura mineral</span>
              </button>

              <button
                onClick={() => onUpdateSettings({ theme: 'palha' })}
                className={`p-2.5 rounded-xl flex flex-col items-center gap-1.5 border transition cursor-pointer wallpaper-palha ${
                  settings.theme === 'palha'
                    ? 'ring-2 ring-[#000000] dark:ring-[#FFFFFF] border-[#8A6D3B] font-bold shadow-sm'
                    : 'border-[#C2AA7E] opacity-90 hover:opacity-100'
                }`}
              >
                <Coffee className="w-4 h-4 text-[#362A1C]" />
                <span className="text-[#362A1C] font-medium text-xs">Palha</span>
                <span className="text-[9px] text-[#362A1C]/70">Fibra clássica</span>
              </button>

              <button
                onClick={() => onUpdateSettings({ theme: 'marrom' })}
                className={`p-2.5 rounded-xl flex flex-col items-center gap-1.5 border transition cursor-pointer wallpaper-marrom ${
                  settings.theme === 'marrom'
                    ? 'ring-2 ring-[#000000] dark:ring-[#FFFFFF] border-[#8C6B4F] font-bold shadow-sm'
                    : 'border-[#523B2A] opacity-90 hover:opacity-100'
                }`}
              >
                <Coffee className="w-4 h-4 text-[#EAE3D6]" />
                <span className="text-[#EAE3D6] font-medium text-xs">Marrom</span>
                <span className="text-[9px] text-[#EAE3D6]/70">Madeira nobre</span>
              </button>

              <button
                onClick={() => onUpdateSettings({ theme: 'preto' })}
                className={`p-2.5 rounded-xl flex flex-col items-center gap-1.5 border transition cursor-pointer wallpaper-preto ${
                  settings.theme === 'preto'
                    ? 'ring-2 ring-[#FFFFFF] border-[#FFFFFF] font-bold shadow-sm'
                    : 'border-[#3D3D3D] opacity-90 hover:opacity-100'
                }`}
              >
                <Moon className="w-4 h-4 text-[#FFFFFF]" />
                <span className="text-[#FFFFFF] font-medium text-xs">Preto Puro</span>
                <span className="text-[9px] text-[#FFFFFF]/70">OLED (#000000)</span>
              </button>
            </div>
          </div>

          {/* Font Family Selection */}
          <div>
            <label className="text-stone-500 dark:text-stone-400 font-semibold mb-2 block uppercase tracking-wider text-[10px]">
              Tipografia
            </label>

            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'serif', label: 'Lora', sub: 'Clássica', cls: "font-['Lora']" },
                  { id: 'crimson', label: 'Crimson', sub: 'Bíblica', cls: "font-['Crimson_Pro']" },
                  { id: 'garamond', label: 'Garamond', sub: 'Histórica', cls: "font-['EB_Garamond']" },
                  { id: 'literata', label: 'Literata', sub: 'Editorial', cls: "font-['Literata']" },
                  { id: 'merriweather', label: 'Merriweather', sub: 'Leitura', cls: "font-['Merriweather']" },
                  { id: 'source-serif', label: 'Source Serif', sub: 'Nítida', cls: "font-['Source_Serif_4']" },
                  { id: 'playfair', label: 'Playfair', sub: 'Solene', cls: "font-['Playfair_Display']" },
                  { id: 'sans', label: 'Jakarta Sans', sub: 'Moderna', cls: "font-['Plus_Jakarta_Sans']" },
                  { id: 'inter', label: 'Inter', sub: 'Neutra', cls: "font-['Inter']" },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  onClick={() => onUpdateSettings({ fontFamily: f.id })}
                  className={`p-2.5 rounded-xl border text-center transition cursor-pointer ${
                    settings.fontFamily === f.id ? activeChip : idleChip
                  }`}
                >
                  <span className={`${f.cls} text-sm block truncate`}>{f.label}</span>
                  <span className="text-[10px] opacity-65 block mt-0.5">{f.sub}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Verse Layout */}
          <div>
            <label className="text-stone-500 dark:text-stone-400 font-semibold mb-2 block uppercase tracking-wider text-[10px]">
              Disposição do Texto
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onUpdateSettings({ verseLayout: 'verse-by-verse' })}
                className={`p-2.5 rounded-xl border flex items-center justify-center gap-2 transition cursor-pointer ${
                  settings.verseLayout === 'verse-by-verse' ? activeChip : idleChip
                }`}
              >
                <ListOrdered className="w-4 h-4 shrink-0" />
                <span>Versículo a Versículo</span>
              </button>

              <button
                onClick={() => onUpdateSettings({ verseLayout: 'paragraph' })}
                className={`p-2.5 rounded-xl border flex items-center justify-center gap-2 transition cursor-pointer ${
                  settings.verseLayout === 'paragraph' ? activeChip : idleChip
                }`}
              >
                <AlignJustify className="w-4 h-4 shrink-0" />
                <span>Parágrafo Contínuo</span>
              </button>
            </div>
          </div>

          {/* Font Size */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-stone-500 dark:text-stone-400 font-semibold uppercase tracking-wider text-[10px]">
                Tamanho da Fonte
              </label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    onUpdateSettings({ fontSize: Math.max(14, settings.fontSize - 1) })
                  }
                  className="p-1 rounded bg-stone-200 hover:bg-stone-300 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono tabular-nums text-xs font-semibold min-w-8 text-center">
                  {settings.fontSize}px
                </span>
                <button
                  onClick={() =>
                    onUpdateSettings({ fontSize: Math.min(32, settings.fontSize + 1) })
                  }
                  className="p-1 rounded bg-stone-200 hover:bg-stone-300 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {[15, 17, 19, 21, 24, 28].map((size) => (
                <button
                  key={size}
                  onClick={() => onUpdateSettings({ fontSize: size })}
                  className={`py-1.5 rounded-lg border font-mono tabular-nums text-xs transition cursor-pointer ${
                    settings.fontSize === size ? activeChip : idleChip
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>

            {/* Adaptação Automática ao Formato da Página */}
            <div className="mt-3 p-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900/60 flex items-center justify-between">
              <div className="pr-2">
                <span className="font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-1.5 text-xs">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  Adaptação ao Formato da Página
                </span>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                  Ajusta a fonte e o espaçamento dinamicamente conforme a largura da tela e painéis abertos
                </p>
              </div>
              <button
                onClick={() =>
                  onUpdateSettings({
                    autoAdaptPageFormat: settings.autoAdaptPageFormat === false ? true : false,
                  })
                }
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  settings.autoAdaptPageFormat !== false
                    ? 'bg-stone-900 dark:bg-stone-100'
                    : 'bg-stone-300 dark:bg-stone-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
                    settings.autoAdaptPageFormat !== false
                      ? 'translate-x-6 bg-white dark:bg-stone-900'
                      : 'translate-x-1 bg-white dark:bg-stone-200'
                  }`}
                />
              </button>
            </div>

            {/* Manter Tela Acesa durante a leitura (Screen Wake Lock) */}
            {onToggleWakeLock && (
              <div className="mt-2.5 p-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900/60 flex items-center justify-between">
                <div className="pr-2">
                  <span className="font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-1.5 text-xs">
                    <Sun className="w-3.5 h-3.5 text-amber-500" />
                    Manter Tela Sempre Acesa
                  </span>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                    Evita que a tela do celular apague durante momentos de leitura contínua e oração
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onToggleWakeLock}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    wakeLockActive ? 'bg-amber-500' : 'bg-stone-300 dark:bg-stone-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
                      wakeLockActive
                        ? 'translate-x-6 bg-white'
                        : 'translate-x-1 bg-white dark:bg-stone-200'
                    }`}
                  />
                </button>
              </div>
            )}
          </div>

          {/* Line Height & Spacing */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-stone-500 dark:text-stone-400 font-semibold mb-2 block uppercase tracking-wider text-[10px]">
                Entrelinha
              </label>
              <div className="grid grid-cols-3 gap-1">
                {(['normal', 'relaxed', 'spacious'] as const).map((lh) => (
                  <button
                    key={lh}
                    onClick={() => onUpdateSettings({ lineHeight: lh })}
                    className={`py-1.5 px-1 rounded-lg border text-center text-[11px] transition cursor-pointer ${
                      settings.lineHeight === lh ? activeChip : idleChip
                    }`}
                  >
                    {lh === 'normal' ? 'Normal' : lh === 'relaxed' ? 'Média' : 'Ampla'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-stone-500 dark:text-stone-400 font-semibold mb-2 block uppercase tracking-wider text-[10px]">
                Espaço entre Versos
              </label>
              <div className="grid grid-cols-3 gap-1">
                {(['compact', 'normal', 'spacious'] as const).map((sp) => (
                  <button
                    key={sp}
                    onClick={() => onUpdateSettings({ verseSpacing: sp })}
                    className={`py-1.5 px-1 rounded-lg border text-center text-[11px] transition cursor-pointer ${
                      settings.verseSpacing === sp ? activeChip : idleChip
                    }`}
                  >
                    {sp === 'compact' ? 'Juntinhos' : sp === 'normal' ? 'Normal' : 'Separados'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Audio Voice & Speed */}
          <div className="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-3">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-1.5 text-xs">
                  <Volume2 className="w-3.5 h-3.5 text-stone-500" />
                  Voz Masculina da Narração
                </span>
                <span className="text-[11px] text-stone-500 dark:text-stone-400">
                  Timbre humano
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {HUMAN_MALE_VOICES.map((voice) => {
                  const isSelected = (settings.humanVoiceId || 'Charon') === voice.id;
                  return (
                    <button
                      key={voice.id}
                      type="button"
                      onClick={() => onUpdateSettings({ humanVoiceId: voice.id })}
                      className={`p-2 rounded-xl border text-center transition cursor-pointer ${
                        isSelected ? activeChip : idleChip
                      }`}
                    >
                      <span className="font-semibold text-xs block">{voice.label}</span>
                      <span className="text-[10px] opacity-75 block truncate mt-0.5">
                        {voice.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-1.5 text-xs">
                  Velocidade da Narração
                </span>
                <span className="font-mono tabular-nums text-stone-600 dark:text-stone-300 text-xs">
                  {settings.audioSpeed || 1.0}x
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {[0.75, 0.9, 1.0, 1.25, 1.5].map((val) => (
                  <button
                    key={val}
                    onClick={() => onUpdateSettings({ audioSpeed: val })}
                    className={`py-1.5 rounded-lg border text-xs font-mono tabular-nums transition cursor-pointer ${
                      Math.abs((settings.audioSpeed || 1.0) - val) < 0.04 ? activeChip : idleChip
                    }`}
                  >
                    {val}x
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Leitura Contínua */}
          <div className="pt-3 border-t border-stone-200 dark:border-stone-800">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                  Leitura Contínua
                </span>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                  Carrega automaticamente o próximo capítulo ao chegar no fim
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    continuousReading: !(settings.continuousReading === true),
                  })
                }
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                  settings.continuousReading === true
                    ? 'bg-teal-600'
                    : 'bg-stone-300 dark:bg-stone-700'
                }`}
                aria-label="Alternar leitura contínua"
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.continuousReading === true ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Compare Mode */}
          <div className="pt-3 border-t border-stone-200 dark:border-stone-800">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-1.5">
                  <Columns className="w-3.5 h-3.5 text-stone-500" />
                  Modo Comparativo Paralelo
                </span>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                  Exibe duas traduções lado a lado
                </p>
              </div>
              <button
                onClick={() => onUpdateSettings({ compareMode: !settings.compareMode })}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                  settings.compareMode ? 'bg-stone-900 dark:bg-stone-100' : 'bg-stone-300 dark:bg-stone-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
                    settings.compareMode
                      ? 'translate-x-6 bg-white dark:bg-stone-900'
                      : 'translate-x-1 bg-white dark:bg-stone-200'
                  }`}
                />
              </button>
            </div>

            {settings.compareMode && (
              <div className="mt-3 p-3 bg-white dark:bg-stone-950 rounded-xl border border-stone-200 dark:border-stone-800">
                <span className="text-[11px] text-stone-500 dark:text-stone-400 block mb-2">
                  Comparar {settings.primaryVersion} com:
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {VERSION_KEYS.filter((v) => v !== settings.primaryVersion).map((vKey) => (
                    <button
                      key={vKey}
                      onClick={() => onUpdateSettings({ secondaryVersion: vKey })}
                      className={`py-1.5 px-2 rounded-lg border text-xs font-mono font-bold transition cursor-pointer ${
                        settings.secondaryVersion === vKey ? activeChip : idleChip
                      }`}
                    >
                      {vKey}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-white dark:bg-stone-950 border-t border-stone-200 dark:border-stone-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 font-semibold text-xs hover:opacity-90 transition cursor-pointer"
          >
            Concluir
          </button>
        </div>
      </div>
    </div>
  );
};
