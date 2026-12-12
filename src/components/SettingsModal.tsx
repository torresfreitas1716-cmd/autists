import React from 'react';
import {
  X,
  Check,
  Sparkles,
  Brain,
  Volume2,
  Sun,
  Moon,
  Trash2,
  Download,
  Crown,
} from 'lucide-react';
import type {
  AppSettings,
  PersonalityId,
  ThinkingDepth,
  VideoSubscriptionPlan,
  VoiceName,
} from '../types/chat';
import { CHATREALS_AVATAR_URL, RainbowProfileAvatar } from './ChatRealsIcons';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onExportBackup: () => void;
  onClearAllData: () => void;
  chatCount: number;
  memoryCount: number;
  videoPlan: VideoSubscriptionPlan;
  onOpenVideoPlus: () => void;
}

const PERSONALITIES: Array<{ id: PersonalityId; label: string; desc: string }> = [
  {
    id: 'gaucha',
    label: 'Gaúcha Raiz',
    desc: 'Direta, acolhedora e expressiva ("Bah, guri..."), como no print.',
  },
  {
    id: 'natural',
    label: 'Natural & Parceira',
    desc: 'Português brasileiro leve, claro e próximo no dia a dia.',
  },
  {
    id: 'tecnica',
    label: 'Direta & Técnica',
    desc: 'Respostas objetivas, estruturadas e focadas em precisão.',
  },
  {
    id: 'criativa',
    label: 'Criativa & Visual',
    desc: 'Ideal para roteiros, ideias e ilustrações vetoriais.',
  },
];

const VOICES: Array<{ id: VoiceName; label: string }> = [
  { id: 'Kore', label: 'Kore (Feminina clara)' },
  { id: 'Zephyr', label: 'Zephyr (Suave natural)' },
  { id: 'Puck', label: 'Puck (Expressiva)' },
  { id: 'Charon', label: 'Charon (Grave calma)' },
  { id: 'Fenrir', label: 'Fenrir (Firme dinâmica)' },
];

