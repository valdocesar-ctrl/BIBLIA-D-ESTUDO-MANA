import React, { useState } from 'react';
import { FilamentTab, ChapterData, ReaderSettings } from '../types';
import {
  FILAMENT_STUDY_NOTES,
  FILAMENT_DEVOTIONALS,
  FILAMENT_VISUALS,
  FILAMENT_PEOPLE,
  FILAMENT_THEMES,
} from '../data/filamentData';
import { getGenevaChapterCommentary } from '../data/genevaStudyNotes';
import { BIBLE_BOOKS } from '../data/books';
import { getBookCoverData } from '../data/bookCovers';
import { BIBLE_VERSIONS, VERSION_KEYS, resolveVerseText } from '../data/versions';
import { FilamentVisualMap } from './FilamentVisualMap';
import {
  X,
  BookOpen,
  Heart,
  Map,
  Users,
  Layers,
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  activeTab: FilamentTab;
  onChangeTab: (tab: FilamentTab) => void;
  chapterData: ChapterData;
  bookName: string;
  theme?: ReaderSettings['theme'];
  selectedNoteId?: string;
  onSelectPassage: (bookId: string, chapter: number) => void;
}

type TextScale = 'normal' | 'grande' | 'extra';

export const FilamentPanel: React.FC<Props> = ({
  isOpen,
  onClose,
  activeTab,
  onChangeTab,
  chapterData,
  bookName,
  theme = 'sepia',
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('todos');
  const [selectedPersonId, setSelectedPersonId] = useState<string>(FILAMENT_PEOPLE[0].id);
  const [selectedThemeId, setSelectedThemeId] = useState<string>(FILAMENT_THEMES[0].id);
  const [selectedVisualId, setSelectedVisualId] = useState<string>(FILAMENT_VISUALS[0].id);
  const [compareVerseNumber, setCompareVerseNumber] = useState<number>(1);
  const [textScale, setTextScale] = useState<TextScale>('normal');

  if (!isOpen) return null;

  const isPreto = theme === 'preto' || theme === 'escuro' || theme === 'dark';
  const isMarrom = theme === 'marrom';
  const isDark = isPreto || isMarrom;
  const isPalha = theme === 'palha' || theme === 'sepia';
  const isBranco = theme === 'branco' || theme === 'branco-suave';

  const currentChapterNotes = FILAMENT_STUDY_NOTES.filter(
    (n) => n.bookId === chapterData.bookId && n.chapter === chapterData.chapterNumber
  );
  const otherNotes = FILAMENT_STUDY_NOTES.filter(
    (n) => !(n.bookId === chapterData.bookId && n.chapter === chapterData.chapterNumber)
  );
  const displayedNotes =
    selectedCategory === 'todos'
      ? [...currentChapterNotes, ...otherNotes]
      : [...currentChapterNotes, ...otherNotes].filter((n) => n.category === selectedCategory);

  const currentDevotional =
    FILAMENT_DEVOTIONALS.find(
      (d) => d.bookId === chapterData.bookId && d.chapter === chapterData.chapterNumber
    ) || FILAMENT_DEVOTIONALS[0];

  const currentVisual =
    FILAMENT_VISUALS.find((v) => v.id === selectedVisualId) || FILAMENT_VISUALS[0];

  const currentPerson =
    FILAMENT_PEOPLE.find((p) => p.id === selectedPersonId) || FILAMENT_PEOPLE[0];

  const currentTheme =
    FILAMENT_THEMES.find((t) => t.id === selectedThemeId) || FILAMENT_THEMES[0];

  const activeVerseData =
    chapterData.verses.find((v) => v.number === compareVerseNumber) || chapterData.verses[0];

  const bodyTextClass =
    textScale === 'extra'
      ? 'text-lg leading-relaxed'
      : textScale === 'grande'
      ? 'text-base leading-relaxed'
      : 'text-sm leading-relaxed';

  const titleTextClass =
    textScale === 'extra'
      ? 'text-xl'
      : textScale === 'grande'
      ? 'text-lg'
      : 'text-base';

  const panelSurface = isPreto
    ? 'bg-[#000000] border-[#292929] text-[#FFFFFF]'
    : isMarrom
    ? 'bg-[#20160F] border-[#4E3828] text-[#FFFFFF]'
    : isPalha
    ? 'bg-[#DEC9A2] border-[#C2AA7E] text-[#000000]'
    : isBranco
    ? 'bg-[#F7F5F0] border-[#DCD5C7] text-[#000000]'
    : 'bg-[#E8DCC6] border-[#CBBBA0] text-[#000000]';

  const cardSurface = isPreto
    ? 'bg-[#0D0D0D] border-[#2E2E2E]'
    : isMarrom
    ? 'bg-[#2C1E14] border-[#523B2A]'
    : isPalha
    ? 'bg-[#EFE3C8] border-[#C9B38B]'
    : isBranco
    ? 'bg-[#FFFFFF] border-[#E8E2D6]'
    : 'bg-[#F8F3E8] border-[#D5C6AD]';

  const activeFilterBtn = isPreto
    ? 'bg-[#FFFFFF] text-[#000000] font-bold'
    : isMarrom
    ? 'bg-[#FFFFFF] text-[#000000] font-bold'
    : 'bg-[#000000] text-[#FFFFFF] font-bold';

  const idleFilterBtn = isPreto
    ? 'bg-[#171717] text-[#FFFFFF] hover:text-white border border-[#383838]'
    : isMarrom
    ? 'bg-[#352418] text-[#FFFFFF] hover:text-[#FFFFFF] border border-[#5C4330]'
    : isPalha
    ? 'bg-[#F5ECD8] text-[#000000] hover:bg-white border border-[#BFA87E]'
    : 'bg-[#FFFDF9] text-[#000000] hover:bg-white border border-[#C7B69B]';

  return (
    <aside
      id="filament-companion-sidebar"
      aria-label="Painel de Estudos"
      className={`fixed top-16 bottom-0 right-0 z-20 w-full sm:w-[460px] xl:w-[500px] border-l flex flex-col transition-colors duration-200 shadow-lg xl:shadow-none ${panelSurface}`}
    >
      {/* Sidebar Header */}
      <div className="px-5 py-4 border-b border-current/10 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-serif font-bold text-base sm:text-lg tracking-tight truncate">
            Guia de Estudo
          </h2>
          <p className="text-xs opacity-75 truncate">
            {bookName} {chapterData.chapterNumber}
            {chapterData.title ? ` · ${chapterData.title}` : ''}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center rounded-lg p-0.5 border border-current/15 text-xs">
            {(['normal', 'grande', 'extra'] as const).map((sc, idx) => (
              <button
                key={sc}
                onClick={() => setTextScale(sc)}
                className={`px-2 py-1 rounded-md font-medium transition cursor-pointer ${
                  textScale === sc ? activeFilterBtn : 'opacity-65 hover:opacity-100'
                }`}
                title="Ajustar tamanho do texto do estudo"
              >
                {idx === 0 ? 'A' : idx === 1 ? 'A+' : 'A++'}
              </button>
            ))}
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg opacity-60 hover:opacity-100 hover:bg-current/5 transition cursor-pointer"
            title="Fechar painel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* 5-Tabs Navigation */}
      <div className="grid grid-cols-5 border-b border-current/10 text-xs font-medium">
        {(
          [
            { id: 'estudo', label: 'Estudo', Icon: BookOpen },
            { id: 'reflexao', label: 'Reflexão', Icon: Heart },
            { id: 'visual', label: 'Mapas', Icon: Map },
            { id: 'pessoas', label: 'Pessoas', Icon: Users },
            { id: 'comparador', label: 'Versões', Icon: Layers },
          ] as const
        ).map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => onChangeTab(id)}
            className={`py-2.5 flex flex-col items-center gap-1 border-b-2 transition cursor-pointer ${
              activeTab === id
                ? 'border-current opacity-100 font-semibold'
                : 'border-transparent opacity-55 hover:opacity-85'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* 1. TAB: ESTUDO */}
        {activeTab === 'estudo' && (
          <div className="space-y-4">
            <div className="flex gap-1.5 overflow-x-auto text-xs pb-1 scrollbar-none">
              {[
                'todos',
                'Significado Original',
                'Contexto Histórico',
                'Teologia',
                'Conexão Messiânica',
              ].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition cursor-pointer ${
                    selectedCategory === cat ? activeFilterBtn : idleFilterBtn
                  }`}
                >
                  {cat === 'todos' ? 'Todas' : cat}
                </button>
              ))}
            </div>

            {currentChapterNotes.length > 0 && (
              <p className="text-xs opacity-65">
                {currentChapterNotes.length} notas disponíveis para {bookName}{' '}
                {chapterData.chapterNumber}
              </p>
            )}

            <div className="space-y-3.5">
              {/* Visão geral do livro (resumo, versículo-chave, autor, período e capítulos) */}
              {(() => {
                const bookObj = BIBLE_BOOKS.find((b) => b.id === chapterData.bookId);
                if (!bookObj) return null;
                const info = getBookCoverData(bookObj);
                return (
                  <article className={`p-4 rounded-xl border transition-colors space-y-2.5 ${cardSurface}`}>
                    <div className="text-[11px] font-sans font-semibold uppercase tracking-wider text-[#8C6D37] dark:text-[#C9A24D]">
                      Sobre {bookObj.name} · {bookObj.testament === 'AT' ? 'Antigo Testamento' : 'Novo Testamento'}, {bookObj.category}
                    </div>
                    <p className={`font-serif opacity-90 ${bodyTextClass}`}>
                      {info.intro}
                    </p>
                    <blockquote className="p-3 rounded-lg border border-current/15 bg-current/[0.03]">
                      <p className="font-serif italic text-xs sm:text-sm leading-relaxed opacity-90">
                        “{info.keyVerseQuote}”
                      </p>
                      <footer className="mt-1 text-[11px] font-sans font-semibold text-[#8C6D37] dark:text-[#C9A24D]">
                        Versículo-chave: {info.keyVerseRef}
                      </footer>
                    </blockquote>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-sans opacity-80">
                      <span>
                        <strong className="font-semibold">Autor:</strong> {info.author}
                      </span>
                      <span>
                        <strong className="font-semibold">Período:</strong> {info.period}
                      </span>
                      <span className="tabular-nums">
                        <strong className="font-semibold">{bookObj.chaptersCount}</strong>{' '}
                        {bookObj.chaptersCount === 1 ? 'capítulo' : 'capítulos'}
                      </span>
                    </div>
                  </article>
                );
              })()}

              {/* Comentário da Bíblia de Estudo de Genebra para o capítulo atual */}
              {(() => {
                const genevaData = getGenevaChapterCommentary(chapterData.bookId, chapterData.chapterNumber);
                return (
                  <article className={`p-4 rounded-xl border transition-colors ${cardSurface}`}>
                    <div className="flex items-center gap-2 text-xs opacity-70 mb-1.5 font-sans">
                      <span className="font-semibold text-[#8C6D37] dark:text-[#C9A24D]">
                        Bíblia de Estudo de Genebra
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{genevaData.theologicalFocus}</span>
                    </div>
                    <h3 className={`font-serif font-bold mb-2 ${titleTextClass}`}>
                      Argumento de {bookName} {chapterData.chapterNumber}
                    </h3>
                    <p className={`font-sans opacity-90 text-justify ${bodyTextClass}`}>
                      {genevaData.argument}
                    </p>
                    {genevaData.verseNotes.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-current/10 space-y-2.5">
                        {genevaData.verseNotes.map((vn) => (
                          <div key={vn.verseRange} className="text-xs leading-relaxed">
                            <span className="font-mono font-bold text-[#8C6D37] dark:text-[#C9A24D] mr-1.5">
                              {vn.verseRange}
                            </span>
                            <span className="font-serif font-semibold">{vn.theme}: </span>
                            <span className="opacity-85">{vn.commentary}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </article>
                );
              })()}

              {displayedNotes.map((note) => {
                const isCurrentPassage =
                  note.bookId === chapterData.bookId &&
                  note.chapter === chapterData.chapterNumber;
                return (
                  <article
                    key={note.id}
                    className={`p-4 rounded-xl border transition-colors ${cardSurface} ${
                      isCurrentPassage ? 'ring-1 ring-current/15' : 'opacity-90'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs opacity-60 mb-2 font-sans">
                      <span className="font-mono font-semibold">{note.verseRange}</span>
                      <span aria-hidden="true">·</span>
                      <span>{note.category}</span>
                    </div>

                    <h3 className={`font-serif font-bold mb-2 ${titleTextClass}`}>
                      {note.title}
                    </h3>
                    <p className={`font-sans opacity-90 text-justify ${bodyTextClass}`}>
                      {note.content}
                    </p>

                    {note.tags && note.tags.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-current/10 text-xs opacity-55">
                        {note.tags.join(' · ')}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. TAB: REFLEXÃO */}
        {activeTab === 'reflexao' && (
          <div className="space-y-4">
            <div className={`p-5 rounded-xl border space-y-3 ${cardSurface}`}>
              <div className="flex items-center gap-2 text-xs opacity-60">
                <span className="font-mono font-semibold">{currentDevotional.verseRef}</span>
                <span aria-hidden="true">·</span>
                <span>Meditação Diária</span>
              </div>

              <h3 className={`font-serif font-bold tracking-tight ${titleTextClass}`}>
                {currentDevotional.title}
              </h3>

              <p className={`font-serif italic opacity-90 ${bodyTextClass}`}>
                "{currentDevotional.content}"
              </p>
            </div>

            <div className={`p-5 rounded-xl border space-y-2 ${cardSurface}`}>
              <h4 className="text-xs font-semibold uppercase tracking-wider opacity-60">
                Para Meditar
              </h4>
              <p className={`font-sans opacity-90 ${bodyTextClass}`}>
                {currentDevotional.reflectionQuestion}
              </p>
            </div>

            <div className={`p-5 rounded-xl border space-y-2 ${cardSurface}`}>
              <h4 className="text-xs font-semibold uppercase tracking-wider opacity-60">
                Oração Pessoal
              </h4>
              <p className={`font-serif italic opacity-90 ${bodyTextClass}`}>
                "{currentDevotional.prayerPrompt}"
              </p>
            </div>
          </div>
        )}

        {/* 3. TAB: VISUAL */}
        {activeTab === 'visual' && (
          <div className="space-y-4">
            <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
              {FILAMENT_VISUALS.map((vis) => (
                <button
                  key={vis.id}
                  onClick={() => setSelectedVisualId(vis.id)}
                  className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition cursor-pointer ${
                    selectedVisualId === vis.id ? activeFilterBtn : idleFilterBtn
                  }`}
                >
                  {vis.title}
                </button>
              ))}
            </div>

            <div className={`p-5 rounded-xl border space-y-3 ${cardSurface}`}>
              <h3 className={`font-serif font-bold ${titleTextClass}`}>
                {currentVisual.title}
              </h3>
              <p className="text-xs font-medium opacity-65">{currentVisual.subtitle}</p>
              <p className={`font-sans opacity-90 ${bodyTextClass}`}>
                {currentVisual.description}
              </p>

              <div className="pt-2">
                <FilamentVisualMap visual={currentVisual} />
              </div>
            </div>
          </div>
        )}

        {/* 4. TAB: PESSOAS E TEMAS */}
        {activeTab === 'pessoas' && (
          <div className="space-y-6">
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider opacity-60">
                Personagens Bíblicos
              </h3>

              <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {FILAMENT_PEOPLE.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPersonId(p.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition cursor-pointer ${
                      selectedPersonId === p.id ? activeFilterBtn : idleFilterBtn
                    }`}
                  >
                    {p.name}
                  </button>
                ))}
              </div>

              <div className={`p-5 rounded-xl border space-y-3 ${cardSurface}`}>
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className={`font-serif font-bold ${titleTextClass}`}>
                      {currentPerson.name}
                    </h4>
                    <span className="text-xs opacity-60 font-mono">{currentPerson.era}</span>
                  </div>
                  <p className="text-xs opacity-70 mt-1 font-mono">
                    {currentPerson.hebrewOrGreekName} · "{currentPerson.meaning}"
                  </p>
                  <p className="text-xs opacity-60 mt-0.5">{currentPerson.role}</p>
                </div>

                <p className={`font-sans opacity-90 ${bodyTextClass}`}>
                  {currentPerson.bio}
                </p>

                <div className="pt-3 border-t border-current/10 space-y-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wider opacity-60 block">
                    Lições Práticas
                  </span>
                  <ul className="space-y-1.5 list-disc pl-4">
                    {currentPerson.spiritualLessons.map((l, i) => (
                      <li key={i} className={`opacity-90 ${bodyTextClass}`}>
                        {l}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-current/10 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider opacity-60">
                Temas da Teologia Bíblica
              </h3>

              <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {FILAMENT_THEMES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setSelectedThemeId(t.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition cursor-pointer ${
                      selectedThemeId === t.id ? activeFilterBtn : idleFilterBtn
                    }`}
                  >
                    {t.title.split(':')[0]}
                  </button>
                ))}
              </div>

              <div className={`p-5 rounded-xl border space-y-4 ${cardSurface}`}>
                <h4 className={`font-serif font-bold ${titleTextClass}`}>
                  {currentTheme.title}
                </h4>
                <p className={`opacity-90 ${bodyTextClass}`}>{currentTheme.summary}</p>

                <div className="space-y-3 pt-3 border-t border-current/10">
                  <div>
                    <span className="font-semibold opacity-60 block mb-1 text-xs uppercase tracking-wider">
                      Antigo Testamento
                    </span>
                    <p className={`opacity-90 ${bodyTextClass}`}>
                      {currentTheme.developmentOT}
                    </p>
                  </div>
                  <div>
                    <span className="font-semibold opacity-60 block mb-1 text-xs uppercase tracking-wider">
                      Novo Testamento
                    </span>
                    <p className={`opacity-90 ${bodyTextClass}`}>
                      {currentTheme.fulfillmentNT}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-current/10 text-xs font-mono opacity-65">
                  {currentTheme.keyVerses.join(' · ')}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 5. TAB: COMPARADOR DE VERSÕES */}
        {activeTab === 'comparador' && (
          <div className="space-y-4">
            <div>
              <h3 className={`font-serif font-bold ${titleTextClass}`}>
                Comparativo de Traduções
              </h3>
              <p className="text-xs opacity-65 mt-0.5">
                Selecione o versículo de {bookName} {chapterData.chapterNumber}:
              </p>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
              {chapterData.verses.map((v) => (
                <button
                  key={v.number}
                  onClick={() => setCompareVerseNumber(v.number)}
                  className={`w-8 h-8 rounded-lg font-mono tabular-nums font-semibold flex items-center justify-center shrink-0 transition cursor-pointer ${
                    compareVerseNumber === v.number ? activeFilterBtn : idleFilterBtn
                  }`}
                >
                  {v.number}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {VERSION_KEYS.map((vKey) => {
                const info = BIBLE_VERSIONS[vKey];
                return (
                  <div
                    key={vKey}
                    className={`p-4 rounded-xl border space-y-2 ${cardSurface}`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold">
                        <span className="font-mono">{vKey}</span> · {info.fullName}
                      </span>
                      <span className="opacity-55">{info.badge}</span>
                    </div>

                    <p className={`font-serif italic opacity-95 ${bodyTextClass}`}>
                      "{resolveVerseText(activeVerseData.text, vKey)}"
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
