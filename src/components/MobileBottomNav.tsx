import React, { useId } from 'react';
import { ReaderSettings } from '../types';
import { hapticTap } from '../utils/haptics';

export type NavTab = 'inicio' | 'biblia' | 'planos' | 'favoritos' | 'perfil';

interface Props {
  isVisible: boolean;
  activeTab: NavTab;
  bookmarksCount?: number;
  annotationsCount?: number;
  settings: ReaderSettings;
  onSelectTab: (tab: NavTab) => void;
}

interface NavIconProps {
  className?: string;
  isActive?: boolean;
  isDark?: boolean;
}

const RealisticHomeIcon: React.FC<NavIconProps> = ({ className = '', isActive }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`home-roof-${uid}`} x1="4" y1="4" x2="26" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isActive ? '#E0BA63' : 'currentColor'} stopOpacity={isActive ? '1' : '0.92'} />
          <stop offset="55%" stopColor={isActive ? '#C9A24B' : 'currentColor'} stopOpacity={isActive ? '1' : '0.72'} />
          <stop offset="100%" stopColor={isActive ? '#96742B' : 'currentColor'} stopOpacity={isActive ? '1' : '0.52'} />
        </linearGradient>
        <linearGradient id={`home-wall-${uid}`} x1="7" y1="13" x2="25" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="currentColor" stopOpacity={isActive ? '0.28' : '0.18'} />
          <stop offset="100%" stopColor="currentColor" stopOpacity={isActive ? '0.09' : '0.06'} />
        </linearGradient>
        <linearGradient id={`home-door-${uid}`} x1="13" y1="17" x2="19" y2="27.5" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isActive ? '#E0BA63' : 'currentColor'} stopOpacity={isActive ? '0.95' : '0.68'} />
          <stop offset="100%" stopColor={isActive ? '#96742B' : 'currentColor'} stopOpacity={isActive ? '0.9' : '0.35'} />
        </linearGradient>
      </defs>
      {/* Ground depth shadow */}
      <ellipse cx="16" cy="28.3" rx="10.5" ry="1.3" fill="currentColor" fillOpacity="0.16" />
      {/* Chimney with bevel */}
      <path d="M21 6.2H24.2V11.8L21 9.4V6.2Z" fill="currentColor" fillOpacity="0.45" stroke="currentColor" strokeOpacity="0.7" strokeWidth="0.9" strokeLinejoin="round" />
      {/* Main building facade */}
      <path
        d="M6.5 14.2L16 6.8L25.5 14.2V26.2C25.5 27.1 24.8 27.8 23.9 27.8H8.1C7.2 27.8 6.5 27.1 6.5 26.2V14.2Z"
        fill={`url(#home-wall-${uid})`}
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Left/Right facade shading for 3D depth */}
      <path d="M6.5 14.2L16 6.8V27.8H8.1C7.2 27.8 6.5 27.1 6.5 26.2V14.2Z" fill="currentColor" fillOpacity="0.06" />
      {/* Sculpted pitched roof */}
      <path
        d="M3.2 15.2L15.1 4.9C15.6 4.45 16.4 4.45 16.9 4.9L28.8 15.2C29.25 15.6 29.25 16.25 28.85 16.7C28.45 17.15 27.8 17.18 27.32 16.8L16 7.35L4.68 16.8C4.2 17.18 3.55 17.15 3.15 16.7C2.75 16.25 2.75 15.6 3.2 15.2Z"
        fill={`url(#home-roof-${uid})`}
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      {/* Upper gable window */}
      <circle cx="16" cy="11.8" r="1.75" fill="currentColor" fillOpacity={isActive ? '0.45' : '0.24'} stroke="currentColor" strokeWidth="0.95" />
      {/* Recessed arched sanctuary door */}
      <path
        d="M12.7 27.8V20.4C12.7 18.55 14.18 17.05 16 17.05C17.82 17.05 19.3 18.55 19.3 20.4V27.8H12.7Z"
        fill={`url(#home-door-${uid})`}
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      {/* Door vertical planks & brass knob */}
      <line x1="16" y1="17.3" x2="16" y2="27.6" stroke="currentColor" strokeOpacity="0.35" strokeWidth="0.8" />
      <circle cx="17.7" cy="23.1" r="0.65" fill="currentColor" fillOpacity="0.85" />
      {/* Stone doorstep */}
      <rect x="11.3" y="27.2" width="9.4" height="1.2" rx="0.6" fill="currentColor" fillOpacity="0.55" />
    </svg>
  );
};

