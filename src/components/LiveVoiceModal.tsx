import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, PhoneOff, X } from 'lucide-react';
import type { PersonalityId, VoiceName } from '../types/chat';
import { CHATREALS_AVATAR_URL } from './ChatRealsIcons';

interface LiveVoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  voiceName: VoiceName;
  personality: PersonalityId;
  memoryContext: string;
  onSaveTranscript: (userText: string, assistantText: string) => void;
}

function pcmFloatTo16BitBase64(float32: Float32Array): string {
  const buffer = new ArrayBuffer(float32.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < float32.length; i++) {
    const s = Math.max(-1, Math.min(1, float32[i]));
    view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64PcmToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const view = new DataView(bytes.buffer);
  const float32 = new Float32Array(bytes.byteLength / 2);
  for (let i = 0; i < float32.length; i++) {
    float32[i] = view.getInt16(i * 2, true) / 0x8000;
  }
  return float32;
}

export function LiveVoiceModal({
  isOpen,
  onClose,
  voiceName,
  personality,
  memoryContext,
  onSaveTranscript,
}: LiveVoiceModalProps) {
  const [status, setStatus] = useState<'connecting' | 'live' | 'error'>('connecting');
  const [errorMsg, setErrorMsg] = useState('');
  const [muted, setMuted] = useState(false);
  const [userTranscript, setUserTranscript] = useState('');
  const [assistantTranscript, setAssistantTranscript] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const mutedRef = useRef(false);
  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const userAccRef = useRef('');
  const assistantAccRef = useRef('');

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    userAccRef.current = '';
    assistantAccRef.current = '';
    setUserTranscript('');
    setAssistantTranscript('');
    setStatus('connecting');
    setErrorMsg('');

    const startSession = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;

        const inputCtx = new AudioContext({ sampleRate: 16000 });
        const outputCtx = new AudioContext({ sampleRate: 24000 });
        inputCtxRef.current = inputCtx;
        outputCtxRef.current = outputCtx;
        nextStartTimeRef.current = outputCtx.currentTime;

        const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${proto}//${location.host}/ws/live?voice=${encodeURIComponent(
          voiceName
        )}&personality=${encodeURIComponent(personality)}`;
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          if (memoryContext.trim()) {
            ws.send(JSON.stringify({ type: 'context', text: memoryContext }));
          }
        };

        ws.onmessage = (event) => {
          const msg = JSON.parse(event.data) as {
            type: string;
            data?: string;
            text?: string;
            message?: string;
          };

          if (msg.type === 'ready') {
            setStatus('live');
            const source = inputCtx.createMediaStreamSource(stream);
            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
            source.connect(processor);
            processor.connect(inputCtx.destination);
            processor.onaudioprocess = (e) => {
              if (mutedRef.current || ws.readyState !== WebSocket.OPEN) return;
              const pcmBase64 = pcmFloatTo16BitBase64(e.inputBuffer.getChannelData(0));
              ws.send(JSON.stringify({ audio: pcmBase64 }));
            };
          } else if (msg.type === 'audio' && msg.data) {
            setIsSpeaking(true);
            const float32 = base64PcmToFloat32(msg.data);
            const audioBuf = outputCtx.createBuffer(1, float32.length, 24000);
            audioBuf.getChannelData(0).set(float32);

            const src = outputCtx.createBufferSource();
            src.buffer = audioBuf;
            src.connect(outputCtx.destination);

            const startAt = Math.max(outputCtx.currentTime, nextStartTimeRef.current);
            src.start(startAt);
            nextStartTimeRef.current = startAt + audioBuf.duration;
            activeSourcesRef.current.push(src);
            src.onended = () => {
              activeSourcesRef.current = activeSourcesRef.current.filter((s) => s !== src);
              if (activeSourcesRef.current.length === 0) {
                setIsSpeaking(false);
              }
            };
          } else if (msg.type === 'interrupted') {
            activeSourcesRef.current.forEach((s) => {
              try {
                s.stop();
              } catch {
                // Ignore
              }
            });
            activeSourcesRef.current = [];
            nextStartTimeRef.current = outputCtx.currentTime;
            setIsSpeaking(false);
          } else if (msg.type === 'inputTranscript' && msg.text) {
            userAccRef.current += msg.text;
            setUserTranscript(userAccRef.current);
          } else if (msg.type === 'outputTranscript' && msg.text) {
            assistantAccRef.current += msg.text;
            setAssistantTranscript(assistantAccRef.current);
          } else if (msg.type === 'error') {
            setStatus('error');
            setErrorMsg(msg.message || 'Falha na conexão ao vivo.');
          }
        };

        ws.onerror = () => {
          if (!cancelled) {
            setStatus('error');
            setErrorMsg('Não foi possível conectar ao canal de voz ao vivo.');
          }
        };
      } catch (err) {
        if (!cancelled) {
          setStatus('error');
          setErrorMsg(
            err instanceof Error
              ? err.message
              : 'Permita o acesso ao microfone para usar o Reais Ao Vivo.'
          );
        }
      }
    };

    startSession();

    return () => {
      cancelled = true;
      try {
        wsRef.current?.close();
      } catch {
        // Ignore
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
      try {
        inputCtxRef.current?.close();
        outputCtxRef.current?.close();
      } catch {
        // Ignore
      }
      activeSourcesRef.current = [];
    };
  }, [isOpen, voiceName, personality, memoryContext]);

  if (!isOpen) return null;

  const handleEnd = () => {
    if (userAccRef.current.trim() || assistantAccRef.current.trim()) {
      onSaveTranscript(userAccRef.current.trim(), assistantAccRef.current.trim());
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-zinc-950/95 text-white flex flex-col justify-between p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold tracking-tight">Reais Ao Vivo</h2>
          <p className="text-xs text-pink-300">
            {status === 'connecting'
              ? 'Conectando canal de voz...'
              : status === 'live'
              ? isSpeaking
                ? 'Reais está falando...'
                : muted
                ? 'Microfone silenciado'
                : 'Ouvindo você em tempo real'
              : 'Conexão encerrada'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleEnd}
          aria-label="Fechar modo ao vivo"
          className="min-w-[44px] min-h-[44px] rounded-full bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Central Avatar & Audio Presence */}
      <div className="flex flex-col items-center justify-center gap-6 my-auto">
        <div className="relative">
          <div
            className={`absolute -inset-4 rounded-full bg-pink-600/30 blur-xl transition-transform duration-300 ${
              isSpeaking ? 'scale-125 opacity-100' : 'scale-100 opacity-50'
            }`}
          />
          <img
            src={CHATREALS_AVATAR_URL}
            alt="ChatReals Ao Vivo"
            referrerPolicy="no-referrer"
            className={`relative w-36 h-36 rounded-full object-cover border-4 ${
              isSpeaking ? 'border-pink-400 scale-105' : 'border-pink-600/70'
            } transition-transform duration-200`}
          />
        </div>

        {status === 'error' ? (
          <div className="max-w-md text-center px-4 py-3 rounded-2xl bg-rose-950/60 border border-rose-700/60 text-sm text-rose-200">
            {errorMsg}
          </div>
        ) : (
          <div className="max-w-md w-full space-y-3 text-center">
            {userTranscript && (
              <p className="text-sm text-zinc-300 bg-zinc-900/80 rounded-2xl px-4 py-2.5">
                &ldquo;{userTranscript}&rdquo;
              </p>
            )}
            {assistantTranscript && (
              <p className="text-sm text-pink-200 bg-pink-950/40 border border-pink-900/50 rounded-2xl px-4 py-2.5">
                {assistantTranscript}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-5 pb-4">
        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? 'Ativar microfone' : 'Silenciar microfone'}
          className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
            muted ? 'bg-zinc-800 text-zinc-300' : 'bg-white text-zinc-950'
          }`}
        >
          {muted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
        </button>

        <button
          type="button"
          onClick={handleEnd}
          aria-label="Encerrar chamada ao vivo"
          className="w-16 h-14 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <PhoneOff className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
