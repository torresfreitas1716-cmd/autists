export type ComposerMode = 'chat' | 'imagem' | 'videos';

export type PersonalityId = 'natural' | 'gaucha' | 'tecnica' | 'criativa';

export type ThinkingDepth = 'LOW' | 'MEDIUM' | 'HIGH';

export type VoiceName = 'Kore' | 'Zephyr' | 'Puck' | 'Charon' | 'Fenrir';

export interface Attachment {
  id: string;
  name: string;
  mimeType: string;
  dataBase64: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  thought?: string;
  timestamp: number;
  dateLabel: string;
  attachments?: Attachment[];
  groundingSources?: GroundingSource[];
  mode?: ComposerMode;
  error?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  dateLabel: string;
  summary?: string;
  messages: ChatMessage[];
}

export interface MemoryItem {
  id: string;
  fact: string;
  dateLabel: string;
  createdAt: number;
  chatId?: string;
  chatTitle?: string;
  hasImage?: boolean;
  pinned?: boolean;
}

export interface AppSettings {
  personality: PersonalityId;
  thinkingDepth: ThinkingDepth;
  voiceName: VoiceName;
  autoMemory: boolean;
  useSearch: boolean;
  theme: 'light' | 'dark';
  userName: string;
}

export type VideoSubscriptionPlan = 'free' | 'plus_5' | 'plus_10';

export interface VideoSubscriptionState {
  plan: VideoSubscriptionPlan;
  activatedAt?: number;
}

