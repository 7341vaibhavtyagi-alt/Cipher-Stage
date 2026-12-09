import React, { useEffect, useRef } from 'react';
import { ExtractionPhase } from '../utils/extractionEngine';

interface HackerBackdropProps {
  active: boolean;
}

const MATRIX_CHARS = '0123456789ABCDEF#$%*@';

export const HackerBackdrop: React.FC<HackerBackdropProps> = ({ active }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const colWidth = 22;
    let columns = Math.max(1, Math.floor(width / colWidth));
    let drops: number[] = Array.from({ length: columns }, (_, i) => (i * 7) % 35);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      columns = Math.max(1, Math.floor(width / colWidth));
      drops = Array.from({ length: columns }, (_, i) => (drops[i] ?? (i * 7) % 35));
    };

    resize();
    window.addEventListener('resize', resize);

    if (reducedMotion) {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.08)';
      ctx.font = '12px "JetBrains Mono", monospace';
      for (let i = 0; i < columns; i++) {
        const ch = MATRIX_CHARS[i % MATRIX_CHARS.length];
        ctx.fillText(ch, i * colWidth, ((i * 53) % Math.max(120, height)));
      }
      return () => window.removeEventListener('resize', resize);
    }

    let rafId = 0;
    let lastDraw = 0;

    const draw = (now: number) => {
      const interval = activeRef.current ? 48 : 110;
      if (now - lastDraw >= interval) {
        lastDraw = now;
        ctx.fillStyle = 'rgba(7, 10, 15, 0.22)';
        ctx.fillRect(0, 0, width, height);
        ctx.font = '12px "JetBrains Mono", monospace';

        for (let i = 0; i < columns; i++) {
          const char = MATRIX_CHARS[(i * 13 + Math.floor(drops[i])) % MATRIX_CHARS.length];
          const x = i * colWidth;
          const y = drops[i] * 18;
          ctx.fillStyle = activeRef.current
            ? i % 5 === 0
              ? 'rgba(245, 158, 11, 0.22)'
              : 'rgba(16, 185, 129, 0.20)'
            : 'rgba(16, 185, 129, 0.08)';
          ctx.fillText(char, x, y);

          if (y > height && Math.random() > 0.96) {
            drops[i] = 0;
          } else {
            drops[i] += activeRef.current ? 1.15 : 0.45;
          }
        }
      }
      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="hacker-matrix-canvas"
      className="pointer-events-none fixed inset-0 z-0 opacity-85"
    />
  );
};

interface EntropyWaveformProps {
  phase: ExtractionPhase;
  tickSeed: number;
}

export const EntropyWaveform: React.FC<EntropyWaveformProps> = ({ phase, tickSeed }) => {
  const barCount = 24;
  const bars = Array.from({ length: barCount }, (_, idx) => {
    if (phase === 'ready') {
      return 22 + ((idx * 11) % 18);
    }
    if (phase === 'complete') {
      return 84;
    }
    const wave = Math.sin((tickSeed * 0.45) + idx * 0.55) * 32;
    const jitter = ((idx * 17 + tickSeed * 7) % 24);
    return Math.min(96, Math.max(16, Math.round(46 + wave + jitter * 0.5)));
  });

  return (
    <div
      aria-hidden="true"
      className="hidden sm:flex h-7 items-end gap-[3px] rounded-md border border-slate-800/90 bg-[#090D12] px-2.5 py-1.5"
    >
      {bars.map((heightPct, idx) => (
        <span
          key={idx}
          className={`w-[3px] rounded-full transition-all duration-100 ${
            phase === 'complete'
              ? 'bg-emerald-400'
              : phase === 'running'
                ? 'bg-amber-400/90'
                : 'bg-slate-600'
          }`}
          style={{ height: `${heightPct}%` }}
        />
      ))}
    </div>
  );
};
