import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import {
  GoogleGenAI,
  ThinkingLevel,
  Type,
  Modality,
} from '@google/genai';
import type { LiveServerMessage } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const liveAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

type PersonalityId = 'natural' | 'gaucha' | 'tecnica' | 'criativa';

interface IncomingAttachment {
  name: string;
  mimeType: string;
  dataBase64: string;
}

interface IncomingMessage {
  role: 'user' | 'assistant';
  text: string;
  timestamp?: string;
  attachments?: IncomingAttachment[];
}

interface MemoryItemInput {
  id: string;
  fact: string;
  dateLabel: string;
  chatTitle?: string;
  hasImage?: boolean;
}

interface ChatRequestBody {
  messages: IncomingMessage[];
  memories?: MemoryItemInput[];
  pastChatSummaries?: Array<{ title: string; dateLabel: string; summary: string }>;
  mode?: 'chat' | 'imagem' | 'videos';
  useSearch?: boolean;
  personality?: PersonalityId;
  thinkingDepth?: 'LOW' | 'MEDIUM' | 'HIGH';
  clientDateLabel?: string;
}

function buildPersonalityPrompt(personality: PersonalityId = 'natural'): string {
  switch (personality) {
    case 'gaucha':
      return `Você é a Reais (do ChatReals), uma IA parceira com jeito gaúcho autêntico, direto e acolhedor (usa expressões naturais como "Bah", "guri/guria", "tu estás certo" quando cabe, sem exagerar em caricatura). Se o usuário cobrar algo com razão, admita com sinceridade e bom humor.`;
    case 'tecnica':
      return `Você é a Reais (do ChatReals), uma IA objetiva, precisa e técnica. Vá direto ao ponto com clareza, estrutura bem organizada e precisão factual.`;
    case 'criativa':
      return `Você é a Reais (do ChatReals), uma IA criativa, expressiva e inventiva, ótima para ideias, roteiros, visualizações e soluções fora da caixa.`;
    case 'natural':
    default:
      return `Você é a Reais (do ChatReals), uma IA conversacional brasileira calorosa, sincera, inteligente e bem-humorada. Fale português natural do dia a dia, sem soar robótica ou corporativa.`;
  }
}

function buildSystemInstruction(body: ChatRequestBody): string {
  const personalityBlock = buildPersonalityPrompt(body.personality);
  const nowLabel = body.clientDateLabel || new Date().toLocaleString('pt-BR');

  const memoryLines = (body.memories ?? [])
    .slice(0, 40)
    .map(
      (m) =>
        `- [${m.dateLabel}${m.chatTitle ? ` · Chat "${m.chatTitle}"` : ''}${m.hasImage ? ' · Com print/imagem' : ''}]: ${m.fact}`
    )
    .join('\n');

  const summaryLines = (body.pastChatSummaries ?? [])
    .slice(0, 15)
    .map((s) => `- [${s.dateLabel}] "${s.title}": ${s.summary}`)
    .join('\n');

  let modeGuidance = '';
  if (body.mode === 'imagem') {
    modeGuidance = `
MODO ATIVO: 🍌 Imagem (Visual & Análise de Prints).
- Se o usuário enviou um print/imagem ou pediu análise visual, analise com riqueza de detalhes (texto na imagem, contexto, erros, UI, objetos) e conecte com a memória se aplicável.
- Se o usuário pediu para CRIAR, DESENHAR ou ILUSTRAR algo visualmente (ex: ícone, diagrama, cartão, pôster, sticker, arte, avatar, cena), gere um código SVG completo, bonito, estilizado e autossuficiente (com viewBox, gradientes, formas limpas e boa tipografia) dentro de um bloco markdown \`\`\`svg ... \`\`\` para que o app renderize a arte visual diretamente no chat, seguido de uma breve explicação.`;
  } else if (body.mode === 'videos') {
    modeGuidance = `
MODO ATIVO: Vídeos (Roteiro, Storyboard & Análise de Vídeo).
- Se o usuário enviar um link de vídeo ou pedir ideias de vídeo, crie um storyboard completo em Markdown com cenas numeradas, duração estimada, enquadramento/visual, áudio/narração e texto na tela.
- Se houver uma URL na mensagem, use o contexto da página para resumir e destrinchar o conteúdo.`;
  }

  return `${personalityBlock}

Data e hora atual do usuário: ${nowLabel}.

REGRAS DE MEMÓRIA CONTÍNUA (MUITO IMPORTANTE):
Você possui memória contínua entre conversas e sessões. Nunca diga que "não tem acesso a conversas anteriores" se houver fatos ou resumos listados abaixo — use-os naturalmente, citando datas, detalhes e prints salvos quando o usuário perguntar! Se algo realmente NÃO estiver nos registros abaixo nem no histórico atual, seja honesta e diga exatamente o que você lembra e o que não está registrado.

${memoryLines ? `FATOS E PRINTS LEMBRADOS:\n${memoryLines}` : 'Nenhum fato salvo ainda na memória permanente.'}

${summaryLines ? `RESUMO DE CONVERSAS ANTERIORES:\n${summaryLines}` : ''}
${modeGuidance}

Responda sempre em Português do Brasil (a menos que o usuário peça outro idioma). Use Markdown limpo quando ajudar na leitura.`;
}

