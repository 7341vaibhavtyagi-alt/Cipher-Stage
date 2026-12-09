import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HackerBackdrop } from './components/HackerBackdrop';
import { SetupView } from './components/SetupView';
import { StageView } from './components/StageView';
import { TopBar } from './components/TopBar';
import {
  DEFAULT_CONFIG,
  DEMO_PRESETS,
  ExtractionConfig,
  ExtractionPhase,
  ValidationErrors,
  computeCharLockSchedule,
  getCharSlotsAtTime,
  validateConfig,
} from './utils/extractionEngine';
import { soundEngine } from './utils/soundEffects';

const STORAGE_KEY = 'cipherstage_config_v1';

function loadInitialConfig(): { config: ExtractionConfig; autostart: boolean } {
  let autostart = false;
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    autostart = params.get('autostart') === '1';
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<ExtractionConfig>;
        const merged: ExtractionConfig = {
          password: typeof parsed.password === 'string' ? parsed.password : '',
          targetLabel:
            typeof parsed.targetLabel === 'string' && parsed.targetLabel.trim()
              ? parsed.targetLabel
              : DEFAULT_CONFIG.targetLabel,
          repoSlug:
            typeof parsed.repoSlug === 'string' && parsed.repoSlug.trim()
              ? parsed.repoSlug
              : DEFAULT_CONFIG.repoSlug,
          language:
            parsed.language === 'cpp' || parsed.language === 'rust' || parsed.language === 'python'
              ? parsed.language
              : DEFAULT_CONFIG.language,
          durationMs:
            parsed.durationMs === 6000 || parsed.durationMs === 12000 || parsed.durationMs === 20000
              ? parsed.durationMs
              : DEFAULT_CONFIG.durationMs,
          soundEnabled:
            typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : DEFAULT_CONFIG.soundEnabled,
        };
        if (autostart && !merged.password) {
          merged.password = DEMO_PRESETS[0].password;
          merged.targetLabel = DEMO_PRESETS[0].targetLabel;
          merged.repoSlug = DEMO_PRESETS[0].repoSlug;
        }
        return { config: merged, autostart };
      }
    } catch {
      // Ignore storage errors
    }
  }

  if (autostart) {
    return {
      config: {
        ...DEFAULT_CONFIG,
        password: DEMO_PRESETS[0].password,
        targetLabel: DEMO_PRESETS[0].targetLabel,
        repoSlug: DEMO_PRESETS[0].repoSlug,
      },
      autostart: true,
    };
  }

  return { config: DEFAULT_CONFIG, autostart: false };
}

