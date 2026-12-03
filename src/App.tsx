import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, Smartphone, Volume2, VolumeX } from 'lucide-react';
import { MagicEightBall } from './components/MagicEightBall';
import { createShuffledDeck, FORTUNES, type Fortune } from './data/fortunes';
import { useShakeDetection } from './hooks/useShakeDetection';
import { playRevealSound, playShakeSound } from './utils/sound';

const SHAKE_DURATION_MS = 720;

export default function App() {
  const [deck, setDeck] = useState<Fortune[]>(() => createShuffledDeck());
  const [deckIndex, setDeckIndex] = useState(0);
  const [currentFortune, setCurrentFortune] = useState<Fortune | null>(null);
  const [history, setHistory] = useState<Fortune[]>([]);
  const [isShaking, setIsShaking] = useState(false);
  const [revealKey, setRevealKey] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const shakeTimerRef = useRef<number | null>(null);
  const isShakingRef = useRef(false);
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
      }
    };
  }, []);

  const triggerShake = useCallback(() => {
    if (isShakingRef.current) return;

    isShakingRef.current = true;
    setIsShaking(true);

    if (soundEnabledRef.current) {
      playShakeSound();
    }

    const activeDeck = deckIndex >= deck.length ? createShuffledDeck(currentFortune?.id) : deck;
    const activeIndex = deckIndex >= deck.length ? 0 : deckIndex;
    const nextFortune = activeDeck[activeIndex];

    if (deckIndex >= deck.length) {
      setDeck(activeDeck);
    }

    shakeTimerRef.current = window.setTimeout(() => {
      setCurrentFortune(nextFortune);
      setDeckIndex(activeIndex + 1);
      setRevealKey((prev) => prev + 1);
      setHistory((prev) => [nextFortune, ...prev].slice(0, 4));
      setIsShaking(false);
      isShakingRef.current = false;

      if (soundEnabledRef.current) {
        playRevealSound();
      }
    }, SHAKE_DURATION_MS);
  }, [deck, deckIndex, currentFortune?.id]);

  const handleReset = useCallback(() => {
    if (shakeTimerRef.current !== null) {
      window.clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = null;
    }
    isShakingRef.current = false;
    setIsShaking(false);
    setCurrentFortune(null);
    setHistory([]);
    setDeck(createShuffledDeck());
    setDeckIndex(0);
    setRevealKey(0);
  }, []);

  const { permission, requestMotionPermission, needsPermissionPrompt } = useShakeDetection({
    onShake: triggerShake,
    enabled: true,
  });

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space' && event.code !== 'Enter') return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'BUTTON' || target.tagName === 'A' || target.tagName === 'INPUT')) {
        return;
      }
      event.preventDefault();
      triggerShake();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [triggerShake]);

  const cycleNumber = currentFortune ? ((deckIndex - 1 + FORTUNES.length) % FORTUNES.length) + 1 : 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F3EF] text-[#161618]">
      {/* Top Bar */}
      <header className="w-full border-b border-[#E2DFD7]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleReset();
            }}
            className="font-display text-xl font-semibold tracking-tight text-[#161618] whitespace-nowrap shrink-0"
          >
            Magic 8 Ball
          </a>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              aria-pressed={soundEnabled}
              className="inline-flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-lg text-sm font-medium text-[#4A4A4F] hover:text-[#161618] hover:bg-[#EAE8E1] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              ) : (
                <VolumeX className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{soundEnabled ? 'Sound On' : 'Muted'}</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              disabled={!currentFortune && !isShaking}
              className="inline-flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-lg text-sm font-medium text-[#4A4A4F] hover:text-[#161618] hover:bg-[#EAE8E1] disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Tabletop Stage */}
      <main className="flex-1 flex items-center">
        <div className="w-full max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-14">
          {/* Dominant Focal Anchor: Magic 8 Ball */}
          <section
            aria-label="Magic 8 Ball interactive sphere"
            className="lg:col-span-7 flex flex-col items-center justify-center"
          >
            <MagicEightBall
              fortune={currentFortune}
              isShaking={isShaking}
              revealKey={revealKey}
              onShake={triggerShake}
            />
            <p className="mt-4 text-xs text-[#65645F] text-center">
              Click the ball, press Space, or shake your phone
            </p>
          </section>

          {/* Editorial Reading & Controls Column */}
          <section className="lg:col-span-5 flex flex-col items-center lg:items-start text-center lg:text-left">
            <div aria-live="polite" className="min-h-[108px] flex flex-col justify-center">
              {isShaking ? (
                <>
                  <p className="text-xs font-medium text-[#1E3A8A] mb-2">Consulting the oracle</p>
                  <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#161618] [text-wrap:balance]">
                    Reading the signs...
                  </h1>
                </>
              ) : currentFortune ? (
                <>
                  <div className="flex items-center justify-center lg:justify-start gap-2 text-xs font-medium text-[#5A5954] mb-2 tabular-nums">
                    <span>{currentFortune.tone}</span>
                    <span aria-hidden="true">·</span>
                    <span>Fortune {cycleNumber} of {FORTUNES.length}</span>
                  </div>
                  <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#161618] [text-wrap:balance]">
                    “{currentFortune.text}”
                  </h1>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-center lg:justify-start gap-2 text-xs font-medium text-[#5A5954] mb-2">
                    <span>20 Classic Fortunes</span>
                    <span aria-hidden="true">·</span>
                    <span>Click or Shake</span>
                  </div>
                  <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#161618] [text-wrap:balance]">
                    Ask a question, then shake.
                  </h1>
                </>
              )}
            </div>

            <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#5A5954] max-w-md">
              Think of a yes-or-no question and shake the ball to reveal one of twenty classic answers.
            </p>

            {/* Primary Thumb-Friendly Actions */}
            <div className="mt-7 w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={triggerShake}
                disabled={isShaking}
                className="min-h-[48px] px-7 py-3 rounded-xl bg-[#161618] text-[#F4F3EF] text-sm font-semibold hover:bg-[#2B2B30] active:scale-[0.98] disabled:opacity-60 transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
              >
                {isShaking ? 'Shaking...' : currentFortune ? 'Shake Again' : 'Shake 8 Ball'}
              </button>

              {needsPermissionPrompt && (
                <button
                  type="button"
                  onClick={() => void requestMotionPermission()}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl border border-[#D4D0C5] bg-[#EAE8E1]/60 text-[#161618] text-sm font-medium hover:bg-[#EAE8E1] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Smartphone className="w-4 h-4 text-[#1E3A8A]" aria-hidden="true" />
                  <span>Enable Phone Shake</span>
                </button>
              )}
            </div>

            {permission === 'denied' && (
              <p className="mt-3 text-xs text-[#65645F]">
                Motion sensor access was declined. You can still click or tap the ball anytime.
              </p>
            )}

            {/* Quiet Recent Readings List */}
            {history.length > 0 && (
              <div className="mt-9 pt-6 border-t border-[#E2DFD7] w-full max-w-md">
                <h2 className="text-xs font-semibold text-[#5A5954] mb-3">
                  Recent readings
                </h2>
                <ul className="divide-y divide-[#E8E5DD] text-left">
                  {history.map((item, idx) => (
                    <li
                      key={`${item.id}-${history.length - idx}`}
                      className="py-2.5 flex items-baseline justify-between gap-4 text-sm"
                    >
                      <span className="font-medium text-[#161618]">{item.text}</span>
                      <span className="text-xs text-[#65645F] shrink-0">{item.tone}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
