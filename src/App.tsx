import React, { useEffect, useRef, useState } from 'react';
import { Layers, Eye, RotateCcw, AlertCircle } from 'lucide-react';
import {
  LENORMAND_DECK,
  QUICK_SUGGESTIONS,
  SCHOOL_DESCRIPTIONS,
  type InterpretationSchool,
  type LenormandCard,
} from './data/lenormandDeck';
import { TarotCard } from './components/TarotCard';
import { CardBackPatternSVG } from './components/CardSymbolSVG';
import { OracleReadingPanel, type OracleReadingData } from './components/OracleReadingPanel';
import { EncyclopediaView } from './components/EncyclopediaView';
import { PracticeModeView } from './components/PracticeModeView';

type ActiveTab = 'consulta' | 'enciclopedia' | 'praticar';
type ConsultationPhase = 'mentalize' | 'shuffling' | 'spread';

function drawThreeCards(): [LenormandCard, LenormandCard, LenormandCard] {
  const deck = [...LENORMAND_DECK];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return [deck[0], deck[1], deck[2]];
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('consulta');

  // Consultation State
  const [phase, setPhase] = useState<ConsultationPhase>('mentalize');
  const [question, setQuestion] = useState('');
  const [questionError, setQuestionError] = useState<string | null>(null);
  const [school, setSchool] = useState<InterpretationSchool>('Integrada');
  const [drawnCards, setDrawnCards] = useState<[LenormandCard, LenormandCard, LenormandCard] | null>(null);
  const [revealed, setRevealed] = useState<[boolean, boolean, boolean]>([false, false, false]);

  // AI Reading State
  const [reading, setReading] = useState<OracleReadingData | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [readingError, setReadingError] = useState<string | null>(null);
  const lastFetchedDrawKey = useRef<string | null>(null);
  const shuffleTimerRef = useRef<number | null>(null);
  const questionInputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    return () => {
      if (shuffleTimerRef.current) {
        window.clearTimeout(shuffleTimerRef.current);
      }
    };
  }, []);

  const fetchOracleReading = async (
    cardsToRead: [LenormandCard, LenormandCard, LenormandCard],
    userQuestion: string,
    selectedSchool: InterpretationSchool
  ) => {
    setIsGenerating(true);
    setReadingError(null);

    try {
      const response = await fetch('/api/oracle/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: userQuestion.trim(),
          school: selectedSchool,
          cards: cardsToRead.map((card, index) => ({
            id: card.id,
            number: card.number,
            name: card.name,
            light: card.light,
            shadow: card.shadow,
            timing: card.timing,
            position: index + 1,
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Falha ao consultar o Oráculo.');
      }
      setReading(data.reading);
    } catch (err) {
      setReadingError(err instanceof Error ? err.message : 'Erro ao conectar com o servidor do Oráculo.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Trigger AI reading automatically once all 3 cards are revealed
  useEffect(() => {
    if (phase !== 'spread' || !drawnCards) return;
    const allRevealed = revealed[0] && revealed[1] && revealed[2];
    if (!allRevealed) return;

    const drawKey = `${drawnCards.map((c) => c.id).join('-')}-${school}-${question}`;
    if (lastFetchedDrawKey.current === drawKey) return;

    lastFetchedDrawKey.current = drawKey;
    fetchOracleReading(drawnCards, question, school);
  }, [phase, drawnCards, revealed, school, question]);

  const handleShuffleAndDraw = () => {
    const trimmed = question.trim();
    if (trimmed.length < 3) {
      setQuestionError('É obrigatório informar sua pergunta (ou escolher uma sugestão rápida) antes de embaralhar as cartas.');
      questionInputRef.current?.focus();
      return;
    }

    if (shuffleTimerRef.current) {
      window.clearTimeout(shuffleTimerRef.current);
    }

    setQuestionError(null);
    setReading(null);
    setReadingError(null);
    lastFetchedDrawKey.current = null;
    setRevealed([false, false, false]);
    setPhase('shuffling');

    shuffleTimerRef.current = window.setTimeout(() => {
      const cards = drawThreeCards();
      setDrawnCards(cards);
      setPhase('spread');
    }, 1150);
  };

  const handleRevealCard = (index: 0 | 1 | 2) => {
    setRevealed((prev) => {
      if (prev[index]) return prev;
      const next: [boolean, boolean, boolean] = [...prev] as [boolean, boolean, boolean];
      next[index] = true;
      return next;
    });
  };

  const handleRevealAll = () => {
    setRevealed([true, true, true]);
  };

  const handleNewConsultation = () => {
    if (shuffleTimerRef.current) {
      window.clearTimeout(shuffleTimerRef.current);
    }
    setActiveTab('consulta');
    setPhase('mentalize');
    setDrawnCards(null);
    setRevealed([false, false, false]);
    setReading(null);
    setReadingError(null);
    setQuestionError(null);
    lastFetchedDrawKey.current = null;
  };

  const allRevealed = revealed[0] && revealed[1] && revealed[2];

  return (
    <div className="min-h-screen bg-[#070A15] text-slate-100 relative overflow-x-hidden flex flex-col">
      {/* Subtle Radial Ambient Illumination */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(124,58,237,0.16),transparent_50%),radial-gradient(ellipse_at_85%_15%,rgba(245,158,11,0.09),transparent_45%)]"
      />

      {/* Top Navigation Bar — 3-Zone Contract */}
      <header className="relative z-20 border-b border-purple-500/15 bg-[#070A15]/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('consulta')}
            className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-slate-50 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
          >
            Oráculo Lenormand
          </button>

          {/* Zone 2: Clean Single-Line Text Navigation */}
          <nav aria-label="Navegação principal" className="flex items-center gap-5 sm:gap-7 text-sm font-medium overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('consulta')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'consulta'
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              Consulta
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('enciclopedia')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'enciclopedia'
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              Enciclopédia
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('praticar')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'praticar'
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              Praticar Leitura
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="hidden sm:flex items-center shrink-0">
            <button
              type="button"
              onClick={handleNewConsultation}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-purple-600 text-white hover:bg-purple-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              Nova Consulta
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14">
        {activeTab === 'consulta' && (
          <>
            {/* PHASE 1: Mentalization & Setup */}
            {phase === 'mentalize' && (
              <div className="max-w-3xl mx-auto space-y-10">
                <div className="text-center space-y-4">
                  <p className="text-xs font-medium text-amber-400/90">
                    Baralho Cigano · Tiragem de 3 Cartas (Luz, Sombra & Tempo)
                  </p>
                  <h1 className="font-display text-4xl sm:text-5xl font-semibold text-slate-50 leading-[1.1] text-balance">
                    Concentre-se na sua questão e consulte as lâminas
                  </h1>
                  <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto leading-relaxed">
                    Respire fundo, formule uma pergunta objetiva e revele as três posições: Energia Principal, Lado Luz e Lado Sombra.
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-900/70 backdrop-blur-md border border-purple-500/20 p-6 sm:p-8 space-y-7 shadow-[0_24px_60px_-24px_rgba(7,10,21,0.95)]">
                  {/* Question Field */}
                  <div>
                    <div className="flex items-baseline justify-between gap-2 mb-2">
                      <label htmlFor="oracle-question" className="block text-sm font-medium text-slate-200">
                        Qual é a sua pergunta? <span className="text-amber-400">*</span>
                      </label>
                      <span className="text-xs text-slate-400">Campo obrigatório</span>
                    </div>
                    <textarea
                      ref={questionInputRef}
                      id="oracle-question"
                      rows={3}
                      required
                      aria-required="true"
                      aria-invalid={Boolean(questionError)}
                      value={question}
                      onChange={(e) => {
                        setQuestion(e.target.value);
                        if (questionError && e.target.value.trim().length >= 3) {
                          setQuestionError(null);
                        }
                      }}
                      placeholder="Ex.: Tenho caminhos abertos para esse novo projeto?"
                      className={`w-full rounded-xl bg-slate-950/75 border p-4 text-base text-slate-100 placeholder:text-slate-500 focus:outline-none transition-colors ${
                        questionError
                          ? 'border-amber-400 focus:border-amber-300'
                          : 'border-purple-500/25 focus:border-amber-400/60'
                      }`}
                    />

                    {questionError && (
                      <p role="alert" className="mt-2 flex items-center gap-2 text-xs sm:text-sm text-amber-300">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{questionError}</span>
                      </p>
                    )}

                    {/* Quick Theme Suggestions */}
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="text-xs text-slate-400 mr-1">Sugestões rápidas:</span>
                      {QUICK_SUGGESTIONS.map((item) => (
                        <button
                          key={item.category}
                          type="button"
                          onClick={() => {
                            setQuestion(item.question);
                            setQuestionError(null);
                          }}
                          className="px-3 py-1.5 text-xs font-medium rounded-lg border border-purple-500/25 bg-slate-950/50 text-slate-300 hover:text-amber-300 hover:border-amber-400/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {item.category}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* School Selector */}
                  <div className="pt-6 border-t border-white/10 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className="text-sm font-medium text-slate-200">
                        Escola de Interpretação
                      </span>
                      <span className="text-xs text-slate-400">
                        Define a leitura das cartas 02 (Trevos) e 36 (Cruz)
                      </span>
                    </div>

                    <div
                      role="group"
                      aria-label="Selecionar Escola de Interpretação"
                      className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
                    >
                      {(['Integrada', 'Brasileira', 'Europeia'] as InterpretationSchool[]).map((item) => {
                        const info = SCHOOL_DESCRIPTIONS[item];
                        const isSelected = school === item;
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setSchool(item)}
                            className={`text-left rounded-xl p-3.5 border transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-purple-950/45 border-amber-400/70 text-slate-50'
                                : 'bg-slate-950/50 border-white/10 text-slate-300 hover:border-purple-400/40'
                            }`}
                          >
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="font-medium text-sm">{info.label}</span>
                              <span className="text-[11px] text-amber-400/90">{info.badge}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed">
                      {SCHOOL_DESCRIPTIONS[school].detail}
                    </p>
                  </div>

                  {/* Primary Action CTA */}
                  <div className="pt-2 flex justify-center">
                    <button
                      type="button"
                      onClick={handleShuffleAndDraw}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm sm:text-base font-semibold rounded-xl bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors shadow-[0_14px_32px_-12px_rgba(245,158,11,0.55)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                    >
                      <Layers className="w-5 h-5" />
                      <span>Embaralhar e Tirar 3 Cartas</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* PHASE 2: Visual Shuffling */}
            {phase === 'shuffling' && (
              <div className="py-20 flex flex-col items-center justify-center text-center">
                <div className="relative w-44 h-64 mb-10">
                  <div className="absolute inset-0 rounded-2xl bg-[#0B1022] border border-purple-500/35 p-3 shadow-2xl animate-shuffle-left">
                    <CardBackPatternSVG />
                  </div>
                  <div className="absolute inset-0 rounded-2xl bg-[#0B1022] border border-amber-400/45 p-3 shadow-2xl animate-shuffle-right">
                    <CardBackPatternSVG />
                  </div>
                  <div className="relative w-full h-full rounded-2xl bg-[#0B1022] border border-purple-400/50 p-3 shadow-2xl">
                    <CardBackPatternSVG />
                  </div>
                </div>
                <h2 className="font-display text-3xl font-semibold text-slate-50">
                  Embaralhando as 36 lâminas...
                </h2>
                <p className="text-sm text-slate-400 mt-2">
                  Preparando a mesa para Energia Principal, Lado Luz e Lado Sombra.
                </p>
              </div>
            )}

            {/* PHASE 3: 3-Position Spread Table & AI Reading */}
            {phase === 'spread' && drawnCards && (
              <div className="space-y-8">
                {/* Spread Header Bar */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-white/10">
                  <div className="space-y-1.5">
                    <p className="text-xs text-amber-400/90">
                      Mesa de 3 Posições · Escola {school}
                    </p>
                    <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-50 text-balance">
                      {question.trim() || 'Leitura de Energia Geral do Momento'}
                    </h1>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    {!allRevealed && (
                      <button
                        type="button"
                        onClick={handleRevealAll}
                        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                        <span>Revelar Todas</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleNewConsultation}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-purple-400/30 bg-slate-900/70 text-slate-200 hover:bg-purple-950/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Refazer Pergunta</span>
                    </button>
                  </div>
                </div>

                {/* 3 Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 justify-items-center">
                  <TarotCard
                    card={drawnCards[0]}
                    position={1}
                    isRevealed={revealed[0]}
                    onReveal={() => handleRevealCard(0)}
                    school={school}
                  />
                  <TarotCard
                    card={drawnCards[1]}
                    position={2}
                    isRevealed={revealed[1]}
                    onReveal={() => handleRevealCard(1)}
                    school={school}
                  />
                  <TarotCard
                    card={drawnCards[2]}
                    position={3}
                    isRevealed={revealed[2]}
                    onReveal={() => handleRevealCard(2)}
                    school={school}
                  />
                </div>

                {!allRevealed && (
                  <p className="text-center text-sm text-slate-400">
                    Clique em cada carta para virá-la ou selecione{' '}
                    <button
                      type="button"
                      onClick={handleRevealAll}
                      className="text-amber-300 hover:text-amber-200 font-semibold underline decoration-amber-400/50 underline-offset-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
                    >
                      Revelar Todas
                    </button>{' '}
                    para iniciar a interpretação intuitiva.
                  </p>
                )}

                {/* AI Reading Panel appears once all 3 cards are revealed */}
                {allRevealed && (
                  <OracleReadingPanel
                    question={question}
                    school={school}
                    cards={drawnCards}
                    reading={reading}
                    isLoading={isGenerating}
                    error={readingError}
                    onRetry={() => fetchOracleReading(drawnCards, question, school)}
                    onNewConsultation={handleNewConsultation}
                  />
                )}
              </div>
            )}
          </>
        )}

        {activeTab === 'enciclopedia' && <EncyclopediaView />}

        {activeTab === 'praticar' && <PracticeModeView />}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="relative z-10 border-t border-white/5 py-6 px-4 text-center text-xs text-slate-500">
        Oráculo Lenormand · Metodologia de 3 Cartas (Energia Principal, Lado Luz e Lado Sombra) · 36 Lâminas Tradicionais
      </footer>
    </div>
  );
}
