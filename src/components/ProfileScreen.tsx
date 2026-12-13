import React from 'react';
import {
  User,
  Flame,
  Bookmark,
  HeartHandshake,
  BookOpen,
  Sliders,
  Moon,
  Sun,
  Coffee,
  Smartphone,
  BookA,
  Heart,
  ChevronRight,
  ShieldCheck,
  Download,
  Copy,
  Check,
  Share2,
  Globe,
} from 'lucide-react';
import { ReaderSettings, BibleVersion } from '../types';
import { BIBLE_VERSIONS, VERSION_KEYS } from '../data/versions';
import coverImageUrl from '../assets/images/capa_biblia_titulo_aceso_1795287508574.jpg';

interface Props {
  settings: ReaderSettings;
  streakDays: number;
  totalBookmarksCount: number;
  totalAnnotationsCount: number;
  activePrayersCount: number;
  onUpdateSettings: (newSettings: Partial<ReaderSettings>) => void;
  onOpenReadingPlan: () => void;
  onOpenPrayerJournal: () => void;
  onOpenDictionary: () => void;
  onOpenContribution: () => void;
  onOpenBookmarks: () => void;
  onOpenSettingsModal: () => void;
  onOpenCoverModal?: () => void;
}

export const ProfileScreen: React.FC<Props> = ({
  settings,
  streakDays,
  totalBookmarksCount,
  totalAnnotationsCount,
  activePrayersCount,
  onUpdateSettings,
  onOpenReadingPlan,
  onOpenPrayerJournal,
  onOpenDictionary,
  onOpenContribution,
  onOpenBookmarks,
  onOpenSettingsModal,
  onOpenCoverModal,
}) => {
  const [copiedLink, setCopiedLink] = React.useState(false);
  const [copiedInvite, setCopiedInvite] = React.useState(false);
  const publicAppUrl = 'https://ais-pre-7hhleij66bc7vfqjvk2s6o-342887290255.us-west1.run.app';
  const publicInviteText = `📖 *Bíblia de Estudo Maná*\n\nLeia e estude a Palavra de Deus gratuitamente no celular ou computador:\n• 8 traduções bíblicas (incluindo *Bíblia de Genebra comentada*)\n• Plano de Leitura Cronológica em 365 dias\n• Notas de estudo, devocionais e funcionamento offline\n\nAcesse agora: ${publicAppUrl}`;

  const handleCopyPublicLink = () => {
    navigator.clipboard.writeText(publicAppUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleCopyInvite = () => {
    navigator.clipboard.writeText(publicInviteText);
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2500);
  };

  const handleSharePublicLink = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Bíblia de Estudo Maná',
        text: 'Leia e estude a Bíblia de Estudo Maná (com Bíblia de Genebra comentada e Leitura Cronológica):',
        url: publicAppUrl,
      }).catch(() => {});
    } else {
      handleCopyPublicLink();
    }
  };

  const isPreto = settings.theme === 'preto' || settings.theme === 'escuro';
  const isGrafite = settings.theme === 'grafite' || settings.theme === 'dark';
  const isAzul = settings.theme === 'azul';
  const isMarrom = settings.theme === 'marrom';
  const isDark = isPreto || isGrafite || isAzul || isMarrom;
  const isSepia = settings.theme === 'sepia' || settings.theme === 'palha';

  const cardBg = isPreto
    ? 'bg-[#121212] border-[#262626] text-white'
    : isGrafite
    ? 'bg-[#21262D] border-[#30363D] text-[#E6EDF3]'
    : isAzul
    ? 'bg-[#131D2D] border-[#223147] text-[#E2E8F0]'
    : isMarrom
    ? 'bg-[#2A1D15] border-[#4A3425] text-[#F5EBE1]'
    : isSepia
    ? 'bg-[#F4EBDB] border-[#DECDB3] text-[#362A1C]'
    : 'bg-white border-[#E8ECEF] text-[#1E293B] shadow-[0_2px_12px_rgba(0,0,0,0.04)]';

  const secondaryCardBg = isPreto
    ? 'bg-[#181818] border-[#2E2E2E]'
    : isGrafite
    ? 'bg-[#1C2128] border-[#2D333B]'
    : isAzul
    ? 'bg-[#0E1724] border-[#1C283B]'
    : isMarrom
    ? 'bg-[#33231A] border-[#543A2B]'
    : isSepia
    ? 'bg-[#ECE1CE] border-[#D4C3A6]'
    : 'bg-[#F8FAFC] border-[#E2E8F0]';

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      {/* 1. Cabeçalho de Perfil YouVersion */}
      <div className={`p-6 sm:p-8 rounded-3xl border ${cardBg}`}>
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-teal-500 to-teal-700 p-1 shadow-lg shrink-0 flex items-center justify-center text-white">
            <User className="w-10 h-10" />
          </div>

          <div className="flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-xl sm:text-2xl font-serif font-bold tracking-tight">
                  Leitor da Palavra
                </h2>
                <p className="text-xs opacity-70 mt-0.5">
                  Edificação diária através da Sagrada Escritura
                </p>
              </div>

              {/* Versão Ativa */}
              <div className="flex items-center justify-center sm:justify-start gap-2 mt-2 sm:mt-0">
                <span className="px-3 py-1 rounded-full bg-teal-500/15 text-teal-700 dark:text-teal-300 font-mono font-bold text-xs border border-teal-500/30">
                  {settings.primaryVersion} · {BIBLE_VERSIONS[settings.primaryVersion]?.fullName || settings.primaryVersion}
                </span>
              </div>
            </div>

            {/* Métricas Espirituais YouVersion */}
            <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-current/10">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-amber-500 font-bold text-lg sm:text-2xl font-mono">
                  <Flame className="w-5 h-5 fill-current" />
                  <span>{streakDays}</span>
                </div>
                <div className="text-[11px] opacity-70 mt-0.5">Dias seguidos</div>
              </div>

              <div className="text-center border-x border-current/10">
                <div className="text-teal-600 dark:text-teal-400 font-bold text-lg sm:text-2xl font-mono">
                  {totalBookmarksCount + totalAnnotationsCount}
                </div>
                <div className="text-[11px] opacity-70 mt-0.5">Versículos salvos</div>
              </div>

              <div className="text-center">
                <div className="text-rose-500 font-bold text-lg sm:text-2xl font-mono">
                  {activePrayersCount}
                </div>
                <div className="text-[11px] opacity-70 mt-0.5">Orações ativas</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 1.5. Tradução da Bíblia (Todas Liberadas) */}
      <div className={`p-5 sm:p-6 rounded-3xl border ${cardBg}`}>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="font-serif font-bold text-base sm:text-lg">Tradução da Bíblia</h3>
            <p className="text-xs opacity-70">
              {BIBLE_VERSIONS[settings.primaryVersion]?.fullName || settings.primaryVersion}
            </p>
          </div>
          <span className="text-[11px] font-mono font-semibold opacity-70">
            {VERSION_KEYS.length} versões
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {VERSION_KEYS.map((vKey: BibleVersion) => {
            const isSelected = settings.primaryVersion === vKey;
            const info = BIBLE_VERSIONS[vKey];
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
                className={`p-2.5 rounded-2xl border text-center transition cursor-pointer ${
                  isSelected
                    ? 'border-teal-600 bg-teal-500/15 font-bold text-teal-800 dark:text-teal-200 ring-2 ring-teal-600'
                    : secondaryCardBg
                }`}
                title={info.fullName}
              >
                <span className="font-mono font-bold text-xs block">{vKey}</span>
                <span className="text-[10px] opacity-70 block truncate mt-0.5">{info.badge}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Preferências Rápidas de Leitura (Modo Claro, Escuro, Sépia, Tamanho de Fonte) */}
      <div className={`p-6 rounded-3xl border ${cardBg}`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-serif font-bold text-base sm:text-lg">
            Aparência & Conforto de Leitura
          </h3>
          <button
            onClick={onOpenSettingsModal}
            className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1"
          >
            <span>Ajustes avançados</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Seletor Rápido de Modos: Claro, Sépia, Escuro */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          <button
            onClick={() => onUpdateSettings({ theme: 'branco' })}
            className={`p-3.5 rounded-2xl border flex flex-col items-center justify-center gap-2 transition cursor-pointer ${
              settings.theme === 'branco' || settings.theme === 'branco-suave'
                ? 'border-teal-600 bg-teal-500/10 font-bold text-teal-800 dark:text-teal-200 ring-2 ring-teal-600'
                : secondaryCardBg
            }`}
          >
            <Sun className="w-5 h-5 text-amber-500" />
            <span className="text-xs">Modo Claro</span>
          </button>

          <button
            onClick={() => onUpdateSettings({ theme: 'sepia' })}
            className={`p-3.5 rounded-2xl border flex flex-col items-center justify-center gap-2 transition cursor-pointer ${
              settings.theme === 'sepia' || settings.theme === 'palha'
                ? 'border-teal-600 bg-teal-500/10 font-bold text-teal-800 dark:text-teal-200 ring-2 ring-teal-600'
                : secondaryCardBg
            }`}
          >
            <Coffee className="w-5 h-5 text-amber-700" />
            <span className="text-xs">Modo Sépia</span>
          </button>

          <button
            onClick={() => onUpdateSettings({ theme: 'grafite' })}
            className={`p-3.5 rounded-2xl border flex flex-col items-center justify-center gap-2 transition cursor-pointer ${
              isDark
                ? 'border-teal-600 bg-teal-500/10 font-bold text-teal-800 dark:text-teal-200 ring-2 ring-teal-600'
                : secondaryCardBg
            }`}
          >
            <Moon className="w-5 h-5 text-indigo-400" />
            <span className="text-xs">Modo Escuro</span>
          </button>
        </div>

        {/* Ajuste de Tamanho de Fonte */}
        <div className="flex items-center justify-between py-3 border-t border-current/10">
          <div>
            <div className="text-xs sm:text-sm font-semibold">Tamanho da Letra</div>
            <div className="text-[11px] opacity-65">Ajuste o tamanho do texto da Bíblia</div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onUpdateSettings({ fontSize: Math.max(16, settings.fontSize - 1) })}
              className={`w-9 h-9 rounded-xl border flex items-center justify-center font-bold text-xs transition cursor-pointer ${secondaryCardBg}`}
              title="Diminuir fonte"
            >
              A-
            </button>
            <span className="font-mono font-bold text-xs w-8 text-center">
              {settings.fontSize}px
            </span>
            <button
              onClick={() => onUpdateSettings({ fontSize: Math.min(30, settings.fontSize + 1) })}
              className={`w-9 h-9 rounded-xl border flex items-center justify-center font-bold text-sm transition cursor-pointer ${secondaryCardBg}`}
              title="Aumentar fonte"
            >
              A+
            </button>
          </div>
        </div>

        {/* Ajuste de Espaçamento entre Linhas */}
        <div className="flex items-center justify-between py-3 border-t border-current/10">
          <div>
            <div className="text-xs sm:text-sm font-semibold">Espaçamento entre Linhas</div>
            <div className="text-[11px] opacity-65">Mais ar e conforto para os olhos</div>
          </div>

          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-current/5">
            {(['normal', 'relaxed', 'spacious'] as const).map((lh) => (
              <button
                key={lh}
                onClick={() => onUpdateSettings({ lineHeight: lh })}
                className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition cursor-pointer ${
                  settings.lineHeight === lh
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'opacity-70 hover:opacity-100'
                }`}
              >
                {lh === 'normal' ? 'Normal' : lh === 'relaxed' ? 'Relaxado' : 'Amplo'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Recursos & Ferramentas Espirituais */}
      <div className={`p-6 rounded-3xl border space-y-1 ${cardBg}`}>
        <h3 className="font-serif font-bold text-base sm:text-lg mb-3">
          Recursos Espirituais
        </h3>

        <button
          onClick={onOpenBookmarks}
          className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-current/5 transition text-left cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Bookmark className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold">Favoritos, Destaques & Notas</div>
              <div className="text-xs opacity-65">{totalBookmarksCount + totalAnnotationsCount} itens salvos no aparelho</div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 opacity-50" />
        </button>

        <button
          onClick={onOpenReadingPlan}
          className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-current/5 transition text-left cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold">Planos de Leitura da Bíblia</div>
              <div className="text-xs opacity-65">Leitura anual, Salmos, Evangelhos e tópicos</div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 opacity-50" />
        </button>

        <button
          onClick={onOpenPrayerJournal}
          className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-current/5 transition text-left cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold">Diário de Oração & Testemunhos</div>
              <div className="text-xs opacity-65">{activePrayersCount} pedidos de oração registrados</div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 opacity-50" />
        </button>

        <button
          onClick={onOpenDictionary}
          className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-current/5 transition text-left cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <BookA className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold">Dicionário & Enciclopédia Bíblica</div>
              <div className="text-xs opacity-65">Pesquise personagens, lugares e significados</div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 opacity-50" />
        </button>
      </div>

      {/* 3.5. Capa Oficial: Bíblia de Estudo Maná */}
      <div
        onClick={onOpenCoverModal}
        className={`p-6 rounded-3xl border flex flex-col sm:flex-row items-center gap-5 transition cursor-pointer hover:border-amber-500/50 group ${cardBg}`}
      >
        <div className="w-24 sm:w-28 aspect-[3/4] shrink-0 rounded-xl overflow-hidden shadow-xl border border-amber-400/25 bg-[#1B090E]">
          <img
            src={coverImageUrl}
            alt="Capa vinho da Bíblia de Estudo Maná"
            loading="eager"
            decoding="sync"
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.src = '/capa-biblia-mana.jpg';
            }}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex-1 text-center sm:text-left">
          <span className="text-[10px] uppercase tracking-widest font-bold text-amber-700 dark:text-amber-400">
            Edição Oficial de Estudo
          </span>
          <h4 className="font-serif font-bold text-lg group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors">
            Bíblia de Estudo Maná
          </h4>
          <p className="text-xs opacity-75 mt-0.5 leading-relaxed">
            Encadernação clássica em couro nobre vinho · 66 livros, 8 traduções, notas de Genebra e leitura cronológica em 365 dias.
          </p>
          <div className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-teal-600 dark:text-teal-400">
            <span>Abrir apresentação da edição</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>

      {/* 4. Link Público para Celular e Computador */}
      <div className={`p-6 rounded-3xl border space-y-3 ${cardBg}`}>
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-serif font-bold text-base">Link Público para Divulgação</h4>
            <p className="text-xs opacity-70">
              Compartilhe a Bíblia de Estudo Maná (com Genebra comentada e Leitura Cronológica)
            </p>
          </div>
        </div>

        <div className={`flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2.5 rounded-2xl border ${secondaryCardBg}`}>
          <input
            type="text"
            readOnly
            value={publicAppUrl}
            onClick={(e) => (e.target as HTMLInputElement).select()}
            className="flex-1 bg-transparent text-xs font-mono px-2 py-1.5 outline-none truncate opacity-85"
            aria-label="Link público do aplicativo"
          />
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyPublicLink}
              className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-95"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Copiado!' : 'Copiar Link'}</span>
            </button>
            <button
              type="button"
              onClick={handleSharePublicLink}
              className="px-3.5 py-2 rounded-xl border border-current/15 hover:bg-current/5 font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-95"
              title="Compartilhar link"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Enviar</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={handleCopyInvite}
            className="px-3.5 py-2 rounded-xl border border-current/15 hover:bg-current/5 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer active:scale-95"
          >
            {copiedInvite ? <Check className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" /> : <Copy className="w-3.5 h-3.5 opacity-75" />}
            <span>{copiedInvite ? 'Convite copiado!' : 'Copiar Convite para Grupos'}</span>
          </button>

          <a
            href={`https://api.whatsapp.com/send?text=${encodeURIComponent(publicInviteText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-xl bg-[#0B1426] hover:bg-[#121C33] text-[#E8CB7D] border border-[#C9A24D]/45 text-xs font-semibold flex items-center gap-1.5 transition active:scale-95"
          >
            <Share2 className="w-3.5 h-3.5 text-[#C9A24D]" />
            <span>Divulgar no WhatsApp</span>
          </a>
        </div>
      </div>

      {/* 5. Apoio & Sobre o Aplicativo Maná */}
      <div className={`p-6 rounded-3xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${cardBg}`}>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-6 h-6 rounded-lg bg-teal-600 text-white flex items-center justify-center font-serif font-bold text-xs">
              M
            </div>
            <h4 className="font-serif font-bold text-base">Maná — Bíblia Sagrada</h4>
          </div>
          <p className="text-xs opacity-70">
            Aplicativo 100% gratuito, sem propagandas invasivas e com funcionamento offline completo.
          </p>
        </div>

        <button
          onClick={onOpenContribution}
          className="px-4 py-2.5 rounded-full bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-sm active:scale-95"
        >
          <Heart className="w-3.5 h-3.5 fill-current" />
          <span>Apoiar o Projeto</span>
        </button>
      </div>
    </div>
  );
};