const RealisticBibleIcon: React.FC<NavIconProps> = ({ className = '', isActive }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`bible-cover-${uid}`} x1="3" y1="7" x2="29" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isActive ? '#DFBA62' : 'currentColor'} stopOpacity={isActive ? '0.95' : '0.75'} />
          <stop offset="100%" stopColor={isActive ? '#8A6A28' : 'currentColor'} stopOpacity={isActive ? '0.95' : '0.45'} />
        </linearGradient>
        <linearGradient id={`bible-page-l-${uid}`} x1="5" y1="7" x2="16" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="currentColor" stopOpacity={isActive ? '0.32' : '0.2'} />
          <stop offset="85%" stopColor="currentColor" stopOpacity={isActive ? '0.16' : '0.1'} />
          <stop offset="100%" stopColor="currentColor" stopOpacity={isActive ? '0.38' : '0.26'} />
        </linearGradient>
        <linearGradient id={`bible-page-r-${uid}`} x1="16" y1="7" x2="27" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="currentColor" stopOpacity={isActive ? '0.36' : '0.24'} />
          <stop offset="25%" stopColor="currentColor" stopOpacity={isActive ? '0.12' : '0.07'} />
          <stop offset="100%" stopColor="currentColor" stopOpacity={isActive ? '0.24' : '0.15'} />
        </linearGradient>
        <linearGradient id={`bible-ribbon-${uid}`} x1="14.5" y1="20" x2="17.5" y2="29.5" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isActive ? '#E0BA63' : 'currentColor'} stopOpacity={isActive ? '1' : '0.85'} />
          <stop offset="100%" stopColor={isActive ? '#9C792E' : 'currentColor'} stopOpacity={isActive ? '0.95' : '0.55'} />
        </linearGradient>
      </defs>
      {/* Leather outer hardcover */}
      <path
        d="M3.2 8.8C3.2 7.8 4 7.1 5 7.2C8.6 7.5 13 8.1 16 9.8C19 8.1 23.4 7.5 27 7.2C28 7.1 28.8 7.8 28.8 8.8V23.5C28.8 24.4 28.1 25.1 27.2 25.2C23.5 25.5 19.1 26 16 27.4C12.9 26 8.5 25.5 4.8 25.2C3.9 25.1 3.2 24.4 3.2 23.5V8.8Z"
        fill={`url(#bible-cover-${uid})`}
        fillOpacity="0.28"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Stacked page-edge thickness */}
      <path d="M4.5 23.8C8.3 24 12.6 24.5 16 26C19.4 24.5 23.7 24 27.5 23.8" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" strokeLinecap="round" />
      {/* Left curved parchment page */}
      <path
        d="M4.8 6.8C4.8 5.9 5.5 5.2 6.4 5.3C10.1 5.6 13.7 6.5 16 8.3V24.5C13.4 23 9.7 22.3 5.9 22.1C5.3 22.1 4.8 21.6 4.8 20.9V6.8Z"
        fill={`url(#bible-page-l-${uid})`}
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Right curved parchment page */}
      <path
        d="M27.2 6.8C27.2 5.9 26.5 5.2 25.6 5.3C21.9 5.6 18.3 6.5 16 8.3V24.5C18.6 23 22.3 22.3 26.1 22.1C26.7 22.1 27.2 21.6 27.2 20.9V6.8Z"
        fill={`url(#bible-page-r-${uid})`}
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Center spine crease shadow */}
      <line x1="16" y1="8.3" x2="16" y2="24.5" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.2" />
      {/* Ruled scripture lines on left & right pages */}
      <path d="M7.3 9.2C9.5 9.4 11.7 9.9 13.5 10.6M7.3 12.2C9.5 12.4 11.7 12.9 13.5 13.6M7.3 15.2C9.5 15.4 11.7 15.9 13.5 16.6M7.3 18.2C9.3 18.4 11.3 18.8 13 19.4" stroke="currentColor" strokeOpacity="0.58" strokeWidth="1" strokeLinecap="round" />
      <path d="M24.7 9.2C22.5 9.4 20.3 9.9 18.5 10.6M24.7 12.2C22.5 12.4 20.3 12.9 18.5 13.6M24.7 15.2C22.5 15.4 20.3 15.9 18.5 16.6M24.7 18.2C22.7 18.4 20.7 18.8 19 19.4" stroke="currentColor" strokeOpacity="0.58" strokeWidth="1" strokeLinecap="round" />
      {/* Silk bookmark ribbon hanging from spine */}
      <path
        d="M14.6 23.6H17.4V29.3L16 28.1L14.6 29.3V23.6Z"
        fill={`url(#bible-ribbon-${uid})`}
        stroke="currentColor"
        strokeWidth="0.95"
        strokeLinejoin="round"
      />
    </svg>
  );
};

