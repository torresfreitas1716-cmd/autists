import React from 'react';
import {
  Brain,
  MessageSquarePlus,
  Settings,
  Trash2,
  X,
  MessageCircle,
  Store,
  Crown,
} from 'lucide-react';
import type { ChatSession } from '../types/chat';
import { CHATREALS_AVATAR_URL } from './ChatRealsIcons';
import { PWAInstallButton } from './PWAInstallButton';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  chats: ChatSession[];
  activeChatId: string | null;
  memoryCount: number;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onDeleteChat: (id: string) => void;
  onOpenMemories: () => void;
  onOpenSettings: () => void;
  onOpenPlayStore: () => void;
  onOpenVideoPlus: () => void;
  isVideoPlusActive: boolean;
  activeView: 'chat' | 'playstore';
}

export function Sidebar({
  isOpen,
  onClose,
  chats,
  activeChatId,
  memoryCount,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  onOpenMemories,
  onOpenSettings,
  onOpenPlayStore,
  onOpenVideoPlus,
  isVideoPlusActive,
  activeView,
}: SidebarProps) {
  return (
    <>
      {/* Mobile / tablet backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 shrink-0 bg-[#FAF6FA] dark:bg-zinc-900 border-r border-slate-200/80 dark:border-zinc-800 flex flex-col transition-transform duration-200 ease-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:hidden'
        }`}
      >
        {/* Brand Header */}
        <div className="p-4 flex items-center justify-between gap-3 border-b border-slate-200/70 dark:border-zinc-800">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={CHATREALS_AVATAR_URL}
              alt="ChatReals"
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-2xl object-cover border border-pink-200 dark:border-pink-900 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-base font-bold tracking-tight text-slate-900 dark:text-white truncate">
                ChatReals
              </div>
              <div className="text-xs text-slate-500 dark:text-zinc-400 truncate">
                IA com Memória Contínua
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar menu"
            className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-600 dark:text-zinc-300 hover:bg-pink-100/60 dark:hover:bg-zinc-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Primary Actions */}
        <div className="p-3 space-y-2">
          <button
            type="button"
            onClick={() => {
              onNewChat();
              onClose();
            }}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-2xl bg-pink-600 hover:bg-pink-700 text-white font-medium text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <MessageSquarePlus className="w-4 h-4 shrink-0" />
            Nova conversa
          </button>

          <button
            type="button"
            onClick={() => {
              onOpenMemories();
              onClose();
            }}
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white dark:bg-zinc-800/80 border border-slate-200/90 dark:border-zinc-700/80 hover:border-pink-400 dark:hover:border-pink-500 text-slate-800 dark:text-zinc-100 text-sm font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2.5 truncate">
              <Brain className="w-4 h-4 text-pink-600 shrink-0" />
              <span className="truncate">Memória Permanente</span>
            </span>
            <span className="text-xs text-pink-600 dark:text-pink-400 font-semibold tabular-nums shrink-0">
              {memoryCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onOpenPlayStore();
              onClose();
            }}
            className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border text-sm font-medium flex items-center gap-2.5 transition-colors cursor-pointer ${
              activeView === 'playstore'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-800 dark:text-emerald-200'
                : 'bg-white dark:bg-zinc-800/80 border-slate-200/90 dark:border-zinc-700/80 hover:border-emerald-400 text-slate-800 dark:text-zinc-100'
            }`}
          >
            <Store className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="truncate">Portal Play Store</span>
          </button>

          <PWAInstallButton variant="sidebar" />
        </div>

        {/* Chat History List */}
        <div className="flex-1 overflow-y-auto px-3 py-2">
          <div className="px-2 pb-2 text-xs font-medium text-slate-500 dark:text-zinc-400">
            Conversas salvas
          </div>
          {chats.length === 0 ? (
            <div className="px-3 py-6 text-xs text-slate-500 dark:text-zinc-400 text-center">
              Nenhuma conversa salva ainda. Comece digitando em &ldquo;Peça a Reais&rdquo;.
            </div>
          ) : (
            <div className="space-y-1">
              {chats.map((chat) => {
                const isActive = chat.id === activeChatId;
                return (
                  <div
                    key={chat.id}
                    className={`group flex items-center gap-1 rounded-xl transition-colors ${
                      isActive
                        ? 'bg-pink-100/80 dark:bg-pink-950/50 text-pink-950 dark:text-pink-100'
                        : 'hover:bg-slate-200/50 dark:hover:bg-zinc-800/70 text-slate-700 dark:text-zinc-200'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectChat(chat.id);
                        onClose();
                      }}
                      className="flex-1 min-w-0 min-h-[44px] px-3 py-2 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <MessageCircle className="w-3.5 h-3.5 shrink-0 opacity-70" />
                        <span className="text-sm font-medium truncate">{chat.title}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400 pl-5.5 truncate tabular-nums">
                        {chat.dateLabel}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteChat(chat.id);
                      }}
                      aria-label={`Excluir conversa ${chat.title}`}
                      className="min-w-[36px] min-h-[36px] mr-1 flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Settings & Video Plus */}
        <div className="p-3 border-t border-slate-200/70 dark:border-zinc-800 space-y-1">
          <button
            type="button"
            onClick={() => {
              onOpenVideoPlus();
              onClose();
            }}
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl hover:bg-pink-50 dark:hover:bg-pink-950/30 text-slate-800 dark:text-zinc-100 text-sm font-medium flex items-center gap-2.5 transition-colors cursor-pointer"
          >
            <Crown className="w-4 h-4 text-pink-600 shrink-0" />
            <span className="truncate">
              {isVideoPlusActive ? 'Plus ativo' : 'Plus'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onOpenSettings();
              onClose();
            }}
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl hover:bg-slate-200/60 dark:hover:bg-zinc-800 text-slate-800 dark:text-zinc-100 text-sm font-medium flex items-center gap-2.5 transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4 text-pink-600 shrink-0" />
            <span className="truncate">Configurações</span>
          </button>
        </div>
      </aside>
    </>
  );
}
