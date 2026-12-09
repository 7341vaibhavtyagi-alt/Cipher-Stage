import React from 'react';

interface TopBarProps {
  activeView: 'setup' | 'stage';
  onSelectView: (view: 'setup' | 'stage') => void;
  onPrimaryAction: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onSelectView,
  onPrimaryAction,
}) => {
  return (
    <header className="border-b border-slate-800/80 bg-[#090D12]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3 sm:gap-8 px-4 sm:px-6 py-3.5">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectView('setup');
          }}
          className="text-base sm:text-lg font-semibold tracking-tight text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded"
        >
          CipherStage
        </a>

        <nav aria-label="Workspace navigation" className="flex items-center gap-4 sm:gap-6 text-sm font-medium">
          <button
            type="button"
            onClick={() => onSelectView('setup')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded ${
              activeView === 'setup'
                ? 'text-slate-100 underline decoration-emerald-500 decoration-2 underline-offset-8'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Setup
          </button>
          <button
            type="button"
            onClick={() => onSelectView('stage')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded ${
              activeView === 'stage'
                ? 'text-slate-100 underline decoration-emerald-500 decoration-2 underline-offset-8'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Stage
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          {activeView === 'setup' ? (
            <button
              type="button"
              onClick={onPrimaryAction}
              className="whitespace-nowrap shrink-0 rounded-lg bg-emerald-500 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#090D12]"
            >
              Open Stage
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSelectView('setup')}
              className="whitespace-nowrap shrink-0 rounded-lg border border-slate-700 bg-[#11161F] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              Edit Password
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