const RealisticPlanIcon: React.FC<NavIconProps> = ({ className = '', isActive }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`plan-body-${uid}`} x1="5" y1="7" x2="25" y2="27" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="currentColor" stopOpacity={isActive ? '0.26' : '0.16'} />
          <stop offset="100%" stopColor="currentColor" stopOpacity={isActive ? '0.08' : '0.05'} />
        </linearGradient>
        <linearGradient id={`plan-header-${uid}`} x1="5" y1="6.5" x2="25" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isActive ? '#E0BA63' : 'currentColor'} stopOpacity={isActive ? '0.95' : '0.78'} />
          <stop offset="100%" stopColor={isActive ? '#9C792E' : 'currentColor'} stopOpacity={isActive ? '0.95' : '0.5'} />
        </linearGradient>
        <linearGradient id={`plan-seal-${uid}`} x1="18" y1="17" x2="28" y2="27" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isActive ? '#E0BA63' : 'currentColor'} stopOpacity={isActive ? '1' : '0.88'} />
          <stop offset="100%" stopColor={isActive ? '#9A742E' : 'currentColor'} stopOpacity={isActive ? '1' : '0.62'} />
        </linearGradient>
      </defs>
      {/* Underlying paper stack shadow */}
      <path d="M6.8 27.6H23.2" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.3" strokeLinecap="round" />
      {/* Calendar body */}
      <rect
        x="4.5"
        y="6.8"
        width="21"
        height="19.6"
        rx="3.2"
        fill={`url(#plan-body-${uid})`}
        stroke="currentColor"
        strokeWidth="1.25"
      />
      {/* Top header band */}
      <path
        d="M4.5 10C4.5 8.23 5.93 6.8 7.7 6.8H22.3C24.07 6.8 25.5 8.23 25.5 10V12.2H4.5V10Z"
        fill={`url(#plan-header-${uid})`}
        stroke="currentColor"
        strokeWidth="1.15"
      />
      {/* Metallic spiral binding rings */}
      <rect x="9" y="4.1" width="2.2" height="4.8" rx="1.1" fill="currentColor" fillOpacity="0.88" stroke="currentColor" strokeWidth="0.6" />
      <rect x="18.8" y="4.1" width="2.2" height="4.8" rx="1.1" fill="currentColor" fillOpacity="0.88" stroke="currentColor" strokeWidth="0.6" />
      {/* Fine calendar grid cells */}
      <rect x="7.4" y="14.8" width="3" height="2.6" rx="0.6" fill="currentColor" fillOpacity="0.38" />
      <rect x="12.2" y="14.8" width="3" height="2.6" rx="0.6" fill="currentColor" fillOpacity="0.58" />
      <rect x="17" y="14.8" width="3" height="2.6" rx="0.6" fill="currentColor" fillOpacity="0.38" />
      <rect x="7.4" y="19.2" width="3" height="2.6" rx="0.6" fill="currentColor" fillOpacity="0.58" />
      <rect x="12.2" y="19.2" width="3" height="2.6" rx="0.6" fill="currentColor" fillOpacity="0.38" />
      {/* Embossed completion seal badge */}
      <circle
        cx="23.2"
        cy="22.4"
        r="5.3"
        fill={`url(#plan-seal-${uid})`}
        stroke="currentColor"
        strokeWidth="1.15"
      />
      <circle cx="23.2" cy="22.4" r="3.9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="0.65" />
      {/* Crisp bevel checkmark */}
      <path
        d="M20.9 22.5L22.5 24.1L25.7 20.8"
        stroke={isActive ? '#060B1A' : '#EDE8DC'}
        strokeOpacity="0.92"
        strokeWidth="1.55"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

