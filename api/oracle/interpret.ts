import type { ServerResponse } from 'http';
import {
  Type,
  buildSchoolContext,
  formatFriendlyGeminiError,
  generateStructuredJson,
  getGeminiClient,
  readJsonBody,
  sendJson,
  type InterpretRequestBody,
  type VercelNodeRequest,
} from '../_oracle';

export default async function handler(req: VercelNodeRequest, res: ServerResponse): Promise<void> {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Método não permitido. Use POST.' });
    return;
  }

  try {
    const body = await readJsonBody<InterpretRequestBody>(req);
    const cards = body.cards;
    const school = body.school || 'Integrada';
    const question = (body.question || '').trim();

    if (question.length < 3) {
      sendJson(res, 400, { error: 'É obrigatório informar uma pergunta objetiva para realizar a leitura.' });
      return;
    }

    if (!Array.isArray(cards) || cards.length !== 3) {
      sendJson(res, 400, { error: 'São necessárias exatamente 3 cartas sorteadas para a interpretação.' });
      return;
    }

    const [card1, card2, card3] = cards;
    if (!card1 || !card2 || !card3) {
      sendJson(res, 400, { error: 'Dados das cartas inválidos.' });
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

    const response = await generateStructuredJson(ai, prompt, {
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
    });

    const rawText = response.text?.trim();
    if (!rawText) {
      sendJson(res, 502, { error: 'O oráculo não retornou texto na leitura. Tente novamente.' });
      return;
    }

    const parsed = JSON.parse(rawText);
    sendJson(res, 200, { reading: parsed });
  } catch (error) {
    console.error('Erro em /api/oracle/interpret:', error);
    const formatted = formatFriendlyGeminiError(error);
    sendJson(res, formatted.status, { error: formatted.message });
  }
}
