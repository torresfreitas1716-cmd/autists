import React, { useState } from 'react';
import { Brain, Pin, Plus, Search, Trash2, X, Image as ImageIcon } from 'lucide-react';
import type { MemoryItem } from '../types/chat';

interface MemoryVaultModalProps {
  isOpen: boolean;
  onClose: () => void;
  memories: MemoryItem[];
  onAddMemory: (fact: string) => void;
  onTogglePin: (id: string) => void;
  onDeleteMemory: (id: string) => void;
}

export function MemoryVaultModal({
  isOpen,
  onClose,
  memories,
  onAddMemory,
  onTogglePin,
  onDeleteMemory,
}: MemoryVaultModalProps) {
  const [query, setQuery] = useState('');
  const [newFact, setNewFact] = useState('');

  if (!isOpen) return null;

  const filtered = memories.filter((m) =>
    `${m.fact} ${m.dateLabel} ${m.chatTitle ?? ''}`
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFact.trim()) return;
    onAddMemory(newFact.trim());
    setNewFact('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full sm:max-w-xl max-h-[90vh] bg-white dark:bg-zinc-900 rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-zinc-800 flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-pink-100 dark:bg-pink-950/50 flex items-center justify-center text-pink-600">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Memória Permanente
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Tudo que a Reais lembra entre conversas, com datas e prints
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar memória"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Add & Search */}
        <div className="p-4 border-b border-slate-100 dark:border-zinc-800 space-y-3">
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={newFact}
              onChange={(e) => setNewFact(e.target.value)}
              placeholder="Adicionar algo para a Reais nunca esquecer..."
              className="flex-1 min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-pink-500"
            />
            <button
              type="submit"
              disabled={!newFact.trim()}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-pink-600 hover:bg-pink-700 disabled:opacity-40 text-white text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              Salvar
            </button>
          </form>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar nas memórias (ex: sábado, dia 13, bipinula)..."
              className="w-full min-h-[40px] pl-10 pr-3.5 py-2 rounded-xl bg-slate-100 dark:bg-zinc-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-pink-500/40"
            />
          </div>
        </div>

        {/* Memory List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-zinc-400">
              {memories.length === 0
                ? 'Nenhuma memória salva ainda. Converse com a Reais ou adicione acima!'
                : 'Nenhuma memória encontrada para essa busca.'}
            </div>
          ) : (
            filtered.map((mem) => (
              <div
                key={mem.id}
                className="p-3.5 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-950/60 flex items-start justify-between gap-3"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-sm text-slate-900 dark:text-zinc-100 leading-relaxed">
                    {mem.fact}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-zinc-400 tabular-nums">
                    <span>{mem.dateLabel}</span>
                    {mem.chatTitle && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="truncate max-w-[200px]">{mem.chatTitle}</span>
                      </>
                    )}
                    {mem.hasImage && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-pink-600 dark:text-pink-400">
                          <ImageIcon className="w-3 h-3" />
                          Com print
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onTogglePin(mem.id)}
                    aria-label={mem.pinned ? 'Desafixar memória' : 'Fixar memória'}
                    className={`min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                      mem.pinned
                        ? 'text-pink-600 bg-pink-100/70 dark:bg-pink-950/60'
                        : 'text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 dark:hover:bg-zinc-800'
                    }`}
                  >
                    <Pin className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteMemory(mem.id)}
                    aria-label="Excluir memória"
                    className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
