import React from 'react';

export const CardBackPatternSVG: React.FC<{ className?: string }> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 200 300" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <rect x="10" y="10" width="180" height="280" rx="10" stroke="url(#goldGrad)" strokeWidth="1.2" strokeOpacity="0.55" />
    <rect x="18" y="18" width="164" height="264" rx="6" stroke="url(#violetGrad)" strokeWidth="0.8" strokeOpacity="0.45" strokeDasharray="3 3" />
    {/* Corner celestial flourishes */}
    <path d="M24 38 C24 26, 26 24, 38 24" stroke="#F59E0B" strokeWidth="1.2" strokeOpacity="0.6" />
    <path d="M176 38 C176 26, 174 24, 162 24" stroke="#F59E0B" strokeWidth="1.2" strokeOpacity="0.6" />
    <path d="M24 262 C24 274, 26 276, 38 276" stroke="#F59E0B" strokeWidth="1.2" strokeOpacity="0.6" />
    <path d="M176 262 C176 274, 174 276, 162 276" stroke="#F59E0B" strokeWidth="1.2" strokeOpacity="0.6" />

    {/* Sacred geometry center */}
    <circle cx="100" cy="150" r="54" stroke="url(#goldGrad)" strokeWidth="1" strokeOpacity="0.5" />
    <circle cx="100" cy="150" r="38" stroke="url(#violetGrad)" strokeWidth="0.9" strokeOpacity="0.6" />
    <polygon points="100,88 114,136 162,150 114,164 100,212 86,164 38,150 86,136" stroke="url(#goldGrad)" strokeWidth="1.2" fill="#7C3AED" fillOpacity="0.08" />
    <circle cx="100" cy="150" r="14" stroke="#F59E0B" strokeWidth="1.2" fill="#070A15" />
    <path d="M104 143 A8 8 0 1 0 104 157 A6 6 0 1 1 104 143 Z" fill="#F59E0B" fillOpacity="0.85" />

    {/* Top & Bottom Moon Phases */}
    <circle cx="100" cy="56" r="7" stroke="#A78BFA" strokeWidth="1" strokeOpacity="0.65" />
    <circle cx="100" cy="244" r="7" stroke="#A78BFA" strokeWidth="1" strokeOpacity="0.65" />
    <line x1="100" y1="68" x2="100" y2="86" stroke="#F59E0B" strokeWidth="0.8" strokeOpacity="0.4" />
    <line x1="100" y1="214" x2="100" y2="232" stroke="#F59E0B" strokeWidth="0.8" strokeOpacity="0.4" />

    <defs>
      <linearGradient id="goldGrad" x1="10" y1="10" x2="190" y2="290" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FDE68A" />
        <stop offset="0.5" stopColor="#F59E0B" />
        <stop offset="1" stopColor="#B45309" />
      </linearGradient>
      <linearGradient id="violetGrad" x1="18" y1="18" x2="182" y2="282" gradientUnits="userSpaceOnUse">
        <stop stopColor="#C4B5FD" />
        <stop offset="1" stopColor="#7C3AED" />
      </linearGradient>
    </defs>
  </svg>
);

