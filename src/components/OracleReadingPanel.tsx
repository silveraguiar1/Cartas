import React, { useState } from 'react';
import { Copy, Check, RotateCcw, AlertCircle, Sparkles, Compass, Clock, Sun, Moon, Lightbulb } from 'lucide-react';
import type { InterpretationSchool, LenormandCard } from '../data/lenormandDeck';

export interface OracleReadingData {
  vereditoPrincipal: string;
  fatorPositivo: string;
  pontoAtencao: string;
  sinteseTemporal: string;
  conselhoPratico: string;
}

interface OracleReadingPanelProps {
  question: string;
  school: InterpretationSchool;
  cards: [LenormandCard, LenormandCard, LenormandCard];
  reading: OracleReadingData | null;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onNewConsultation: () => void;
}

export const OracleReadingPanel: React.FC<OracleReadingPanelProps> = ({
  question,
  school,
  cards,
  reading,
  isLoading,
  error,
  onRetry,
  onNewConsultation,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!reading) return;
    const formatted = [
      `ORÁCULO LENORMAND — LEITURA DE 3 CARTAS`,
      `Pergunta: ${question || 'Energia geral do momento'}`,
      `Escola: ${school}`,
      ``,
      `Cartas sorteadas:`,
      `1. Energia Principal (Luz + Sombra): ${cards[0].number} - ${cards[0].name} (${cards[0].timing})`,
      `2. O que está Positivo (Luz): ${cards[1].number} - ${cards[1].name} (${cards[1].timing})`,
      `3. O que está Negativo (Sombra): ${cards[2].number} - ${cards[2].name} (${cards[2].timing})`,
      ``,
      `1. Energia Principal — Veredito Central`,
      reading.vereditoPrincipal,
      ``,
      `2. Fator de Apoio — Lado Luz`,
      reading.fatorPositivo,
      ``,
      `3. Ponto de Atenção — Lado Sombra`,
      reading.pontoAtencao,
      ``,
      `4. Síntese & Cruzamento Temporal`,
      reading.sinteseTemporal,
      ``,
      `5. Conselho Prático`,
      reading.conselhoPratico,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored gracefully if clipboard unavailable
    }
  };

  return (
    <section
      aria-label="Interpretação intuitiva do Oráculo"
      className="mt-12 rounded-2xl bg-slate-900/70 backdrop-blur-md border border-purple-500/20 p-6 sm:p-10 shadow-[0_24px_60px_-24px_rgba(7,10,21,0.95)]"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <p className="text-xs font-medium text-amber-400/90">
            Leitura Intuitiva · Escola {school}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-50 mt-1 text-balance">
            Interpretação das Cartas
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {reading && (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-purple-400/30 bg-slate-950/60 text-slate-200 hover:bg-purple-950/40 hover:border-purple-400/60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-amber-400" />
                  <span>Leitura copiada</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-purple-300" />
                  <span>Copiar Leitura</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onNewConsultation}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Nova Consulta</span>
          </button>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="py-12 flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-full border-2 border-purple-500/30 border-t-amber-400 animate-spin mb-5" />
          <p className="font-display text-2xl text-slate-100">
            Tecendo o cruzamento simbólico e temporal...
          </p>
          <p className="text-sm text-slate-400 mt-2 max-w-md">
            O oráculo está analisando a dualidade da {cards[0].name}, a força luminosa de {cards[1].name} e o alerta de {cards[2].name}.
          </p>
        </div>
      )}

      {/* Error State */}
      {error && !isLoading && (
        <div className="py-10 flex flex-col items-center text-center">
          <AlertCircle className="w-10 h-10 text-amber-400 mb-3" />
          <h3 className="font-display text-xl font-semibold text-slate-100">
            Não foi possível concluir a interpretação agora
          </h3>
          <p className="text-sm text-slate-300 mt-2 max-w-lg">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-purple-600 text-white hover:bg-purple-500 transition-colors cursor-pointer"
          >
            Tentar novamente
          </button>
        </div>
      )}

      {/* Structured Reading Content */}
      {reading && !isLoading && !error && (
        <div className="divide-y divide-white/10">
          <div className="py-6">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-purple-300 mb-2.5">
              <Compass className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                1. Energia Principal — {cards[0].number} · {cards[0].name} (Luz + Sombra)
              </span>
            </div>
            <p className="text-[15px] sm:text-base leading-relaxed text-slate-200 max-w-3xl">
              {reading.vereditoPrincipal}
            </p>
          </div>

          <div className="py-6">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-amber-300 mb-2.5">
              <Sun className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                2. O que está Positivo — {cards[1].number} · {cards[1].name} (Apenas Lado Luz)
              </span>
            </div>
            <p className="text-[15px] sm:text-base leading-relaxed text-slate-200 max-w-3xl">
              {reading.fatorPositivo}
            </p>
          </div>

          <div className="py-6">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-purple-300 mb-2.5">
              <Moon className="w-4 h-4 text-purple-400 shrink-0" />
              <span>
                3. O que está Negativo — {cards[2].number} · {cards[2].name} (Apenas Lado Sombra)
              </span>
            </div>
            <p className="text-[15px] sm:text-base leading-relaxed text-slate-200 max-w-3xl">
              {reading.pontoAtencao}
            </p>
          </div>

          <div className="py-6">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-100 mb-2.5">
              <Clock className="w-4 h-4 text-amber-400 shrink-0" />
              <span>4. Síntese & Cruzamento Temporal</span>
            </div>
            <p className="text-xs text-slate-400 mb-3 tabular-nums">
              Tempos da mesa: {cards[0].number} ({cards[0].timing}) · {cards[1].number} ({cards[1].timing}) · {cards[2].number} ({cards[2].timing})
            </p>
            <p className="text-[15px] sm:text-base leading-relaxed text-slate-200 max-w-3xl">
              {reading.sinteseTemporal}
            </p>
          </div>

          <div className="pt-6">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-amber-300 mb-2.5">
              <Lightbulb className="w-4 h-4 text-amber-400 shrink-0" />
              <span>5. Conselho Prático</span>
            </div>
            <p className="text-[15px] sm:text-base leading-relaxed text-slate-100 font-medium max-w-3xl">
              {reading.conselhoPratico}
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
