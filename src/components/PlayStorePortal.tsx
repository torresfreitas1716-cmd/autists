import React, { useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Copy,
  Check,
  ExternalLink,
  Loader2,
  MessageSquare,
  Rocket,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Download,
  RefreshCw,
  Store,
  Globe,
} from 'lucide-react';
import { CHATREALS_AVATAR_URL } from './ChatRealsIcons';
import { MarkdownRenderer } from './MarkdownRenderer';
import { usePWAInstall } from '../hooks/usePWAInstall';

const CHATREALS_SCREENSHOT_URL =
  '/assets/aistudio/_Upload-from-mobile-1796893271_file_000000006900820e9f6d2f72857b6a67_da7fae00.png';

interface ExploredApp {
  appName?: string;
  developer?: string;
  packageId?: string;
  category?: string;
  rating?: string;
  downloads?: string;
  playStoreUrl?: string;
  summary?: string;
  features?: string[];
  pros?: string[];
  cons?: string[];
}

interface ReviewItem {
  id: string;
  author: string;
  rating: number;
  date: string;
  text: string;
}

const CATALOG_APPS: Array<ExploredApp & { badgeColor: string; shortTag: string }> = [
  {
    appName: 'Google Gemini (antigo Bard)',
    developer: 'Google LLC',
    packageId: 'com.google.android.apps.bard',
    category: 'Produtividade',
    rating: '4,6 ★',
    downloads: '500M+',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.google.android.apps.bard',
    badgeColor: 'bg-blue-600 text-white',
    shortTag: 'IA Oficial Google',
    summary:
      'Assistente oficial de IA do Google para celular Android, focado em escrita, pesquisa em tempo real, leitura de imagens/câmera, voz Gemini Live e integração com Gmail, Docs e Maps.',
    features: [
      'Conversa por texto, voz ao vivo (Gemini Live) e análise de fotos/prints',
      'Substitui o Google Assistente padrão como assistente principal no Android',
      'Integração nativa com Google Workspace, YouTube e Google Maps',
      'Planejamento de viagens, resumos rápidos e geração de ideias',
    ],
    pros: [
      'Integração direta com serviços do Google no celular',
      'Respostas rápidas por voz e suporte a câmera em tempo real',
    ],
    cons: [
      'Alguns recursos avançados exigem assinatura Google One AI Premium',
      'Usuários relatam esquecimento ocasional de detalhes entre chats longos',
    ],
  },
  {
    appName: 'ChatGPT',
    developer: 'OpenAI',
    packageId: 'com.openai.chatgpt',
    category: 'Produtividade',
    rating: '4,8 ★',
    downloads: '500M+',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.openai.chatgpt',
    badgeColor: 'bg-zinc-900 text-white dark:bg-zinc-700',
    shortTag: 'Assistente IA',
    summary:
      'App oficial da OpenAI para Android com chat multimodal, modo de voz em tempo real, envio de fotos e histórico sincronizado.',
    features: [
      'Modo de voz avançado com conversação fluida',
      'Análise de fotos, documentos e capturas de tela',
      'Pesquisa na web integrada e criação de textos e códigos',
    ],
    pros: [
      'Interface direta e respostas bem estruturadas',
      'Sincronização entre celular e navegador',
    ],
    cons: [
      'Limites de uso nos modelos mais recentes na conta gratuita',
    ],
  },
  {
    appName: 'WhatsApp Messenger',
    developer: 'WhatsApp LLC',
    packageId: 'com.whatsapp',
    category: 'Comunicação',
    rating: '4,4 ★',
    downloads: '5B+',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.whatsapp',
    badgeColor: 'bg-emerald-600 text-white',
    shortTag: 'Mensagens',
    summary:
      'Aplicativo de mensagens, chamadas de voz e vídeo usado no mundo inteiro com grupos, comunidades e canais.',
    features: [
      'Mensagens instantâneas com criptografia de ponta a ponta',
      'Chamadas de vídeo e áudio em grupo sem custo adicional',
      'Envio de fotos em alta definição, áudios e documentos',
    ],
    pros: [
      'Leve, confiável e presente em quase todo celular no Brasil',
    ],
    cons: [
      'Backup de mídias pode ocupar bastante espaço no aparelho',
    ],
  },
  {
    appName: 'Instagram',
    developer: 'Instagram',
    packageId: 'com.instagram.android',
    category: 'Social',
    rating: '4,3 ★',
    downloads: '5B+',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.instagram.android',
    badgeColor: 'bg-pink-600 text-white',
    shortTag: 'Fotos e Reels',
    summary:
      'Rede social para compartilhar fotos, vídeos curtos (Reels), Stories e conversar por mensagens diretas.',
    features: [
      'Criação e edição de Reels com áudio e efeitos',
      'Stories temporários, enquetes e caixinhas de perguntas',
      'Mensagens diretas com chamadas e notas rápidas',
    ],
    pros: [
      'Grande alcance para criadores e negócios',
    ],
    cons: [
      'Consumo elevado de bateria e dados móveis com vídeos',
    ],
  },
  {
    appName: 'Spotify: Músicas e podcasts',
    developer: 'Spotify AB',
    packageId: 'com.spotify.music',
    category: 'Música e áudio',
    rating: '4,5 ★',
    downloads: '1B+',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.spotify.music',
    badgeColor: 'bg-green-600 text-white',
    shortTag: 'Streaming',
    summary:
      'Plataforma de streaming com milhões de músicas, playlists personalizadas e podcasts sob demanda.',
    features: [
      'Playlists inteligentes com base no seu gosto musical',
      'Download de álbuns e podcasts para ouvir offline (Premium)',
      'Letras sincronizadas em tempo real',
    ],
    pros: [
      'Descoberta musical excelente e compatível com Android Auto',
    ],
    cons: [
      'Plano gratuito possui anúncios e ordem aleatória no celular',
    ],
  },
  {
    appName: 'TikTok',
    developer: 'TikTok Pte. Ltd.',
    packageId: 'com.zhiliaoapp.musically',
    category: 'Social',
    rating: '4,4 ★',
    downloads: '1B+',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.zhiliaoapp.musically',
    badgeColor: 'bg-slate-900 text-white dark:bg-zinc-800',
    shortTag: 'Vídeos Curtos',
    summary:
      'Plataforma de vídeos curtos verticais com editor integrado, efeitos, tendências e transmissões ao vivo.',
    features: [
      'Feed personalizado “Para Você” altamente dinâmico',
      'Editor integrado com cortes, legendas e trilhas sonoras',
      'Lives e interações diretas com criadores',
    ],
    pros: [
      'Ferramentas fáceis para editar vídeos direto no celular',
    ],
    cons: [
      'Uso intenso de dados e bateria em sessões longas',
    ],
  },
];

