import React, { useEffect, useState } from 'react';
import { hapticTap } from '../utils/haptics';
import coverIconUrl from '../assets/images/capa_biblia_titulo_aceso_1795287508574.jpg';

interface Props {
  onFinish?: () => void;
}

export const SplashScreen: React.FC<Props> = ({ onFinish }) => {
  const [visible, setVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setFadeOut(true);
    }, 820);

    const hideTimer = window.setTimeout(() => {
      setVisible(false);
      onFinish?.();
    }, 1150);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(hideTimer);
    };
  }, [onFinish]);

  if (!visible) return null;

  const handleDismiss = () => {
    hapticTap();
    setFadeOut(true);
    window.setTimeout(() => {
      setVisible(false);
      onFinish?.();
    }, 220);
  };

  return (
    <div
      onClick={handleDismiss}
      role="dialog"
      aria-label="Tela de abertura Maná"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#060B1A] text-[#EDE8DC] transition-opacity duration-300 ease-out select-none cursor-pointer ${
        fadeOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 45%, rgba(201, 162, 75, 0.08) 0%, transparent 62%), linear-gradient(180deg, #0B1A3A 0%, #060B1A 100%)',
      }}
    >
      <div className="flex flex-col items-center px-6 animate-in fade-in duration-300">
        {/* Logo / Capa discreta */}
        <div className="relative w-28 h-28 sm:w-32 sm:h-32 mb-5 flex items-center justify-center">
          <div className="relative w-full h-full rounded-[24px] overflow-hidden border border-[rgba(201,162,75,0.38)] bg-[#0B1A3A] shadow-[0_16px_40px_rgba(0,0,0,0.6)]">
            <img
              src="/pwa-512x512.png?v=8"
              alt="Bíblia de Estudo Maná"
              loading="eager"
              decoding="sync"
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.src = coverIconUrl;
              }}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <h1 className="font-serif font-semibold text-2xl sm:text-[26px] tracking-tight text-[#EDE8DC] text-center">
          Bíblia <span className="text-[#C9A24B]">Maná</span>
        </h1>

        <div className="mana-gold-hairline my-2.5 w-32 opacity-75" aria-hidden="true" />

        <p className="text-[11px] font-sans uppercase tracking-[0.26em] text-[#EDE8DC]/65 font-normal text-center">
          O Pão Diário da Palavra
        </p>
      </div>
    </div>
  );
};
