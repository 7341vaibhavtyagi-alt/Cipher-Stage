import React, { useState } from 'react';
import { Eye, EyeOff, Volume2, VolumeX, ArrowRight, RotateCcw, GitBranch, Download } from 'lucide-react';
import {
  DEMO_PRESETS,
  DemoPreset,
  DurationPreset,
  ExtractionConfig,
  MAX_PASSWORD_LENGTH,
  ValidationErrors,
} from '../utils/extractionEngine';
import { triggerStandaloneHtmlDownload } from '../utils/standaloneHtml';

interface SetupViewProps {
  config: ExtractionConfig;
  errors: ValidationErrors;
  onChange: (next: ExtractionConfig) => void;
  onOpenStage: () => void;
  onResetDefaults: () => void;
}

const DURATION_OPTIONS: { value: DurationPreset; label: string }[] = [
  { value: 6000, label: '6s Quick' },
  { value: 12000, label: '12s Standard' },
  { value: 20000, label: '20s Dramatic' },
];

export const SetupView: React.FC<SetupViewProps> = ({
  config,
  errors,
  onChange,
  onOpenStage,
  onResetDefaults,
}) => {
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onOpenStage();
  };

  const applyPreset = (preset: DemoPreset) => {
    onChange({
      ...config,
      targetLabel: preset.targetLabel,
      repoSlug: preset.repoSlug,
      password: preset.password,
      language: preset.language,
      durationMs: preset.durationMs,
    });
  };

  return (
    <main className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 py-8 sm:py-10">
      <div className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-100 [text-wrap:balance] sm:text-4xl">
          Prepare your password extraction take
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-400">
          Enter your real password off-camera below, then open the GitHub code stage. C++, Rust, and Python modules execute together on stage before revealing your typed password.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#11161F]/95 p-6 sm:p-8 backdrop-blur-sm"
        >
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between gap-4">
                <label htmlFor="target-password" className="block text-sm font-medium text-slate-200">
                  Real password to extract
                </label>
                <span className="font-mono text-xs tabular-nums text-slate-400">
                  {config.password.length} / {MAX_PASSWORD_LENGTH} chars
                </span>
              </div>
              <div className="relative mt-2">
                <input
                  id="target-password"
                  type={showPassword ? 'text' : 'password'}
                  value={config.password}
                  maxLength={MAX_PASSWORD_LENGTH}
                  onChange={(e) => onChange({ ...config, password: e.target.value })}
                  placeholder="Type the password you want revealed..."
                  autoComplete="off"
                  spellCheck={false}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'password-error' : 'password-help'}
                  className={`w-full rounded-lg border bg-[#090D12] py-3 pl-4 pr-12 font-mono text-base text-slate-100 placeholder:font-sans placeholder:text-slate-500 focus:outline-none focus:ring-2 ${
                    errors.password
                      ? 'border-red-500/80 focus:ring-red-500/40'
                      : 'border-slate-700/80 focus:border-emerald-500 focus:ring-emerald-500/30'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-2 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password ? (
                <p id="password-error" role="alert" className="mt-2 text-sm text-red-400">
                  {errors.password}
                </p>
              ) : (
                <p id="password-help" className="mt-2 text-xs text-slate-400">
                  Stored locally in your browser only. Hidden automatically when you enter Stage mode.
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="target-label" className="block text-sm font-medium text-slate-200">
                  Target system label
                </label>
                <input
                  id="target-label"
                  type="text"
                  value={config.targetLabel}
                  maxLength={48}
                  onChange={(e) => onChange({ ...config, targetLabel: e.target.value })}
                  placeholder="e.g., Studio Vault Archive"
                  aria-invalid={Boolean(errors.targetLabel)}
                  aria-describedby={errors.targetLabel ? 'label-error' : undefined}
                  className={`mt-2 w-full rounded-lg border bg-[#090D12] px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 ${
                    errors.targetLabel
                      ? 'border-red-500/80 focus:ring-red-500/40'
                      : 'border-slate-700/80 focus:border-emerald-500 focus:ring-emerald-500/30'
                  }`}
                />
                {errors.targetLabel && (
                  <p id="label-error" role="alert" className="mt-2 text-sm text-red-400">
                    {errors.targetLabel}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="repo-slug" className="block text-sm font-medium text-slate-200">
                  GitHub repository name
                </label>
                <div className="relative mt-2">
                  <GitBranch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    id="repo-slug"
                    type="text"
                    value={config.repoSlug}
                    maxLength={48}
                    onChange={(e) => onChange({ ...config, repoSlug: e.target.value })}
                    placeholder="cipherstage/vault-extractor"
                    aria-invalid={Boolean(errors.repoSlug)}
                    aria-describedby={errors.repoSlug ? 'repo-error' : undefined}
                    className={`w-full rounded-lg border bg-[#090D12] py-2.5 pl-10 pr-4 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 ${
                      errors.repoSlug
                        ? 'border-red-500/80 focus:ring-red-500/40'
                        : 'border-slate-700/80 focus:border-emerald-500 focus:ring-emerald-500/30'
                    }`}
                  />
                </div>
                {errors.repoSlug && (
                  <p id="repo-error" role="alert" className="mt-2 text-sm text-red-400">
                    {errors.repoSlug}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <span className="block text-sm font-medium text-slate-200">Extraction pipeline</span>
                <div className="mt-2 rounded-lg border border-slate-800 bg-[#090D12] px-3.5 py-2.5 text-xs text-slate-300">
                  C++ Probe <span className="text-slate-600">+</span> Rust Entropy <span className="text-slate-600">+</span> Python Decoder
                </div>
              </div>

              <div>
                <span className="block text-sm font-medium text-slate-200">Sequence duration</span>
                <div
                  role="group"
                  aria-label="Sequence duration"
                  className="mt-2 grid grid-cols-3 gap-1 rounded-lg bg-[#090D12] p-1 border border-slate-800"
                >
                  {DURATION_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onChange({ ...config, durationMs: opt.value })}
                      className={`whitespace-nowrap rounded-md px-2 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                        config.durationMs === opt.value
                          ? 'bg-slate-800 text-slate-100'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/80 pt-5">
              <button
                type="button"
                onClick={() => onChange({ ...config, soundEnabled: !config.soundEnabled })}
                aria-pressed={config.soundEnabled}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700/80 bg-[#090D12] px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                {config.soundEnabled ? (
                  <Volume2 className="h-4 w-4 text-emerald-400" />
                ) : (
                  <VolumeX className="h-4 w-4 text-slate-500" />
                )}
                <span>Sound effects: {config.soundEnabled ? 'On' : 'Off'}</span>
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onResetDefaults}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium text-slate-400 transition-colors hover:bg-slate-800/70 hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#11161F]"
                >
                  <span>Open Recording Stage</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </form>

        <aside className="lg:col-span-5 space-y-6">
          <div className="rounded-xl border border-slate-800 bg-[#11161F]/95 p-6 backdrop-blur-sm">
            <h2 className="text-base font-semibold text-slate-100">Quick demo presets</h2>
            <p className="mt-1 text-sm text-slate-400">
              Load a sample repository and password in one click to preview the full C++, Rust, and Python sequence.
            </p>
            <div className="mt-4 divide-y divide-slate-800/80">
              {DEMO_PRESETS.map((preset) => (
                <div key={preset.id} className="flex items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-0">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-200 truncate">{preset.name}</div>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-400">
                      <span className="truncate font-mono">{preset.repoSlug}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums shrink-0">{preset.durationMs / 1000}s</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => applyPreset(preset)}
                    aria-label={`Use ${preset.name} preset`}
                    className="whitespace-nowrap shrink-0 rounded-md border border-slate-700 bg-[#090D12] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-500/60 hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                  >
                    Use preset
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#11161F]/95 p-6 backdrop-blur-sm">
            <h2 className="text-base font-semibold text-slate-100">Standalone GitHub export</h2>
            <p className="mt-1.5 text-sm text-slate-400">
              Download a single self-contained <span className="font-mono text-slate-200">index.html</span> file you can open directly in any browser or upload straight to a GitHub Pages repo.
            </p>
            <button
              type="button"
              onClick={triggerStandaloneHtmlDownload}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-[#090D12] px-4 py-2.5 text-sm font-medium text-slate-100 transition-colors hover:border-emerald-500/60 hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <Download className="h-4 w-4 text-emerald-400" />
              <span>Download index.html</span>
            </button>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#11161F]/95 p-6 backdrop-blur-sm">
            <h2 className="text-base font-semibold text-slate-100">Creator recording tips</h2>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-400">
              <li>1. Type your real password here, then open the Stage before starting your screen recorder.</li>
              <li>2. All three modules (C++, Rust, and Python) animate live inside the GitHub repository runner.</li>
              <li>3. Press Spacebar on the Stage to trigger extraction hands-free, or toggle Clean Frame to hide navigation.</li>
            </ul>
          </div>
        </aside>
      </div>
    </main>
  );
};
