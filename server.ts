import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface DrawnCardPayload {
  id: number;
  number: string;
  name: string;
  light: string;
  shadow: string;
  timing: string;
  position: 1 | 2 | 3;
}

interface InterpretRequestBody {
  question?: string;
  school?: 'Integrada' | 'Brasileira' | 'Europeia';
  cards?: DrawnCardPayload[];
}

interface PracticeFeedbackBody extends InterpretRequestBody {
  userInterpretation?: string;
}

function getGeminiClient(): GoogleGenAI {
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

function buildSchoolContext(school: string): string {
  if (school === 'Brasileira') {
    return 'Escola Brasileira: considere especialmente a carta 02 (Os Trevos / Paus e Pedras) como pequenos obstáculos ou atrasos passageiros, e a carta 36 (A Cruz) prioritariamente como vitória, triunfo, fé e proteção espiritual.';
  }
  if (school === 'Europeia') {
    return 'Escola Europeia: considere especialmente a carta 02 (Os Trevos) como pequenas sortes ou oportunidades rápidas, e a carta 36 (A Cruz) prioritariamente como fardo pesado, provação, dor ou karma severo.';
  }
  return 'Escola Integrada (Brasileira + Europeia): pondere com equilíbrio ambas as tradições, sobretudo se saírem as cartas 02 (Trevos/Paus e Pedras) ou 36 (A Cruz), explicando como a posição da mesa define o peso de Luz ou Sombra.';
}

const ORACLE_SYSTEM_INSTRUCTION = `Você é um oraculista especialista em Baralho Cigano (Petit Lenormand), escrevendo em Português do Brasil.
Seu tom é acolhedor, didático, direto e perspicaz — sem rodeios, clichês vazios ou linguagem exageradamente teatral.

Você DEVE seguir rigorosamente a metodologia de 3 posições fixas:
1. Carta 1 — Energia Principal (Resposta Central): pese a dualidade completa (Lado Luz e Lado Sombra) desta carta em diálogo com a pergunta do consulente e com a escola escolhida para dar o veredito ou tendência central da questão.
2. Carta 2 — O que está Positivo (Força / Lado Luz): interprete EXCLUSIVAMENTE o significado de Luz desta carta como fator de apoio, recurso ou caminho aberto. Nunca traga aspectos negativos para a Carta 2.
3. Carta 3 — O que está Negativo (Obstáculo / Lado Sombra): interprete EXCLUSIVAMENTE o significado de Sombra desta carta como o bloqueio, alerta ou ponto de atenção. Nunca suavize transformando a Carta 3 em algo positivo nessa seção.
4. Síntese & Cruzamento Temporal: integre as 3 cartas em uma leitura coesa, cruzando explicitamente a temporalidade das 3 cartas (ex.: como uma carta de tempo rápido como Cavaleiro, Foice ou Buquê interage com uma carta de tempo longo como Árvore, Lírios ou Montanha), respeitando a escola selecionada (especialmente nas cartas 02 e 36).
5. Conselho Prático: finalize com uma orientação clara, acionável e realista para o consulente aplicar no dia a dia.`;

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/oracle/interpret', async (req, res) => {
    try {
      const body = req.body as InterpretRequestBody;
      const cards = body.cards;
      const school = body.school || 'Integrada';
      const question = (body.question || '').trim() || 'Qual é a energia geral e o direcionamento para o meu momento atual?';

      if (!Array.isArray(cards) || cards.length !== 3) {
        res.status(400).json({ error: 'São necessárias exatamente 3 cartas sorteadas para a interpretação.' });
        return;
      }

      const [card1, card2, card3] = cards;
      if (!card1 || !card2 || !card3) {
        res.status(400).json({ error: 'Dados das cartas inválidos.' });
        return;
      }

      const ai = getGeminiClient();

      const prompt = `Pergunta do consulente: "${question}"
Escola de Interpretação selecionada: ${school}
${buildSchoolContext(school)}

Cartas sorteadas:
- Posição 1 (Energia Principal — Ler Luz + Sombra): ${card1.number} - ${card1.name}
  • Luz: ${card1.light}
  • Sombra: ${card1.shadow}
  • Tempo: ${card1.timing}

- Posição 2 (O que está Positivo — Ler APENAS Luz): ${card2.number} - ${card2.name}
  • Luz: ${card2.light}
  • Tempo: ${card2.timing}

- Posição 3 (O que está Negativo — Ler APENAS Sombra): ${card3.number} - ${card3.name}
  • Sombra: ${card3.shadow}
  • Tempo: ${card3.timing}

Produza a interpretação completa seguindo estritamente as regras de cada posição, o cruzamento temporal das 3 cartas e o conselho prático final.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: ORACLE_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              vereditoPrincipal: {
                type: Type.STRING,
                description: 'Interpretação da Carta 1 pesando Luz e Sombra para definir a tendência central à pergunta.',
              },
              fatorPositivo: {
                type: Type.STRING,
                description: 'Interpretação da Carta 2 usando EXCLUSIVAMENTE seu lado Luz como força e apoio.',
              },
              pontoAtencao: {
                type: Type.STRING,
                description: 'Interpretação da Carta 3 usando EXCLUSIVAMENTE seu lado Sombra como obstáculo ou alerta.',
              },
              sinteseTemporal: {
                type: Type.STRING,
                description: 'Síntese integrando as 3 cartas e cruzando suas temporalidades (rápido, médio, longo, etc.).',
              },
              conselhoPratico: {
                type: Type.STRING,
                description: 'Conselho prático, direto e aplicável encerrando a leitura.',
              },
            },
            required: ['vereditoPrincipal', 'fatorPositivo', 'pontoAtencao', 'sinteseTemporal', 'conselhoPratico'],
          },
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'O oráculo não retornou texto na leitura. Tente novamente.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({ reading: parsed });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro interno ao gerar interpretação.';
      console.error('Erro em /api/oracle/interpret:', error);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/oracle/practice-feedback', async (req, res) => {
    try {
      const body = req.body as PracticeFeedbackBody;
      const cards = body.cards;
      const school = body.school || 'Integrada';
      const question = (body.question || '').trim() || 'Leitura de treino geral';
      const userInterpretation = (body.userInterpretation || '').trim();

      if (!Array.isArray(cards) || cards.length !== 3) {
        res.status(400).json({ error: 'São necessárias 3 cartas para avaliar o treino.' });
        return;
      }
      if (userInterpretation.length < 15) {
        res.status(400).json({ error: 'Escreva sua interpretação com pelo menos algumas palavras antes de comparar com a IA.' });
        return;
      }

      const [card1, card2, card3] = cards;
      const ai = getGeminiClient();

      const prompt = `Modo Prática de Leitura (comparação didática):
Pergunta de treino: "${question}"
Escola: ${school}
${buildSchoolContext(school)}

Cartas da mesa:
1) Energia Principal (Luz + Sombra): ${card1.number} - ${card1.name} | Luz: ${card1.light} | Sombra: ${card1.shadow} | Tempo: ${card1.timing}
2) Lado Luz (APENAS Luz): ${card2.number} - ${card2.name} | Luz: ${card2.light} | Tempo: ${card2.timing}
3) Lado Sombra (APENAS Sombra): ${card3.number} - ${card3.name} | Sombra: ${card3.shadow} | Tempo: ${card3.timing}

