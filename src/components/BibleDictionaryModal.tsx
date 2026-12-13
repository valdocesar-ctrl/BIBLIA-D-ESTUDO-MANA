import React, { useState } from 'react';
import { DictionaryEntry } from '../types';
import { BIBLE_DICTIONARY } from '../data/bibleDictionary';
import {
  BookMarked,
  Search,
  X,
  Languages,
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSelectPassage?: (bookId: string, chapter: number) => void;
}

export const BibleDictionaryModal: React.FC<Props> = ({
  isOpen,
  onClose,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('todos');
  const [selectedEntry, setSelectedEntry] = useState<DictionaryEntry>(BIBLE_DICTIONARY[0]);

  if (!isOpen) return null;

  const categories = [
    'todos',
    'Conceito Teológico',
    'Lugar Bíblico',
    'Personagem',
    'Objeto Sagrado',
    'Termo Hebraico/Grego',
  ];

  const filteredEntries = BIBLE_DICTIONARY.filter((entry) => {
    const matchesCat = selectedCategory === 'todos' || entry.category === selectedCategory;
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      !q ||
      entry.term.toLowerCase().includes(q) ||
      entry.definition.toLowerCase().includes(q) ||
      entry.originalWord?.toLowerCase().includes(q) ||
      entry.biblicalSignificance.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between bg-white dark:bg-stone-950">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200 flex items-center justify-center border border-stone-200 dark:border-stone-700">
              <BookMarked className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-stone-900 dark:text-stone-100 tracking-tight">
                Dicionário Bíblico & Léxico
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {BIBLE_DICTIONARY.length} verbetes · Termos teológicos, hebraico e grego
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Categories Bar */}
        <div className="px-5 py-3 border-b border-stone-200 dark:border-stone-800 bg-stone-100/60 dark:bg-stone-950/60 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              placeholder="Buscar termo bíblico, grego ou hebraico..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-200 text-xs pl-9 pr-3 py-2 rounded-lg border border-stone-200 dark:border-stone-800 focus:outline-none focus:border-stone-500 transition"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto text-xs scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-md whitespace-nowrap transition cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 font-semibold'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800'
                }`}
              >
                {cat === 'todos' ? 'Todos' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Dual Panel Body */}
        <div className="flex-1 min-h-[360px] overflow-hidden grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-stone-200 dark:divide-stone-800">
          {/* Terms List (4 cols) */}
          <div className="md:col-span-4 overflow-y-auto max-h-[280px] md:max-h-full p-2.5 space-y-1 bg-stone-50/70 dark:bg-stone-950/40">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 px-2.5 py-1">
              Verbetes ({filteredEntries.length})
            </div>
            {filteredEntries.map((entry) => {
              const isSelected = selectedEntry.id === entry.id;
              return (
                <button
                  key={entry.id}
                  onClick={() => setSelectedEntry(entry)}
                  className={`w-full flex flex-col text-left p-2.5 rounded-lg transition cursor-pointer ${
                    isSelected
                      ? 'bg-stone-200/80 dark:bg-stone-800 text-stone-900 dark:text-stone-100 font-semibold'
                      : 'text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif text-sm font-bold">{entry.term}</span>
                    <span className="text-[10px] font-mono text-stone-500 dark:text-stone-400 shrink-0">
                      {entry.category.split(' ')[0]}
                    </span>
                  </div>
                  {entry.originalWord && (
                    <span className="text-[11px] text-stone-500 dark:text-stone-400 font-mono mt-0.5 truncate">
                      {entry.originalWord}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Term Detail View (8 cols) */}
          <div className="md:col-span-8 overflow-y-auto max-h-[360px] md:max-h-full p-5 sm:p-6 bg-white dark:bg-stone-950/70 space-y-4">
            {selectedEntry ? (
              <div className="space-y-4">
                <div className="pb-3 border-b border-stone-200 dark:border-stone-800">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1">
                    {selectedEntry.category}
                  </div>
                  <h4 className="font-serif font-bold text-2xl text-stone-900 dark:text-stone-100">
                    {selectedEntry.term}
                  </h4>

                  {selectedEntry.originalWord && (
                    <div className="flex items-center gap-1.5 text-xs text-stone-600 dark:text-stone-400 font-mono mt-1.5">
                      <Languages className="w-3.5 h-3.5" />
                      <span>{selectedEntry.originalWord}</span>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <h5 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Definição
                  </h5>
                  <p className="font-serif text-sm sm:text-base text-stone-800 dark:text-stone-200 leading-relaxed">
                    {selectedEntry.definition}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-1.5">
                  <h5 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Significado e Aplicação Bíblica
                  </h5>
                  <p className="font-serif text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                    {selectedEntry.biblicalSignificance}
                  </p>
                </div>

                {selectedEntry.keyPassages.length > 0 && (
                  <div className="pt-2 space-y-1.5">
                    <h5 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                      Passagens de Referência
                    </h5>
                    <p className="font-mono text-xs text-stone-700 dark:text-stone-300">
                      {selectedEntry.keyPassages.join(' · ')}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 text-stone-500">
                Selecione um verbete na lista ao lado
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-white dark:bg-stone-950 border-t border-stone-200 dark:border-stone-800 text-center text-xs text-stone-500">
          Dicionário Bíblico & Concordância · Consulta exegética
        </div>
      </div>
    </div>
  );
};
