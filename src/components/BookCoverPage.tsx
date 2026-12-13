import React from 'react';
import { BibleBook, ReaderSettings } from '../types';

interface Props {
  book: BibleBook;
  settings: ReaderSettings;
  onStartChapterOne?: () => void;
}

export const BookCoverPage: React.FC<Props> = ({ book, settings }) => {
  const isPreto = settings.theme === 'preto' || settings.theme === 'escuro';
  const isGrafite = settings.theme === 'grafite' || settings.theme === 'dark';
  const isAzul = settings.theme === 'azul';
  const isMarrom = settings.theme === 'marrom';
  const isDark = isPreto || isGrafite || isAzul || isMarrom;

  const isSepia = settings.theme === 'sepia' || settings.theme === 'palha';

  const goldLine = isDark ? 'via-[#C9A24B]/65' : isSepia ? 'via-[#8A6518]/60' : 'via-[#9A7420]/55';
  const goldDot = isDark ? 'bg-[#C9A24B]/80' : isSepia ? 'bg-[#8A6518]/80' : 'bg-[#9A7420]/75';
  const titleColor = isDark ? 'text-[#EDE8DC]' : isSepia ? 'text-[#3B2F20]' : 'text-[#1F1F1F]';
  const subtleMeta = isDark ? 'text-[#EDE8DC]/75' : isSepia ? 'text-[#3B2F20]/75' : 'text-[#1F1F1F]/70';

  const testamentLabel = book.testament === 'AT' ? 'Antigo Testamento' : 'Novo Testamento';

  return (
    <section
      aria-label={`Título do livro de ${book.name}`}
      className="mb-6 sm:mb-7 pt-1 flex flex-col items-center text-center mana-chapter-reveal"
    >
      {/* Título do livro centralizado, em fonte serifada grande */}
      <h2 className={`font-serif font-bold text-[34px] sm:text-[42px] leading-[1.12] tracking-tight text-balance ${titleColor}`}>
        {book.name}
      </h2>

      {/* Linha fina dourada (1px gradiente que some nas pontas) com pequeno ornamento */}
      <div
        aria-hidden="true"
        className="flex items-center justify-center gap-2.5 my-3 w-full max-w-[160px]"
      >
        <span className={`h-[1px] flex-1 bg-gradient-to-r from-transparent ${goldLine} to-transparent`} />
        <span className={`w-1 h-1 rotate-45 ${goldDot}`} />
        <span className={`h-[1px] flex-1 bg-gradient-to-r from-transparent ${goldLine} to-transparent`} />
      </div>

      {/* Linha discreta com o testamento e o grupo do livro */}
      <p className={`font-sans text-[12px] sm:text-[13px] font-normal tracking-wide ${subtleMeta}`}>
        {testamentLabel}, {book.category}
      </p>
    </section>
  );
};
