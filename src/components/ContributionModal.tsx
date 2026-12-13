import React, { useState } from 'react';
import {
  Heart,
  X,
  Copy,
  Check,
  QrCode,
  ShieldCheck,
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const ContributionModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedPayload, setCopiedPayload] = useState(false);
  const [selectedAmount, setSelectedAmount] = useState<number | null>(20);

  if (!isOpen) return null;

  const pixKey = 'contato@overbobiblia.com.br';
  const simulatedPixPayload =
    '00020126580014br.gov.bcb.pix0136contato@overbobiblia.com.br520400005303986540520.005802BR5925O VERBO BIBLIA SAGRADA6009SAO PAULO62070503***6304E8A2';

  const handleCopyPixKey = () => {
    navigator.clipboard.writeText(pixKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2500);
  };

  const handleCopyPixPayload = () => {
    navigator.clipboard.writeText(simulatedPixPayload);
    setCopiedPayload(true);
    setTimeout(() => setCopiedPayload(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 rounded-2xl w-full max-w-lg max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between bg-white dark:bg-stone-950">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-700 dark:text-stone-200 border border-stone-200 dark:border-stone-700">
              <Heart className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-base sm:text-lg text-stone-900 dark:text-stone-100">
                Apoio Voluntário
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Ajude a manter O Verbo gratuito e sem anúncios
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
            title="Fechar janela"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          <div className="p-4 rounded-xl bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800">
            <p className="font-serif italic text-stone-700 dark:text-stone-300 text-xs sm:text-sm leading-relaxed">
              "Cada um contribua segundo propôs no seu coração; não com tristeza, ou por
              necessidade; porque Deus ama ao que dá com alegria."
            </p>
            <span className="font-sans font-semibold text-stone-500 dark:text-stone-400 text-[11px] mt-1.5 block">
              — 2 Coríntios 9:7
            </span>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-stone-500 dark:text-stone-400 uppercase tracking-wider block mb-2">
              Valor sugerido (R$)
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[10, 20, 50, 100].map((val) => (
                <button
                  key={val}
                  onClick={() => setSelectedAmount(val)}
                  className={`py-2.5 rounded-lg font-mono tabular-nums text-sm font-semibold border transition cursor-pointer ${
                    selectedAmount === val
                      ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 border-stone-900 dark:border-stone-100'
                      : 'bg-white dark:bg-stone-950 border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300 hover:border-stone-400 dark:hover:border-stone-600'
                  }`}
                >
                  R$ {val}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <QrCode className="w-4 h-4 text-stone-500" />
                <span className="font-semibold text-stone-800 dark:text-stone-200 text-xs">
                  Chave PIX (E-mail)
                </span>
              </div>
              <span className="text-[11px] text-stone-500 font-mono">
                Transferência imediata
              </span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
              <code className="font-mono text-stone-800 dark:text-stone-200 text-xs truncate mr-2">
                {pixKey}
              </code>
              <button
                onClick={handleCopyPixKey}
                className="px-3 py-1.5 rounded-md bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 hover:opacity-90 font-semibold text-xs flex items-center gap-1.5 transition shrink-0 cursor-pointer whitespace-nowrap"
              >
                {copiedKey ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copiada</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar Chave</span>
                  </>
                )}
              </button>
            </div>

            <button
              onClick={handleCopyPixPayload}
              className="w-full py-2.5 px-3 rounded-lg bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 border border-stone-200 dark:border-stone-700 font-medium text-xs flex items-center justify-center gap-2 transition cursor-pointer"
            >
              {copiedPayload ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Código PIX Copia e Cola copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>
                    Copiar PIX Copia e Cola ({selectedAmount ? `R$ ${selectedAmount}` : 'Qualquer valor'})
                  </span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-stone-500 dark:text-stone-400">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>100% voluntário · Destinado à manutenção do acervo bíblico</span>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-white dark:bg-stone-950 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between">
          <p className="text-[11px] text-stone-500">
            Obrigado por apoiar a leitura pública das Escrituras.
          </p>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 font-semibold text-xs hover:opacity-90 transition cursor-pointer"
          >
            Concluir
          </button>
        </div>
      </div>
    </div>
  );
};