interface PlayStorePortalProps {
  onAskReais: (prompt: string) => void;
  onOpenChat: () => void;
  onNotify?: (msg: string) => void;
}

export function PlayStorePortal({
  onAskReais,
  onOpenChat,
  onNotify,
}: PlayStorePortalProps) {
  const [subTab, setSubTab] = useState<'listing' | 'explore' | 'google' | 'publish'>('listing');
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const isEmbeddedIframe =
    typeof window !== 'undefined' && window.self !== window.top;

  // Reviews state (saved in localStorage)
  const [reviews, setReviews] = useState<ReviewItem[]>(() => {
    try {
      const raw = localStorage.getItem('chatreals_playstore_reviews_v1');
      if (raw) return JSON.parse(raw) as ReviewItem[];
    } catch {
      // Ignore
    }
    return [
      {
        id: 'rev_1',
        author: 'Lucas M.',
        rating: 5,
        date: '10/12/2026',
        text: 'Finalmente uma IA que não esquece as conversas anteriores nem os prints que eu mandei! A linha de raciocínio visível ajuda muito.',
      },
      {
        id: 'rev_2',
        author: 'Mariana Costa',
        rating: 5,
        date: '08/12/2026',
        text: 'Visual super limpo, voz em português bem natural e o modo ao vivo funciona rápido demais.',
      },
    ];
  });
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewText, setNewReviewText] = useState('');

  // Explorer state (starts with Google Gemini / Bard loaded so mobile users can browse immediately)
  const [searchQuery, setSearchQuery] = useState(
    'https://play.google.com/store/apps/details?id=com.google.android.apps.bard'
  );
  const [exploring, setExploring] = useState(false);
  const [exploreError, setExploreError] = useState('');
  const [exploredApp, setExploredApp] = useState<ExploredApp | null>(CATALOG_APPS[0]);
  const [exploreRawMd, setExploreRawMd] = useState('');
  const [exploreSources, setExploreSources] = useState<Array<{ title: string; uri: string }>>([]);

  // Google Web Search & Site Explorer state
  const [googleQuery, setGoogleQuery] = useState('');
  const [googleSearching, setGoogleSearching] = useState(false);
  const [googleError, setGoogleError] = useState('');
  const [googleAnswer, setGoogleAnswer] = useState('');
  const [googleSources, setGoogleSources] = useState<Array<{ title: string; uri: string }>>([]);

  // ASO Listing Optimizer state
  const [asoIdea, setAsoIdea] = useState(
    'Assistente de IA com memória contínua entre chats, linha de raciocínio visível, análise de prints e voz ao vivo.'
  );
  const [asoLoading, setAsoLoading] = useState(false);
  const [asoResult, setAsoResult] = useState<{
    title: string;
    shortDescription: string;
    fullDescription: string;
    whatsNew: string;
  } | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleInstallClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (!ok) setShowInstallGuide(true);
    } else {
      setShowInstallGuide((s) => !s);
    }
  };

  const handlePostReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewText.trim()) return;
    const item: ReviewItem = {
      id: `rev_${Date.now()}`,
      author: 'Você',
      rating: newReviewRating,
      date: new Date().toLocaleDateString('pt-BR'),
      text: newReviewText.trim(),
    };
    const next = [item, ...reviews];
    setReviews(next);
    try {
      localStorage.setItem('chatreals_playstore_reviews_v1', JSON.stringify(next));
    } catch {
      // Ignore
    }
    setNewReviewText('');
  };

  const handleExplore = async (customQuery?: string) => {
    const q = (customQuery ?? searchQuery).trim();
    if (!q || exploring) return;
    if (customQuery) setSearchQuery(customQuery);
    setExploring(true);
    setExploreError('');
    setExploredApp(null);
    setExploreRawMd('');
    setExploreSources([]);

    try {
      const res = await fetch('/api/playstore/explore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q }),
      });
      const data = (await res.json()) as {
        result?: ExploredApp | null;
        rawMarkdown?: string;
        sources?: Array<{ title: string; uri: string }>;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || 'Erro ao pesquisar na Play Store.');
      setExploredApp(data.result ?? null);
      setExploreRawMd(data.rawMarkdown || '');
      setExploreSources(data.sources ?? []);
    } catch (err) {
      setExploreError(
        err instanceof Error ? err.message : 'Falha ao consultar a Play Store.'
      );
    } finally {
      setExploring(false);
    }
  };

  const handleGoogleSearch = async (customQuery?: string) => {
    const q = (customQuery ?? googleQuery).trim();
    if (!q || googleSearching) return;
    if (customQuery) setGoogleQuery(customQuery);
    setGoogleSearching(true);
    setGoogleError('');
    setGoogleAnswer('');
    setGoogleSources([]);

    try {
      const res = await fetch('/api/google/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q }),
      });
      const data = (await res.json()) as {
        answer?: string;
        sources?: Array<{ title: string; uri: string }>;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || 'Erro ao buscar no Google.');
      setGoogleAnswer(data.answer || '');
      setGoogleSources(data.sources ?? []);
    } catch (err) {
      setGoogleError(
        err instanceof Error ? err.message : 'Falha na busca do Google.'
      );
    } finally {
      setGoogleSearching(false);
    }
  };

  const handleOptimizeListing = async () => {
    if (asoLoading) return;
    setAsoLoading(true);
    try {
      const res = await fetch('/api/playstore/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appName: 'ChatReals', idea: asoIdea }),
      });
      const data = (await res.json()) as {
        title: string;
        shortDescription: string;
        fullDescription: string;
        whatsNew: string;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || 'Erro ao gerar ficha.');
      setAsoResult(data);
    } catch (err) {
      onAskReais(
        `Crie uma ficha completa para a Play Store do ChatReals destacando: ${asoIdea}`
      );
    } finally {
      setAsoLoading(false);
    }
  };

  const copyText = async (key: string, val: string, label = 'Copiado!') => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedField(key);
      onNotify?.(label);
      setTimeout(() => setCopiedField((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      onNotify?.('Não foi possível copiar automaticamente. Selecione o link manualmente.');
    }
  };

  const currentAppUrl =
    typeof window !== 'undefined' ? window.location.origin : '';

  return (
    <div className="space-y-6 pb-6">
      {/* Play Store Portal Navigation Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-zinc-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-600/10 dark:bg-emerald-500/15 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
              <path d="M3.61 1.814L13.793 12 3.61 22.186a1.75 1.75 0 0 1-.61-1.34V3.154c0-.517.224-.993.61-1.34Zm11.244 11.245l2.828 2.828-10.74 6.082 7.912-8.91Zm3.896-2.19l2.435 1.38c.77.436.77 1.546 0 1.982l-2.435 1.38-3.058-3.058 3.058-1.684ZM6.942 2.031l10.74 6.082-2.828 2.828-7.912-8.91Z" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight truncate">
              Portal Google & Play Store
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400 truncate">
              ChatReals · Play Store · Busca Google · Publicar
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSubTab('google')}
            className="min-h-[36px] px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 sm:hidden cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
            Google
          </button>
        </div>

        <div className="grid grid-cols-4 sm:inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-zinc-900">
          <button
            type="button"
            onClick={() => setSubTab('listing')}
            className={`min-h-[36px] px-2 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap truncate ${
              subTab === 'listing'
                ? 'bg-white dark:bg-zinc-800 text-pink-600 dark:text-pink-400 shadow-xs'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
            }`}
          >
            ChatReals
          </button>
          <button
            type="button"
            onClick={() => setSubTab('explore')}
            className={`min-h-[36px] px-2 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap truncate ${
              subTab === 'explore'
                ? 'bg-white dark:bg-zinc-800 text-pink-600 dark:text-pink-400 shadow-xs'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
            }`}
          >
            Play Store
          </button>
          <button
            type="button"
            onClick={() => setSubTab('google')}
            className={`min-h-[36px] px-2 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap truncate ${
              subTab === 'google'
                ? 'bg-white dark:bg-zinc-800 text-pink-600 dark:text-pink-400 shadow-xs'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
            }`}
          >
            Google
          </button>
          <button
            type="button"
            onClick={() => setSubTab('publish')}
            className={`min-h-[36px] px-2 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap truncate ${
              subTab === 'publish'
                ? 'bg-white dark:bg-zinc-800 text-pink-600 dark:text-pink-400 shadow-xs'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
            }`}
          >
            Publicar
          </button>
        </div>
      </div>

      {/* TAB 1: Official Play Store App Listing for ChatReals */}
      {subTab === 'listing' && (
        <div className="space-y-6">
          {/* Mobile-First Android Play Store App Header */}
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <img
                src={CHATREALS_AVATAR_URL}
                alt="Ícone do ChatReals na Play Store"
                referrerPolicy="no-referrer"
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-[20px] sm:rounded-[24px] object-cover shadow-md border border-pink-200 dark:border-pink-900 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-950 dark:text-white leading-snug">
                  ChatReals — IA com Memória
                </h1>
                <div className="text-sm font-medium text-emerald-700 dark:text-emerald-400 mt-0.5">
                  ChatReals Labs · Produtividade
                </div>
                <div className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                  Conversa gratuita · Plus · Celular e web
                </div>
              </div>
            </div>

            {/* Clean 3-column Play Store mobile metrics */}
            <div className="grid grid-cols-3 divide-x divide-slate-200 dark:divide-zinc-800 py-2 text-center tabular-nums">
              <div className="px-2">
                <div className="text-sm font-bold text-slate-900 dark:text-white inline-flex items-center gap-1">
                  4,9
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                </div>
                <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                  {reviews.length + 1200} aval.
                </div>
              </div>
              <div className="px-2">
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  100 mil+
                </div>
                <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                  Downloads
                </div>
              </div>
              <div className="px-2">
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  12+
                </div>
                <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                  Classificação
                </div>
              </div>
            </div>

            {/* Mobile-Friendly Action Buttons */}
            <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5">
              {!isInstalled && (
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  Instalar no Celular
                </button>
              )}

              <button
                type="button"
                onClick={onOpenChat}
                className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-full bg-[#FF008A] hover:bg-pink-600 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <MessageSquare className="w-4 h-4" />
                Abrir no Chat
              </button>

              <button
                type="button"
                onClick={() =>
                  onAskReais(
                    'Analise o meu app ChatReals como se fosse uma consultoria de Play Store: o que falta para destacar ainda mais no celular?'
                  )
                }
                className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-full border border-slate-200 dark:border-zinc-700 hover:border-pink-400 text-slate-800 dark:text-zinc-200 text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4 text-pink-600" />
                Pedir dicas à Reais
              </button>
            </div>
          </div>

          {/* Install instructions + direct mobile browser copy link fallback */}
          {showInstallGuide && !isInstalled && (
            <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 text-sm text-slate-800 dark:text-zinc-200 space-y-2.5">
              <div className="font-semibold text-emerald-800 dark:text-emerald-300">
                Como abrir e instalar o ChatReals no seu celular:
              </div>
              {isEmbeddedIframe && (
                <p className="text-xs leading-relaxed text-slate-700 dark:text-zinc-300">
                  Você está dentro de uma pré-visualização embutida, onde o navegador bloqueia a instalação direta. Copie o link abaixo e abra no <strong>Chrome (Android)</strong> ou <strong>Safari (iPhone)</strong>:
                </p>
              )}
              {isIOS ? (
                <p className="text-xs leading-relaxed">
                  No Safari (iPhone/iPad), toque no ícone <strong>Compartilhar</strong> e depois em{' '}
                  <strong>Adicionar à Tela de Início</strong>.
                </p>
              ) : (
                <p className="text-xs leading-relaxed">
                  No Chrome do celular Android, abra o menu (<strong>⋮</strong>) e toque em{' '}
                  <strong>Instalar aplicativo</strong> ou <strong>Adicionar à tela inicial</strong>.
                </p>
              )}
              {currentAppUrl && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        'app_url',
                        currentAppUrl,
                        'Link do ChatReals copiado! Cole no navegador do celular.'
                      )
                    }
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedField === 'app_url' ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedField === 'app_url'
                      ? 'Link copiado!'
                      : 'Copiar link do ChatReals'}
                  </button>
                  <span className="text-[11px] text-slate-500 dark:text-zinc-400 truncate max-w-full">
                    {currentAppUrl}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Screenshots Gallery (Swipeable on mobile celular!) */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Capturas de tela do app
            </h3>
            <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible">
              <div className="min-w-[82%] sm:min-w-0 snap-center rounded-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden bg-slate-50 dark:bg-zinc-900 p-2 flex items-center justify-center">
                <img
                  src={CHATREALS_SCREENSHOT_URL}
                  alt="Tela de conversa do ChatReals com linha de raciocínio"
                  referrerPolicy="no-referrer"
                  className="max-h-72 w-auto rounded-xl object-contain"
                />
              </div>
              <div className="min-w-[82%] sm:min-w-0 snap-center rounded-2xl border border-pink-200/70 dark:border-pink-900/40 bg-pink-50/40 dark:bg-zinc-900 p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="text-sm font-bold text-pink-700 dark:text-pink-300">
                    Por que o ChatReals é diferente?
                  </div>
                  <ul className="space-y-2 text-xs text-slate-700 dark:text-zinc-300 leading-relaxed">
                    <li>• Memória Contínua automática com datas e prints salvos</li>
                    <li>• Botão &ldquo;Mostrar linha de raciocínio&rdquo; transparente</li>
                    <li>• Leitura em voz alta e conversa em tempo real (Reais Ao Vivo)</li>
                    <li>• Modos 🍌 Imagem (análise de prints e arte SVG) e Vídeos</li>
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => setSubTab('publish')}
                  className="text-xs font-semibold text-pink-600 dark:text-pink-400 hover:underline text-left cursor-pointer"
                >
                  Preparar publicação no Google e Play Store →
                </button>
              </div>
            </div>
          </div>

          {/* About This App */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Sobre este app
            </h3>
            <p className="text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
              O <strong>ChatReals</strong> é um assistente conversacional em Português do Brasil pensado para resolver a maior frustração dos chats com IA: o esquecimento entre conversas. Ele registra datas, temas e análises de prints enviados por você, mantendo a conversa fluida, direta e com personalidade configurável.
            </p>
          </div>

          {/* Data Safety */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-zinc-800 space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Segurança dos dados
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
              Suas conversas, memórias e prints ficam armazenados localmente no seu dispositivo (IndexedDB + localStorage), com exportação em JSON e exclusão total a qualquer momento nas configurações.
            </p>
          </div>

          {/* Ratings & Reviews */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Avaliações e resenhas
            </h3>

            <form
              onSubmit={handlePostReview}
              className="p-4 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  Deixe sua avaliação na loja
                </span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewReviewRating(star)}
                      aria-label={`${star} estrelas`}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          star <= newReviewRating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300 dark:text-zinc-600'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newReviewText}
                  onChange={(e) => setNewReviewText(e.target.value)}
                  placeholder="Escreva o que achou do ChatReals..."
                  className="flex-1 min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-pink-500"
                />
                <button
                  type="submit"
                  disabled={!newReviewText.trim()}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-white text-xs font-semibold cursor-pointer"
                >
                  Publicar
                </button>
              </div>
            </form>

            <div className="space-y-3">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-3.5 rounded-2xl border border-slate-200/80 dark:border-zinc-800 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      {rev.author}
                    </span>
                    <span className="text-xs text-slate-400 tabular-nums">{rev.date}</span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= rev.rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300 dark:text-zinc-700'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-slate-700 dark:text-zinc-300 leading-relaxed">
                    {rev.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Play Store Explorer, In-App Mobile Catalog & Link Analyzer */}
      {subTab === 'explore' && (
        <div className="space-y-5">
          <div className="space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Compass className="w-4 h-4 text-emerald-600" />
              Play Store dentro do ChatReals
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Toque em qualquer aplicativo do catálogo abaixo para abrir na hora ou cole qualquer link/ID da Play Store para analisar com a Reais.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleExplore();
            }}
            className="flex flex-col sm:flex-row gap-2"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Link da Play Store, nome ou ID do app..."
                className="w-full min-h-[44px] pl-10 pr-3.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-pink-500"
              />
            </div>
            <button
              type="submit"
              disabled={exploring || !searchQuery.trim()}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
            >
              {exploring ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analisando...
                </>
              ) : (
                'Analisar na Loja'
              )}
            </button>
          </form>

          {/* In-App Play Store Catalog (opens instantly inside mobile preview without iframe block!) */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
              Catálogo rápido (abre direto aqui dentro):
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {CATALOG_APPS.map((app) => {
                const isSelected = exploredApp?.packageId === app.packageId;
                return (
                  <button
                    key={app.packageId}
                    type="button"
                    onClick={() => {
                      setExploredApp(app);
                      setSearchQuery(app.playStoreUrl || app.packageId || '');
                      setExploreError('');
                      setExploreRawMd('');
                    }}
                    className={`p-3 rounded-2xl border text-left transition-colors cursor-pointer space-y-1 ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30'
                        : 'border-slate-200 dark:border-zinc-800 hover:border-pink-400 bg-white dark:bg-zinc-900/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`w-7 h-7 rounded-lg text-xs font-bold inline-flex items-center justify-center shrink-0 ${app.badgeColor}`}
                      >
                        {(app.appName || 'A').charAt(0)}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 tabular-nums">
                        {app.rating}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate pt-0.5">
                      {app.appName}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                      {app.shortTag} · {app.downloads}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {exploreError && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
              {exploreError}
            </div>
          )}

          {exploredApp && (
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="min-w-0">
                  <h4 className="text-lg font-bold text-slate-950 dark:text-white">
                    {exploredApp.appName || 'Aplicativo Play Store'}
                  </h4>
                  <div className="text-xs text-slate-500 dark:text-zinc-400 flex flex-wrap items-center gap-2 mt-0.5">
                    {exploredApp.developer && <span>{exploredApp.developer}</span>}
                    {exploredApp.category && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{exploredApp.category}</span>
                      </>
                    )}
                    {exploredApp.rating && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-slate-800 dark:text-zinc-200">
                          {exploredApp.rating}
                        </span>
                      </>
                    )}
                    {exploredApp.downloads && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{exploredApp.downloads}</span>
                      </>
                    )}
                  </div>
                </div>

                {exploredApp.playStoreUrl && (
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          'explored_url',
                          exploredApp.playStoreUrl!,
                          'Link da Play Store copiado! Cole no navegador ou Play Store do celular.'
                        )
                      }
                      className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 hover:border-emerald-500 text-slate-700 dark:text-zinc-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedField === 'explored_url' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {copiedField === 'explored_url' ? 'Link copiado' : 'Copiar link'}
                    </button>
                    <a
                      href={exploredApp.playStoreUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      Abrir na Play Store
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>

              {exploredApp.summary && (
                <p className="text-sm text-slate-700 dark:text-zinc-300 leading-relaxed">
                  {exploredApp.summary}
                </p>
              )}

              {exploredApp.features && exploredApp.features.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                    Recursos principais
                  </div>
                  <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600 dark:text-zinc-300">
                    {exploredApp.features.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {exploredApp.pros && exploredApp.pros.length > 0 && (
                  <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200/70 dark:border-emerald-900/50 space-y-1">
                    <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                      Pontos positivos
                    </div>
                    <ul className="space-y-1 text-xs text-slate-700 dark:text-zinc-300">
                      {exploredApp.pros.map((p, i) => (
                        <li key={i}>• {p}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {exploredApp.cons && exploredApp.cons.length > 0 && (
                  <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/70 dark:border-amber-900/50 space-y-1">
                    <div className="text-xs font-bold text-amber-800 dark:text-amber-300">
                      Críticas comuns
                    </div>
                    <ul className="space-y-1 text-xs text-slate-700 dark:text-zinc-300">
                      {exploredApp.cons.map((c, i) => (
                        <li key={i}>• {c}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() =>
                    onAskReais(
                      `Compare o app "${exploredApp.appName}" (${exploredApp.packageId || searchQuery}) com o ChatReals e me dê ideias de recursos inspirados nele.`
                    )
                  }
                  className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#FF008A] hover:bg-pink-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Perguntar à Reais sobre este app
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleExplore(
                      exploredApp.playStoreUrl ||
                        exploredApp.packageId ||
                        exploredApp.appName ||
                        searchQuery
                    )
                  }
                  disabled={exploring}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 hover:border-emerald-500 text-xs font-semibold text-slate-700 dark:text-zinc-200 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${exploring ? 'animate-spin' : ''}`} />
                  Atualizar da Play Store
                </button>
              </div>
            </div>
          )}

          {exploreRawMd && (
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-zinc-800">
              <MarkdownRenderer content={exploreRawMd} />
            </div>
          )}

          {exploreSources.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span className="font-semibold">Fontes:</span>
              {exploreSources.slice(0, 4).map((s, idx) => (
                <a
                  key={idx}
                  href={s.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-pink-600 hover:underline truncate max-w-[240px]"
                >
                  {s.title}
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Google Web Search & Site Analyzer inside ChatReals */}
      {subTab === 'google' && (
        <div className="space-y-5">
          <div className="space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-blue-600" />
              Busca no Google e Análise de Sites
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Pesquise qualquer assunto no Google ou cole o endereço de um site para abrir o resumo, fontes e conversar com a Reais.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleGoogleSearch();
            }}
            className="flex flex-col sm:flex-row gap-2"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={googleQuery}
                onChange={(e) => setGoogleQuery(e.target.value)}
                placeholder="Pesquisar no Google ou colar link (https://...)"
                className="w-full min-h-[44px] pl-10 pr-3.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-pink-500"
              />
            </div>
            <button
              type="submit"
              disabled={googleSearching || !googleQuery.trim()}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
            >
              {googleSearching ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Buscando...
                </>
              ) : (
                'Buscar no Google'
              )}
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-zinc-400">Sugestões:</span>
            {[
              { label: 'Notícias de hoje', q: 'Principais notícias de hoje no Brasil' },
              { label: 'Previsão do tempo', q: 'Previsão do tempo hoje no Brasil' },
              { label: 'Google Gemini', q: 'Novidades oficiais do Google Gemini' },
              { label: 'Play Store Brasil', q: 'https://play.google.com/store/apps' },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleGoogleSearch(item.q)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 hover:border-blue-400 text-xs font-medium text-slate-700 dark:text-zinc-300 cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>

          {googleError && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
              {googleError}
            </div>
          )}

          {googleAnswer && (
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 space-y-4">
              <MarkdownRenderer content={googleAnswer} />

              {googleSources.length > 0 && (
                <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-zinc-800">
                  <div className="text-xs font-bold text-slate-700 dark:text-zinc-300">
                    Sites encontrados no Google:
                  </div>
                  <div className="space-y-2">
                    {googleSources.slice(0, 6).map((src, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-slate-100 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/50"
                      >
                        <a
                          href={src.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-w-0 flex-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline truncate"
                        >
                          {src.title || src.uri}
                        </a>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              copyText(
                                `gsrc_${idx}`,
                                src.uri,
                                'Link do site copiado!'
                              )
                            }
                            className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-zinc-700 text-[11px] font-medium text-slate-600 dark:text-zinc-300 cursor-pointer"
                          >
                            {copiedField === `gsrc_${idx}` ? 'Copiado' : 'Copiar'}
                          </button>
                          <a
                            href={src.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Abrir ${src.title || src.uri}`}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() =>
                    onAskReais(
                      `Aprofunde esta pesquisa do Google para mim: "${googleQuery}"`
                    )
                  }
                  className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#FF008A] hover:bg-pink-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Continuar no chat da Reais
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Publish to Google & Play Store (SEO + PWA / TWA + ASO) */}
      {subTab === 'publish' && (
        <div className="space-y-5">
          <div className="p-4 rounded-2xl bg-pink-50/60 dark:bg-pink-950/25 border border-pink-200/80 dark:border-pink-900/50 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Smartphone className="w-4 h-4 text-pink-600" />
              Pronto para o Google Web e Play Store (SEO + PWA + TWA)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 dark:text-zinc-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                SEO Google, OpenGraph, robots.txt e JSON-LD
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                Web App Manifest & Service Worker ativos
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                Ícones PNG 192px, 512px e Maskable
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                Compatível com Google Search Console e PWABuilder
              </div>
            </div>
            <div className="pt-2 flex flex-wrap gap-2">
              <a
                href="https://search.google.com/search-console"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                Google Search Console
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://www.pwabuilder.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-pink-200 dark:border-pink-900 text-xs font-semibold text-pink-700 dark:text-pink-300 inline-flex items-center gap-1.5"
              >
                Gerar .aab no PWABuilder
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://play.google.com/console"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                Google Play Console
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              {currentAppUrl && (
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      'publish_url',
                      currentAppUrl,
                      'URL do ChatReals copiada!'
                    )
                  }
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 text-xs font-semibold text-slate-700 dark:text-zinc-200 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedField === 'publish_url' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copiedField === 'publish_url' ? 'URL copiada!' : 'Copiar URL do site'}
                </button>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Rocket className="w-4 h-4 text-pink-600" />
              Gerador de Ficha da Play Store (com IA Reais)
            </h3>
            <textarea
              rows={3}
              value={asoIdea}
              onChange={(e) => setAsoIdea(e.target.value)}
              placeholder="Descreva o foco do seu app para gerar título, descrição curta e completa..."
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-pink-500"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleOptimizeListing}
                disabled={asoLoading}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#FF008A] hover:bg-pink-600 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                {asoLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                Gerar Ficha Play Store
              </button>
              <button
                type="button"
                onClick={() =>
                  onAskReais(
                    'Me dê o passo a passo exato para indexar este site do ChatReals no Google e publicar na Google Play Store.'
                  )
                }
                className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 hover:border-pink-400 text-xs font-semibold text-slate-700 dark:text-zinc-200 cursor-pointer"
              >
                Passo a passo do Google Play Console no Chat
              </button>
            </div>
          </div>

          {asoResult && (
            <div className="space-y-3 p-4 rounded-2xl border border-slate-200 dark:border-zinc-800">
              {(
                [
                  ['title', 'Título do App (máx. 30 caracteres)', asoResult.title],
                  ['short', 'Descrição Curta (máx. 80 caracteres)', asoResult.shortDescription],
                  ['full', 'Descrição Completa', asoResult.fullDescription],
                  ['whatsNew', 'Novidades da Versão', asoResult.whatsNew],
                ] as const
              ).map(([key, label, value]) => (
                <div key={key} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 dark:text-zinc-300">
                      {label}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText(key, value)}
                      className="text-xs text-pink-600 inline-flex items-center gap-1 cursor-pointer"
                    >
                      {copiedField === key ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {copiedField === key ? 'Copiado' : 'Copiar'}
                    </button>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-950 text-xs text-slate-800 dark:text-zinc-200 whitespace-pre-wrap">
                    {value}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