const RealisticBookmarkIcon: React.FC<NavIconProps> = ({ className = '', isActive }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`ribbon-body-${uid}`} x1="8" y1="4" x2="24" y2="27" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isActive ? '#E0BA63' : 'currentColor'} stopOpacity={isActive ? '0.96' : '0.78'} />
          <stop offset="50%" stopColor={isActive ? '#C9A24B' : 'currentColor'} stopOpacity={isActive ? '0.92' : '0.45'} />
          <stop offset="100%" stopColor={isActive ? '#8C6B28' : 'currentColor'} stopOpacity={isActive ? '0.96' : '0.32'} />
        </linearGradient>
        <linearGradient id={`ribbon-sheen-${uid}`} x1="9" y1="5" x2="15" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EDE8DC" stopOpacity={isActive ? '0.45' : '0.28'} />
          <stop offset="100%" stopColor="#EDE8DC" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Back ribbon curl depth */}
      <path
        d="M8.2 5.4C8.2 4.3 9.1 3.5 10.2 3.5H21.8C22.9 3.5 23.8 4.3 23.8 5.4V8.5H8.2V5.4Z"
        fill="currentColor"
        fillOpacity="0.32"
      />
      {/* Main sculpted satin ribbon */}
      <path
        d="M8 6C8 4.62 9.12 3.5 10.5 3.5H21.5C22.88 3.5 24 4.62 24 6V27.6C24 28.25 23.25 28.62 22.73 28.22L16 23.05L9.27 28.22C8.75 28.62 8 28.25 8 27.6V6Z"
        fill={`url(#ribbon-body-${uid})`}
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Vertical satin highlight */}
      <path
        d="M9.4 5.8C9.4 5.1 9.95 4.6 10.6 4.6H13.8V24.1L9.4 27.1V5.8Z"
        fill={`url(#ribbon-sheen-${uid})`}
      />
      {/* Fine tailored inner stitching */}
      <path
        d="M10.2 6.2V24.9L16 20.5L21.8 24.9V6.2"
        stroke="currentColor"
        strokeOpacity="0.4"
        strokeWidth="0.85"
        strokeDasharray="1.8 1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Engraved crest star medallion */}
      <circle cx="16" cy="12" r="3.4" fill="currentColor" fillOpacity={isActive ? '0.24' : '0.18'} stroke="currentColor" strokeOpacity="0.65" strokeWidth="0.85" />
      <path
        d="M16 9.5L16.72 10.95L18.32 11.18L17.16 12.31L17.43 13.9L16 13.15L14.57 13.9L14.84 12.31L13.68 11.18L15.28 10.95L16 9.5Z"
        fill={isActive ? '#0B1426' : 'currentColor'}
        fillOpacity={isActive ? '0.88' : '0.85'}
      />
    </svg>
  );
};