export function SettingsModal({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onExportBackup,
  onClearAllData,
  chatCount,
  memoryCount,
  videoPlan,
  onOpenVideoPlus,
}: SettingsModalProps) {
  if (!isOpen) return null;
  const isVideoPlusActive = videoPlan !== 'free';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full sm:max-w-xl max-h-[92vh] bg-white dark:bg-zinc-900 rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-zinc-800 flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <RainbowProfileAvatar userName={settings.userName} sizeClass="w-10 h-10" />
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Configurações
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Personalidade, voz, raciocínio e preferências do ChatReals
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar configurações"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* App Summary */}
          <div className="p-4 rounded-2xl bg-pink-50/70 dark:bg-pink-950/25 border border-pink-200/80 dark:border-pink-900/50 flex items-center gap-4">
            <img
              src={CHATREALS_AVATAR_URL}
              alt="ChatReals"
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-2xl object-cover shrink-0 border border-pink-300 dark:border-pink-800"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    ChatReals
                  </span>
                  <span className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                    · Conversa gratuita
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onOpenVideoPlus}
                  className="min-h-[34px] px-3 py-1 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Crown className="w-3.5 h-3.5 shrink-0" />
                  {isVideoPlusActive ? 'Plus ativo' : 'Plus'}
                </button>
              </div>
              <p className="text-xs text-slate-600 dark:text-zinc-300 mt-1.5 leading-relaxed">
                Conversar com a Reais é sempre gratuito e ilimitado. {isVideoPlusActive ? 'Seu Plus está ativo.' : 'O plano Plus libera o modo Vídeos.'} ({chatCount} conversas · {memoryCount} memórias).
              </p>
            </div>
          </div>

          {/* User Display Name */}
          <div className="space-y-2">
            <label
              htmlFor="chatreals-username"
              className="block text-sm font-semibold text-slate-800 dark:text-zinc-200"
            >
              Como a Reais deve te chamar
            </label>
            <input
              id="chatreals-username"
              type="text"
              value={settings.userName}
              onChange={(e) => onUpdateSettings({ userName: e.target.value })}
              placeholder="Seu nome ou apelido"
              maxLength={40}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-pink-500"
            />
          </div>

          {/* Personality */}
          <div className="space-y-2.5">
            <div className="text-sm font-semibold text-slate-800 dark:text-zinc-200 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-pink-600" />
              Personalidade da Reais
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PERSONALITIES.map((p) => {
                const selected = settings.personality === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onUpdateSettings({ personality: p.id })}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-pink-500 bg-pink-50/70 dark:bg-pink-950/30'
                        : 'border-slate-200 dark:border-zinc-800 hover:border-pink-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        {p.label}
                      </span>
                      {selected && <Check className="w-4 h-4 text-pink-600 shrink-0" />}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                      {p.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Thinking Depth */}
          <div className="space-y-2.5">
            <div className="text-sm font-semibold text-slate-800 dark:text-zinc-200 flex items-center gap-2">
              <Brain className="w-4 h-4 text-pink-600" />
              Profundidade da linha de raciocínio
            </div>
            <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-zinc-800">
              {(['LOW', 'MEDIUM', 'HIGH'] as ThinkingDepth[]).map((depth) => {
                const labels: Record<ThinkingDepth, string> = {
                  LOW: 'Rápida',
                  MEDIUM: 'Equilibrada',
                  HIGH: 'Profunda',
                };
                const active = settings.thinkingDepth === depth;
                return (
                  <button
                    key={depth}
                    type="button"
                    onClick={() => onUpdateSettings({ thinkingDepth: depth })}
                    className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-zinc-950 text-pink-600 shadow-xs'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
                    }`}
                  >
                    {labels[depth]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Voice Selection */}
          <div className="space-y-2">
            <label
              htmlFor="chatreals-voice"
              className="text-sm font-semibold text-slate-800 dark:text-zinc-200 flex items-center gap-2"
            >
              <Volume2 className="w-4 h-4 text-pink-600" />
              Voz da Reais (Leitura & Ao Vivo)
            </label>
            <select
              id="chatreals-voice"
              value={settings.voiceName}
              onChange={(e) => onUpdateSettings({ voiceName: e.target.value as VoiceName })}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-pink-500"
            >
              {VOICES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>

          {/* Toggles */}
          <div className="space-y-3 pt-1">
            <label className="flex items-center justify-between gap-4 p-3 rounded-xl border border-slate-200 dark:border-zinc-800 cursor-pointer">
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-white">
                  Memória Contínua automática
                </div>
                <div className="text-xs text-slate-500 dark:text-zinc-400">
                  Grava fatos, datas e contexto de prints entre conversas
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.autoMemory}
                onChange={(e) => onUpdateSettings({ autoMemory: e.target.checked })}
                className="w-5 h-5 accent-pink-600 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between gap-4 p-3 rounded-xl border border-slate-200 dark:border-zinc-800 cursor-pointer">
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-white">
                  Pesquisa Web em tempo real
                </div>
                <div className="text-xs text-slate-500 dark:text-zinc-400">
                  Permite consultar informações atuais com fontes clicáveis
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.useSearch}
                onChange={(e) => onUpdateSettings({ useSearch: e.target.checked })}
                className="w-5 h-5 accent-pink-600 cursor-pointer"
              />
            </label>

            {/* Theme */}
            <div className="flex items-center justify-between gap-4 p-3 rounded-xl border border-slate-200 dark:border-zinc-800">
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-white">
                  Tema da interface
                </div>
                <div className="text-xs text-slate-500 dark:text-zinc-400">
                  Alterne entre claro (padrão) e escuro
                </div>
              </div>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-zinc-800">
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ theme: 'light' })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                    settings.theme === 'light'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  Claro
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ theme: 'dark' })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                    settings.theme === 'dark'
                      ? 'bg-zinc-950 text-white shadow-xs'
                      : 'text-slate-500'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  Escuro
                </button>
              </div>
            </div>
          </div>

          {/* Local Data & PWA Controls */}
          <div className="pt-2 border-t border-slate-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <PWAInstallButton variant="settings" />
              <button
                type="button"
                onClick={onExportBackup}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:border-pink-400 inline-flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Exportar conversas e memórias
              </button>
            </div>

            <button
              type="button"
              onClick={onClearAllData}
              className="min-h-[40px] px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-900/60 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 inline-flex items-center gap-2 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Limpar dados locais
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
