import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { CHATREALS_AVATAR_URL } from './ChatRealsIcons';

interface PWAInstallButtonProps {
  variant?: 'header' | 'sidebar' | 'settings';
  onNotify?: (msg: string) => void;
  onAfterClick?: () => void;
}

export function PWAInstallButton({
  variant = 'header',
  onNotify,
  onAfterClick,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [guideOpen, setGuideOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  if (isInstalled) return null;

  const isEmbeddedIframe =
    typeof window !== 'undefined' && window.self !== window.top;

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) {
        onNotify?.('ChatReals instalado na tela inicial!');
        onAfterClick?.();
        return;
      }
    }
    setGuideOpen(true);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      onNotify?.('Link do PWA copiado!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify?.('Copie o endereço da barra do navegador.');
    }
  };

  return (
    <>
      {variant === 'header' && (
        <button
          type="button"
          onClick={handleClick}
          aria-label="Instalar ChatReals como aplicativo"
          title="Instalar ChatReals como App (PWA)"
          className="min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-xl bg-pink-50 dark:bg-pink-950/40 hover:bg-pink-100 dark:hover:bg-pink-900/50 border border-pink-200 dark:border-pink-800/80 text-pink-700 dark:text-pink-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline">Instalar App</span>
          <span className="sm:hidden">Instalar</span>
        </button>
      )}

      {variant === 'sidebar' && (
        <button
          type="button"
          onClick={handleClick}
          className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-pink-50/90 dark:bg-pink-950/30 border border-pink-200 dark:border-pink-800/80 hover:border-pink-400 text-pink-800 dark:text-pink-200 text-sm font-medium flex items-center gap-2.5 transition-colors cursor-pointer"
        >
          <Smartphone className="w-4 h-4 text-pink-600 shrink-0" />
          <span className="truncate">
            {isInstallable ? 'Instalar App no Celular' : 'Instalar como App (PWA)'}
          </span>
        </button>
      )}

      {variant === 'settings' && (
        <button
          type="button"
          onClick={handleClick}
          className="min-h-[40px] px-4 py-2 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" />
          Instalar ChatReals (PWA)
        </button>
      )}

      {guideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setGuideOpen(false)}
        >
          <div
            className="w-full sm:max-w-md bg-white dark:bg-zinc-900 rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-zinc-800 p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={CHATREALS_AVATAR_URL}
                  alt="ChatReals"
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-2xl object-cover border border-pink-200 dark:border-pink-800 shrink-0"
                />
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Instalar ChatReals (PWA)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    Funciona como app nativo e com acesso offline
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                aria-label="Fechar instruções de instalação"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isEmbeddedIframe && (
              <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-100 leading-relaxed">
                Você está vendo o app dentro de uma janela incorporada. Para aparecer o botão nativo de instalação no celular ou computador, abra o link direto no Chrome ou Safari.
              </div>
            )}

            <div className="space-y-2.5 text-xs text-slate-700 dark:text-zinc-300 leading-relaxed">
              {isIOS ? (
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/70 border border-slate-200 dark:border-zinc-700 space-y-1.5">
                  <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Share className="w-3.5 h-3.5 text-pink-600" />
                    No iPhone / iPad (Safari):
                  </div>
                  <p>1. Toque no ícone de <strong>Compartilhar</strong> na barra do Safari.</p>
                  <p>2. Role e toque em <strong>&ldquo;Adicionar à Tela de Início&rdquo;</strong>.</p>
                  <p>3. Confirme em <strong>Adicionar</strong> para abrir em tela cheia.</p>
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/70 border border-slate-200 dark:border-zinc-700 space-y-1.5">
                  <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-pink-600" />
                    No Android ou PC (Chrome / Edge):
                  </div>
                  <p>1. Abra o menu <strong>⋮</strong> do navegador (ou o ícone de instalação na barra de endereço).</p>
                  <p>2. Toque em <strong>&ldquo;Instalar aplicativo&rdquo;</strong> ou <strong>&ldquo;Adicionar à tela inicial&rdquo;</strong>.</p>
                  <p>3. O ícone do ChatReals ficará direto na tela inicial com suporte offline.</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={handleCopyUrl}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:border-pink-400 inline-flex items-center gap-2 cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Link copiado' : 'Copiar link do PWA'}
              </button>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs font-semibold cursor-pointer"
              >
                Entendi
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