const RealisticProfileIcon: React.FC<NavIconProps> = ({ className = '', isActive }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`profile-bg-${uid}`} cx="38%" cy="30%" r="70%">
          <stop offset="0%" stopColor={isActive ? '#E0BA63' : 'currentColor'} stopOpacity={isActive ? '0.32' : '0.2'} />
          <stop offset="100%" stopColor="currentColor" stopOpacity={isActive ? '0.1' : '0.05'} />
        </radialGradient>
        <linearGradient id={`profile-bust-${uid}`} x1="11" y1="8" x2="22" y2="27" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isActive ? '#E0BA63' : 'currentColor'} stopOpacity={isActive ? '1' : '0.82'} />
          <stop offset="55%" stopColor={isActive ? '#C9A24B' : 'currentColor'} stopOpacity={isActive ? '0.92' : '0.58'} />
          <stop offset="100%" stopColor={isActive ? '#8C6B28' : 'currentColor'} stopOpacity={isActive ? '0.96' : '0.36'} />
        </linearGradient>
      </defs>
      {/* Recessed beveled medallion coin frame */}
      <circle
        cx="16"
        cy="16"
        r="12.2"
        fill={`url(#profile-bg-${uid})`}
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <circle cx="16" cy="16" r="10.3" stroke="currentColor" strokeOpacity="0.22" strokeWidth="0.75" />
      {/* Sculpted portrait head with soft brow/hair rim */}
      <circle
        cx="16"
        cy="12.1"
        r="4.15"
        fill={`url(#profile-bust-${uid})`}
        stroke="currentColor"
        strokeWidth="1.15"
      />
      {/* Head specular highlight */}
      <path d="M13.6 10.3C14.2 9.45 15.2 9.1 16.2 9.15" stroke="#EDE8DC" strokeOpacity={isActive ? '0.55' : '0.35'} strokeWidth="0.9" strokeLinecap="round" />
      {/* Contoured neck and shoulders bust */}
      <path
        d="M8.6 24.9C9.7 20.9 12.55 18.85 16 18.85C19.45 18.85 22.3 20.9 23.4 24.9C21.45 26.85 18.85 28 16 28C13.15 28 10.55 26.85 8.6 24.9Z"
        fill={`url(#profile-bust-${uid})`}
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      {/* Collar lapel shadow detail */}
      <path d="M13.5 19.2L16 21.8L18.5 19.2" stroke="currentColor" strokeOpacity="0.45" strokeWidth="0.95" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const MobileBottomNav: React.FC<Props> = ({
  isVisible,
  activeTab,
  bookmarksCount = 0,
  annotationsCount = 0,
  settings,
  onSelectTab,
}) => {
  const isPreto = settings.theme === 'preto' || settings.theme === 'escuro';
  const isGrafite = settings.theme === 'grafite' || settings.theme === 'dark';
  const isAzul = settings.theme === 'azul';
  const isMarrom = settings.theme === 'marrom';
  const isDark = isPreto || isGrafite || isAzul || isMarrom;
  const isSepia = settings.theme === 'sepia' || settings.theme === 'palha';

  // Superfície realista com profundidade, vidro fosco e transição suave de cores
  const navSurface = isDark
    ? 'bg-gradient-to-b from-[#0B1A3A]/95 to-[#060B1A]/98 border-t border-[rgba(201,162,75,0.22)] text-[#EDE8DC] shadow-[0_-10px_32px_rgba(0,0,0,0.52),inset_0_1px_0_rgba(237,232,220,0.05)]'
    : isSepia
    ? 'bg-[#F4ECD8]/95 border-t border-[#8A6518]/22 text-[#3B2F20] shadow-[0_-8px_24px_rgba(59,47,32,0.10),inset_0_1px_0_rgba(255,255,255,0.45)]'
    : 'bg-[#FAF8F3]/95 border-t border-[#1F1F1F]/10 text-[#1F1F1F] shadow-[0_-8px_24px_rgba(15,23,42,0.07),inset_0_1px_0_rgba(255,255,255,0.85)]';

  const totalSavedCount = bookmarksCount + annotationsCount;

  const tabs: Array<{
    id: NavTab;
    label: string;
    title: string;
    Icon: React.ComponentType<NavIconProps>;
    badgeCount?: number;
  }> = [
    { id: 'inicio', label: 'Início', title: 'Tela Inicial', Icon: RealisticHomeIcon },
    { id: 'biblia', label: 'Bíblia', title: 'Leitura da Bíblia', Icon: RealisticBibleIcon },
    { id: 'planos', label: 'Planos', title: 'Planos de Leitura', Icon: RealisticPlanIcon },
    {
      id: 'favoritos',
      label: 'Favoritos',
      title: 'Favoritos e Destaques',
      Icon: RealisticBookmarkIcon,
      badgeCount: totalSavedCount,
    },
    { id: 'perfil', label: 'Perfil', title: 'Perfil e Ajustes', Icon: RealisticProfileIcon },
  ];

  return (
    <nav
      aria-label="Navegação Principal"
      className={`fixed bottom-0 left-0 right-0 z-40 backdrop-blur-xl transition-[transform,background-color,color,border-color] duration-300 ease-out pb-[env(safe-area-inset-bottom,0px)] ${navSurface} ${
        isVisible ? 'translate-y-0' : 'translate-y-full'
      }`}
    >
      <div className="max-w-lg mx-auto flex items-center justify-around h-[72px] px-1.5">
        {tabs.map(({ id, label, title, Icon, badgeCount }) => {
          const isActive = activeTab === id;

          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                hapticTap();
                onSelectTab(id);
              }}
              title={title}
              className={`relative flex-1 h-full min-h-[56px] min-w-[52px] flex flex-col items-center justify-center gap-1 transition-all duration-200 cursor-pointer select-none active:scale-95 rounded-2xl ${
                isActive
                  ? isDark
                    ? 'text-[#EDE8DC] font-medium'
                    : isSepia
                    ? 'text-[#3B2F20] font-medium'
                    : 'text-[#1F1F1F] font-medium'
                  : isDark
                  ? 'text-[#EDE8DC]/50 hover:text-[#EDE8DC]/85 font-normal'
                  : isSepia
                  ? 'text-[#3B2F20]/55 hover:text-[#3B2F20]/90 font-normal'
                  : 'text-[#1F1F1F]/55 hover:text-[#1F1F1F]/90 font-normal'
              }`}
            >
              <div className={`relative flex items-center justify-center ${
                isActive
                  ? isDark
                    ? 'text-[#C9A24B]'
                    : isSepia
                    ? 'text-[#8A6518]'
                    : 'text-[#9A7420]'
                  : ''
              }`}>
                <Icon
                  isActive={isActive}
                  isDark={isDark}
                  className={`w-7 h-7 transition-all duration-200 ${
                    isActive
                      ? 'drop-shadow-[0_2px_8px_rgba(201,162,75,0.34)] scale-[1.04]'
                      : 'opacity-85'
                  }`}
                />

                {typeof badgeCount === 'number' && badgeCount > 0 && (
                  <span
                    className={`absolute -top-1 -right-2.5 min-w-[17px] h-[17px] px-1 text-[10px] font-medium rounded-full flex items-center justify-center tabular-nums border ${
                      isDark
                        ? 'bg-[#0B1A3A] text-[#EDE8DC] border-[#EDE8DC]/25'
                        : isSepia
                        ? 'bg-[#3B2F20] text-[#F4ECD8] border-[#3B2F20]/15'
                        : 'bg-[#1F1F1F] text-[#FAF8F3] border-black/10'
                    }`}
                  >
                    {badgeCount > 99 ? '99+' : badgeCount}
                  </span>
                )}
              </div>

              <span className="text-[11px] leading-none tracking-tight">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
