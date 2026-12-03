import React from 'react';
import type { Fortune } from '../data/fortunes';

interface MagicEightBallProps {
  fortune: Fortune | null;
  isShaking: boolean;
  revealKey: number;
  onShake: () => void;
}

export const MagicEightBall: React.FC<MagicEightBallProps> = ({
  fortune,
  isShaking,
  revealKey,
  onShake,
}) => {
  const showWindow = isShaking || fortune !== null;

  return (
    <div className="relative flex flex-col items-center select-none">
      <button
        type="button"
        onClick={onShake}
        disabled={isShaking}
        aria-label={
          isShaking
            ? 'Shaking Magic 8 Ball'
            : fortune
              ? `Current fortune: ${fortune.text}. Click to shake again.`
              : 'Click to shake the Magic 8 Ball'
        }
        className={[
          'group relative flex items-center justify-center rounded-full',
          'w-[272px] h-[272px] sm:w-[320px] sm:h-[320px] lg:w-[360px] lg:h-[360px]',
          'eightball-sphere cursor-pointer touch-manipulation',
          'transition-transform duration-200 ease-out',
          'hover:scale-[1.015] active:scale-[0.985]',
          'focus:outline-none focus-visible:ring-4 focus-visible:ring-[#1E3A8A]/40 focus-visible:ring-offset-4 focus-visible:ring-offset-[#F4F3EF]',
          isShaking ? 'animate-eightball-shake cursor-wait' : '',
        ].join(' ')}
      >
        {/* Subtle top gloss highlight */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[9%] left-[20%] w-[36%] h-[18%] rounded-full bg-white/12 blur-[6px] rotate-[-24deg]"
        />

        {!showWindow ? (
          /* Classic Resting Ivory 8 Badge */
          <span
            aria-hidden="true"
            className="eightball-badge flex items-center justify-center w-[124px] h-[124px] sm:w-[144px] sm:h-[144px] lg:w-[162px] lg:h-[162px] rounded-full transition-transform duration-200 group-hover:scale-[1.02]"
          >
            <span className="font-display text-6xl sm:text-7xl lg:text-[84px] font-semibold text-[#141416] leading-none tracking-tight">
              8
            </span>
          </span>
        ) : (
          /* Submerged Cobalt Liquid Window */
          <span className="eightball-window relative flex items-center justify-center w-[166px] h-[166px] sm:w-[196px] sm:h-[196px] lg:w-[220px] lg:h-[220px] rounded-full overflow-hidden">
            {/* Glass curvature sheen */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.14)_0%,transparent_48%)] z-20"
            />

            {/* Swirling liquid ring during shake */}
            {isShaking && (
              <span
                aria-hidden="true"
                className="animate-liquid-swirl pointer-events-none absolute inset-3 rounded-full border-2 border-dashed border-blue-400/25"
              />
            )}

            {/* Floating Icosahedron Blue Triangle Die */}
            {!isShaking && fortune && (
              <span
                key={revealKey}
                className="animate-die-emerge relative z-10 flex items-center justify-center w-[138px] h-[138px] sm:w-[162px] sm:h-[162px] lg:w-[180px] lg:h-[180px]"
              >
                <span aria-hidden="true" className="eightball-triangle-rim absolute inset-0" />
                <span className="eightball-triangle relative block w-full h-full">
                  <span className="absolute top-[45%] bottom-[13%] left-[23%] right-[23%] flex items-center justify-center text-center font-semibold uppercase tracking-[0.03em] text-[9.5px] sm:text-[10.5px] lg:text-[11.5px] leading-[1.18] text-white/95 [text-wrap:balance]">
                    {fortune.text}
                  </span>
                </span>
              </span>
            )}
          </span>
        )}
      </button>

      {/* Grounded Studio Contact Shadow */}
      <div
        aria-hidden="true"
        className={[
          'mt-5 h-5 w-48 sm:w-56 lg:w-64 rounded-full bg-[#161618]/20 blur-md',
          isShaking ? 'animate-shadow-shake' : '',
        ].join(' ')}
      />
    </div>
  );
};
