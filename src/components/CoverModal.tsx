import React from 'react';
import { X, BookOpen, Share2, Check, ArrowRight } from 'lucide-react';
import coverImageUrl from '../assets/images/capa_biblia_titulo_aceso_1795287508574.jpg';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onStartReading: () => void;
  currentBookName?: string;
  currentChapter?: number;
  currentVersion?: string;
}

export const CoverModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onStartReading,
  currentBookName = 'João',
  currentChapter = 1,
}) => {
  const [copied, setCopied] = React.useState(false);

  if (!isOpen) return null;

  const handleShareCover = () => {
    const publicUrl = 'https://ais-pre-7hhleij66bc7vfqjvk2s6o-342887290255.us-west1.run.app';
    if (navigator.share) {
      navigator.share({
        title: 'Bíblia de Estudo Maná',
        text: 'Bíblia de Estudo Maná — O Pão Diário da Palavra. 8 traduções, comentários de Genebra, leitura cronológica e uso offline.',
        url: publicUrl,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Capa e Apresentação da Bíblia de Estudo Maná"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-in fade-in duration-300"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-[#140E11] text-[#F7F3EB] border border-[#C9A24D]/30 rounded-3xl shadow-2xl w-full max-w-3xl overflow-y-auto md:overflow-hidden max-h-[90dvh] flex flex-col md:flex-row overscroll-contain"
      >
        {/* Botão de Fechar */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-20 w-10 h-10 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center transition border border-white/15 cursor-pointer touch-manipulation"
          title="Fechar"
          aria-label="Fechar capa"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Lado Esquerdo / Topo no Celular: Capa Vinho */}
        <div className="relative shrink-0 md:w-[46%] bg-[#0E090B] flex items-center justify-center p-5 sm:p-8 border-b md:border-b-0 md:border-r border-[#C9A24D]/15">
          <div className="relative w-[190px] sm:w-[235px] md:w-full md:max-w-[300px] aspect-[3/4] shrink-0 shadow-[0_20px_50px_rgba(0,0,0,0.8)] rounded-xl overflow-hidden border border-[#C9A24D]/25 bg-[#1B090E]">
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
        </div>

        {/* Lado Direito: Apresentação Editorial Premium */}
        <div className="p-5 sm:p-7 md:w-[54%] flex flex-col justify-between md:overflow-y-auto">
          <div className="space-y-4">
            {/* Cabeçalho Editorial */}
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#DFBE76] font-semibold">
                Edição Oficial de Estudo
              </p>

              <h2 className="font-serif font-bold text-2xl sm:text-[28px] text-[#FBF7EE] tracking-tight leading-tight mt-1 text-balance">
                Bíblia de Estudo Maná
              </h2>

              <p className="text-xs uppercase tracking-[0.18em] text-[#C9A24D] mt-1 font-medium">
                O Pão Diário da Palavra
              </p>
            </div>

            {/* Epígrafe Bíblica */}
            <blockquote className="py-2.5 border-y border-[#C9A24D]/20">
              <p className="font-serif italic text-[13px] leading-relaxed text-[#F5EFE2]/95">
                “Nem só de pão viverá o homem, mas de toda a palavra que sai da boca de Deus.”
              </p>
              <footer className="text-[11px] font-sans text-[#DFBE76] mt-1 tracking-wide">
                — Mateus 4:4
              </footer>
            </blockquote>

            {/* Linha Editorial com Dados Reais da Edição */}
            <p className="text-[11px] font-sans text-[#E6DEC8]/80 tracking-wide tabular-nums">
              66 livros <span aria-hidden="true">·</span> 8 traduções <span aria-hidden="true">·</span> 365 dias cronológicos <span aria-hidden="true">·</span> 100% offline
            </p>

            {/* Bio / Apresentação */}
            <p className="text-xs text-[#E8E2D5]/90 leading-relaxed">
              Concebida para a leitura devocional e o estudo aprofundado das Escrituras, a{' '}
              <strong className="text-white font-semibold">Bíblia de Estudo Maná</strong> reúne traduções consagradas e comentários históricos da Reforma em uma edição serena e sem distrações.
            </p>

            {/* Três Pilares Editoriais */}
            <div className="rounded-2xl bg-white/[0.035] border border-white/10 divide-y divide-white/[0.08] px-4 py-1">
              <div className="py-2.5">
                <div className="text-xs font-serif font-bold text-[#F3D89B]">
                  Estudo & Teologia
                </div>
                <p className="text-[11px] text-[#E6E0D4]/80 leading-relaxed mt-0.5">
                  Notas da Bíblia de Genebra, dicionário bíblico, referências cruzadas e comparação paralela entre traduções.
                </p>
              </div>

              <div className="py-2.5">
                <div className="text-xs font-serif font-bold text-[#F3D89B]">
                  Rotina & Oração
                </div>
                <p className="text-[11px] text-[#E6E0D4]/80 leading-relaxed mt-0.5">
                  Plano de Leitura Cronológica em 365 dias, Versículo do Dia e Diário de Oração pessoal.
                </p>
              </div>

              <div className="py-2.5">
                <div className="text-xs font-serif font-bold text-[#F3D89B]">
                  Conforto de Leitura
                </div>
                <p className="text-[11px] text-[#E6E0D4]/80 leading-relaxed mt-0.5">
                  Narração em áudio, marcações suaves, palavras de Cristo em vermelho e modos claro, sépia e noturno.
                </p>
              </div>
            </div>
          </div>

          {/* Colofão + Ações na Base */}
          <div className="mt-5 pt-4 border-t border-white/10 space-y-3">
            <p className="text-[11px] text-[#D8CEBA]/70 text-center sm:text-left tracking-wide">
              Edição Digital Maná <span aria-hidden="true">·</span> Texto Integral <span aria-hidden="true">·</span> Acesso gratuito e sem anúncios
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartReading();
                }}
                className="w-full sm:flex-1 min-h-[44px] py-2.5 px-5 rounded-full bg-gradient-to-r from-[#D4AF5A] to-[#B98E34] hover:from-[#DFBC6A] hover:to-[#C69B3F] text-[#140E11] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-lg active:scale-95 whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>Abrir {currentBookName} {currentChapter}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <button
                type="button"
                onClick={handleShareCover}
                className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer border border-white/15 whitespace-nowrap"
                title="Compartilhar capa e link da Bíblia"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400 shrink-0" /> : <Share2 className="w-4 h-4 shrink-0" />}
                <span>{copied ? 'Copiado!' : 'Compartilhar'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
