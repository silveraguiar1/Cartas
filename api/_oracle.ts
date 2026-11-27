import type { IncomingMessage, ServerResponse } from 'http';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

export interface DrawnCardPayload {
  id: number;
  number: string;
  name: string;
  light: string;
  shadow: string;
  timing: string;
  position: 1 | 2 | 3;
}

export interface InterpretRequestBody {
  question?: string;
  school?: 'Integrada' | 'Brasileira' | 'Europeia';
  cards?: DrawnCardPayload[];
}

export interface PracticeFeedbackBody extends InterpretRequestBody {
  userInterpretation?: string;
}

export type VercelNodeRequest = IncomingMessage & {
  body?: unknown;
};

export function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

export async function readJsonBody<T>(req: VercelNodeRequest): Promise<T> {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      return JSON.parse(req.body) as T;
    }
    return req.body as T;
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf-8').trim();
  if (!raw) {
    return {} as T;
  }
  return JSON.parse(raw) as T;
}

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY não configurada no ambiente do servidor.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export function buildSchoolContext(school: string): string {
  if (school === 'Brasileira') {
    return 'Escola Brasileira: considere especialmente a carta 02 (Os Trevos / Paus e Pedras) como pequenos obstáculos ou atrasos passageiros, e a carta 36 (A Cruz) prioritariamente como vitória, triunfo, fé e proteção espiritual.';
  }
  if (school === 'Europeia') {
    return 'Escola Europeia: considere especialmente a carta 02 (Os Trevos) como pequenas sortes ou oportunidades rápidas, e a carta 36 (A Cruz) prioritariamente como fardo pesado, provação, dor ou karma severo.';
  }
  return 'Escola Integrada (Brasileira + Europeia): pondere com equilíbrio ambas as tradições, sobretudo se saírem as cartas 02 (Trevos/Paus e Pedras) ou 36 (A Cruz), explicando como a posição da mesa define o peso de Luz ou Sombra.';
}

export const ORACLE_SYSTEM_INSTRUCTION = `Você é um oraculista especialista em Baralho Cigano (Petit Lenormand), escrevendo em Português do Brasil.
Seu tom é acolhedor, didático, direto e perspicaz — sem rodeios, clichês vazios ou linguagem exageradamente teatral.

Você DEVE seguir rigorosamente a metodologia de 3 posições fixas:
1. Carta 1 — Energia Principal (Resposta Central): pese a dualidade completa (Lado Luz e Lado Sombra) desta carta em diálogo com a pergunta do consulente e com a escola escolhida para dar o veredito ou tendência central da questão.
2. Carta 2 — O que está Positivo (Força / Lado Luz): interprete EXCLUSIVAMENTE o significado de Luz desta carta como fator de apoio, recurso ou caminho aberto. Nunca traga aspectos negativos para a Carta 2.
3. Carta 3 — O que está Negativo (Obstáculo / Lado Sombra): interprete EXCLUSIVAMENTE o significado de Sombra desta carta como o bloqueio, alerta ou ponto de atenção. Nunca suavize transformando a Carta 3 em algo positivo nessa seção.
4. Síntese & Cruzamento Temporal: integre as 3 cartas em uma leitura coesa, cruzando explicitamente a temporalidade das 3 cartas (ex.: como uma carta de tempo rápido como Cavaleiro, Foice ou Buquê interage com uma carta de tempo longo como Árvore, Lírios ou Montanha), respeitando a escola selecionada (especialmente nas cartas 02 e 36).
5. Conselho Prático: finalize com uma orientação clara, acionável e realista para o consulente aplicar no dia a dia.`;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isTransientUnavailable(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error);
  return (
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('high demand') ||
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED')
  );
}

export function formatFriendlyGeminiError(error: unknown): { status: number; message: string } {
  const raw = error instanceof Error ? error.message : String(error);
  if (raw.includes('GEMINI_API_KEY')) {
    return {
      status: 500,
      message: 'A chave da API Gemini não está configurada nas variáveis de ambiente do servidor (GEMINI_API_KEY).',
    };
  }
  if (raw.includes('503') || raw.includes('UNAVAILABLE') || raw.includes('high demand')) {
    return {
      status: 503,
      message:
        'O servidor de IA está passando por um pico momentâneo de demanda (erro 503). Aguarde alguns segundos e clique em Tentar novamente.',
    };
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Limite temporário de requisições atingido. Aguarde alguns instantes e clique em Tentar novamente.',
    };
  }
  if (raw.includes('403') || raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'Chave de API inválida ou sem permissão. Verifique GEMINI_API_KEY nas configurações.',
    };
  }
  return {
    status: 500,
    message: raw || 'Erro interno ao gerar interpretação.',
  };
}

export async function generateStructuredJson(
  ai: GoogleGenAI,
  prompt: string,
  responseSchema: Record<string, unknown>
) {
  const delays = [1200, 2400];
  let lastError: unknown;

  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try {
      return await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: ORACLE_SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema,
        },
      });
    } catch (err) {
      lastError = err;
      if (!isTransientUnavailable(err) || attempt === delays.length) {
        break;
      }
      await sleep(delays[attempt]);
    }
  }

  if (isTransientUnavailable(lastError)) {
    return await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite',
      contents: prompt,
      config: {
        systemInstruction: ORACLE_SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema,
      },
    });
  }

  throw lastError;
}

export { Type };
