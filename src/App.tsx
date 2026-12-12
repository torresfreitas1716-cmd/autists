import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Brain,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Globe,
  ImagePlus,
  Loader2,
  Menu,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Send,
  Square,
  Volume2,
  X,
  Mic,
  BookmarkPlus,
  Lock,
} from 'lucide-react';
import type {
  AppSettings,
  Attachment,
  ChatMessage,
  ChatSession,
  ComposerMode,
  GroundingSource,
  MemoryItem,
  VideoSubscriptionPlan,
  VideoSubscriptionState,
} from './types/chat';
import {
  clearAllWorkspaceData,
  DEFAULT_SETTINGS,
  formatDatePtBr,
  loadInitialWorkspace,
  loadSettings,
  loadVideoSubscription,
  saveChats,
  saveMemories,
  saveSettings,
  saveVideoSubscription,
} from './lib/storage';
import {
  CHATREALS_AVATAR_URL,
  LiveWaveformIcon,
  NeonHeartIcon,
  RainbowProfileAvatar,
} from './components/ChatRealsIcons';
import { MarkdownRenderer } from './components/MarkdownRenderer';
import { Sidebar } from './components/Sidebar';
import { SettingsModal } from './components/SettingsModal';
import { MemoryVaultModal } from './components/MemoryVaultModal';
import { LiveVoiceModal } from './components/LiveVoiceModal';
import { PlayStorePortal } from './components/PlayStorePortal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { VideoPlusModal } from './components/VideoPlusModal';

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

