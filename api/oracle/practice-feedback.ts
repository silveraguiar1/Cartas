import type { ServerResponse } from 'http';
import {
  Type,
  buildSchoolContext,
  formatFriendlyGeminiError,
  generateStructuredJson,
  getGeminiClient,
  readJsonBody,
  sendJson,
  type PracticeFeedbackBody,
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
    const body = await readJsonBody<PracticeFeedbackBody>(req);
    const cards = body.cards;
    const school = body.school || 'Integrada';
    const question = (body.question || '').trim() || 'Leitura de treino geral';
    const userInterpretation = (body.userInterpretation || '').trim();

    if (!Array.isArray(cards) || cards.length !== 3) {
      sendJson(res, 400, { error: 'São necessárias 3 cartas para avaliar o treino.' });
      return;
    }

    if (userInterpretation.length < 15) {
      sendJson(res, 400, {
        error: 'Escreva sua interpretação com pelo menos algumas palavras antes de comparar com a IA.',
      });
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

    const response = await generateStructuredJson(ai, prompt, {
      type: Type.OBJECT,
      properties: {
        feedbackDidatico: {
          type: Type.STRING,
          description:
            'Avaliação acolhedora e objetiva comparando a interpretação do estudante com a técnica das 3 posições e cruzamento temporal.',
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
    });

    const rawText = response.text?.trim();
    if (!rawText) {
      sendJson(res, 502, { error: 'Não foi possível gerar a análise comparativa.' });
      return;
    }

    const parsed = JSON.parse(rawText);
    sendJson(res, 200, { result: parsed });
  } catch (error) {
    console.error('Erro em /api/oracle/practice-feedback:', error);
    const formatted = formatFriendlyGeminiError(error);
    sendJson(res, formatted.status, { error: formatted.message });
  }
}
