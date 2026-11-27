import React from 'react';
import { Eye, Sparkles, Sun, Moon } from 'lucide-react';
import type { InterpretationSchool, LenormandCard } from '../data/lenormandDeck';
import { CardBackPatternSVG, CardSymbolSVG } from './CardSymbolSVG';

export interface TarotCardProps {
  card: LenormandCard;
  position: 1 | 2 | 3;
  isRevealed: boolean;
  onReveal?: () => void;
  school: InterpretationSchool;
  interactive?: boolean;
}

const POSITION_META: Record<
  1 | 2 | 3,
  {
    title: string;
    subtitle: string;
    focusLabel: string;
  }
> = {
  1: {
    title: 'Posição 01 · Energia Principal',
    subtitle: 'Resposta Central (Luz + Sombra)',
    focusLabel: 'Tendência Central',
  },
  2: {
    title: 'Posição 02 · Lado Luz',
    subtitle: 'O que está Positivo (Força)',
    focusLabel: 'Apenas Luz',
  },
  3: {
    title: 'Posição 03 · Lado Sombra',
    subtitle: 'O que está Negativo (Obstáculo)',
    focusLabel: 'Apenas Sombra',
  },
};

export const TarotCard: React.FC<TarotCardProps> = ({
  card,
  position,
  isRevealed,
  onReveal,
  school,
  interactive = true,
}) => {
  const meta = POSITION_META[position];

  const getSchoolNote = (): string | null => {
    if (!card.schoolNuance) return null;
    if (school === 'Brasileira') return card.schoolNuance.brazilian;
    if (school === 'Europeia') return card.schoolNuance.european;
    return `${card.schoolNuance.brazilian} ${card.schoolNuance.european}`;
  };

  const schoolNote = getSchoolNote();

  return (
    <div className="flex flex-col items-center w-full">
      {/* Position Header */}
      <div className="text-center mb-4">
        <p className="text-xs font-medium tracking-wide text-amber-400/90 tabular-nums">
          {meta.title}
        </p>
        <p className="text-sm text-slate-400 mt-0.5">{meta.subtitle}</p>
      </div>

      {/* 3D Flip Container */}
      <div className="w-full max-w-[300px] perspective-1200">
        <button
          type="button"
          onClick={() => {
            if (!isRevealed && interactive && onReveal) {
              onReveal();
            }
          }}
          disabled={!interactive || isRevealed}
          aria-label={
            isRevealed
              ? `${meta.title}: ${card.number} - ${card.name}`
              : `Revelar carta da ${meta.title}`
          }
          className={`relative w-full min-h-[420px] text-left transition-transform duration-700 preserve-3d focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-2xl ${
            isRevealed ? 'rotate-y-180 cursor-default' : 'cursor-pointer group hover:-translate-y-1'
          }`}
        >
          {/* Card Back (Face Down) */}
          <div className="absolute inset-0 backface-hidden rounded-2xl bg-[#0B1022] border border-purple-500/30 shadow-[0_18px_45px_-18px_rgba(124,58,237,0.45)] overflow-hidden flex flex-col items-center justify-between p-4">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(124,58,237,0.18),transparent_68%)] pointer-events-none" />
            <CardBackPatternSVG className="w-full h-full object-contain opacity-95 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10 w-full pt-2 flex items-center justify-center gap-2 text-xs font-medium text-amber-300/90 group-hover:text-amber-200 transition-colors">
              <Eye className="w-3.5 h-3.5" />
              <span>Clique para revelar</span>
            </div>
          </div>

          {/* Card Front (Revealed) */}
          <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl bg-slate-900/90 backdrop-blur-md border border-purple-500/25 shadow-[0_20px_50px_-20px_rgba(7,10,21,0.9)] overflow-hidden flex flex-col p-5">
            {/* Ambient inner radial glow with subtle breathe effect when revealed */}
            <div
              aria-hidden="true"
              className={`absolute inset-0 pointer-events-none ${
                isRevealed
                  ? `animate-mystic-breathe ${
                      position === 1
                        ? 'animate-mystic-breathe-1'
                        : position === 2
                        ? 'animate-mystic-breathe-2'
                        : 'animate-mystic-breathe-3'
                    }`
                  : ''
              } ${
                position === 2
                  ? 'bg-[radial-gradient(circle_at_50%_24%,rgba(245,158,11,0.22),rgba(124,58,237,0.08)_45%,transparent_75%)]'
                  : position === 3
                  ? 'bg-[radial-gradient(circle_at_50%_24%,rgba(124,58,237,0.26),rgba(88,28,135,0.1)_48%,transparent_75%)]'
                  : 'bg-[radial-gradient(circle_at_50%_24%,rgba(167,139,250,0.24),rgba(245,158,11,0.1)_46%,transparent_75%)]'
              }`}
            />

            {/* Card Top Metadata */}
            <div className="relative z-10 flex items-baseline justify-between border-b border-white/10 pb-3">
              <span className="text-2xl font-display font-bold text-amber-400 tabular-nums">
                {card.number}
              </span>
              <span className="text-xs text-slate-400">
                {card.suit} · {card.timing}
              </span>
            </div>

            {/* Symbolic Artwork & Card Title */}
            <div className="relative z-10 flex flex-col items-center text-center my-4">
              <div className="w-20 h-20 rounded-xl bg-slate-950/60 border border-amber-500/20 flex items-center justify-center text-amber-300 mb-3">
                <CardSymbolSVG cardId={card.id} className="w-12 h-12" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-slate-50 leading-tight text-balance">
                {card.name}
              </h3>
              <p className="text-xs text-purple-300/90 mt-1">
                Leitura: {meta.focusLabel}
              </p>
            </div>

            {/* Keywords Strictly Filtered by Position */}
            <div className="relative z-10 flex-1 flex flex-col justify-start gap-2.5 text-xs leading-relaxed border-t border-white/10 pt-3 overflow-y-auto">
              {position === 1 && (
                <>
                  <div>
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
                      <Sun className="w-3.5 h-3.5" />
                      Luz:
                    </span>{' '}
                    <span className="text-slate-200">{card.light}</span>
                  </div>
                  <div>
                    <span className="inline-flex items-center gap-1 font-semibold text-purple-300">
                      <Moon className="w-3.5 h-3.5" />
                      Sombra:
                    </span>{' '}
                    <span className="text-slate-300">{card.shadow}</span>
                  </div>
                </>
              )}

              {position === 2 && (
                <div>
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
                    <Sparkles className="w-3.5 h-3.5" />
                    Força / Lado Luz:
                  </span>{' '}
                  <span className="text-slate-200">{card.light}</span>
                </div>
              )}

              {position === 3 && (
                <div>
                  <span className="inline-flex items-center gap-1 font-semibold text-purple-300">
                    <Moon className="w-3.5 h-3.5" />
                    Alerta / Lado Sombra:
                  </span>{' '}
                  <span className="text-slate-200">{card.shadow}</span>
                </div>
              )}

              {schoolNote && (
                <p className="text-[11px] text-slate-400 pt-1 border-t border-white/5">
                  <span className="text-amber-300/90 font-medium">Escola {school}:</span> {schoolNote}
                </p>
              )}
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};
