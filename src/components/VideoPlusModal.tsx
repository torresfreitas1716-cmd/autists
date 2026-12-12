import React, { useState } from 'react';
import { Check, Crown, Film, ShieldCheck, X } from 'lucide-react';
import type { VideoSubscriptionPlan } from '../types/chat';
import { CHATREALS_AVATAR_URL } from './ChatRealsIcons';

interface VideoPlusModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPlan: VideoSubscriptionPlan;
  onActivatePlan: (plan: VideoSubscriptionPlan) => void;
}

type PaymentMethod = 'pix' | 'google_play' | 'card';

type SelectablePlan = 'plus_5' | 'plus_10';

const PLAN_DETAILS: Record<
  SelectablePlan,
  { title: string; badge: string; price: string; period: string; note: string; ctaPrice: string }
> = {
  plus_5: {
    title: 'Plano R$ 5,00',
    badge: 'Semanal',
    price: 'R$ 5,00',
    period: '/semana',
    note: 'Libera criação de vídeos por 7 dias',
    ctaPrice: 'R$ 5,00',
  },
  plus_10: {
    title: 'Plano R$ 10,00',
    badge: 'Mensal',
    price: 'R$ 10,00',
    period: '/mês',
    note: 'Libera criação de vídeos por 30 dias',
    ctaPrice: 'R$ 10,00',
  },
};

export function VideoPlusModal({
  isOpen,
  onClose,
  currentPlan,
  onActivatePlan,
}: VideoPlusModalProps) {
  const [selectedPlan, setSelectedPlan] = useState<SelectablePlan>(
    currentPlan === 'plus_5' ? 'plus_5' : 'plus_10'
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');

  if (!isOpen) return null;

  const isPlusActive = currentPlan !== 'free';
  const activeDetails = PLAN_DETAILS[selectedPlan];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="video-plus-modal-title"
        className="w-full sm:max-w-lg max-h-[92vh] bg-white dark:bg-zinc-900 rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-zinc-800 flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={CHATREALS_AVATAR_URL}
              alt="ChatReals Plus Vídeos"
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-2xl object-cover border border-pink-200 dark:border-pink-800 shrink-0"
            />
            <div className="min-w-0">
              <h2
                id="video-plus-modal-title"
                className="text-base font-bold text-slate-900 dark:text-white truncate"
              >
                ChatReals Plus
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Conversar com a Reais é grátis · Plus (R$ 5 ou R$ 10)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar assinatura de vídeos"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {!isPlusActive && (
            <div className="p-4 rounded-2xl bg-pink-50/80 dark:bg-pink-950/30 border border-pink-200 dark:border-pink-900/60 text-sm text-slate-800 dark:text-zinc-200 leading-relaxed">
              <strong>Conversar com a Reais continua 100% gratuito.</strong> Para fazer vídeos no modo <strong>Vídeos</strong>, escolha pagar <strong>R$ 5,00</strong> ou <strong>R$ 10,00</strong>.
            </div>
          )}

          {/* Plan Selection: ONLY R$ 5,00 and R$ 10,00 */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
              Escolha o valor da assinatura de Vídeos
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(['plus_5', 'plus_10'] as const).map((planKey) => {
                const p = PLAN_DETAILS[planKey];
                const isSelected = selectedPlan === planKey;
                return (
                  <button
                    key={planKey}
                    type="button"
                    onClick={() => setSelectedPlan(planKey)}
                    className={`p-4 rounded-2xl border text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-pink-600 bg-pink-50/60 dark:bg-pink-950/25'
                        : 'border-slate-200 dark:border-zinc-800 hover:border-pink-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        {p.title}
                      </span>
                      <span className="text-xs font-semibold text-pink-600 dark:text-pink-400">
                        {p.badge}
                      </span>
                    </div>
                    <div className="mt-2 flex items-baseline gap-1 tabular-nums">
                      <span className="text-2xl font-bold text-slate-950 dark:text-white">
                        {p.price}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-zinc-400">
                        {p.period}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                      {p.note}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Benefits */}
          <div className="space-y-2.5 pt-1">
            <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5 text-pink-600" />
              O que libera ao pagar
            </div>
            <ul className="space-y-2 text-sm text-slate-700 dark:text-zinc-200">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Criação de vídeos, roteiros e cenas no modo Vídeos</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Storyboards detalhados e resumo de links de vídeo</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Conversa por texto, voz ao vivo e imagens seguem grátis</span>
              </li>
            </ul>
          </div>

          {/* Payment Method Selector */}
          {!isPlusActive && (
            <div className="space-y-2 pt-1">
              <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
                Forma de pagamento
              </div>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-zinc-800">
                {(
                  [
                    { id: 'pix', label: 'Pix' },
                    { id: 'google_play', label: 'Google Play' },
                    { id: 'card', label: 'Cartão' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      paymentMethod === m.id
                        ? 'bg-white dark:bg-zinc-950 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="pt-2 space-y-2.5">
            {isPlusActive ? (
              <div className="space-y-2.5">
                <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    Seu {PLAN_DETAILS[currentPlan === 'plus_5' ? 'plus_5' : 'plus_10'].title} está ativo. O modo Vídeos está liberado.
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onActivatePlan('free')}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:border-rose-300 hover:text-rose-600 cursor-pointer"
                  >
                    Cancelar assinatura
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[44px] px-5 py-2 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-sm font-semibold cursor-pointer"
                  >
                    Usar modo Vídeos
                  </button>
                </div>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onActivatePlan(selectedPlan)}
                  className="w-full min-h-[48px] px-5 py-3 rounded-2xl bg-[#FF008A] hover:bg-pink-600 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer tabular-nums"
                >
                  <Crown className="w-4 h-4 shrink-0" />
                  Assinar Plus · {activeDetails.ctaPrice}
                </button>
                <p className="text-[11px] text-center text-slate-500 dark:text-zinc-400">
                  Pagamento via {paymentMethod === 'pix' ? 'Pix' : paymentMethod === 'google_play' ? 'Google Play' : 'Cartão'} · Conversar com a Reais continua gratuito.
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
