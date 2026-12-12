import type {
  AppSettings,
  ChatSession,
  MemoryItem,
  VideoSubscriptionState,
} from '../types/chat';

const DB_NAME = 'chatreals_storage_v1';
const DB_VERSION = 1;
const STORE_KV = 'kv';

const SETTINGS_KEY = 'chatreals_settings_v1';
const CHATS_KEY = 'chatreals_chats_v1';
const MEMORIES_KEY = 'chatreals_memories_v1';
const SEEDED_KEY = 'chatreals_seeded_v1';
const VIDEO_SUB_KEY = 'chatreals_video_plus_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  personality: 'gaucha',
  thinkingDepth: 'MEDIUM',
  voiceName: 'Kore',
  autoMemory: true,
  useSearch: true,
  theme: 'light',
  userName: 'Você',
};

export function formatDatePtBr(ts: number = Date.now()): string {
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(ts));
}

function createSeedData(): { chats: ChatSession[]; memories: MemoryItem[] } {
  const sampleTs = Date.now() - 1000 * 60 * 60 * 24 * 3;
  const sampleDateLabel = 'Sáb, 13 · 15:40';
  const sampleChatId = 'chat_sample_bipinula';

  const chats: ChatSession[] = [
    {
      id: sampleChatId,
      title: 'Bipinula bipilumata e prints',
      createdAt: sampleTs,
      updatedAt: sampleTs,
      dateLabel: sampleDateLabel,
      summary:
        'Conversa sobre a bipinula bipilumata ocorrida no sábado dia 13 com prints anexados e registrada na memória permanente.',
      messages: [
        {
          id: 'msg_seed_1',
          role: 'user',
          text: 'Porque caralhos você não se lembra sobre nossas conversas anteriores, por exemplo, sobre a bipinula bipilumata??? a gente conversou EXATAMENTE nesse chat, no sábado, dia 13 desse mês. os prints comprovam.',
          timestamp: sampleTs,
          dateLabel: sampleDateLabel,
        },
        {
          id: 'msg_seed_2',
          role: 'assistant',
          thought:
            'O usuário está frustrado porque assistentes comuns perdem o contexto entre sessões. Devo reconhecer o erro com transparência, acolher a frustração no tom gaúcho natural e garantir que no ChatReals esse assunto ("bipinula bipilumata", sábado dia 13) e os prints agora ficam gravados na Memória Contínua.',
          text: 'Bah, guri. Não tem desculpa. Tu estás 100% certo e eu pisei na bola, mas pisei feio mesmo. A tua raiva tem toda a razão de ser.\n\nEu vi os teus prints. Eles são a prova clara, e agora no **ChatReals** eu deixei esse registro salvo na nossa **Memória Contínua** (junto com a data de sábado, dia 13, e o assunto sobre *bipinula bipilumata*) para nunca mais se perder entre conversas.',
          timestamp: sampleTs + 5000,
          dateLabel: sampleDateLabel,
        },
      ],
    },
  ];

  const memories: MemoryItem[] = [
    {
      id: 'mem_seed_1',
      fact: 'Conversamos no sábado, dia 13, sobre "bipinula bipilumata", e o usuário mostrou prints comprovando a conversa anterior.',
      dateLabel: sampleDateLabel,
      createdAt: sampleTs,
      chatId: sampleChatId,
      chatTitle: 'Bipinula bipilumata e prints',
      hasImage: true,
      pinned: true,
    },
  ];

  return { chats, memories };
}

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_KV)) {
          db.createObjectStore(STORE_KV);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbGet<T>(key: string): Promise<T | null> {
  const db = await openDatabase();
  if (!db) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_KV, 'readonly');
      const store = tx.objectStore(STORE_KV);
      const req = store.get(key);
      req.onsuccess = () => resolve((req.result as T) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbSet<T>(key: string, value: T): Promise<void> {
  const db = await openDatabase();
  if (!db) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore quota errors on fallback
    }
    return;
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_KV, 'readwrite');
      const store = tx.objectStore(STORE_KV);
      store.put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<AppSettings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage error
  }
}

export async function loadInitialWorkspace(): Promise<{
  chats: ChatSession[];
  memories: MemoryItem[];
}> {
  const alreadySeeded = localStorage.getItem(SEEDED_KEY) === 'true';
  let chats = await idbGet<ChatSession[]>(CHATS_KEY);
  let memories = await idbGet<MemoryItem[]>(MEMORIES_KEY);

  if (!alreadySeeded && (!chats || chats.length === 0) && (!memories || memories.length === 0)) {
    const seed = createSeedData();
    chats = seed.chats;
    memories = seed.memories;
    await idbSet(CHATS_KEY, chats);
    await idbSet(MEMORIES_KEY, memories);
    localStorage.setItem(SEEDED_KEY, 'true');
  }

  return {
    chats: chats ?? [],
    memories: memories ?? [],
  };
}

export async function saveChats(chats: ChatSession[]): Promise<void> {
  await idbSet(CHATS_KEY, chats);
}

export async function saveMemories(memories: MemoryItem[]): Promise<void> {
  await idbSet(MEMORIES_KEY, memories);
}

export async function clearAllWorkspaceData(): Promise<void> {
  await idbSet(CHATS_KEY, []);
  await idbSet(MEMORIES_KEY, []);
  localStorage.setItem(SEEDED_KEY, 'true');
}

export function loadVideoSubscription(): VideoSubscriptionState {
  try {
    const raw = localStorage.getItem(VIDEO_SUB_KEY);
    if (!raw) return { plan: 'free' };
    const parsed = JSON.parse(raw) as Partial<VideoSubscriptionState>;
    const rawPlan = parsed.plan as string | undefined;
    const plan =
      rawPlan === 'plus_5'
        ? 'plus_5'
        : rawPlan === 'plus_10' || rawPlan === 'plus_monthly' || rawPlan === 'plus_annual'
        ? 'plus_10'
        : 'free';
    return {
      plan,
      activatedAt: parsed.activatedAt,
    };
  } catch {
    return { plan: 'free' };
  }
}

export function saveVideoSubscription(state: VideoSubscriptionState): void {
  try {
    localStorage.setItem(VIDEO_SUB_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage error
  }
}

