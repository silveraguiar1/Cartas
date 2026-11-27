import React, { useMemo, useState } from 'react';
import { Search, X, Sun, Moon, Clock, BookOpen } from 'lucide-react';
import { LENORMAND_DECK, type LenormandCard, type TimingCategory } from '../data/lenormandDeck';
import { CardSymbolSVG } from './CardSymbolSVG';

const TIMING_FILTERS: Array<'Todas' | TimingCategory> = ['Todas', 'Rápido', 'Médio', 'Lento', 'Variável'];

export const EncyclopediaView: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [timingFilter, setTimingFilter] = useState<'Todas' | TimingCategory>('Todas');
  const [selectedCard, setSelectedCard] = useState<LenormandCard | null>(LENORMAND_DECK[0]);

  const filteredCards = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return LENORMAND_DECK.filter((card) => {
      const matchesTiming = timingFilter === 'Todas' || card.timingCategory === timingFilter;
      if (!matchesTiming) return false;
      if (!query) return true;
      return (
        card.number.includes(query) ||
        card.name.toLowerCase().includes(query) ||
        card.light.toLowerCase().includes(query) ||
        card.shadow.toLowerCase().includes(query) ||
        card.timing.toLowerCase().includes(query) ||
        card.themes.some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [searchTerm, timingFilter]);

  return (
    <div className="space-y-8">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-medium text-amber-400/90">
            Modo Estudo · Petit Lenormand Completo
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-slate-50 mt-1 text-balance">
            Enciclopédia das 36 Cartas
          </h1>
          <p className="text-sm sm:text-base text-slate-400 mt-2 max-w-2xl">
            Explore a dualidade de cada lâmina, sua temporalidade e os temas centrais para dominar a leitura combinada.
          </p>
        </div>

        {/* Search & Timing Filter */}
        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar carta, número ou tema..."
              aria-label="Buscar carta na enciclopédia"
              className="w-full pl-10 pr-9 py-2.5 text-sm rounded-lg bg-slate-900/80 border border-purple-500/25 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400/60"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="Limpar busca"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Filtrar por temporalidade"
            className="flex items-center gap-1 p-1 rounded-lg bg-slate-900/80 border border-purple-500/20 overflow-x-auto"
          >
            {TIMING_FILTERS.map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setTimingFilter(filter)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  timingFilter === filter
                    ? 'bg-purple-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Split View: Card Grid + Sticky Detail Study Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Card Catalog Grid */}
        <div className="lg:col-span-7 xl:col-span-8">
          {filteredCards.length === 0 ? (
            <div className="rounded-2xl bg-slate-900/70 backdrop-blur-md border border-purple-500/20 p-10 text-center">
              <p className="font-display text-2xl text-slate-200">
                Nenhuma carta encontrada
              </p>
              <p className="text-sm text-slate-400 mt-2">
                Tente buscar outro termo ou redefinir o filtro de temporalidade.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
              {filteredCards.map((card) => {
                const isSelected = selectedCard?.id === card.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => setSelectedCard(card)}
                    className={`group text-left rounded-xl p-4 border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                      isSelected
                        ? 'bg-slate-900/95 border-amber-400/70 shadow-[0_12px_32px_-12px_rgba(245,158,11,0.3)]'
                        : 'bg-slate-900/60 border-purple-500/20 hover:border-purple-400/50 hover:bg-slate-900/80'
                    }`}
                  >
                    <div className="flex items-baseline justify-between mb-3">
                      <span className="font-display text-xl font-bold text-amber-400 tabular-nums">
                        {card.number}
                      </span>
                      <span className="text-[11px] text-slate-400 truncate max-w-[90px]">
                        {card.timing}
                      </span>
                    </div>

                    <div className="w-12 h-12 mx-auto my-2 flex items-center justify-center text-amber-300/90 group-hover:text-amber-200 transition-colors">
                      <CardSymbolSVG cardId={card.id} className="w-10 h-10" />
                    </div>

                    <h3 className="font-display text-lg font-semibold text-slate-100 text-center mt-2 leading-tight">
                      {card.name}
                    </h3>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Sticky Detail Study Panel */}
        <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-8">
          {selectedCard && (
            <div className="rounded-2xl bg-slate-900/80 backdrop-blur-md border border-purple-500/25 p-6 sm:p-7 space-y-6">
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/10">
                <div>
                  <p className="text-xs text-slate-400 tabular-nums">
                    Carta {selectedCard.number} · {selectedCard.suit}
                  </p>
                  <h2 className="font-display text-3xl font-semibold text-slate-50 mt-1">
                    {selectedCard.name}
                  </h2>
                </div>
                <div className="w-14 h-14 rounded-xl bg-slate-950/70 border border-amber-500/25 flex items-center justify-center text-amber-300 shrink-0">
                  <CardSymbolSVG cardId={selectedCard.id} className="w-9 h-9" />
                </div>
              </div>

              <div className="space-y-5 text-sm leading-relaxed">
                <div>
                  <h3 className="flex items-center gap-2 font-sans text-xs font-semibold tracking-wide text-amber-300 mb-1.5">
                    <Sun className="w-4 h-4" />
                    Lado Luz (Aspecto Favorável)
                  </h3>
                  <p className="text-slate-200">{selectedCard.light}</p>
                </div>

                <div>
                  <h3 className="flex items-center gap-2 font-sans text-xs font-semibold tracking-wide text-purple-300 mb-1.5">
                    <Moon className="w-4 h-4" />
                    Lado Sombra (Alerta e Bloqueio)
                  </h3>
                  <p className="text-slate-300">{selectedCard.shadow}</p>
                </div>

                <div className="pt-4 border-t border-white/10 space-y-3">
                  <div className="flex items-center gap-2 text-slate-200">
                    <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                    <span className="text-slate-400">Temporalidade:</span>
                    <span className="font-medium text-slate-100">{selectedCard.timing}</span>
                  </div>

                  <div className="flex items-start gap-2 text-slate-200">
                    <BookOpen className="w-4 h-4 text-purple-300 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-slate-400">Temas Principais: </span>
                      <span className="text-slate-200">
                        {selectedCard.themes.join(' · ')}
                      </span>
                    </div>
                  </div>
                </div>

                {selectedCard.schoolNuance && (
                  <div className="pt-4 border-t border-white/10 space-y-2 text-xs text-slate-300">
                    <p className="font-semibold text-amber-300">
                      Diferença entre Escolas
                    </p>
                    <p>
                      <strong className="text-slate-100">Escola Brasileira:</strong>{' '}
                      {selectedCard.schoolNuance.brazilian}
                    </p>
                    <p>
                      <strong className="text-slate-100">Escola Europeia:</strong>{' '}
                      {selectedCard.schoolNuance.european}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