export default function App() {
  const initial = useMemo(() => loadInitialConfig(), []);
  const [config, setConfig] = useState<ExtractionConfig>(initial.config);
  const [activeView, setActiveView] = useState<'setup' | 'stage'>(
    initial.autostart ? 'stage' : 'setup'
  );
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [phase, setPhase] = useState<ExtractionPhase>('ready');
  const [elapsedMs, setElapsedMs] = useState(0);
  const [tickSeed, setTickSeed] = useState(0);
  const [cleanFrame, setCleanFrame] = useState(false);
  const [copied, setCopied] = useState(false);

  const prevLockedCountRef = useRef(0);
  const lastSoundTickRef = useRef(0);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage errors
    }
  }, [config]);

  const schedule = useMemo(
    () => computeCharLockSchedule(config.password, config.durationMs),
    [config.password, config.durationMs]
  );

  const slots = useMemo(
    () => getCharSlotsAtTime(config.password, schedule, elapsedMs, phase, tickSeed),
    [config.password, schedule, elapsedMs, phase, tickSeed]
  );

  useEffect(() => {
    if (phase !== 'running') return;

    const lockedCount = slots.filter((s) => s.locked).length;
    if (lockedCount > prevLockedCountRef.current) {
      soundEngine.playCharLock(config.soundEnabled, lockedCount);
      prevLockedCountRef.current = lockedCount;
    }
  }, [slots, phase, config.soundEnabled]);

  useEffect(() => {
    if (phase !== 'running') return;

    let lastFrameTime = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const delta = Math.min(100, now - lastFrameTime);
      lastFrameTime = now;

      setElapsedMs((prev) => {
        const next = prev + delta;
        if (next >= config.durationMs) {
          setPhase('complete');
          soundEngine.playComplete(config.soundEnabled);
          return config.durationMs;
        }
        return next;
      });

      setTickSeed((prev) => prev + 1);

      if (now - lastSoundTickRef.current > 95) {
        soundEngine.playTick(config.soundEnabled);
        lastSoundTickRef.current = now;
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, config.durationMs, config.soundEnabled]);

  const handleOpenStage = useCallback(() => {
    const nextErrors = validateConfig(config);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    setPhase('ready');
    setElapsedMs(0);
    setTickSeed(0);
    prevLockedCountRef.current = 0;
    setCopied(false);
    setActiveView('stage');
  }, [config]);

  const handleSelectView = useCallback(
    (nextView: 'setup' | 'stage') => {
      if (nextView === 'stage') {
        handleOpenStage();
      } else {
        setPhase('ready');
        setElapsedMs(0);
        setCleanFrame(false);
        setActiveView('setup');
      }
    },
    [handleOpenStage]
  );

  const handleStartOrToggle = useCallback(() => {
    if (!config.password) {
      handleSelectView('setup');
      return;
    }

    if (phase === 'ready' || phase === 'complete') {
      prevLockedCountRef.current = 0;
      setCopied(false);
      setElapsedMs(0);
      setTickSeed(0);
      setPhase('running');
    } else if (phase === 'running') {
      setPhase('paused');
    } else if (phase === 'paused') {
      setPhase('running');
    }
  }, [config.password, phase, handleSelectView]);

  const handleReset = useCallback(() => {
    prevLockedCountRef.current = 0;
    setPhase('ready');
    setElapsedMs(0);
    setTickSeed(0);
    setCopied(false);
  }, []);

  const handleCopyPassword = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(config.password);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }, [config.password]);

  useEffect(() => {
    if (activeView !== 'stage') return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        handleStartOrToggle();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleReset();
      } else if (e.key === 'Escape' && cleanFrame) {
        setCleanFrame(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeView, cleanFrame, handleReset, handleStartOrToggle]);

  return (
    <div className="relative min-h-screen bg-[#070A0F] text-slate-100">
      <HackerBackdrop active={activeView === 'stage' && phase === 'running'} />

      {!cleanFrame && (
        <div className="relative z-20">
          <TopBar
            activeView={activeView}
            onSelectView={handleSelectView}
            onPrimaryAction={activeView === 'setup' ? handleOpenStage : handleStartOrToggle}
          />
        </div>
      )}

      {activeView === 'setup' ? (
        <SetupView
          config={config}
          errors={errors}
          onChange={(next) => {
            setConfig(next);
            if (errors.password || errors.targetLabel || errors.repoSlug) {
              setErrors(validateConfig(next));
            }
          }}
          onOpenStage={handleOpenStage}
          onResetDefaults={() => {
            setConfig(DEFAULT_CONFIG);
            setErrors({});
          }}
        />
      ) : (
        <StageView
          config={config}
          phase={phase}
          elapsedMs={elapsedMs}
          slots={slots}
          tickSeed={tickSeed}
          cleanFrame={cleanFrame}
          copied={copied}
          onStartOrToggle={handleStartOrToggle}
          onReset={handleReset}
          onBackToSetup={() => handleSelectView('setup')}
          onToggleCleanFrame={() => setCleanFrame((prev) => !prev)}
          onToggleSound={() => setConfig((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
          onCopyPassword={handleCopyPassword}
        />
      )}
    </div>
  );
}
