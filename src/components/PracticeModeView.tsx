import React, { useState } from 'react';
import { Shuffle, Send, AlertCircle, Sparkles, CheckCircle2 } from 'lucide-react';
import {
  LENORMAND_DECK,
  PRACTICE_QUESTIONS,
  type InterpretationSchool,
  type LenormandCard,
} from '../data/lenormandDeck';
import { TarotCard } from './TarotCard';
import type { OracleReadingData } from './OracleReadingPanel';

interface PracticeResult extends OracleReadingData {
  feedbackDidatico: string;
}

function drawThreeRandomCards(): [LenormandCard, LenormandCard, LenormandCard] {
  const copy = [...LENORMAND_DECK];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return [copy[0], copy[1], copy[2]];
}

export const PracticeModeView: React.FC = () => {
  const [practiceCards, setPracticeCards] = useState<[LenormandCard, LenormandCard, LenormandCard]>(() =>
    drawThreeRandomCards()
  );
  const [question, setQuestion] = useState<string>(PRACTICE_QUESTIONS[0]);
  const [school, setSchool] = useState<InterpretationSchool>('Integrada');
  const [userText, setUserText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PracticeResult | null>(null);

  const handleNewPractice = () => {
    setPracticeCards(drawThreeRandomCards());
    const nextQ = PRACTICE_QUESTIONS[Math.floor(Math.random() * PRACTICE_QUESTIONS.length)];
    setQuestion(nextQ);
    setUserText('');
    setResult(null);
    setError(null);
  };

  const handleCompare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (userText.trim().length < 15) {
      setError('Escreva sua interpretação com pelo menos algumas frases para receber uma comparação detalhada.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/oracle/practice-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          school,
          userInterpretation: userText,
          cards: practiceCards.map((c, idx) => ({
            id: c.id,
            number: c.number,
            name: c.name,
            light: c.light,
            shadow: c.shadow,
            timing: c.timing,
            position: idx + 1,
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao avaliar sua interpretação.');
      }
      setResult(data.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro inesperado ao comparar leitura.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-amber-400/90">
            Treino Guiado · Metodologia das 3 Posições
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-slate-50 mt-1 text-balance">
            Praticar Leitura Combinada
          </h1>
          <p className="text-sm sm:text-base text-slate-400 mt-2 max-w-2xl">
            Interprete primeiro com suas próprias palavras e depois compare com o olhar da IA para afinar o cruzamento entre Luz, Sombra e Temporalidade.
          </p>
        </div>

        <button
          type="button"
          onClick={handleNewPractice}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-purple-400/30 bg-slate-900/70 text-slate-100 hover:bg-purple-950/40 hover:border-purple-400/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Shuffle className="w-4 h-4 text-amber-400" />
          <span>Sortear Novo Treino</span>
        </button>
      </div>

      {/* Practice Scenario Bar */}
      <div className="rounded-2xl bg-slate-900/70 backdrop-blur-md border border-purple-500/20 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex-1">
          <label htmlFor="practice-question" className="block text-xs font-medium text-slate-400 mb-1.5">
            Pergunta de treino (editável)
          </label>
          <input
            id="practice-question"
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm sm:text-base rounded-lg bg-slate-950/70 border border-white/10 text-slate-100 focus:outline-none focus:border-amber-400/60"
          />
        </div>

        <div>
          <span className="block text-xs font-medium text-slate-400 mb-1.5">
            Escola de referência
          </span>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-950/70 border border-white/10">
            {(['Integrada', 'Brasileira', 'Europeia'] as InterpretationSchool[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setSchool(item)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  school === item ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Revealed 3 Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 justify-items-center">
        <TarotCard card={practiceCards[0]} position={1} isRevealed={true} school={school} interactive={false} />
        <TarotCard card={practiceCards[1]} position={2} isRevealed={true} school={school} interactive={false} />
        <TarotCard card={practiceCards[2]} position={3} isRevealed={true} school={school} interactive={false} />
      </div>

      {/* Student Interpretation Form */}
      <form
        onSubmit={handleCompare}
        className="rounded-2xl bg-slate-900/70 backdrop-blur-md border border-purple-500/20 p-6 sm:p-8 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <label htmlFor="user-practice-text" className="font-display text-2xl font-semibold text-slate-100">
            Sua Interpretação da Mesa
          </label>
          <span className="text-xs text-slate-400">
            Dica: Posição 1 (Luz + Sombra) · Posição 2 (só Luz) · Posição 3 (só Sombra) · Tempo
          </span>
        </div>

        <textarea
          id="user-practice-text"
          rows={5}
          value={userText}
          onChange={(e) => setUserText(e.target.value)}
          placeholder="Escreva como você leria essas 3 cartas juntas para responder à pergunta acima..."
          className="w-full rounded-xl bg-slate-950/75 border border-purple-500/20 p-4 text-sm sm:text-base text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400/60 leading-relaxed"
        />

        {error && (
          <div className="flex items-center gap-2 text-sm text-amber-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{isLoading ? 'Analisando sua leitura...' : 'Comparar com a IA'}</span>
          </button>
        </div>
      </form>

      {/* AI Comparison Result */}
      {result && (
        <section className="rounded-2xl bg-slate-900/75 backdrop-blur-md border border-purple-500/25 p-6 sm:p-8 space-y-6">
          <div className="pb-5 border-b border-white/10">
            <div className="flex items-center gap-2 text-xs font-medium text-amber-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>Retorno Didático do Oráculo</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-50 mt-1">
              Análise da sua Interpretação
            </h2>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed mt-3 max-w-3xl">
              {result.feedbackDidatico}
            </p>
          </div>

          <div className="space-y-5 divide-y divide-white/10">
            <div className="pt-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-purple-300 mb-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Leitura de Referência — Posição 1 (Energia Principal)
              </h3>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">{result.vereditoPrincipal}</p>
            </div>

            <div className="pt-4">
              <h3 className="text-sm font-semibold text-amber-300 mb-1.5">
                Posição 2 — Fator de Apoio (Lado Luz)
              </h3>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">{result.fatorPositivo}</p>
            </div>

            <div className="pt-4">
              <h3 className="text-sm font-semibold text-purple-300 mb-1.5">
                Posição 3 — Ponto de Atenção (Lado Sombra)
              </h3>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">{result.pontoAtencao}</p>
            </div>

            <div className="pt-4">
              <h3 className="text-sm font-semibold text-slate-100 mb-1.5">
                Síntese & Cruzamento Temporal
              </h3>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">{result.sinteseTemporal}</p>
            </div>

            <div className="pt-4">
              <h3 className="text-sm font-semibold text-amber-300 mb-1.5">
                Conselho Prático
              </h3>
              <p className="text-sm sm:text-base text-slate-100 leading-relaxed">{result.conselhoPratico}</p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