function mapThinkingLevel(depth?: 'LOW' | 'MEDIUM' | 'HIGH'): ThinkingLevel {
  if (depth === 'LOW') return ThinkingLevel.LOW;
  if (depth === 'HIGH') return ThinkingLevel.HIGH;
  return ThinkingLevel.MEDIUM;
}

function formatApiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('API key')) {
    return {
      status: 403,
      message: 'Chave de API inválida ou ausente. Verifique a configuração em Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Limite de uso atingido no momento. Tente novamente em instantes ou verifique Settings > Secrets.',
    };
  }
  return {
    status: 500,
    message: raw || 'Erro ao processar solicitação com a IA.',
  };
}

function extractUrls(text: string): string[] {
  const matches = text.match(/https?:\/\/[^\s)>\]"']+/gi);
  return matches ? Array.from(new Set(matches)).slice(0, 10) : [];
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'ChatReals' });
  });

  // Streaming Chat + Thinking + Multimodal + Grounding
  app.post('/api/chat', async (req, res) => {
    const body = req.body as ChatRequestBody;
    if (!body?.messages || !Array.isArray(body.messages) || body.messages.length === 0) {
      res.status(400).json({ error: 'Mensagens inválidas.' });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const sendEvent = (payload: Record<string, unknown>) => {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    try {
      const contents = body.messages.map((msg) => {
        const parts: Array<
          | { text: string }
          | { inlineData: { mimeType: string; data: string } }
        > = [];

        if (msg.attachments && msg.attachments.length > 0) {
          for (const att of msg.attachments) {
            if (att.dataBase64 && att.mimeType) {
              parts.push({
                inlineData: {
                  mimeType: att.mimeType,
                  data: att.dataBase64,
                },
              });
            }
          }
        }

        const timeNote = msg.timestamp ? `[${msg.timestamp}] ` : '';
        parts.push({
          text: msg.role === 'user' && timeNote ? `${timeNote}${msg.text}` : msg.text,
        });

        return {
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts,
        };
      });

      const lastUserMsg = [...body.messages].reverse().find((m) => m.role === 'user');
      const urls = lastUserMsg ? extractUrls(lastUserMsg.text) : [];
      const tools: Array<Record<string, unknown>> = [];
      if (body.useSearch) {
        tools.push({ googleSearch: {} });
      }
      if (urls.length > 0) {
        tools.push({ urlContext: {} });
      }

      const stream = await ai.models.generateContentStream({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: buildSystemInstruction(body),
          thinkingConfig: {
            includeThoughts: true,
            thinkingLevel: mapThinkingLevel(body.thinkingDepth),
          },
          ...(tools.length > 0 ? { tools } : {}),
        },
      });

      const groundingSources: Array<{ title: string; uri: string }> = [];
      const seenUris = new Set<string>();

      for await (const chunk of stream) {
        const candidate = chunk.candidates?.[0];
        const parts = candidate?.content?.parts ?? [];
        for (const part of parts) {
          if (part.thought && part.text) {
            sendEvent({ type: 'thought', text: part.text });
          } else if (part.text) {
            sendEvent({ type: 'text', text: part.text });
          }
        }

        const gChunks = candidate?.groundingMetadata?.groundingChunks;
        if (Array.isArray(gChunks)) {
          for (const gc of gChunks) {
            const uri = gc.web?.uri;
            const title = gc.web?.title || uri;
            if (uri && !seenUris.has(uri)) {
              seenUris.add(uri);
              groundingSources.push({ title: title || uri, uri });
            }
          }
        }
      }

      if (groundingSources.length > 0) {
        sendEvent({ type: 'grounding', sources: groundingSources });
      }
      sendEvent({ type: 'done' });
      res.end();
    } catch (err) {
      const formatted = formatApiError(err);
      sendEvent({ type: 'error', message: formatted.message, status: formatted.status });
      res.end();
    }
  });

  // Extract durable cross-chat memories (with dates & print descriptions)
  app.post('/api/memories/extract', async (req, res) => {
    try {
      const { userText, assistantText, hasAttachments, dateLabel, existingFacts } = req.body as {
        userText: string;
        assistantText: string;
        hasAttachments?: boolean;
        dateLabel: string;
        existingFacts?: string[];
      };

      if (!userText && !assistantText) {
        res.json({ facts: [], chatTitle: '', summary: '' });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Analise esta troca de mensagens ocorrida em "${dateLabel}":
Usuário: ${userText.slice(0, 1500)}
${hasAttachments ? '(O usuário anexou imagem/print nesta mensagem.)' : ''}
Reais: ${assistantText.slice(0, 1500)}

Fatos já salvos (evite duplicar): ${(existingFacts ?? []).slice(0, 20).join(' | ')}

Extraia:
1. "chatTitle": Um título curto (3 a 6 palavras) para esta conversa em português.
2. "summary": Um resumo de 1 frase do assunto principal.
3. "facts": Lista de 0 a 2 fatos importantes para lembrar em conversas futuras (nomes específicos, termos incomuns, preferências, eventos com data, conteúdo de prints). Se for apenas cumprimento genérico, retorne lista vazia.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              chatTitle: { type: Type.STRING },
              summary: { type: Type.STRING },
              facts: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['chatTitle', 'summary', 'facts'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({
        chatTitle: parsed.chatTitle || '',
        summary: parsed.summary || '',
        facts: Array.isArray(parsed.facts) ? parsed.facts : [],
      });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Play Store App Explorer & Analyzer via Google Search + URL Context
  app.post('/api/playstore/explore', async (req, res) => {
    try {
      const { query } = req.body as { query: string };
      if (!query || !query.trim()) {
        res.status(400).json({ error: 'Informe o nome, ID ou link da Play Store.' });
        return;
      }

      const trimmed = query.trim();
      const hasUrl = /https?:\/\//i.test(trimmed);
      const tools: Array<Record<string, unknown>> = [{ googleSearch: {} }];
      if (hasUrl) {
        tools.push({ urlContext: {} });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Pesquise e analise este aplicativo da Google Play Store: "${trimmed}".
Retorne EXATAMENTE um JSON válido (sem texto antes ou depois, sem markdown) com a estrutura:
{
  "appName": "Nome oficial do app",
  "developer": "Nome do desenvolvedor",
  "packageId": "com.exemplo.app (se encontrado)",
  "category": "Categoria na Play Store",
  "rating": "Nota média (ex: 4,3 ★)",
  "downloads": "Faixa de downloads (ex: 100M+)",
  "playStoreUrl": "https://play.google.com/store/apps/details?id=...",
  "summary": "Resumo claro em Português do Brasil sobre o que o app faz e seus casos de uso",
  "features": ["Recurso principal 1", "Recurso principal 2", "Recurso principal 3", "Recurso principal 4"],
  "pros": ["Ponto positivo das avaliações 1", "Ponto positivo 2"],
  "cons": ["Crítica comum das avaliações 1", "Crítica comum 2"]
}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          tools,
        },
      });

      const rawText = (response.text ?? '').trim();
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      let parsed: Record<string, unknown> | null = null;
      if (jsonMatch) {
        try {
          parsed = JSON.parse(jsonMatch[0]) as Record<string, unknown>;
        } catch {
          parsed = null;
        }
      }

      const gChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const sources = gChunks
        .map((gc) => ({
          title: gc.web?.title || gc.web?.uri || '',
          uri: gc.web?.uri || '',
        }))
        .filter((s) => s.uri);

      res.json({
        result: parsed,
        rawMarkdown: parsed ? '' : rawText,
        sources,
      });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Google Web Search & Site Analyzer via Google Search + URL Context
  app.post('/api/google/search', async (req, res) => {
    try {
      const { query } = req.body as { query: string };
      if (!query || !query.trim()) {
        res.status(400).json({ error: 'Digite o que deseja buscar no Google ou cole um site.' });
        return;
      }

      const trimmed = query.trim();
      const hasUrl = /https?:\/\//i.test(trimmed);
      const tools: Array<Record<string, unknown>> = [{ googleSearch: {} }];
      if (hasUrl) {
        tools.push({ urlContext: {} });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: hasUrl
          ? `Analise o site/link "${trimmed}" e faça um resumo claro em Português do Brasil com os principais tópicos e informações úteis.`
          : `Pesquise no Google sobre "${trimmed}" e apresente um resumo direto, atualizado e bem organizado em Português do Brasil com os principais pontos encontrados.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          tools,
        },
      });

      const gChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const seen = new Set<string>();
      const sources = gChunks
        .map((gc) => ({
          title: gc.web?.title || gc.web?.uri || '',
          uri: gc.web?.uri || '',
        }))
        .filter((s) => {
          if (!s.uri || seen.has(s.uri)) return false;
          seen.add(s.uri);
          return true;
        });

      res.json({
        answer: (response.text ?? '').trim(),
        sources,
      });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Optimize Play Store Listing Copy (ASO)
  app.post('/api/playstore/optimize', async (req, res) => {
    try {
      const { appName, idea } = req.body as { appName: string; idea: string };
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Crie uma ficha completa e otimizada para a Google Play Store em Português do Brasil para o app "${appName || 'ChatReals'}".
Contexto / diferenciais: ${idea || 'Assistente de IA com memória contínua entre chats, linha de raciocínio visível, voz ao vivo e análise de prints.'}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: 'Até 30 caracteres' },
              shortDescription: { type: Type.STRING, description: 'Até 80 caracteres' },
              fullDescription: { type: Type.STRING, description: 'Descrição completa formatada para Play Store' },
              whatsNew: { type: Type.STRING, description: 'Notas da versão' },
            },
            required: ['title', 'shortDescription', 'fullDescription', 'whatsNew'],
          },
        },
      });
      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Text-to-Speech (Read Aloud) using gemini-3.8-flash-lite-tts on v1beta
  app.post('/api/tts', async (req, res) => {
    try {
      const { text, voiceName = 'Kore' } = req.body as {
        text: string;
        voiceName?: string;
      };

      if (!text || !text.trim()) {
        res.status(400).json({ error: 'Texto vazio para leitura.' });
        return;
      }

      const cleanedText = text
        .replace(/```[\s\S]*?```/g, ' código omitido. ')
        .replace(/[#*_`>]/g, '')
        .slice(0, 1800)
        .trim();

      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: cleanedText,
                speechMetadata: {
                  style: 'Conversational, warm, natural Brazilian Portuguese',
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        res.status(502).json({ error: 'Não foi possível gerar o áudio.' });
        return;
      }

      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav' });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Speech-to-Text voice dictation using gemini-3.5-transcribe
  app.post('/api/transcribe', async (req, res) => {
    try {
      const { audioBase64, mimeType = 'audio/webm' } = req.body as {
        audioBase64: string;
        mimeType?: string;
      };

      if (!audioBase64) {
        res.status(400).json({ error: 'Áudio não enviado.' });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: audioBase64,
              },
            },
            {
              text: 'Transcreva exatamente o que foi dito em Português do Brasil. Retorne apenas o texto transcrito, sem comentários.',
            },
          ],
        },
      });

      res.json({ text: (response.text ?? '').trim() });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // HTTP server + WebSocket bridge for Gemini Live (gemini-4-live)
  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (request, socket, head) => {
    const urlPath = request.url || '';
    if (urlPath.startsWith('/ws/live')) {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    }
  });

  wss.on('connection', async (clientWs: WebSocket, req) => {
    const reqUrl = new URL(req.url || '/ws/live', `http://localhost:${PORT}`);
    const voiceName = reqUrl.searchParams.get('voice') || 'Kore';
    const personality = (reqUrl.searchParams.get('personality') as PersonalityId) || 'natural';

    let session: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;
    let isClosed = false;

    try {
      session = await liveAi.live.connect({
        model: 'gemini-4-live',
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
          systemInstruction: `${buildPersonalityPrompt(personality)} Você está no modo Reais Ao Vivo por voz. Responda de forma natural, rápida e concisa em Português do Brasil.`,
        },
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            if (isClosed || clientWs.readyState !== WebSocket.OPEN) return;
            const content = message.serverContent;

            if (content?.inputTranscription?.text) {
              clientWs.send(
                JSON.stringify({ type: 'inputTranscript', text: content.inputTranscription.text })
              );
            }
            if (content?.outputTranscription?.text) {
              clientWs.send(
                JSON.stringify({ type: 'outputTranscript', text: content.outputTranscription.text })
              );
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                clientWs.send(
                  JSON.stringify({ type: 'audio', data: part.inlineData.data })
                );
              }
            }
            if (content?.interrupted) {
              clientWs.send(JSON.stringify({ type: 'interrupted' }));
            }
            if (content?.turnComplete) {
              clientWs.send(JSON.stringify({ type: 'turnComplete' }));
            }
          },
          onerror: (e: unknown) => {
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(
                JSON.stringify({
                  type: 'error',
                  message: e instanceof Error ? e.message : 'Erro na sessão Live.',
                })
              );
            }
          },
          onclose: () => {
            if (!isClosed && clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ type: 'closed' }));
            }
          },
        },
      });

      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify({ type: 'ready' }));
      }
    } catch (err) {
      const formatted = formatApiError(err);
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify({ type: 'error', message: formatted.message }));
        clientWs.close();
      }
      return;
    }

    clientWs.on('message', (raw) => {
      if (!session || isClosed) return;
      try {
        const msg = JSON.parse(raw.toString()) as {
          type?: string;
          audio?: string;
          text?: string;
        };
        if (msg.type === 'context' && msg.text) {
          session.sendContextUpdate({
            systemInstruction: `${buildPersonalityPrompt(personality)}\n\nContexto e memórias recentes:\n${msg.text}`,
          });
        } else if (msg.audio) {
          session.sendRealtimeInput({
            audio: { data: msg.audio, mimeType: 'audio/pcm;rate=16000' },
          });
        } else if (msg.text) {
          session.sendRealtimeInput({ text: msg.text });
        }
      } catch {
        // Ignore malformed frames
      }
    });

    clientWs.on('close', () => {
      isClosed = true;
      try {
        session?.close();
      } catch {
        // Ignore close errors
      }
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const hmrEnabled = process.env.DISABLE_HMR !== 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: { server },
        allowedHosts: true,
        hmr: hmrEnabled ? { server } : false,
        ws: { server },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`ChatReals server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ChatReals server:', err);
  process.exit(1);
});