Interpretação escrita pelo estudante:
"""
${userInterpretation}
"""

1. Faça a leitura completa de referência seguindo rigorosamente a metodologia das 3 posições + síntese temporal + conselho prático.
2. Em um campo separado de feedback pedagógico, avalie com carinho e clareza o que o estudante acertou (especialmente se separou bem Luz na Posição 2 e Sombra na Posição 3, se observou a pergunta e o cruzamento temporal) e o que pode aprofundar.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: ORACLE_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              feedbackDidatico: {
                type: Type.STRING,
                description: 'Avaliação acolhedora e objetiva comparando a interpretação do estudante com a técnica das 3 posições e cruzamento temporal.',
              },
              vereditoPrincipal: {
                type: Type.STRING,
                description: 'Leitura de referência da Carta 1 (Luz + Sombra).',
              },
              fatorPositivo: {
                type: Type.STRING,
                description: 'Leitura de referência da Carta 2 (apenas Luz).',
              },
              pontoAtencao: {
                type: Type.STRING,
                description: 'Leitura de referência da Carta 3 (apenas Sombra).',
              },
              sinteseTemporal: {
                type: Type.STRING,
                description: 'Síntese e cruzamento temporal de referência das 3 cartas.',
              },
              conselhoPratico: {
                type: Type.STRING,
                description: 'Conselho prático final de referência.',
              },
            },
            required: [
              'feedbackDidatico',
              'vereditoPrincipal',
              'fatorPositivo',
              'pontoAtencao',
              'sinteseTemporal',
              'conselhoPratico',
            ],
          },
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'Não foi possível gerar a análise comparativa.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({ result: parsed });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro interno ao avaliar leitura de treino.';
      console.error('Erro em /api/oracle/practice-feedback:', error);
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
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

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Oráculo Lenormand servidor ativo na porta ${port}`);
  });
}

createApp();
