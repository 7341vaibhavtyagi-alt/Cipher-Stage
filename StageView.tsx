import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  FileCode2,
  FolderGit2,
  GitBranch,
  Layers,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  Terminal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CharSlotState,
  CodeLine,
  ExtractionConfig,
  ExtractionPhase,
  PIPELINE_STAGES,
  RepoFile,
  RepoFileId,
  formatElapsedTime,
  generateHexBlock,
  generateRepoFiles,
  generateTerminalLogs,
} from '../utils/extractionEngine';
import { EntropyWaveform } from './HackerBackdrop';

interface StageViewProps {
  config: ExtractionConfig;
  phase: ExtractionPhase;
  elapsedMs: number;
  slots: CharSlotState[];
  tickSeed: number;
  cleanFrame: boolean;
  copied: boolean;
  onStartOrToggle: () => void;
  onReset: () => void;
  onBackToSetup: () => void;
  onToggleCleanFrame: () => void;
  onToggleSound: () => void;
  onCopyPassword: () => void;
}

export const StageView: React.FC<StageViewProps> = ({
  config,
  phase,
  elapsedMs,
  slots,
  tickSeed,
  cleanFrame,
  copied,
  onStartOrToggle,
  onReset,
  onBackToSetup,
  onToggleCleanFrame,
  onToggleSound,
  onCopyPassword,
}) => {
  const [editorMode, setEditorMode] = useState<'all' | 'single'>('all');
  const [selectedFileId, setSelectedFileId] = useState<RepoFileId>('cpp');

  const progressPct = useMemo(() => {
    if (phase === 'ready') return 0;
    if (phase === 'complete') return 100;
    return Math.min(99, Math.max(1, Math.round((elapsedMs / config.durationMs) * 100)));
  }, [phase, elapsedMs, config.durationMs]);

  const repoFiles = useMemo(
    () => generateRepoFiles(config.targetLabel, config.repoSlug, config.password.length),
    [config.targetLabel, config.repoSlug, config.password.length]
  );

  const lockedCount = slots.filter((s) => s.locked).length;

  const terminalLogs = useMemo(
    () =>
      generateTerminalLogs(
        config.repoSlug,
        config.targetLabel,
        config.password.length,
        progressPct,
        lockedCount,
        phase
      ),
    [config.repoSlug, config.targetLabel, config.password.length, progressPct, lockedCount, phase]
  );

  const hexRows = useMemo(
    () => generateHexBlock(tickSeed, config.password.length, progressPct),
    [tickSeed, config.password.length, progressPct]
  );

  const activeRuntime: 'cpp' | 'rust' | 'python' | 'done' | 'ready' =
    phase === 'ready'
      ? 'ready'
      : phase === 'complete'
        ? 'done'
        : progressPct < 34
          ? 'cpp'
          : progressPct < 66
            ? 'rust'
            : 'python';

  const getRuntimeVisibleLines = (file: RepoFile): number => {
    const total = file.lines.length;
    if (phase === 'ready') return Math.min(6, total);
    if (phase === 'complete' || file.runtimePhase === 'static') return total;

    if (file.runtimePhase === 'cpp') {
      const localPct = Math.min(1, progressPct / 34);
      return Math.max(6, Math.round(6 + localPct * (total - 6)));
    }
    if (file.runtimePhase === 'rust') {
      if (progressPct < 24) return 5;
      const localPct = Math.min(1, Math.max(0, (progressPct - 24) / 42));
      return Math.max(5, Math.round(5 + localPct * (total - 5)));
    }
    if (file.runtimePhase === 'python') {
      if (progressPct < 52) return 5;
      const localPct = Math.min(1, Math.max(0, (progressPct - 52) / 46));
      return Math.max(5, Math.round(5 + localPct * (total - 5)));
    }
    return total;
  };

  const singleFile = repoFiles.find((f) => f.id === selectedFileId) ?? repoFiles[0];
  const runtimeFiles = repoFiles.filter(
    (f): f is RepoFile => f.id === 'cpp' || f.id === 'rust' || f.id === 'python'
  );

  const terminalRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [terminalLogs.length]);

  const statusText =
    phase === 'ready'
      ? 'Armed'
      : phase === 'running'
        ? 'Extracting'
        : phase === 'paused'
          ? 'Paused'
          : 'Extracted';

  const toneClass = (tone: CodeLine['tone']) => {
    switch (tone) {
      case 'keyword':
        return 'text-amber-300';
      case 'fn':
        return 'text-sky-300';
      case 'accent':
        return 'text-emerald-300';
      case 'comment':
        return 'text-slate-500';
      default:
        return 'text-slate-300';
    }
  };

  return (
    <main className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6 py-4 sm:py-5" data-stage-phase={phase}>
      {/* Top Focal Anchor: Target Credential & Character Slot Array */}
      <section className="rounded-xl border border-slate-800/90 bg-[#11161F]/95 p-4 sm:p-5 backdrop-blur-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-400">
              <span className="font-mono text-slate-300">{config.repoSlug}</span>
              <span aria-hidden="true">·</span>
              <span>{config.targetLabel}</span>
              <span aria-hidden="true">·</span>
              <span>C++ / Rust / Python</span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  phase === 'complete'
                    ? 'text-emerald-400'
                    : phase === 'running'
                      ? 'text-amber-400'
                      : 'text-slate-300'
                }
              >
                {statusText}
              </span>
            </div>
            <h1 className="mt-1 text-xl sm:text-2xl font-semibold tracking-tight text-slate-100">
              {phase === 'complete'
                ? 'Password extraction complete'
                : phase === 'running'
                  ? 'Running multi-language key extraction'
                  : phase === 'paused'
                    ? 'Extraction paused'
                    : 'Ready for extraction'}
            </h1>
          </div>

          <div className="flex items-center gap-4 sm:gap-6 font-mono text-sm tabular-nums">
            <EntropyWaveform phase={phase} tickSeed={tickSeed} />
            <div className="text-right">
              <div className="text-xs font-sans text-slate-400">Elapsed</div>
              <div className="text-sm sm:text-base font-semibold text-slate-100">
                {formatElapsedTime(elapsedMs)}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs font-sans text-slate-400">Progress</div>
              <div className="text-sm sm:text-base font-semibold text-slate-100">{progressPct}%</div>
            </div>
            <div className="text-right">
              <div className="text-xs font-sans text-slate-400">Resolved</div>
              <div className="text-sm sm:text-base font-semibold text-slate-100">
                {lockedCount}/{slots.length}
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div
          className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-800"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Extraction progress"
        >
          <div
            className={`h-full transition-all duration-150 ${
              phase === 'complete' ? 'bg-emerald-500' : 'bg-amber-400'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Character Lock-In Slots */}
        <div
          data-testid="password-slot-array"
          className="mt-4 flex flex-wrap items-center gap-2"
        >
          {slots.map((slot) => (
            <div
              key={slot.index}
              data-locked={slot.locked ? 'true' : 'false'}
              className={`flex h-11 min-w-[2.35rem] px-2 items-center justify-center rounded-lg border font-mono text-lg font-semibold transition-colors duration-150 sm:h-12 sm:min-w-[2.65rem] ${
                slot.locked
                  ? 'animate-slot-pop border-emerald-500/75 bg-emerald-500/12 text-emerald-300'
                  : slot.isActiveScan
                    ? 'border-amber-400/85 bg-amber-500/12 text-amber-300'
                    : 'border-slate-800 bg-[#090D12] text-slate-500'
              }`}
            >
              {slot.displayChar}
            </div>
          ))}
        </div>

        {phase === 'complete' && (
          <div
            data-testid="extracted-password-result"
            className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-emerald-500/45 bg-emerald-500/10 px-4 py-3"
          >
            <div className="min-w-0">
              <div className="text-xs font-medium text-emerald-300">Extracted password</div>
              <div className="mt-0.5 truncate font-mono text-lg font-semibold tracking-wide text-slate-100">
                {config.password}
              </div>
            </div>
            <button
              type="button"
              onClick={onCopyPassword}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? 'Copied' : 'Copy Password'}</span>
            </button>
          </div>
        )}

        {/* Stage Action Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onStartOrToggle}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              {phase === 'running' ? (
                <>
                  <Pause className="h-4 w-4" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  <span>
                    {phase === 'paused'
                      ? 'Resume'
                      : phase === 'complete'
                        ? 'Run Again'
                        : 'Start Extraction'}
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onReset}
              disabled={phase === 'ready'}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-slate-700 bg-[#090D12] px-3.5 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800/70 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={config.soundEnabled}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-800 bg-[#090D12] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              {config.soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-slate-500" />
              )}
              <span>{config.soundEnabled ? 'Sound On' : 'Muted'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleCleanFrame}
              aria-pressed={cleanFrame}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-800 bg-[#090D12] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              {cleanFrame ? (
                <Minimize2 className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5 text-slate-400" />
              )}
              <span>{cleanFrame ? 'Show Header' : 'Clean Frame'}</span>
            </button>

            <button
              type="button"
              onClick={onBackToSetup}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-800 bg-[#090D12] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <Settings2 className="h-3.5 w-3.5 text-slate-400" />
              <span>Edit Password</span>
            </button>
          </div>
        </div>
      </section>

      {/* GitHub Repository Code Workbench */}
      <section className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12 items-stretch">
        {/* Left: GitHub Repository File Tree */}
        <aside className="lg:col-span-3 flex flex-col rounded-xl border border-slate-800/90 bg-[#11161F]/95 backdrop-blur-sm">
          <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 px-4 py-3">
            <div className="flex items-center gap-2 min-w-0">
              <FolderGit2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span className="truncate font-mono text-xs font-semibold text-slate-200">
                {config.repoSlug}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400 shrink-0">
              <GitBranch className="h-3 w-3" />
              main
            </span>
          </div>

          <div className="p-2 space-y-1 flex-1" role="navigation" aria-label="Repository files">
            {repoFiles.map((file) => {
              const isSelected = editorMode === 'single' && selectedFileId === file.id;
              const isRuntimeActive =
                phase === 'running' && activeRuntime === file.runtimePhase;
              const isRuntimeDone =
                phase === 'complete' ||
                (file.runtimePhase === 'cpp' && progressPct >= 34) ||
                (file.runtimePhase === 'rust' && progressPct >= 66) ||
                (file.runtimePhase === 'python' && progressPct >= 100);

              return (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => {
                    setSelectedFileId(file.id);
                    setEditorMode('single');
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                    isSelected
                      ? 'bg-slate-800 text-slate-100'
                      : isRuntimeActive
                        ? 'bg-amber-500/10 text-amber-200'
                        : 'text-slate-300 hover:bg-slate-800/50 hover:text-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <FileCode2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span className="truncate font-mono">{file.shortName}</span>
                  </span>
                  <span
                    className={`shrink-0 font-mono text-[11px] ${
                      isRuntimeActive
                        ? 'text-amber-300'
                        : isRuntimeDone && file.runtimePhase !== 'static'
                          ? 'text-emerald-400'
                          : 'text-slate-500'
                    }`}
                  >
                    {file.languageLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* GitHub Repository Language Composition Bar */}
          <div className="border-t border-slate-800/80 px-4 py-3">
            <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div className="bg-sky-400" style={{ width: '38%' }} />
              <div className="bg-amber-400" style={{ width: '34%' }} />
              <div className="bg-emerald-400" style={{ width: '28%' }} />
            </div>
            <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-slate-400 tabular-nums">
              <span className="text-sky-300">C++ 38%</span>
              <span className="text-amber-300">Rust 34%</span>
              <span className="text-emerald-300">Python 28%</span>
            </div>
          </div>
        </aside>

        {/* Center: All-in-One Multi-Language Runner OR Single File Inspector */}
        <div className="lg:col-span-5 flex flex-col rounded-xl border border-slate-800/90 bg-[#11161F]/95 backdrop-blur-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 px-4 py-2.5">
            <h2 className="text-xs font-semibold text-slate-200">
              {editorMode === 'all' ? 'Multi-language runtime (C++ · Rust · Python)' : singleFile.path}
            </h2>
            <div className="flex items-center gap-1 rounded-md border border-slate-800 bg-[#090D12] p-0.5">
              <button
                type="button"
                onClick={() => setEditorMode('all')}
                className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                  editorMode === 'all'
                    ? 'bg-slate-800 text-slate-100'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Layers className="h-3 w-3" />
                <span>All 3 Live</span>
              </button>
              <button
                type="button"
                onClick={() => setEditorMode('single')}
                className={`rounded px-2 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                  editorMode === 'single'
                    ? 'bg-slate-800 text-slate-100'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Single File
              </button>
            </div>
          </div>

          {editorMode === 'all' ? (
            <div
              data-testid="all-languages-runner"
              className="grid grid-cols-1 divide-y divide-slate-800/80 bg-[#0B1016]"
            >
              {runtimeFiles.map((file) => {
                const visibleCount = getRuntimeVisibleLines(file);
                const isActive = phase === 'running' && activeRuntime === file.runtimePhase;
                const isDone =
                  phase === 'complete' ||
                  (file.runtimePhase === 'cpp' && progressPct >= 34) ||
                  (file.runtimePhase === 'rust' && progressPct >= 66) ||
                  (file.runtimePhase === 'python' && progressPct >= 100);
                const sliceStart = Math.max(0, visibleCount - 5);
                const sliceLines = file.lines.slice(sliceStart, visibleCount);

                return (
                  <div
                    key={file.id}
                    className={`relative overflow-hidden px-3.5 py-2.5 transition-colors ${
                      isActive ? 'bg-amber-500/[0.04]' : ''
                    }`}
                  >
                    {isActive && (
                      <div
                        aria-hidden="true"
                        className="animate-scan-sweep pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-transparent via-amber-400/10 to-transparent"
                      />
                    )}
                    <div className="mb-1.5 flex items-center justify-between text-[11px] font-mono">
                      <span className="font-semibold text-slate-200">
                        {file.path}
                      </span>
                      <span
                        className={
                          isDone
                            ? 'text-emerald-400'
                            : isActive
                              ? 'text-amber-300'
                              : 'text-slate-500'
                        }
                      >
                        {file.languageLabel} · {isDone ? 'Done' : isActive ? 'Running' : 'Queued'}
                      </span>
                    </div>
                    <div className="font-mono text-[11px] leading-[1.35rem]">
                      {sliceLines.map((line, idx) => {
                        const isCursorLine = isActive && idx === sliceLines.length - 1;
                        return (
                          <div
                            key={line.lineNumber}
                            className={`flex gap-3 rounded px-1 ${
                              isCursorLine ? 'bg-amber-500/10' : ''
                            }`}
                          >
                            <span className="w-5 shrink-0 select-none text-right tabular-nums text-slate-600">
                              {line.lineNumber}
                            </span>
                            <code className={`truncate ${toneClass(line.tone)}`}>
                              {line.text || ' '}
                              {isCursorLine && (
                                <span
                                  aria-hidden="true"
                                  className="animate-cursor-blink ml-1 inline-block h-3 w-1.5 align-middle bg-amber-300"
                                />
                              )}
                            </code>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="terminal-scroll h-[338px] overflow-auto bg-[#0B1016] p-3.5 font-mono text-xs leading-5">
              {singleFile.lines.slice(0, getRuntimeVisibleLines(singleFile)).map((line, idx, arr) => {
                const isCursorLine =
                  phase === 'running' &&
                  activeRuntime === singleFile.runtimePhase &&
                  idx === arr.length - 1;
                return (
                  <div
                    key={line.lineNumber}
                    className={`flex gap-3 rounded px-2 py-0.5 ${
                      isCursorLine ? 'bg-amber-500/10' : ''
                    }`}
                  >
                    <span className="w-6 shrink-0 select-none text-right tabular-nums text-slate-600">
                      {line.lineNumber}
                    </span>
                    <code className={`whitespace-pre ${toneClass(line.tone)}`}>
                      {line.text || ' '}
                      {isCursorLine && (
                        <span
                          aria-hidden="true"
                          className="animate-cursor-blink ml-1 inline-block h-3.5 w-1.5 align-middle bg-amber-300"
                        />
                      )}
                    </code>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Hacker Terminal Output + Pipeline & Hex Memory Slice */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="rounded-xl border border-slate-800/90 bg-[#11161F]/95 backdrop-blur-sm flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-2.5">
              <span className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                <Terminal className="h-3.5 w-3.5 text-emerald-400" />
                <span>Terminal output</span>
              </span>
              <span className="font-mono text-[11px] tabular-nums text-slate-400">
                {PIPELINE_STAGES.filter((s) => progressPct >= s.thresholdPct).length}/4 stages
              </span>
            </div>
            <div
              ref={terminalRef}
              data-testid="hacker-terminal-log"
              className="terminal-scroll h-[142px] overflow-y-auto bg-[#0B1016] px-3.5 py-2.5 font-mono text-[11px] leading-5"
            >
              {terminalLogs.map((log) => (
                <div
                  key={log.id}
                  className={
                    log.tone === 'cmd'
                      ? 'text-slate-200'
                      : log.tone === 'cpp'
                        ? 'text-sky-300'
                        : log.tone === 'rust'
                          ? 'text-amber-300'
                          : log.tone === 'python' || log.tone === 'success'
                            ? 'text-emerald-300'
                            : 'text-slate-400'
                  }
                >
                  {log.text}
                </div>
              ))}
            </div>
          </div>

          <div className="flex-1 rounded-xl border border-slate-800/90 bg-[#11161F]/95 backdrop-blur-sm flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-2.5">
              <h2 className="text-xs font-semibold text-slate-200">Memory buffer slice</h2>
              <span className="font-mono text-[11px] tabular-nums text-slate-400">
                {config.password.length * 16} B frame
              </span>
            </div>
            <div className="flex-1 overflow-x-auto bg-[#0B1016] px-3.5 py-2.5 font-mono text-[11px] leading-5 tabular-nums">
              {hexRows.map((row) => (
                <div
                  key={row.offset}
                  className={`flex items-center justify-between gap-2 rounded px-1.5 ${
                    row.highlighted ? 'bg-emerald-500/12 text-emerald-300' : 'text-slate-400'
                  }`}
                >
                  <span className="text-slate-500 shrink-0">{row.offset}</span>
                  <span className="tracking-wider">{row.bytes.join(' ')}</span>
                  <span className="text-slate-500 shrink-0">{row.ascii}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
