import React, { useState, useEffect } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Download, X, Share, PlusSquare, Smartphone, Check } from 'lucide-react';

export const PWAInstallBanner: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [dismissed, setDismissed] = useState(true);
  const [showIOSInstructions, setShowIOSInstructions] = useState(false);

  useEffect(() => {
    // Verificar se o usuário já dispensou antes
    const hasDismissed = localStorage.getItem('mana_pwa_install_dismissed');
    if (!hasDismissed && !isInstalled) {
      // Exibe discretamente após 3 segundos da primeira visita
      const t = setTimeout(() => {
        setDismissed(false);
      }, 3000);
      return () => clearTimeout(t);
    }
  }, [isInstalled]);

  const handleDismiss = () => {
    setDismissed(true);
    setShowIOSInstructions(false);
    try {
      localStorage.setItem('mana_pwa_install_dismissed', 'true');
    } catch {}
  };

  if (isInstalled || dismissed) return null;

  return (
    <>
      {/* Banner flutuante discreto */}
      <div className="fixed bottom-20 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 sm:max-w-md z-40 bg-[#0D1522] text-white p-3.5 sm:p-4 rounded-2xl shadow-2xl border border-amber-500/30 backdrop-blur-md animate-in slide-in-from-bottom duration-300">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 p-0.5 shrink-0 shadow-md">
            <img src="/pwa-192x192.png?v=8" alt="Maná" className="w-full h-full object-cover rounded-[10px]" />
          </div>

          <div className="flex-1 min-w-0 pr-1">
            <div className="flex items-center gap-1.5 mb-0.5">
              <h4 className="font-serif font-bold text-sm text-amber-100">Instalar o Maná</h4>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-semibold uppercase tracking-wider">
                App
              </span>
            </div>
            <p className="text-xs text-stone-300 leading-snug">
              Adicione à tela inicial do celular para ler em tela cheia, offline e com acesso rápido.
            </p>

            <div className="flex items-center gap-2 mt-2.5">
              {isInstallable ? (
                <button
                  onClick={async () => {
                    const ok = await install();
                    if (ok) handleDismiss();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Adicionar à Tela Inicial</span>
                </button>
              ) : isIOS ? (
                <button
                  onClick={() => setShowIOSInstructions(true)}
                  className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-sm"
                >
                  <Share className="w-3.5 h-3.5" />
                  <span>Como instalar no iPhone</span>
                </button>
              ) : (
                <button
                  onClick={() => setShowIOSInstructions(true)}
                  className="px-3 py-1.5 rounded-lg bg-amber-500/90 hover:bg-amber-400 text-stone-950 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-sm"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Instalar Aplicativo</span>
                </button>
              )}

              <button
                onClick={handleDismiss}
                className="px-2.5 py-1.5 text-xs text-stone-400 hover:text-stone-200 transition cursor-pointer"
              >
                Agora não
              </button>
            </div>
          </div>

          <button
            onClick={handleDismiss}
            className="p-1 text-stone-400 hover:text-white rounded-lg transition shrink-0 cursor-pointer"
            title="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Modal Guia de Instalação (iOS Safari e Android) */}
      {showIOSInstructions && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-[#0D1522] border border-amber-500/30 text-white rounded-2xl w-full max-w-sm p-5 shadow-2xl relative">
            <button
              onClick={() => setShowIOSInstructions(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 p-0.5 shadow-md shrink-0">
                <img src="/pwa-192x192.png?v=8" alt="Maná" className="w-full h-full object-cover rounded-[10px]" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-base text-amber-100">
                  Instalar Maná no Celular
                </h3>
                <p className="text-xs text-stone-400">Leitura em tela cheia como app nativo</p>
              </div>
            </div>

            <div className="space-y-3 text-xs text-stone-300 mb-5">
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <div className="font-semibold text-amber-300 mb-1 flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-amber-400/20 text-amber-300 flex items-center justify-center text-[10px] font-bold">
                    1
                  </span>
                  No iPhone (Safari):
                </div>
                <p className="leading-relaxed">
                  Toque no botão <strong>Compartilhar</strong> (ícone com quadrado e seta para cima) na barra inferior do Safari.
                </p>
                <div className="mt-2 text-stone-400 flex items-center gap-1">
                  <PlusSquare className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Role para baixo e selecione <strong>Adicionar à Tela de Início</strong>.</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <div className="font-semibold text-amber-300 mb-1 flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-amber-400/20 text-amber-300 flex items-center justify-center text-[10px] font-bold">
                    2
                  </span>
                  No Android (Chrome):
                </div>
                <p className="leading-relaxed">
                  Toque nos <strong>três pontinhos</strong> no canto superior direito e escolha <strong>Instalar aplicativo</strong> ou <strong>Adicionar à tela inicial</strong>.
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowIOSInstructions(false)}
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs transition cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};
