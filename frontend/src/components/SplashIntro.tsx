import { useEffect, useState } from 'react';
import { Compass, Sparkles, ArrowRight } from 'lucide-react';

const DURATION_MS = 5000;

const PHASES = [
  'Awakening Your Luxury Journey...',
  'Curating Royal Heritage, Hills & Coastlines...',
  'Welcome to RoamIQ',
];

export function SplashIntro() {
  const [visible, setVisible] = useState(() => !sessionStorage.getItem('roamiq_intro_seen'));
  const [fadingOut, setFadingOut] = useState(false);
  const [progress, setProgress] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(5);

  const dismiss = () => {
    setFadingOut(true);
    sessionStorage.setItem('roamiq_intro_seen', '1');
    setTimeout(() => setVisible(false), 600);
  };

  useEffect(() => {
    if (!visible) return;

    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, (elapsed / DURATION_MS) * 100);
      setProgress(pct);
      setSecondsLeft(Math.max(0, Math.ceil((DURATION_MS - elapsed) / 1000)));
      if (elapsed >= DURATION_MS) {
        clearInterval(interval);
        dismiss();
      }
    }, 50);

    return () => clearInterval(interval);
  }, [visible]);

  if (!visible) return null;

  const phaseIndex = progress < 35 ? 0 : progress < 75 ? 1 : 2;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#140B24] text-[#FAF7F2] transition-all duration-600 ${
        fadingOut ? 'pointer-events-none scale-105 opacity-0' : 'opacity-100'
      }`}
    >
      {/* Ambient Royal Purple & Gold Glows */}
      <div className="animate-float-slow pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-[#F59E0B]/15 blur-3xl" />
      <div className="animate-float-slow pointer-events-none absolute right-1/4 -bottom-24 h-96 w-96 rounded-full bg-[#8B5CF6]/20 blur-3xl" />

      <div className="relative flex flex-col items-center">
        {/* Multi-ring Animated Compass */}
        <div className="relative flex h-44 w-44 items-center justify-center">
          <div className="animate-ripple absolute inset-2 rounded-full border-2 border-[#FDE68A]/40" />
          <div className="animate-spin-slow absolute inset-0 rounded-full border-2 border-dashed border-[#C4B5FD]/45" />
          <div className="animate-spin-reverse absolute inset-4 rounded-full border border-[#F59E0B]/40" />

          <div className="animate-float-slow relative flex h-24 w-24 items-center justify-center rounded-3xl border border-[#FDE68A] bg-gradient-to-br from-[#FDE68A] via-[#F59E0B] to-[#D97706] text-[#140B24] shadow-[0_0_55px_rgba(245,158,11,0.5)]">
            <Compass className="h-12 w-12" />
          </div>
        </div>

        {/* Brand Wordmark */}
        <div className="animate-fade-up mt-7 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C4B5FD]/40 bg-[#C4B5FD]/10 px-4 py-1 text-[11px] font-bold tracking-[0.2em] text-[#C4B5FD] uppercase">
            <Sparkles className="h-3 w-3 text-[#FDE68A]" />
            Luxury AI Travel
          </div>
          <h1 className="mt-4 bg-gradient-to-r from-[#FAF7F2] via-[#FDE68A] to-[#F59E0B] bg-clip-text text-5xl font-black tracking-tight text-transparent sm:text-6xl">
            RoamIQ
          </h1>
          <p className="mt-2.5 h-6 text-sm font-medium tracking-wide text-[#FAF7F2]/90">
            {PHASES[phaseIndex]}
          </p>
        </div>

        {/* 5s Champagne Gold Progress Bar */}
        <div className="mt-7 w-72 sm:w-80">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#FAF7F2]/15">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#F59E0B] via-[#FDE68A] to-[#C4B5FD] transition-all duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#C4B5FD]">
            <span>Entering in {secondsLeft}s</span>
            <button
              onClick={dismiss}
              className="inline-flex items-center gap-1 font-bold text-[#FDE68A] transition hover:underline"
            >
              Skip <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