export const CardSymbolSVG: React.FC<{ cardId: number; className?: string }> = ({ cardId, className = 'w-16 h-16' }) => {
  const renderSymbol = () => {
    switch (cardId) {
      case 1: // O Cavaleiro
        return (
          <>
            <path d="M22 44 C26 32, 34 24, 44 20 L48 14 L52 19 C56 21, 58 26, 54 30 L47 32 C46 39, 50 45, 52 52 M36 37 L30 52 M22 44 L14 48" />
            <path d="M12 28 H26 M10 34 H22" strokeOpacity="0.55" />
          </>
        );
      case 2: // Os Trevos
        return (
          <>
            <path d="M32 34 C24 28, 22 18, 32 16 C42 18, 40 28, 32 34 Z" />
            <path d="M32 34 C24 40, 22 50, 32 52 C42 50, 40 40, 32 34 Z" />
            <path d="M32 34 C26 26, 16 24, 14 34 C16 44, 26 42, 32 34 Z" />
            <path d="M32 34 C38 26, 48 24, 50 34 C48 44, 38 42, 32 34 Z" />
            <path d="M32 48 C32 54, 35 58, 39 59" />
          </>
        );
      case 3: // O Navio
        return (
          <>
            <path d="M14 42 H50 L45 50 H19 L14 42 Z" />
            <path d="M32 14 V42" />
            <path d="M32 16 L47 35 H32" />
            <path d="M30 20 L18 37 H30" />
            <path d="M10 54 Q18 51 26 54 T42 54 T54 54" strokeOpacity="0.65" />
          </>
        );
      case 4: // A Casa
        return (
          <>
            <path d="M12 31 L32 14 L52 31" />
            <path d="M17 28 V52 H47 V28" />
            <path d="M27 52 V38 H37 V52" />
            <path d="M41 21 V15 H46 V25" />
          </>
        );
      case 5: // A Árvore
        return (
          <>
            <path d="M32 52 V30" />
            <path d="M24 54 C28 52, 36 52, 40 54" />
            <path d="M32 12 C21 12, 16 22, 20 30 C16 34, 20 40, 28 38 C32 41, 36 41, 40 38 C48 40, 50 32, 46 28 C49 20, 42 12, 32 12 Z" />
            <path d="M32 38 L25 31 M32 34 L39 28" strokeOpacity="0.65" />
          </>
        );
      case 6: // As Nuvens
        return (
          <>
            <path d="M18 40 H46 C51 40, 54 35, 51 31 C49 27, 44 27, 42 28 C40 21, 31 19, 25 24 C20 23, 14 27, 14 33 C14 37, 15 40, 18 40 Z" />
            <path d="M16 47 H30 M36 47 H48 M22 53 H42" strokeOpacity="0.6" />
          </>
        );
      case 7: // A Cobra
        return (
          <>
            <path d="M20 50 C14 44, 22 36, 34 38 C46 40, 48 28, 36 25 C25 22, 24 14, 34 13 C41 12, 45 15, 47 18" />
            <path d="M47 18 L52 16 M47 18 L51 21" />
            <circle cx="38" cy="16" r="1" fill="currentColor" />
          </>
        );
      case 8: // O Caixão
        return (
          <>
            <path d="M24 12 H40 L48 26 L40 54 H24 L16 26 L24 12 Z" />
            <path d="M32 22 V42 M26 28 H38" />
          </>
        );
      case 9: // O Buquê
        return (
          <>
            <circle cx="32" cy="22" r="6" />
            <circle cx="21" cy="28" r="5" />
            <circle cx="43" cy="28" r="5" />
            <path d="M22 33 L32 52 L42 33" />
            <path d="M26 42 H38" />
            <path d="M32 28 V52" />
          </>
        );
      case 10: // A Foice
        return (
          <>
            <path d="M42 14 L42 54" />
            <path d="M42 14 C24 14, 15 24, 15 34 C22 28, 32 25, 42 25" />
            <path d="M16 50 L24 44 M20 52 L28 46" strokeOpacity="0.6" />
          </>
        );
      case 11: // O Chicote
        return (
          <>
            <path d="M16 50 L36 22" />
            <path d="M36 22 C44 12, 54 20, 46 30 C40 37, 46 45, 52 44" />
            <path d="M18 20 L48 50" strokeOpacity="0.55" />
          </>
        );
      case 12: // Os Pássaros
        return (
          <>
            <path d="M13 26 C18 20, 26 22, 28 28 C25 32, 18 32, 13 26 Z" />
            <path d="M28 28 L33 26 M20 31 L18 37" />
            <path d="M34 38 C39 32, 47 34, 49 40 C46 44, 39 44, 34 38 Z" />
            <path d="M49 40 L54 38 M41 43 L39 49" />
            <path d="M18 16 Q23 12 28 16" strokeOpacity="0.6" />
          </>
        );
      case 13: // A Criança
        return (
          <>
            <circle cx="32" cy="20" r="6" />
            <path d="M22 38 C24 30, 40 30, 42 38" />
            <path d="M26 38 L24 52 M38 38 L40 52" />
            <path d="M48 16 L50 21 L55 22 L50 24 L48 29 L46 24 L41 22 L46 21 Z" strokeOpacity="0.7" />
          </>
        );
      case 14: // A Raposa
        return (
          <>
            <path d="M16 18 L24 28 H40 L48 18 L50 34 L32 50 L14 34 L16 18 Z" />
            <circle cx="25" cy="34" r="1.3" fill="currentColor" />
            <circle cx="39" cy="34" r="1.3" fill="currentColor" />
            <path d="M30 45 L32 48 L34 45" />
          </>
        );
      case 15: // O Urso
        return (
          <>
            <circle cx="20" cy="20" r="4" />
            <circle cx="44" cy="20" r="4" />
            <path d="M17 24 C14 32, 17 48, 32 48 C47 48, 50 32, 47 24 C43 18, 21 18, 17 24 Z" />
            <ellipse cx="32" cy="38" rx="6" ry="5" />
            <circle cx="25" cy="30" r="1.2" fill="currentColor" />
            <circle cx="39" cy="30" r="1.2" fill="currentColor" />
          </>
        );
      case 16: // A Estrela
        return (
          <>
            <path d="M32 10 L36 26 L52 30 L36 34 L32 50 L28 34 L12 30 L28 26 Z" />
            <path d="M21 19 L27 25 M43 19 L37 25 M21 41 L27 35 M43 41 L37 35" strokeOpacity="0.7" />
          </>
        );
      case 17: // A Cegonha
        return (
          <>
            <path d="M14 28 C22 20, 32 22, 38 30 L52 24 L42 36 C36 42, 24 40, 18 32 Z" />
            <path d="M28 24 C28 16, 34 14, 38 16 L46 14" />
            <path d="M26 39 L22 52 M31 40 L29 52" />
          </>
        );
      case 18: // O Cachorro
        return (
          <>
            <path d="M20 22 L15 32 L21 34 L22 48 H42 L44 34 L50 28 L44 20 H26 L20 22 Z" />
            <path d="M22 22 L16 16 M42 20 L48 16" />
            <circle cx="28" cy="28" r="1.3" fill="currentColor" />
            <circle cx="38" cy="28" r="1.3" fill="currentColor" />
            <path d="M31 35 L33 37 L35 35" />
          </>
        );
      case 19: // A Torre
        return (
          <>
            <path d="M22 52 L25 22 H39 L42 52 H22 Z" />
            <path d="M21 22 V15 H26 V19 H30 V15 H34 V19 H38 V15 H43 V22" />
            <path d="M30 52 V42 C30 40, 34 40, 34 42 V52" />
            <circle cx="32" cy="30" r="2" />
          </>
        );
      case 20: // O Jardim
        return (
          <>
            <path d="M16 48 H48" />
            <path d="M24 48 V34 H40 V48" />
            <path d="M32 34 V20" />
            <path d="M32 20 C26 16, 20 20, 20 26 M32 20 C38 16, 44 20, 44 26" />
            <path d="M16 32 C16 24, 22 20, 24 24 M48 32 C48 24, 42 20, 40 24" strokeOpacity="0.65" />
          </>
        );
      case 21: // A Montanha
        return (
          <>
            <path d="M10 50 L26 20 L38 40 L44 29 L54 50 H10 Z" />
            <path d="M22 28 L26 31 L30 27" strokeOpacity="0.65" />
          </>
        );
      case 22: // Os Caminhos
        return (
          <>
            <path d="M32 54 V36 C32 28, 22 22, 16 14" />
            <path d="M32 36 C32 28, 42 22, 48 14" />
            <path d="M16 22 L16 14 L24 14 M40 14 L48 14 L48 22" />
          </>
        );
      case 23: // Os Ratos
        return (
          <>
            <path d="M16 42 C16 32, 26 28, 36 32 C42 34, 45 40, 42 44 H16 Z" />
            <circle cx="24" cy="29" r="4" />
            <path d="M43 42 C50 42, 54 38, 52 33" />
            <circle cx="20" cy="36" r="1" fill="currentColor" />
            <path d="M18 49 H46" strokeOpacity="0.45" />
          </>
        );
      case 24: // O Coração
        return (
          <>
            <path d="M32 50 C18 40, 12 31, 14 22 C16 15, 25 14, 32 22 C39 14, 48 15, 50 22 C52 31, 46 40, 32 50 Z" />
            <path d="M32 12 V16 M20 12 L22 15 M44 12 L42 15" strokeOpacity="0.65" />
          </>
        );
      case 25: // A Aliança
        return (
          <>
            <circle cx="26" cy="34" r="12" />
            <circle cx="38" cy="34" r="12" />
            <path d="M26 16 L28 20 L26 22 L24 20 Z" />
          </>
        );
      case 26: // Os Livros
        return (
          <>
            <path d="M14 18 H30 C31 18, 32 19, 32 21 V48 C32 46, 30 45, 28 45 H14 V18 Z" />
            <path d="M50 18 H34 C33 18, 32 19, 32 21 V48 C32 46, 34 45, 36 45 H50 V18 Z" />
            <path d="M19 26 H27 M19 32 H27 M37 26 H45 M37 32 H45" strokeOpacity="0.65" />
          </>
        );
      case 27: // A Carta
        return (
          <>
            <rect x="12" y="18" width="40" height="28" rx="3" />
            <path d="M13 20 L32 35 L51 20" />
            <circle cx="32" cy="35" r="3.5" fill="#F59E0B" fillOpacity="0.45" />
          </>
        );
      case 28: // O Homem
        return (
          <>
            <circle cx="32" cy="21" r="7" />
            <path d="M18 50 C19 37, 25 32, 32 32 C39 32, 45 37, 46 50" />
            <path d="M44 14 L51 14 V21 M45 20 L51 14" strokeOpacity="0.7" />
          </>
        );
      case 29: // A Mulher
        return (
          <>
            <circle cx="32" cy="21" r="7" />
            <path d="M19 50 L25 32 H39 L45 50" />
            <circle cx="48" cy="17" r="4" strokeOpacity="0.7" />
            <path d="M48 21 V27 M45 24 H51" strokeOpacity="0.7" />
          </>
        );
      case 30: // Os Lírios
        return (
          <>
            <path d="M32 52 V24" />
            <path d="M32 24 C24 20, 22 12, 32 12 C42 12, 40 20, 32 24 Z" />
            <path d="M32 34 C24 34, 16 28, 16 20 C22 20, 28 26, 32 34 Z" />
            <path d="M32 34 C40 34, 48 28, 48 20 C42 20, 36 26, 32 34 Z" />
          </>
        );
      case 31: // O Sol
        return (
          <>
            <circle cx="32" cy="32" r="10" />
            <path d="M32 10 V16 M32 48 V54 M10 32 H16 M48 32 H54 M16 16 L21 21 M43 43 L48 48 M48 16 L43 21 M21 43 L16 48" />
          </>
        );
      case 32: // A Lua
        return (
          <>
            <path d="M38 14 C25 16, 18 27, 22 39 C26 49, 38 52, 47 45 C37 46, 30 39, 30 30 C30 22, 33 17, 38 14 Z" />
            <path d="M46 18 L47 22 L51 23 L47 24 L46 28 L45 24 L41 23 L45 22 Z" strokeOpacity="0.7" />
          </>
        );
      case 33: // A Chave
        return (
          <>
            <circle cx="24" cy="24" r="9" />
            <circle cx="24" cy="24" r="3" />
            <path d="M31 31 L49 49 M43 43 L48 38 M47 47 L52 42" />
          </>
        );
      case 34: // Os Peixes
        return (
          <>
            <path d="M14 25 C22 17, 34 17, 42 25 C34 33, 22 33, 14 25 Z" />
            <path d="M42 25 L49 20 V30 L42 25 Z" />
            <path d="M50 39 C42 47, 30 47, 22 39 C30 31, 42 31, 50 39 Z" />
            <path d="M22 39 L15 34 V44 L22 39 Z" />
          </>
        );
      case 35: // A Âncora
        return (
          <>
            <circle cx="32" cy="17" r="4" />
            <path d="M32 21 V50 M22 27 H42" />
            <path d="M16 39 C18 48, 25 52, 32 52 C39 52, 46 48, 48 39" />
            <path d="M13 42 L16 39 L20 42 M44 42 L48 39 L51 42" />
          </>
        );
      case 36: // A Cruz
      default:
        return (
          <>
            <path d="M32 11 V53 M18 24 H46" />
            <circle cx="32" cy="24" r="7" strokeOpacity="0.55" />
          </>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {renderSymbol()}
    </svg>
  );
};
