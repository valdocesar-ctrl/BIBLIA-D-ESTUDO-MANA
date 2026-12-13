import React, { useState } from 'react';
import { PrayerItem } from '../types';
import {
  HeartHandshake,
  X,
  Plus,
  CheckCircle2,
  Calendar,
  BookOpen,
  Trash2,
  Check,
  Search,
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  prayers: PrayerItem[];
  onAddPrayer: (prayer: Omit<PrayerItem, 'id' | 'createdAt' | 'answered'>) => void;
  onToggleAnswered: (id: string, testimony?: string) => void;
  onDeletePrayer: (id: string) => void;
  onSelectPassage?: (bookId: string, chapter: number) => void;
}

export const PrayerJournalModal: React.FC<Props> = ({
  isOpen,
  onClose,
  prayers,
  onAddPrayer,
  onToggleAnswered,
  onDeletePrayer,
}) => {
  const [activeTab, setActiveTab] = useState<'ativas' | 'respondidas'>('ativas');
  const [categoryFilter, setCategoryFilter] = useState<string>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddingNew, setIsAddingNew] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState<PrayerItem['category']>('espiritual');
  const [newVerseRef, setNewVerseRef] = useState('');

  const [answeringPrayerId, setAnsweringPrayerId] = useState<string | null>(null);
  const [testimonyText, setTestimonyText] = useState('');

  if (!isOpen) return null;

  const filteredPrayers = prayers.filter((p) => {
    const matchesTab = activeTab === 'ativas' ? !p.answered : p.answered;
    const matchesCat = categoryFilter === 'todos' || p.category === categoryFilter;
    const matchesSearch =
      !searchQuery ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.verseRef?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesCat && matchesSearch;
  });

  const activeCount = prayers.filter((p) => !p.answered).length;
  const answeredCount = prayers.filter((p) => p.answered).length;

  const handleSubmitNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    onAddPrayer({
      title: newTitle.trim(),
      description: newDesc.trim(),
      category: newCategory,
      verseRef: newVerseRef.trim() || undefined,
    });

    setNewTitle('');
    setNewDesc('');
    setNewVerseRef('');
    setIsAddingNew(false);
  };

  const handleConfirmAnswered = () => {
    if (answeringPrayerId) {
      onToggleAnswered(answeringPrayerId, testimonyText.trim() || undefined);
      setAnsweringPrayerId(null);
      setTestimonyText('');
    }
  };

  const categoriesList: { id: string; label: string }[] = [
    { id: 'todos', label: 'Todos' },
    { id: 'espiritual', label: 'Vida Espiritual' },
    { id: 'família', label: 'Família' },
    { id: 'saúde', label: 'Saúde' },
    { id: 'gratidão', label: 'Gratidão' },
    { id: 'finanças', label: 'Provisão' },
    { id: 'outros', label: 'Outros' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-[#FAF9F6] dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between bg-white dark:bg-stone-950">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200 flex items-center justify-center border border-stone-200 dark:border-stone-700">
              <HeartHandshake className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-stone-900 dark:text-stone-100 tracking-tight">
                Caderno de Orações
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {prayers.length} registros · Pedidos e testemunhos de oração
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isAddingNew && (
              <button
                type="button"
                onClick={() => setIsAddingNew(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 dark:bg-stone-100 dark:hover:bg-white text-white dark:text-stone-900 text-xs font-semibold transition cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nova Oração</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tabs & Search Filter */}
        <div className="px-5 py-3 border-b border-stone-200 dark:border-stone-800 bg-stone-100/60 dark:bg-stone-950/60 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="flex rounded-lg bg-stone-200/70 dark:bg-stone-900 p-1 border border-stone-200 dark:border-stone-800">
            <button
              onClick={() => setActiveTab('ativas')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md transition cursor-pointer whitespace-nowrap ${
                activeTab === 'ativas'
                  ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              <span>Em Oração ({activeCount})</span>
            </button>
            <button
              onClick={() => setActiveTab('respondidas')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md transition cursor-pointer whitespace-nowrap ${
                activeTab === 'respondidas'
                  ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Respondidas ({answeredCount})</span>
            </button>
          </div>

          <div className="relative flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              placeholder="Buscar oração..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-200 text-xs pl-8 pr-3 py-1.5 rounded-lg border border-stone-200 dark:border-stone-800 focus:outline-none focus:border-stone-500 transition"
            />
          </div>
        </div>

        {/* Categories Bar */}
        <div className="px-5 py-2 border-b border-stone-200 dark:border-stone-800 flex gap-1.5 overflow-x-auto text-xs scrollbar-none bg-white/60 dark:bg-stone-950/30">
          {categoriesList.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-3 py-1 rounded-md whitespace-nowrap transition cursor-pointer ${
                categoryFilter === cat.id
                  ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 font-semibold'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto p-5 flex-1 space-y-3.5">
          {isAddingNew && (
            <form
              onSubmit={handleSubmitNew}
              className="p-4 sm:p-5 rounded-xl bg-white dark:bg-stone-950 border border-stone-300 dark:border-stone-700 space-y-3"
            >
              <div className="flex items-center justify-between pb-2 border-b border-stone-200 dark:border-stone-800">
                <h4 className="font-serif font-bold text-stone-900 dark:text-stone-100 text-sm">
                  Novo Motivo de Oração
                </h4>
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label className="text-xs font-semibold text-stone-700 dark:text-stone-300 block mb-1">
                  Título do Pedido *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Direção para nova etapa profissional"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-[#FAF9F6] dark:bg-stone-900 text-stone-900 dark:text-stone-100 text-sm px-3.5 py-2 rounded-lg border border-stone-300 dark:border-stone-800 focus:outline-none focus:border-stone-500 transition"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-stone-700 dark:text-stone-300 block mb-1">
                    Categoria
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as PrayerItem['category'])}
                    className="w-full bg-[#FAF9F6] dark:bg-stone-900 text-stone-800 dark:text-stone-200 text-xs px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-800 focus:outline-none focus:border-stone-500"
                  >
                    <option value="espiritual">Vida Espiritual</option>
                    <option value="família">Família</option>
                    <option value="saúde">Saúde & Cura</option>
                    <option value="gratidão">Gratidão</option>
                    <option value="finanças">Provisão & Trabalho</option>
                    <option value="outros">Outros Motivos</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-stone-700 dark:text-stone-300 block mb-1">
                    Versículo Bíblico Base (Opcional)
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Filipenses 4:6-7"
                    value={newVerseRef}
                    onChange={(e) => setNewVerseRef(e.target.value)}
                    className="w-full bg-[#FAF9F6] dark:bg-stone-900 text-stone-800 dark:text-stone-200 text-xs px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-800 focus:outline-none focus:border-stone-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-stone-700 dark:text-stone-300 block mb-1">
                  Detalhes e Reflexão Pessoal
                </label>
                <textarea
                  rows={3}
                  placeholder="Descreva o motivo da sua oração..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full bg-[#FAF9F6] dark:bg-stone-900 text-stone-800 dark:text-stone-200 text-xs p-3 rounded-lg border border-stone-300 dark:border-stone-800 focus:outline-none focus:border-stone-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="px-3 py-1.5 text-xs text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 dark:bg-stone-100 dark:hover:bg-white text-white dark:text-stone-900 text-xs font-semibold transition cursor-pointer"
                >
                  Salvar Oração
                </button>
              </div>
            </form>
          )}

          {answeringPrayerId && (
            <div className="p-4 rounded-xl bg-white dark:bg-stone-950 border border-stone-300 dark:border-stone-700 space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="font-serif font-bold text-stone-900 dark:text-stone-100 text-xs sm:text-sm flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-stone-600 dark:text-stone-300" />
                  Registrar Oração Respondida
                </h4>
                <button
                  type="button"
                  onClick={() => setAnsweringPrayerId(null)}
                  className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-stone-600 dark:text-stone-400">
                Escreva um breve testemunho ou motivo de gratidão (opcional):
              </p>
              <textarea
                rows={2}
                placeholder="Ex: Oração atendida com paz e provisão..."
                value={testimonyText}
                onChange={(e) => setTestimonyText(e.target.value)}
                className="w-full bg-[#FAF9F6] dark:bg-stone-900 text-stone-900 dark:text-stone-200 text-xs p-2.5 rounded-lg border border-stone-300 dark:border-stone-800 focus:outline-none focus:border-stone-500 resize-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAnsweringPrayerId(null)}
                  className="px-3 py-1 text-xs text-stone-500 dark:text-stone-400 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleConfirmAnswered}
                  className="px-3.5 py-1.5 rounded-lg bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 font-semibold text-xs cursor-pointer"
                >
                  Confirmar
                </button>
              </div>
            </div>
          )}

          {filteredPrayers.length === 0 ? (
            <div className="text-center py-12 px-4 space-y-2">
              <HeartHandshake className="w-10 h-10 text-stone-400 dark:text-stone-600 mx-auto stroke-1" />
              <p className="font-serif text-base text-stone-700 dark:text-stone-300">
                {activeTab === 'ativas'
                  ? 'Nenhuma oração pendente nesta categoria.'
                  : 'Nenhuma oração marcada como respondida ainda.'}
              </p>
              <p className="text-xs text-stone-500 max-w-xs mx-auto">
                {activeTab === 'ativas'
                  ? 'Clique em "Nova Oração" para registrar suas petições.'
                  : 'Marque suas orações atendidas para guardar seus testemunhos.'}
              </p>
            </div>
          ) : (
            filteredPrayers.map((prayer) => {
              const formattedDate = new Intl.DateTimeFormat('pt-BR', {
                day: 'numeric',
                month: 'short',
              }).format(new Date(prayer.createdAt));

              return (
                <div
                  key={prayer.id}
                  className="p-4 sm:p-5 rounded-xl bg-white dark:bg-stone-950/80 border border-stone-200 dark:border-stone-800 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <h4 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100">
                        {prayer.title}
                      </h4>
                      <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400 mt-1 flex-wrap">
                        <span className="capitalize">{prayer.category}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formattedDate}
                        </span>
                        {prayer.verseRef && (
                          <>
                            <span>·</span>
                            <span className="inline-flex items-center gap-1 font-mono text-stone-700 dark:text-stone-300">
                              <BookOpen className="w-3 h-3" />
                              {prayer.verseRef}
                            </span>
                          </>
                        )}
                        {prayer.answered && (
                          <>
                            <span>·</span>
                            <span className="inline-flex items-center gap-1 font-semibold text-stone-700 dark:text-stone-300">
                              <Check className="w-3 h-3" />
                              Respondida
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {!prayer.answered ? (
                        <button
                          type="button"
                          onClick={() => setAnsweringPrayerId(prayer.id)}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 border border-stone-200 dark:border-stone-700 text-xs font-medium transition cursor-pointer whitespace-nowrap"
                          title="Marcar como respondida"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Respondida</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onToggleAnswered(prayer.id)}
                          className="text-xs text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 underline cursor-pointer"
                        >
                          Reabrir
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onDeletePrayer(prayer.id)}
                        className="p-1.5 rounded-lg text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
                        title="Excluir oração"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {prayer.description && (
                    <p className="font-serif text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed mt-2">
                      {prayer.description}
                    </p>
                  )}

                  {prayer.answered && prayer.testimony && (
                    <div className="mt-3 p-3 rounded-lg bg-stone-100/80 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-xs text-stone-700 dark:text-stone-300 font-serif italic">
                      <span className="font-sans not-italic font-semibold text-[10px] uppercase tracking-wider block text-stone-500 dark:text-stone-400 mb-0.5">
                        Testemunho
                      </span>
                      "{prayer.testimony}"
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-white dark:bg-stone-950 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
          <span className="truncate pr-2">
            "A oração feita por um justo pode muito em seus efeitos." (Tiago 5:16)
          </span>
          <span className="font-mono tabular-nums text-[11px] shrink-0">
            {activeCount} ativas · {answeredCount} atendidas
          </span>
        </div>
      </div>
    </div>
  );
};