async function fileToAttachment(file: File): Promise<Attachment> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve({
        id: makeId('att'),
        name: file.name,
        mimeType: file.type || 'image/png',
        dataBase64: base64,
      });
    };
    reader.onerror = () => reject(new Error('Falha ao ler arquivo.'));
    reader.readAsDataURL(file);
  });
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      resolve(result.includes(',') ? result.split(',')[1] : result);
    };
    reader.onerror = () => reject(new Error('Falha ao converter áudio.'));
    reader.readAsDataURL(blob);
  });
}

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [workspaceLoaded, setWorkspaceLoaded] = useState(false);

  const [inputText, setInputText] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [composerMode, setComposerMode] = useState<ComposerMode>('chat');

  const [isStreaming, setIsStreaming] = useState(false);
  const [expandedThoughts, setExpandedThoughts] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedMemMsgIds, setSavedMemMsgIds] = useState<Record<string, boolean>>({});

  // Audio TTS & Recording state
  const [ttsLoadingId, setTtsLoadingId] = useState<string | null>(null);
  const [ttsPlayingId, setTtsPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Modals & Popovers
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [memoriesOpen, setMemoriesOpen] = useState(false);
  const [liveOpen, setLiveOpen] = useState(false);
  const [plusMenuOpen, setPlusMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<'chat' | 'playstore'>('playstore');
  const [videoSub, setVideoSub] = useState<VideoSubscriptionState>(() =>
    loadVideoSubscription()
  );
  const [videoPlusOpen, setVideoPlusOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Sync Tailwind dark class
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Initial load of chats & memories from IndexedDB/localStorage
  useEffect(() => {
    loadInitialWorkspace().then(({ chats: loadedChats, memories: loadedMems }) => {
      setChats(loadedChats);
      setMemories(loadedMems);
      setWorkspaceLoaded(true);
    });
  }, []);

  // Persist changes
  useEffect(() => {
    if (workspaceLoaded) {
      saveChats(chats);
    }
  }, [chats, workspaceLoaded]);

  useEffect(() => {
    if (workspaceLoaded) {
      saveMemories(memories);
    }
  }, [memories, workspaceLoaded]);

  const activeChat = useMemo(
    () => chats.find((c) => c.id === activeChatId) ?? null,
    [chats, activeChatId]
  );

  // Auto-scroll when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages.length, isStreaming]);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [inputText]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  };

  const isVideoPlusActive = videoSub.plan !== 'free';

  const handleActivateVideoPlan = (plan: VideoSubscriptionPlan) => {
    const next: VideoSubscriptionState = {
      plan,
      activatedAt: plan === 'free' ? undefined : Date.now(),
    };
    setVideoSub(next);
    saveVideoSubscription(next);
    setVideoPlusOpen(false);
    if (plan === 'free') {
      if (composerMode === 'videos') setComposerMode('chat');
      showToast('Plus cancelado. Conversa continua gratuita.');
    } else {
      setComposerMode('videos');
      showToast('ChatReals Plus ativado! Modo Vídeos liberado.');
    }
  };

  const handleSelectVideoMode = () => {
    if (!isVideoPlusActive) {
      setVideoPlusOpen(true);
      return;
    }
    setComposerMode((m) => (m === 'videos' ? 'chat' : 'videos'));
  };

  const stopTts = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setTtsPlayingId(null);
    setTtsLoadingId(null);
  };

  const handlePlayTts = async (msg: ChatMessage) => {
    if (ttsPlayingId === msg.id) {
      stopTts();
      return;
    }
    stopTts();
    setTtsLoadingId(msg.id);

    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: msg.text,
          voiceName: settings.voiceName,
        }),
      });
      const data = (await res.json()) as {
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };
      if (!res.ok || !data.audioBase64) {
        throw new Error(data.error || 'Falha ao gerar voz.');
      }

      const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
      audioRef.current = audio;
      setTtsLoadingId(null);
      setTtsPlayingId(msg.id);
      audio.onended = () => {
        setTtsPlayingId(null);
        audioRef.current = null;
      };
      audio.onerror = () => {
        setTtsPlayingId(null);
        audioRef.current = null;
      };
      await audio.play();
    } catch (err) {
      setTtsLoadingId(null);
      setTtsPlayingId(null);
      showToast(err instanceof Error ? err.message : 'Erro ao reproduzir voz.');
    }
  };

  const handleToggleMic = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : 'audio/mp4';
      const recorder = new MediaRecorder(stream, { mimeType });
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        if (blob.size < 200) return;
        setIsTranscribing(true);
        try {
          const audioBase64 = await blobToBase64(blob);
          const res = await fetch('/api/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ audioBase64, mimeType }),
          });
          const data = (await res.json()) as { text?: string; error?: string };
          if (!res.ok) throw new Error(data.error || 'Erro na transcrição.');
          if (data.text) {
            setInputText((prev) => (prev ? `${prev} ${data.text}` : data.text!));
            textareaRef.current?.focus();
          }
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Erro ao transcrever áudio.');
        } finally {
          setIsTranscribing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      showToast('Permita acesso ao microfone para ditar mensagens.');
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    try {
      const converted = await Promise.all(files.slice(0, 4).map(fileToAttachment));
      setAttachments((prev) => [...prev, ...converted].slice(0, 4));
    } catch {
      showToast('Não foi possível anexar a imagem.');
    } finally {
      e.target.value = '';
    }
  };

  const handlePaste = async (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = Array.from(e.clipboardData?.items ?? []);
    const imageItems = items.filter((item) => item.type.startsWith('image/'));
    if (imageItems.length === 0) return;
    e.preventDefault();
    const files = imageItems
      .map((item) => item.getAsFile())
      .filter((f): f is File => f !== null);
    if (files.length > 0) {
      const converted = await Promise.all(files.slice(0, 4).map(fileToAttachment));
      setAttachments((prev) => [...prev, ...converted].slice(0, 4));
      showToast('Print colado pronto para envio!');
    }
  };

  const runMemoryExtraction = async (
    chatId: string,
    userText: string,
    assistantText: string,
    hasAttachments: boolean,
    dateLabel: string
  ) => {
    if (!settings.autoMemory) return;
    try {
      const res = await fetch('/api/memories/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userText,
          assistantText,
          hasAttachments,
          dateLabel,
          existingFacts: memories.map((m) => m.fact),
        }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        chatTitle?: string;
        summary?: string;
        facts?: string[];
      };

      if (data.chatTitle || data.summary) {
        setChats((prev) =>
          prev.map((c) => {
            if (c.id !== chatId) return c;
            const shouldRename = c.title === 'Nova conversa' || c.messages.length <= 2;
            return {
              ...c,
              title: shouldRename && data.chatTitle ? data.chatTitle : c.title,
              summary: data.summary || c.summary,
            };
          })
        );
      }

      if (Array.isArray(data.facts) && data.facts.length > 0) {
        const now = Date.now();
        const newMems: MemoryItem[] = data.facts
          .filter((f) => f && f.trim().length > 4)
          .map((fact) => ({
            id: makeId('mem'),
            fact: fact.trim(),
            dateLabel,
            createdAt: now,
            chatId,
            chatTitle: data.chatTitle || 'Conversa',
            hasImage: hasAttachments,
          }));
        if (newMems.length > 0) {
          setMemories((prev) => [...newMems, ...prev]);
        }
      }
    } catch {
      // Non-critical background extraction
    }
  };

  const sendMessage = async (
    overrideText?: string,
    overrideHistory?: ChatMessage[],
    targetChatId?: string | null
  ) => {
    const textToSend = (overrideText ?? inputText).trim();
    const attsToSend = overrideText ? [] : attachments;
    if ((!textToSend && attsToSend.length === 0) || isStreaming) return;

    if (composerMode === 'videos' && !isVideoPlusActive) {
      setVideoPlusOpen(true);
      return;
    }

    const now = Date.now();
    const dateLabel = formatDatePtBr(now);
    const activeMode = composerMode;

    let currentChatId = targetChatId ?? activeChatId;
    let baseMessages: ChatMessage[] = [];

    if (!currentChatId) {
      currentChatId = makeId('chat');
      const newChat: ChatSession = {
        id: currentChatId,
        title: textToSend ? textToSend.slice(0, 42) : 'Print enviado',
        createdAt: now,
        updatedAt: now,
        dateLabel,
        messages: [],
      };
      setChats((prev) => [newChat, ...prev]);
      setActiveChatId(currentChatId);
    } else {
      const existing = chats.find((c) => c.id === currentChatId);
      baseMessages = overrideHistory ?? existing?.messages ?? [];
    }

    if (window.innerWidth < 1024 && activeView === 'playstore') {
      setActiveView('chat');
    }

    const userMsg: ChatMessage = {
      id: makeId('msg'),
      role: 'user',
      text: textToSend || (attsToSend.length > 0 ? 'Analise este print/imagem.' : ''),
      timestamp: now,
      dateLabel,
      attachments: attsToSend.length > 0 ? attsToSend : undefined,
      mode: activeMode,
    };

    const assistantMsgId = makeId('msg');
    const placeholderAssistant: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      text: '',
      thought: '',
      timestamp: now + 1,
      dateLabel,
      mode: activeMode,
    };

    const nextMessages = [...baseMessages, userMsg, placeholderAssistant];
    const finalChatId = currentChatId;

    setChats((prev) =>
      prev.map((c) =>
        c.id === finalChatId
          ? { ...c, updatedAt: now, messages: nextMessages }
          : c
      )
    );

    if (!overrideText) {
      setInputText('');
      setAttachments([]);
    }
    setPlusMenuOpen(false);
    setMoreMenuOpen(false);
    setIsStreaming(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    let accText = '';
    let accThought = '';
    let accSources: GroundingSource[] = [];

    try {
      const pastChatSummaries = chats
        .filter((c) => c.id !== finalChatId && (c.summary || c.messages.length > 0))
        .slice(0, 12)
        .map((c) => ({
          title: c.title,
          dateLabel: c.dateLabel,
          summary:
            c.summary ||
            c.messages
              .slice(0, 2)
              .map((m) => m.text.slice(0, 120))
              .join(' / '),
        }));

      const apiMessages = [...baseMessages, userMsg].map((m) => ({
        role: m.role,
        text: m.text,
        timestamp: m.dateLabel,
        attachments: m.attachments?.map((a) => ({
          name: a.name,
          mimeType: a.mimeType,
          dataBase64: a.dataBase64,
        })),
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          messages: apiMessages,
          memories: memories.map((m) => ({
            id: m.id,
            fact: m.fact,
            dateLabel: m.dateLabel,
            chatTitle: m.chatTitle,
            hasImage: m.hasImage,
          })),
          pastChatSummaries,
          mode: activeMode,
          useSearch: settings.useSearch,
          personality: settings.personality,
          thinkingDepth: settings.thinkingDepth,
          clientDateLabel: dateLabel,
        }),
      });

      if (!res.ok || !res.body) {
        throw new Error('Não foi possível conectar ao servidor do ChatReals.');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data:')) continue;
          const jsonStr = trimmed.slice(5).trim();
          if (!jsonStr) continue;

          try {
            const evt = JSON.parse(jsonStr) as {
              type: 'thought' | 'text' | 'grounding' | 'error' | 'done';
              text?: string;
              message?: string;
              sources?: GroundingSource[];
            };

            if (evt.type === 'thought' && evt.text) {
              accThought += evt.text;
            } else if (evt.type === 'text' && evt.text) {
              accText += evt.text;
            } else if (evt.type === 'grounding' && evt.sources) {
              accSources = evt.sources;
            } else if (evt.type === 'error') {
              throw new Error(evt.message || 'Erro ao gerar resposta.');
            }

            setChats((prev) =>
              prev.map((c) =>
                c.id === finalChatId
                  ? {
                      ...c,
                      messages: c.messages.map((m) =>
                        m.id === assistantMsgId
                          ? {
                              ...m,
                              text: accText,
                              thought: accThought,
                              groundingSources: accSources.length > 0 ? accSources : undefined,
                            }
                          : m
                      ),
                    }
                  : c
              )
            );
          } catch (parseErr) {
            if (parseErr instanceof Error && parseErr.message !== 'Unexpected end of JSON input') {
              throw parseErr;
            }
          }
        }
      }

      if (accText.trim()) {
        runMemoryExtraction(
          finalChatId,
          userMsg.text,
          accText,
          Boolean(userMsg.attachments?.length),
          dateLabel
        );
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        if (!accText) accText = 'Geração interrompida.';
      } else {
        const errMsg =
          err instanceof Error ? err.message : 'Erro inesperado ao responder.';
        accText = accText ? `${accText}\n\n${errMsg}` : errMsg;
        setChats((prev) =>
          prev.map((c) =>
            c.id === finalChatId
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === assistantMsgId
                      ? { ...m, text: accText, error: true }
                      : m
                  ),
                }
              : c
          )
        );
      }
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  const handleStopStreaming = () => {
    abortControllerRef.current?.abort();
  };

  const handleRegenerate = () => {
    if (!activeChat || isStreaming) return;
    const msgs = activeChat.messages;
    const lastUserIdx = [...msgs].reverse().findIndex((m) => m.role === 'user');
    if (lastUserIdx === -1) return;
    const realIdx = msgs.length - 1 - lastUserIdx;
    const userMsg = msgs[realIdx];
    const priorHistory = msgs.slice(0, realIdx);
    sendMessage(userMsg.text, priorHistory, activeChat.id);
  };

  const handleSaveManualMemoryFromMsg = (msg: ChatMessage) => {
    const snippet = msg.text.slice(0, 260).replace(/\s+/g, ' ').trim();
    if (!snippet) return;
    const item: MemoryItem = {
      id: makeId('mem'),
      fact: snippet,
      dateLabel: msg.dateLabel,
      createdAt: Date.now(),
      chatId: activeChat?.id,
      chatTitle: activeChat?.title,
      pinned: true,
    };
    setMemories((prev) => [item, ...prev]);
    setSavedMemMsgIds((prev) => ({ ...prev, [msg.id]: true }));
    showToast('Salvo na Memória Permanente!');
  };

  const handleSaveLiveTranscript = (userText: string, assistantText: string) => {
    const now = Date.now();
    const dateLabel = formatDatePtBr(now);
    const chatId = activeChatId || makeId('chat');
    const newMsgs: ChatMessage[] = [];
    if (userText) {
      newMsgs.push({
        id: makeId('msg'),
        role: 'user',
        text: userText,
        timestamp: now,
        dateLabel,
      });
    }
    if (assistantText) {
      newMsgs.push({
        id: makeId('msg'),
        role: 'assistant',
        text: assistantText,
        timestamp: now + 1,
        dateLabel,
      });
    }
    if (newMsgs.length === 0) return;

    if (!activeChatId) {
      const newChat: ChatSession = {
        id: chatId,
        title: 'Conversa Ao Vivo',
        createdAt: now,
        updatedAt: now,
        dateLabel,
        messages: newMsgs,
      };
      setChats((prev) => [newChat, ...prev]);
      setActiveChatId(chatId);
    } else {
      setChats((prev) =>
        prev.map((c) =>
          c.id === chatId
            ? { ...c, updatedAt: now, messages: [...c.messages, ...newMsgs] }
            : c
        )
      );
    }
    if (userText && assistantText) {
      runMemoryExtraction(chatId, userText, assistantText, false, dateLabel);
    }
  };

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: 'ChatReals',
      settings,
      memories,
      chats,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chatreals-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup exportado!');
  };

  const handleClearAll = async () => {
    await clearAllWorkspaceData();
    setChats([]);
    setMemories([]);
    setActiveChatId(null);
    setSettings(DEFAULT_SETTINGS);
    saveSettings(DEFAULT_SETTINGS);
    setSettingsOpen(false);
    showToast('Dados locais limpos.');
  };

  const liveMemoryContext = useMemo(
    () =>
      memories
        .slice(0, 15)
        .map((m) => `[${m.dateLabel}] ${m.fact}`)
        .join('\n'),
    [memories]
  );

  const hasDraft = inputText.trim().length > 0 || attachments.length > 0;

  return (
    <div className="h-[100dvh] w-full flex bg-white dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 overflow-hidden">
      {/* Sidebar (Collapsible on Desktop, Drawer on Mobile) */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        chats={chats}
        activeChatId={activeChatId}
        memoryCount={memories.length}
        onSelectChat={(id) => {
          setActiveChatId(id);
          setActiveView('chat');
        }}
        onNewChat={() => {
          setActiveChatId(null);
          setComposerMode('chat');
          setActiveView('chat');
        }}
        onDeleteChat={(id) => {
          setChats((prev) => prev.filter((c) => c.id !== id));
          if (activeChatId === id) setActiveChatId(null);
        }}
        onOpenMemories={() => setMemoriesOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenPlayStore={() => setActiveView('playstore')}
        onOpenVideoPlus={() => setVideoPlusOpen(true)}
        isVideoPlusActive={isVideoPlusActive}
        activeView={activeView}
      />

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative">
        {/* Top App Bar */}
        <header className="h-14 shrink-0 px-2.5 sm:px-6 flex items-center justify-between gap-1.5 sm:gap-3 border-b border-slate-100 dark:border-zinc-900 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-sm z-30">
          <button
            type="button"
            onClick={() => setSidebarOpen((s) => !s)}
            aria-label="Abrir menu e histórico"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-slate-800 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer shrink-0"
          >
            <Menu className="w-6 h-6" />
          </button>

          {/* View Switcher: ChatReals <-> Play Store & Google */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-zinc-900 min-w-0">
            <button
              type="button"
              onClick={() => setActiveView('chat')}
              className={`min-h-[34px] px-2.5 sm:px-3.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeView === 'chat'
                  ? 'bg-white dark:bg-zinc-800 text-pink-600 dark:text-pink-400 shadow-xs'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
              }`}
            >
              ChatReals
            </button>
            <button
              type="button"
              onClick={() => setActiveView('playstore')}
              className={`min-h-[34px] px-2.5 sm:px-3.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeView === 'playstore'
                  ? 'bg-white dark:bg-zinc-800 text-emerald-700 dark:text-emerald-400 shadow-xs'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
              }`}
            >
              Google & Loja
            </button>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <PWAInstallButton variant="header" onNotify={showToast} />
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Configurações"
              title="Configurações"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full cursor-pointer shrink-0"
            >
              <RainbowProfileAvatar userName={settings.userName} sizeClass="w-9 h-9" />
            </button>
          </div>
        </header>

        <OfflineIndicator />

        {/* Scrollable Viewport (Play Store + Same Chat side-by-side on Desktop, switched on Mobile) */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-5">
          <div
            className={
              activeView === 'playstore'
                ? 'max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start'
                : 'max-w-3xl mx-auto'
            }
          >
            {activeView === 'playstore' && (
              <section className="lg:col-span-7 min-w-0">
                <PlayStorePortal
                  onOpenChat={() => setActiveView('chat')}
                  onNotify={showToast}
                  onAskReais={(prompt) => {
                    if (window.innerWidth < 1024) {
                      setActiveView('chat');
                    }
                    sendMessage(prompt);
                  }}
                />
              </section>
            )}

            <section
              className={
                activeView === 'playstore'
                  ? 'hidden lg:block lg:col-span-5 lg:border-l lg:border-slate-200/80 dark:lg:border-zinc-800 lg:pl-6 min-w-0'
                  : 'min-w-0'
              }
            >
            {!activeChat ? (
              /* Welcome State */
              <div className="py-6 sm:py-12 flex flex-col items-center text-center space-y-6">
                <div className="relative">
                  <img
                    src={CHATREALS_AVATAR_URL}
                    alt="ChatReals"
                    referrerPolicy="no-referrer"
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover shadow-lg shadow-pink-500/15 border-2 border-pink-200 dark:border-pink-900"
                  />
                </div>

                <div className="space-y-2 max-w-lg">
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white [text-wrap:balance]">
                    E aí{settings.userName && settings.userName !== 'Você' ? `, ${settings.userName}` : ''}! Eu sou a Reais.
                  </h1>
                  <p className="text-sm sm:text-[15px] text-slate-600 dark:text-zinc-400 leading-relaxed">
                    Sua IA com <strong className="text-pink-600 dark:text-pink-400 font-semibold">Memória Contínua</strong>, linha de raciocínio transparente, leitura em voz alta e análise de prints com datas salvas.
                  </p>
                </div>

                {/* Memory status summary */}
                <button
                  type="button"
                  onClick={() => setMemoriesOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-pink-50/80 dark:bg-pink-950/30 border border-pink-200/80 dark:border-pink-900/50 text-xs font-medium text-pink-800 dark:text-pink-200 hover:border-pink-400 transition-colors cursor-pointer tabular-nums"
                >
                  <Brain className="w-4 h-4 text-pink-600 shrink-0" />
                  {memories.length} {memories.length === 1 ? 'memória ativa' : 'memórias ativas'} · {chats.length} {chats.length === 1 ? 'conversa salva' : 'conversas salvas'}
                </button>

                {/* Quick-Start Cards */}
                <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-left">
                  <button
                    type="button"
                    onClick={() =>
                      sendMessage('O que a gente conversou no sábado dia 13 sobre a bipinula bipilumata?')
                    }
                    className="p-4 rounded-2xl border border-slate-200 dark:border-zinc-800 hover:border-pink-400 dark:hover:border-pink-600 bg-white dark:bg-zinc-900/60 transition-colors cursor-pointer"
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      Testar Memória Contínua
                    </div>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                      Perguntar sobre a conversa de sábado dia 13 e prints salvos
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setComposerMode('imagem');
                      textareaRef.current?.focus();
                    }}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-zinc-800 hover:border-pink-400 dark:hover:border-pink-600 bg-white dark:bg-zinc-900/60 transition-colors cursor-pointer"
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      🍌 Analisar Print ou Criar Arte
                    </div>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                      Cole um print (Ctrl+V) ou peça uma ilustração vetorial
                    </p>
                  </button>

                  {chats.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveChatId(chats[0].id)}
                      className="p-4 rounded-2xl border border-slate-200 dark:border-zinc-800 hover:border-pink-400 dark:hover:border-pink-600 bg-white dark:bg-zinc-900/60 transition-colors cursor-pointer sm:col-span-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          Retomar: {chats[0].title}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-zinc-400 shrink-0 tabular-nums">
                          {chats[0].dateLabel}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 truncate">
                        {chats[0].summary || chats[0].messages[0]?.text}
                      </p>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              /* Active Conversation Feed */
              <div className="space-y-7 pb-4">
                {activeChat.messages.map((msg, idx) => {
                  const isUser = msg.role === 'user';
                  const isLastAssistant =
                    !isUser && idx === activeChat.messages.length - 1;
                  const thoughtExpanded = Boolean(expandedThoughts[msg.id]);

                  if (isUser) {
                    return (
                      <div key={msg.id} className="flex flex-col items-end gap-1.5">
                        <div className="max-w-[88%] sm:max-w-[78%] rounded-[24px] rounded-tr-[6px] bg-[#F3ECF6] dark:bg-pink-950/35 px-5 py-3.5 text-[15.5px] leading-[1.6] text-slate-900 dark:text-zinc-100">
                          {msg.attachments && msg.attachments.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-2.5">
                              {msg.attachments.map((att) => {
                                const src = `data:${att.mimeType};base64,${att.dataBase64}`;
                                return (
                                  <button
                                    key={att.id}
                                    type="button"
                                    onClick={() => setLightboxImage(src)}
                                    className="rounded-xl overflow-hidden border border-pink-200 dark:border-pink-900/60 cursor-zoom-in"
                                  >
                                    <img
                                      src={src}
                                      alt={att.name}
                                      referrerPolicy="no-referrer"
                                      className="max-h-52 max-w-[240px] object-cover"
                                    />
                                  </button>
                                );
                              })}
                            </div>
                          )}
                          <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                        </div>
                        <span className="text-[11px] text-slate-400 dark:text-zinc-500 pr-2 tabular-nums">
                          {msg.dateLabel}
                        </span>
                      </div>
                    );
                  }

                  /* Assistant Turn (Matches screenshot 2 layout!) */
                  return (
                    <div key={msg.id} className="space-y-2.5">
                      {/* Header Row: Neon Heart + "Mostrar linha de raciocínio v" + Pink Speaker */}
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <NeonHeartIcon className="w-7 h-7" />
                          {(msg.thought || (isLastAssistant && isStreaming)) && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedThoughts((prev) => ({
                                  ...prev,
                                  [msg.id]: !prev[msg.id],
                                }))
                              }
                              className="min-h-[36px] inline-flex items-center gap-1.5 text-[15px] font-medium text-slate-900 dark:text-zinc-100 hover:text-pink-600 dark:hover:text-pink-400 transition-colors cursor-pointer"
                            >
                              <span className="truncate">
                                {thoughtExpanded
                                  ? 'Ocultar linha de raciocínio'
                                  : 'Mostrar linha de raciocínio'}
                              </span>
                              {thoughtExpanded ? (
                                <ChevronUp className="w-4 h-4 shrink-0" />
                              ) : (
                                <ChevronDown className="w-4 h-4 shrink-0" />
                              )}
                            </button>
                          )}
                        </div>

                        {msg.text && (
                          <button
                            type="button"
                            onClick={() => handlePlayTts(msg)}
                            aria-label={
                              ttsPlayingId === msg.id
                                ? 'Parar leitura em voz alta'
                                : 'Ouvir resposta em voz alta'
                            }
                            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-[#FF008A] hover:bg-pink-50 dark:hover:bg-pink-950/40 transition-colors cursor-pointer shrink-0"
                          >
                            {ttsLoadingId === msg.id ? (
                              <Loader2 className="w-5 h-5 animate-spin" />
                            ) : ttsPlayingId === msg.id ? (
                              <Square className="w-4 h-4 fill-current" />
                            ) : (
                              <Volume2 className="w-5 h-5" />
                            )}
                          </button>
                        )}
                      </div>

                      {/* Collapsible Reasoning Trace */}
                      {thoughtExpanded && (
                        <div className="ml-10 p-3.5 rounded-2xl bg-pink-50/60 dark:bg-zinc-900 border border-pink-100 dark:border-zinc-800 text-[13px] leading-relaxed text-slate-600 dark:text-zinc-300 whitespace-pre-wrap">
                          {msg.thought || 'Organizando ideias e consultando memória contínua...'}
                        </div>
                      )}

                      {/* Response Body */}
                      <div className="pl-1">
                        {!msg.text && isLastAssistant && isStreaming ? (
                          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-zinc-400 py-2">
                            <Loader2 className="w-4 h-4 animate-spin text-pink-600" />
                            <span>Reais está escrevendo...</span>
                          </div>
                        ) : (
                          <MarkdownRenderer content={msg.text} />
                        )}

                        {/* Grounding Sources */}
                        {msg.groundingSources && msg.groundingSources.length > 0 && (
                          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-zinc-800/80 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-zinc-400">
                            <span className="font-medium text-slate-700 dark:text-zinc-300">
                              Fontes:
                            </span>
                            {msg.groundingSources.slice(0, 4).map((src, sIdx) => (
                              <a
                                key={sIdx}
                                href={src.uri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-pink-600 dark:text-pink-400 hover:underline truncate max-w-[220px]"
                              >
                                {src.title}
                              </a>
                            ))}
                          </div>
                        )}

                        {/* Message Actions */}
                        {msg.text && !(isLastAssistant && isStreaming) && (
                          <div className="mt-2.5 flex items-center gap-1 text-xs text-slate-500 dark:text-zinc-400">
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(msg.text);
                                setCopiedId(msg.id);
                                setTimeout(() => setCopiedId(null), 1600);
                              }}
                              className="min-h-[34px] px-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-900 inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              {copiedId === msg.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                              {copiedId === msg.id ? 'Copiado' : 'Copiar'}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleSaveManualMemoryFromMsg(msg)}
                              className="min-h-[34px] px-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-900 inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              {savedMemMsgIds[msg.id] ? (
                                <Check className="w-3.5 h-3.5 text-pink-600" />
                              ) : (
                                <BookmarkPlus className="w-3.5 h-3.5" />
                              )}
                              {savedMemMsgIds[msg.id] ? 'Lembrado' : 'Lembrar'}
                            </button>

                            {isLastAssistant && (
                              <button
                                type="button"
                                onClick={handleRegenerate}
                                className="min-h-[34px] px-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-900 inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                <RefreshCw className="w-3.5 h-3.5" />
                                Tentar de novo
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            )}
            </section>
          </div>
        </main>

        {/* Bottom Dotted-Pink Composer Bar (Exact signature from Screenshot 2!) */}
        <footer className="shrink-0 px-3 sm:px-6 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-5 pt-2 bg-gradient-to-t from-white via-white to-white/80 dark:from-zinc-950 dark:via-zinc-950 dark:to-zinc-950/80">
          <div className="max-w-3xl mx-auto relative">
            {/* Hidden file input for prints/images */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileSelect}
              className="hidden"
            />

            {/* "+" Popover Menu */}
            {plusMenuOpen && (
              <div className="absolute bottom-full left-2 mb-2.5 w-60 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xl p-1.5 z-40">
                <button
                  type="button"
                  onClick={() => {
                    setPlusMenuOpen(false);
                    fileInputRef.current?.click();
                  }}
                  className="w-full min-h-[42px] px-3 rounded-xl hover:bg-pink-50 dark:hover:bg-zinc-800 flex items-center gap-2.5 text-sm font-medium text-slate-800 dark:text-zinc-100 cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4 text-pink-600" />
                  Anexar print ou foto
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlusMenuOpen(false);
                    setMemoriesOpen(true);
                  }}
                  className="w-full min-h-[42px] px-3 rounded-xl hover:bg-pink-50 dark:hover:bg-zinc-800 flex items-center gap-2.5 text-sm font-medium text-slate-800 dark:text-zinc-100 cursor-pointer"
                >
                  <Brain className="w-4 h-4 text-pink-600" />
                  Ver Memória Permanente
                </button>
              </div>
            )}

            {/* "•••" Tools Popover Menu */}
            {moreMenuOpen && (
              <div className="absolute bottom-full left-36 mb-2.5 w-64 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xl p-2 z-40 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    handleUpdateSettings({ useSearch: !settings.useSearch });
                  }}
                  className="w-full min-h-[40px] px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800 flex items-center justify-between text-sm text-slate-800 dark:text-zinc-100 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <Globe className="w-4 h-4 text-pink-600" />
                    Pesquisa Web
                  </span>
                  <span className="text-xs font-semibold text-pink-600">
                    {settings.useSearch ? 'Ativa' : 'Off'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleUpdateSettings({ autoMemory: !settings.autoMemory });
                  }}
                  className="w-full min-h-[40px] px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800 flex items-center justify-between text-sm text-slate-800 dark:text-zinc-100 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <Brain className="w-4 h-4 text-pink-600" />
                    Memória Contínua
                  </span>
                  <span className="text-xs font-semibold text-pink-600">
                    {settings.autoMemory ? 'Ativa' : 'Off'}
                  </span>
                </button>
              </div>
            )}

            {/* Dotted Pink Composer Container */}
            <div className="chatreals-dotted-composer rounded-[28px] bg-white dark:bg-zinc-900 px-4 pt-3 pb-2.5 shadow-sm">
              {/* Attached prints preview */}
              {attachments.length > 0 && (
                <div className="flex flex-wrap gap-2 pb-2.5">
                  {attachments.map((att) => (
                    <div
                      key={att.id}
                      className="relative w-16 h-16 rounded-xl overflow-hidden border border-pink-200 dark:border-pink-800"
                    >
                      <img
                        src={`data:${att.mimeType};base64,${att.dataBase64}`}
                        alt={att.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setAttachments((prev) => prev.filter((a) => a.id !== att.id))
                        }
                        aria-label="Remover anexo"
                        className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Active mode banner if Imagem or Vídeos selected */}
              {composerMode !== 'chat' && (
                <div className="flex items-center justify-between pb-1.5 text-xs font-medium text-pink-600 dark:text-pink-400">
                  <span>
                    {composerMode === 'imagem'
                      ? '🍌 Modo Imagem: análise de prints e arte vetorial'
                      : 'Modo Vídeos: roteiros, storyboards e resumo de links'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setComposerMode('chat')}
                    className="hover:underline cursor-pointer"
                  >
                    Voltar ao chat
                  </button>
                </div>
              )}

              {/* Prompt Textarea */}
              <textarea
                ref={textareaRef}
                rows={1}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onPaste={handlePaste}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder={
                  isTranscribing
                    ? 'Transcrevendo seu áudio...'
                    : composerMode === 'imagem'
                    ? 'Descreva a arte ou envie um print para a Reais...'
                    : composerMode === 'videos'
                    ? 'Peça um roteiro ou cole o link de um vídeo...'
                    : 'Peça a Reais'
                }
                className="w-full bg-transparent text-[16px] leading-relaxed text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-zinc-400 resize-none focus:outline-none max-h-36"
              />

              {/* Bottom Controls Row */}
              <div className="mt-2 flex items-center justify-between gap-2">
                {/* Left Tool Buttons */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      setPlusMenuOpen((o) => !o);
                    }}
                    aria-label="Anexar imagem ou abrir opções"
                    className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-[#FF008A] hover:bg-pink-50 dark:hover:bg-pink-950/40 transition-colors cursor-pointer shrink-0"
                  >
                    <Plus className="w-6 h-6" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setComposerMode((m) => (m === 'imagem' ? 'chat' : 'imagem'))
                    }
                    className={`min-h-[36px] px-3.5 py-1.5 rounded-full border text-[13.5px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      composerMode === 'imagem'
                        ? 'border-pink-500 bg-pink-50 dark:bg-pink-950/50 text-pink-700 dark:text-pink-200'
                        : 'border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-800 dark:text-zinc-200 hover:border-pink-300'
                    }`}
                  >
                    <span aria-hidden="true">🍌</span>
                    Imagem
                  </button>

                  <button
                    type="button"
                    onClick={handleSelectVideoMode}
                    className={`min-h-[36px] px-3.5 py-1.5 rounded-full border text-[13.5px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      composerMode === 'videos'
                        ? 'border-pink-500 bg-pink-50 dark:bg-pink-950/50 text-pink-700 dark:text-pink-200'
                        : 'border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-800 dark:text-zinc-200 hover:border-pink-300'
                    }`}
                  >
                    {!isVideoPlusActive && (
                      <Lock className="w-3.5 h-3.5 text-pink-600 shrink-0" aria-hidden="true" />
                    )}
                    Vídeos
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPlusMenuOpen(false);
                      setMoreMenuOpen((o) => !o);
                    }}
                    aria-label="Mais ferramentas"
                    className="w-9 h-9 rounded-full border border-slate-200 dark:border-zinc-700 flex items-center justify-center text-[#FF008A] hover:border-pink-300 transition-colors cursor-pointer shrink-0"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </div>

                {/* Right Voice & Send Buttons */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleToggleMic}
                    aria-label={isRecording ? 'Parar gravação' : 'Ditar com microfone'}
                    className={`min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                      isRecording
                        ? 'bg-pink-600 text-white animate-pulse'
                        : 'text-[#FF008A] hover:bg-pink-50 dark:hover:bg-pink-950/40'
                    }`}
                  >
                    {isTranscribing ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Mic className="w-5 h-5" />
                    )}
                  </button>

                  {isStreaming ? (
                    <button
                      type="button"
                      onClick={handleStopStreaming}
                      aria-label="Parar resposta"
                      className="w-10 h-10 rounded-full bg-slate-900 dark:bg-white text-white dark:text-zinc-950 flex items-center justify-center cursor-pointer"
                    >
                      <Square className="w-4 h-4 fill-current" />
                    </button>
                  ) : hasDraft ? (
                    <button
                      type="button"
                      onClick={() => sendMessage()}
                      aria-label="Enviar mensagem"
                      className="w-10 h-10 rounded-full bg-[#FF008A] hover:bg-pink-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setLiveOpen(true)}
                      aria-label="Abrir Reais Ao Vivo por voz"
                      className="w-10 h-10 rounded-full bg-pink-100/80 dark:bg-pink-950/60 hover:bg-pink-200/80 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <LiveWaveformIcon className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>

      {/* Modals */}
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onExportBackup={handleExportBackup}
        onClearAllData={handleClearAll}
        chatCount={chats.length}
        memoryCount={memories.length}
        videoPlan={videoSub.plan}
        onOpenVideoPlus={() => {
          setSettingsOpen(false);
          setVideoPlusOpen(true);
        }}
      />

      <VideoPlusModal
        isOpen={videoPlusOpen}
        onClose={() => setVideoPlusOpen(false)}
        currentPlan={videoSub.plan}
        onActivatePlan={handleActivateVideoPlan}
      />

      <MemoryVaultModal
        isOpen={memoriesOpen}
        onClose={() => setMemoriesOpen(false)}
        memories={memories}
        onAddMemory={(fact) => {
          const now = Date.now();
          setMemories((prev) => [
            {
              id: makeId('mem'),
              fact,
              dateLabel: formatDatePtBr(now),
              createdAt: now,
              pinned: true,
            },
            ...prev,
          ]);
        }}
        onTogglePin={(id) =>
          setMemories((prev) =>
            prev.map((m) => (m.id === id ? { ...m, pinned: !m.pinned } : m))
          )
        }
        onDeleteMemory={(id) =>
          setMemories((prev) => prev.filter((m) => m.id !== id))
        }
      />

      <LiveVoiceModal
        isOpen={liveOpen}
        onClose={() => setLiveOpen(false)}
        voiceName={settings.voiceName}
        personality={settings.personality}
        memoryContext={liveMemoryContext}
        onSaveTranscript={handleSaveLiveTranscript}
      />

      {/* Image Print Lightbox */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 cursor-zoom-out"
          onClick={() => setLightboxImage(null)}
        >
          <img
            src={lightboxImage}
            alt="Print ampliado"
            referrerPolicy="no-referrer"
            className="max-w-full max-h-[90vh] rounded-2xl object-contain"
          />
        </div>
      )}

      {/* Toast */}
      {toastMsg && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-zinc-950 text-xs font-medium shadow-lg">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
