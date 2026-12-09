export function buildStandaloneHtml(): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>CipherStage — Password Extraction Studio</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    :root {
      --bg: #070A0F;
      --surface: #11161F;
      --surface-deep: #0B1016;
      --input-bg: #090D12;
      --border: #1E293B;
      --border-soft: rgba(30, 41, 59, 0.8);
      --text: #F1F5F9;
      --muted: #94A3B8;
      --dim: #64748B;
      --emerald: #10B981;
      --emerald-hover: #34D399;
      --amber: #F59E0B;
      --sky: #38BDF8;
      --red: #F87171;
      --sans: "Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, sans-serif;
      --mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }
    html, body {
      margin: 0;
      min-height: 100%;
      background: var(--bg);
      color: var(--text);
      font-family: var(--sans);
      -webkit-font-smoothing: antialiased;
    }
    #matrix-canvas {
      position: fixed;
      inset: 0;
      z-index: 0;
      pointer-events: none;
      opacity: 0.85;
    }
    .app-shell { position: relative; z-index: 10; min-height: 100vh; }
    header {
      position: relative;
      z-index: 20;
      border-bottom: 1px solid var(--border-soft);
      background: rgba(9, 13, 18, 0.95);
      backdrop-filter: blur(6px);
    }
    .header-inner {
      max-width: 1320px;
      margin: 0 auto;
      padding: 14px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 24px;
    }
    .brand {
      font-size: 18px;
      font-weight: 600;
      letter-spacing: -0.02em;
      color: var(--text);
      text-decoration: none;
      white-space: nowrap;
    }
    nav { display: flex; align-items: center; gap: 20px; }
    .nav-btn {
      background: none;
      border: none;
      color: var(--muted);
      font: 500 14px var(--sans);
      cursor: pointer;
      padding: 4px 2px;
      white-space: nowrap;
    }
    .nav-btn:hover { color: var(--text); }
    .nav-btn.active {
      color: var(--text);
      text-decoration: underline;
      text-decoration-color: var(--emerald);
      text-decoration-thickness: 2px;
      text-underline-offset: 8px;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      border-radius: 8px;
      font: 600 13px var(--sans);
      padding: 9px 16px;
      cursor: pointer;
      border: 1px solid transparent;
      white-space: nowrap;
      transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
    }
    .btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .btn-primary { background: var(--emerald); color: #020617; }
    .btn-primary:hover:not(:disabled) { background: var(--emerald-hover); }
    .btn-secondary {
      background: var(--input-bg);
      color: #E2E8F0;
      border-color: #334155;
      font-weight: 500;
    }
    .btn-secondary:hover:not(:disabled) { border-color: #475569; background: #1E293B; }
    .btn-ghost { background: transparent; color: var(--muted); font-weight: 500; }
    .btn-ghost:hover { background: rgba(30, 41, 59, 0.7); color: var(--text); }

    main { max-width: 1320px; margin: 0 auto; padding: 28px 24px; }
    .hero { max-width: 680px; margin-bottom: 28px; }
    .hero h1 { margin: 0; font-size: clamp(26px, 3vw, 34px); font-weight: 600; letter-spacing: -0.02em; }
    .hero p { margin: 10px 0 0; color: var(--muted); line-height: 1.6; font-size: 15px; }

    .grid-setup { display: grid; grid-template-columns: 1fr; gap: 28px; }
    @media (min-width: 1024px) {
      .grid-setup { grid-template-columns: 7fr 5fr; align-items: start; }
    }
    .card {
      border-radius: 12px;
      border: 1px solid var(--border);
      background: rgba(17, 22, 31, 0.95);
      backdrop-filter: blur(6px);
    }
    .card-pad { padding: 24px; }
    .field { margin-bottom: 20px; }
    .field-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 8px; }
    label { font-size: 13px; font-weight: 500; color: #E2E8F0; display: block; }
    .input-wrap { position: relative; }
    input[type="text"], input[type="password"] {
      width: 100%;
      border-radius: 8px;
      border: 1px solid #334155;
      background: var(--input-bg);
      color: var(--text);
      padding: 11px 14px;
      font-size: 14px;
      outline: none;
    }
    input.mono { font-family: var(--mono); }
    input:focus { border-color: var(--emerald); box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.2); }
    .eye-btn {
      position: absolute;
      right: 8px;
      top: 50%;
      transform: translateY(-50%);
      background: transparent;
      border: none;
      color: var(--muted);
      cursor: pointer;
      padding: 6px 8px;
      font-size: 12px;
      font-family: var(--sans);
      border-radius: 6px;
    }
    .eye-btn:hover { background: #1E293B; color: var(--text); }
    .error-msg { margin: 8px 0 0; color: var(--red); font-size: 13px; }
    .help-msg { margin: 8px 0 0; color: var(--muted); font-size: 12px; }
    .two-col { display: grid; grid-template-columns: 1fr; gap: 16px; }
    @media (min-width: 640px) { .two-col { grid-template-columns: 1fr 1fr; } }

    .seg {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 4px;
      padding: 4px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--input-bg);
      margin-top: 8px;
    }
    .seg button {
      background: transparent;
      border: none;
      border-radius: 6px;
      color: var(--muted);
      padding: 8px 6px;
      font: 500 12px var(--sans);
      cursor: pointer;
      white-space: nowrap;
    }
    .seg button.active { background: #1E293B; color: var(--text); }

    .preset-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 13px 0;
      border-top: 1px solid var(--border-soft);
    }
    .preset-item:first-child { border-top: none; padding-top: 4px; }
    .preset-item:last-child { padding-bottom: 0; }
    .mono { font-family: var(--mono); font-variant-numeric: tabular-nums; }

    /* Stage */
    .stage-top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: 16px; }
    .meta-line { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 12px; color: var(--muted); }
    .stage-title { margin: 6px 0 0; font-size: 22px; font-weight: 600; }
    .metrics { display: flex; align-items: center; gap: 20px; }
    .metric-label { font-size: 11px; color: var(--muted); text-align: right; }
    .metric-val { font-size: 15px; font-weight: 600; font-family: var(--mono); font-variant-numeric: tabular-nums; text-align: right; }
    .waveform {
      display: none;
      align-items: flex-end;
      gap: 3px;
      height: 28px;
      padding: 6px 10px;
      border-radius: 6px;
      border: 1px solid var(--border);
      background: var(--input-bg);
    }
    @media (min-width: 640px) { .waveform { display: flex; } }
    .wave-bar { width: 3px; border-radius: 99px; background: #475569; transition: height 0.1s ease, background 0.15s ease; }

    .progress-track {
      margin-top: 16px;
      height: 6px;
      width: 100%;
      border-radius: 999px;
      background: #1E293B;
      overflow: hidden;
    }
    .progress-fill { height: 100%; width: 0%; background: var(--amber); transition: width 0.12s linear, background 0.2s ease; }
    .progress-fill.done { background: var(--emerald); }

    .slots { margin-top: 16px; display: flex; flex-wrap: wrap; gap: 8px; }
    .slot {
      min-width: 42px;
      height: 46px;
      padding: 0 8px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--input-bg);
      color: var(--dim);
      font: 600 18px var(--mono);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;
    }
    .slot.scanning { border-color: rgba(245, 158, 11, 0.85); background: rgba(245, 158, 11, 0.12); color: #FCD34D; }
    .slot.locked {
      border-color: rgba(16, 185, 129, 0.75);
      background: rgba(16, 185, 129, 0.12);
      color: #6EE7B7;
      animation: slotPop 0.22s cubic-bezier(0.16, 1, 0.3, 1);
    }
    @keyframes slotPop { 0% { transform: scale(1.14); } 100% { transform: scale(1); } }

    .reveal-banner {
      margin-top: 16px;
      border-radius: 8px;
      border: 1px solid rgba(16, 185, 129, 0.45);
      background: rgba(16, 185, 129, 0.10);
      padding: 12px 16px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .toolbar {
      margin-top: 16px;
      padding-top: 16px;
      border-top: 1px solid var(--border-soft);
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 12px;
    }
    .toolbar-group { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }

    .workbench { margin-top: 16px; display: grid; grid-template-columns: 1fr; gap: 16px; }
    @media (min-width: 1024px) {
      .workbench { grid-template-columns: 3fr 5fr 4fr; align-items: stretch; }
    }
    .panel-head {
      padding: 10px 16px;
      border-bottom: 1px solid var(--border-soft);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 12px;
      font-weight: 600;
    }
    .file-list { padding: 8px; display: flex; flex-direction: column; gap: 4px; }
    .file-btn {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      background: transparent;
      border: none;
      border-radius: 8px;
      padding: 8px 10px;
      color: #CBD5E1;
      font: 400 12px var(--mono);
      cursor: pointer;
      text-align: left;
    }
    .file-btn:hover { background: rgba(30, 41, 59, 0.55); color: var(--text); }
    .file-btn.selected { background: #1E293B; color: var(--text); }
    .file-btn.active-run { background: rgba(245, 158, 11, 0.1); color: #FDE68A; }

    .lang-bar { margin-top: auto; padding: 12px 16px; border-top: 1px solid var(--border-soft); }
    .lang-track { height: 6px; border-radius: 999px; overflow: hidden; display: flex; background: #1E293B; }
    .lang-legend { margin-top: 8px; display: flex; justify-content: space-between; font: 400 11px var(--mono); }

    .code-pane {
      position: relative;
      overflow: hidden;
      padding: 10px 14px;
      border-top: 1px solid var(--border-soft);
      background: var(--surface-deep);
    }
    .code-pane:first-child { border-top: none; }
    .code-line { display: flex; gap: 12px; font: 400 11px/20px var(--mono); padding: 0 4px; border-radius: 4px; }
    .code-line.cursor { background: rgba(245, 158, 11, 0.12); }
    .ln { width: 20px; text-align: right; color: #475569; user-select: none; flex-shrink: 0; }
    .kw { color: #FCD34D; }
    .fn { color: #7DD3FC; }
    .ac { color: #6EE7B7; }
    .dt { color: #CBD5E1; }

    .cursor-block {
      display: inline-block;
      width: 6px;
      height: 12px;
      background: #FCD34D;
      vertical-align: middle;
      margin-left: 4px;
      animation: blink 0.9s steps(1) infinite;
    }
    @keyframes blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }

    .scan-sweep {
      position: absolute;
      left: 0;
      right: 0;
      top: 0;
      height: 28px;
      background: linear-gradient(to bottom, transparent, rgba(245, 158, 11, 0.12), transparent);
      pointer-events: none;
      animation: sweep 2.4s linear infinite;
    }
    @keyframes sweep { 0% { transform: translateY(-100%); } 100% { transform: translateY(420%); } }

    .term-box {
      background: var(--surface-deep);
      padding: 10px 14px;
      height: 145px;
      overflow-y: auto;
      font: 400 11px/19px var(--mono);
    }
    .hex-box {
      background: var(--surface-deep);
      padding: 10px 14px;
      font: 400 11px/20px var(--mono);
      overflow-x: auto;
    }
    .hex-row { display: flex; justify-content: space-between; gap: 8px; padding: 0 6px; border-radius: 4px; color: var(--muted); }
    .hex-row.hi { background: rgba(16, 185, 129, 0.12); color: #6EE7B7; }
    .hidden { display: none !important; }
  </style>
</head>
<body>
  <canvas id="matrix-canvas" aria-hidden="true"></canvas>
  <div class="app-shell">
    <header id="app-header">
      <div class="header-inner">
        <a href="#top" class="brand" id="brand-link">CipherStage</a>
        <nav aria-label="Workspace navigation">
          <button type="button" class="nav-btn active" id="nav-setup">Setup</button>
          <button type="button" class="nav-btn" id="nav-stage">Stage</button>
        </nav>
        <button type="button" class="btn btn-primary" id="header-cta">Open Stage</button>
      </div>
    </header>

    <main id="setup-view">
      <div class="hero">
        <h1>Prepare your password extraction take</h1>
        <p>Enter your real password off-camera below, then open the GitHub code stage. C++, Rust, and Python modules execute together before revealing your typed password.</p>
      </div>
      <div class="grid-setup">
        <form class="card card-pad" id="setup-form" novalidate>
          <div class="field">
            <div class="field-row">
              <label for="input-password">Real password to extract</label>
              <span class="mono" style="font-size:12px;color:#94A3B8" id="char-counter">0 / 40 chars</span>
            </div>
            <div class="input-wrap">
              <input id="input-password" class="mono" type="password" maxlength="40" placeholder="Type the password you want revealed..." autocomplete="off" spellcheck="false" />
              <button type="button" class="eye-btn" id="toggle-eye">Show</button>
            </div>
            <p class="help-msg" id="password-msg">Stored locally in your browser only. Hidden automatically on Stage.</p>
          </div>

          <div class="two-col field">
            <div>
              <label for="input-label">Target system label</label>
              <input id="input-label" type="text" maxlength="48" style="margin-top:8px" />
            </div>
            <div>
              <label for="input-repo">GitHub repository name</label>
              <input id="input-repo" class="mono" type="text" maxlength="48" style="margin-top:8px" />
            </div>
          </div>

          <div class="two-col field">
            <div>
              <label>Extraction pipeline</label>
              <div style="margin-top:8px;border:1px solid var(--border);background:var(--input-bg);border-radius:8px;padding:10px 12px;font-size:12px;color:#CBD5E1">
                C++ Probe + Rust Entropy + Python Decoder
              </div>
            </div>
            <div>
              <label>Sequence duration</label>
              <div class="seg" id="duration-group">
                <button type="button" data-dur="6000">6s Quick</button>
                <button type="button" data-dur="12000" class="active">12s Standard</button>
                <button type="button" data-dur="20000">20s Dramatic</button>
              </div>
            </div>
          </div>

          <div class="toolbar" style="margin-top:18px">
            <button type="button" class="btn btn-secondary" id="setup-sound-btn">Sound effects: On</button>
            <div class="toolbar-group">
              <button type="button" class="btn btn-ghost" id="clear-btn">Clear</button>
              <button type="submit" class="btn btn-primary">Open Recording Stage</button>
            </div>
          </div>
        </form>

        <aside style="display:flex;flex-direction:column;gap:20px">
          <div class="card card-pad">
            <h2 style="margin:0;font-size:16px;font-weight:600">Quick demo presets</h2>
            <p style="margin:6px 0 14px;font-size:13px;color:var(--muted)">Load a sample repository and password in one click.</p>
            <div id="preset-list"></div>
          </div>
          <div class="card card-pad">
            <h2 style="margin:0;font-size:16px;font-weight:600">Creator recording tips</h2>
            <p style="margin:10px 0 0;font-size:13px;color:var(--muted);line-height:1.6">
              1. Type your real password here, then open the Stage before starting your recorder.<br />
              2. C++, Rust, and Python animate together inside the GitHub code workspace.<br />
              3. Press Spacebar on Stage to start hands-free, or click Clean Frame to hide navigation.
            </p>
          </div>
        </aside>
      </div>
    </main>

    <main id="stage-view" class="hidden">
      <section class="card card-pad" style="padding:20px">
        <div class="stage-top">
          <div>
            <div class="meta-line">
              <span class="mono" style="color:#E2E8F0" id="st-repo"></span>
              <span>·</span>
              <span id="st-label"></span>
              <span>·</span>
              <span>C++ / Rust / Python</span>
              <span>·</span>
              <span id="st-status">Armed</span>
            </div>
            <h1 class="stage-title" id="st-heading">Ready for extraction</h1>
          </div>
          <div class="metrics">
            <div class="waveform" id="waveform"></div>
            <div><div class="metric-label">Elapsed</div><div class="metric-val" id="m-elapsed">00:00.00</div></div>
            <div><div class="metric-label">Progress</div><div class="metric-val" id="m-progress">0%</div></div>
            <div><div class="metric-label">Resolved</div><div class="metric-val" id="m-resolved">0/0</div></div>
          </div>
        </div>
        <div class="progress-track"><div class="progress-fill" id="progress-fill"></div></div>
        <div class="slots" id="slot-array"></div>
        <div class="reveal-banner hidden" id="reveal-banner">
          <div>
            <div style="font-size:12px;font-weight:500;color:#6EE7B7">Extracted password</div>
            <div class="mono" style="font-size:18px;font-weight:600;margin-top:2px" id="revealed-text"></div>
          </div>
          <button type="button" class="btn btn-primary" id="copy-btn">Copy Password</button>
        </div>
        <div class="toolbar">
          <div class="toolbar-group">
            <button type="button" class="btn btn-primary" id="start-btn">Start Extraction</button>
            <button type="button" class="btn btn-secondary" id="reset-btn" disabled>Reset</button>
          </div>
          <div class="toolbar-group">
            <button type="button" class="btn btn-secondary" id="stage-sound-btn">Sound On</button>
            <button type="button" class="btn btn-secondary" id="clean-btn">Clean Frame</button>
            <button type="button" class="btn btn-secondary" id="edit-btn">Edit Password</button>
          </div>
        </div>
      </section>

      <section class="workbench">
        <aside class="card" style="display:flex;flex-direction:column">
          <div class="panel-head">
            <span class="mono" id="tree-repo" style="overflow:hidden;text-overflow:ellipsis"></span>
            <span class="mono" style="color:var(--muted);font-weight:400">main</span>
          </div>
          <div class="file-list" id="file-tree"></div>
          <div class="lang-bar">
            <div class="lang-track">
              <div style="width:38%;background:var(--sky)"></div>
              <div style="width:34%;background:var(--amber)"></div>
              <div style="width:28%;background:var(--emerald)"></div>
            </div>
            <div class="lang-legend">
              <span style="color:#7DD3FC">C++ 38%</span>
              <span style="color:#FCD34D">Rust 34%</span>
              <span style="color:#6EE7B7">Python 28%</span>
            </div>
          </div>
        </aside>

        <div class="card" style="display:flex;flex-direction:column">
          <div class="panel-head">
            <span id="editor-title">Multi-language runtime (C++ · Rust · Python)</span>
            <div class="toolbar-group" style="gap:4px">
              <button type="button" class="btn btn-secondary" style="padding:4px 8px;font-size:11px" id="mode-all">All 3 Live</button>
              <button type="button" class="btn btn-ghost" style="padding:4px 8px;font-size:11px" id="mode-single">Single File</button>
            </div>
          </div>
          <div id="code-area" style="background:var(--surface-deep);flex:1"></div>
        </div>

        <div style="display:flex;flex-direction:column;gap:16px">
          <div class="card">
            <div class="panel-head">
              <span>Terminal output</span>
              <span class="mono" style="color:var(--muted);font-weight:400" id="stage-count">0/4 stages</span>
            </div>
            <div class="term-box" id="term-box"></div>
          </div>
          <div class="card" style="flex:1;display:flex;flex-direction:column">
            <div class="panel-head">
              <span>Memory buffer slice</span>
              <span class="mono" style="color:var(--muted);font-weight:400" id="frame-bytes">0 B frame</span>
            </div>
            <div class="hex-box" id="hex-box"></div>
          </div>
        </div>
      </section>
    </main>
  </div>

  <script>
    (function () {
      const STORAGE_KEY = 'cipherstage_standalone_v1';
      const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*_-+=?';
      const PRESETS = [
        { name: 'Studio Archive', label: 'Studio Vault Archive', repo: 'cipherstage/vault-extractor', password: 'V4ult#Key_2026', durationMs: 12000 },
        { name: 'Server Kernel', label: 'Primary Production Node', repo: 'netsec-ops/kernel-dump', password: 'N0de!Root_94x', durationMs: 12000 },
        { name: 'Quick Short Clip', label: 'Encrypted Wallet Seed', repo: 'zk-labs/seed-recover', password: 'S3ed#8821', durationMs: 6000 }
      ];

      let state = {
        password: '',
        targetLabel: 'Studio Vault Archive',
        repoSlug: 'cipherstage/vault-extractor',
        durationMs: 12000,
        soundEnabled: true,
        view: 'setup',
        phase: 'ready',
        elapsedMs: 0,
        tickSeed: 0,
        cleanFrame: false,
        editorMode: 'all',
        selectedFile: 'cpp',
        schedule: [],
        prevLocked: 0
      };

      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
        if (saved) {
          state.password = typeof saved.password === 'string' ? saved.password : '';
          state.targetLabel = saved.targetLabel || state.targetLabel;
          state.repoSlug = saved.repoSlug || state.repoSlug;
          state.durationMs = [6000, 12000, 20000].includes(saved.durationMs) ? saved.durationMs : 12000;
          state.soundEnabled = typeof saved.soundEnabled === 'boolean' ? saved.soundEnabled : true;
        }
      } catch (e) {}

      const $ = (id) => document.getElementById(id);
      const els = {
        header: $('app-header'), navSetup: $('nav-setup'), navStage: $('nav-stage'), headerCta: $('header-cta'),
        setupView: $('setup-view'), stageView: $('stage-view'), setupForm: $('setup-form'),
        pwInput: $('input-password'), labelInput: $('input-label'), repoInput: $('input-repo'),
        charCounter: $('char-counter'), pwMsg: $('password-msg'), toggleEye: $('toggle-eye'),
        durationGroup: $('duration-group'), setupSoundBtn: $('setup-sound-btn'), clearBtn: $('clear-btn'),
        presetList: $('preset-list'), stRepo: $('st-repo'), stLabel: $('st-label'), stStatus: $('st-status'),
        stHeading: $('st-heading'), waveform: $('waveform'), mElapsed: $('m-elapsed'), mProgress: $('m-progress'),
        mResolved: $('m-resolved'), progressFill: $('progress-fill'), slotArray: $('slot-array'),
        revealBanner: $('reveal-banner'), revealedText: $('revealed-text'), copyBtn: $('copy-btn'),
        startBtn: $('start-btn'), resetBtn: $('reset-btn'), stageSoundBtn: $('stage-sound-btn'),
        cleanBtn: $('clean-btn'), editBtn: $('edit-btn'), treeRepo: $('tree-repo'), fileTree: $('file-tree'),
        editorTitle: $('editor-title'), modeAll: $('mode-all'), modeSingle: $('mode-single'),
        codeArea: $('code-area'), stageCount: $('stage-count'), termBox: $('term-box'),
        frameBytes: $('frame-bytes'), hexBox: $('hex-box')
      };

      // Audio synthesizer
      let audioCtx = null;
      function beep(freq, dur, vol, type) {
        if (!state.soundEnabled) return;
        try {
          const Ctx = window.AudioContext || window.webkitAudioContext;
          if (!Ctx) return;
          if (!audioCtx) audioCtx = new Ctx();
          if (audioCtx.state === 'suspended') audioCtx.resume();
          const osc = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          osc.type = type || 'sine';
          osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
          g.gain.setValueAtTime(vol, audioCtx.currentTime);
          g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
          osc.connect(g); g.connect(audioCtx.destination);
          osc.start(); osc.stop(audioCtx.currentTime + dur + 0.01);
        } catch (e) {}
      }

      function saveConfig() {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify({
            password: state.password,
            targetLabel: state.targetLabel,
            repoSlug: state.repoSlug,
            durationMs: state.durationMs,
            soundEnabled: state.soundEnabled
          }));
        } catch (e) {}
      }

      function slugify(s) {
        return (s || 'target_vault').trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'target_vault';
      }

      function computeSchedule(pw, dur) {
        const len = pw.length;
        if (!len) return [];
        const start = Math.round(dur * 0.22);
        const end = Math.round(dur * 0.96);
        const span = Math.max(len * 40, end - start);
        const out = [];
        for (let i = 0; i < len; i++) {
          const curved = Math.pow((i + 1) / len, 0.92);
          const jitter = ((pw.charCodeAt(i) % 7) - 3) * 18;
          const prev = i > 0 ? out[i - 1] + 25 : start;
          out.push(Math.min(end, Math.max(prev, Math.round(start + curved * span + jitter))));
        }
        return out;
      }

      function getRepoFiles() {
        const slug = slugify(state.targetLabel);
        const len = state.password.length;
        const bytes = Math.max(64, len * 16);
        return [
          {
            id: 'cpp', path: 'src/native/mem_probe.cpp', shortName: 'mem_probe.cpp', lang: 'C++', phase: 'cpp',
            lines: [
              ['kw', '#include <openssl/evp.h>'], ['kw', '#include <cstdint>'], ['kw', '#include <vector>'], ['dt', ''],
              ['dt', 'constexpr size_t KEY_SLOTS = ' + len + ';'], ['dt', 'constexpr size_t PAGE_SIZE = ' + bytes + ';'], ['dt', ''],
              ['fn', 'bool scan_segment_' + slug + '(const uint8_t* buf, char* out) {'],
              ['dt', '  EVP_MD_CTX* ctx = EVP_MD_CTX_new();'],
              ['kw', '  for (size_t idx = 0; idx < KEY_SLOTS; ++idx) {'],
              ['fn', '    uint8_t candidate = resolve_symbol_lane(idx, buf[idx * 4]);'],
              ['ac', '    if (verify_checksum_window(ctx, candidate, idx)) out[idx] = candidate;'],
              ['dt', '  }'],
              ['fn', '  EVP_MD_CTX_free(ctx);'],
              ['ac', '  return finalize_recovered_buffer(out, KEY_SLOTS);'], ['dt', '}']
            ]
          },
          {
            id: 'rust', path: 'src/core/entropy_fold.rs', shortName: 'entropy_fold.rs', lang: 'Rust', phase: 'rust',
            lines: [
              ['kw', 'use sha2::{Digest, Sha256};'], ['kw', 'use zeroize::Zeroizing;'], ['dt', ''],
              ['dt', 'const SLOT_COUNT: usize = ' + len + ';'], ['dt', 'const WINDOW_BYTES: usize = ' + bytes + ';'], ['dt', ''],
              ['fn', 'pub fn extract_' + slug + '(frame: &[u8]) -> Option<Zeroizing<String>> {'],
              ['dt', '    let mut recovered = Vec::with_capacity(SLOT_COUNT);'],
              ['fn', '    let anchor = Sha256::digest(&frame[..WINDOW_BYTES.min(frame.len())]);'],
              ['kw', '    for slot in 0..SLOT_COUNT {'],
              ['fn', '        let byte = fold_entropy_lane(anchor[slot % 32], slot);'],
              ['ac', '        if validate_parity_mask(byte, slot) { recovered.push(byte as char); }'],
              ['dt', '    }'],
              ['ac', '    Some(Zeroizing::new(recovered.into_iter().collect()))'], ['dt', '}']
            ]
          },
          {
            id: 'python', path: 'scripts/extract_key.py', shortName: 'extract_key.py', lang: 'Python', phase: 'python',
            lines: [
              ['kw', 'import hashlib'], ['kw', 'import hmac'], ['dt', ''],
              ['dt', 'TARGET_HANDLE = "' + slug + '"'], ['dt', 'KEY_LENGTH = ' + len], ['dt', ''],
              ['fn', 'def extract_key_' + slug + '(memory_slice: bytes) -> str:'],
              ['dt', '    digest = hashlib.pbkdf2_hmac("sha256", memory_slice, b"vault", 4096)'],
              ['dt', '    slots = []'],
              ['kw', '    for idx in range(KEY_LENGTH):'],
              ['fn', '        lane = hmac.new(digest, idx.to_bytes(2, "big"), "sha256").digest()'],
              ['ac', '        slots.append(chr(reduce_keyspace_lane(lane, idx)))'],
              ['ac', '    return "".join(slots)']
            ]
          },
          {
            id: 'cargo', path: 'Cargo.toml', shortName: 'Cargo.toml', lang: 'TOML', phase: 'static',
            lines: [
              ['kw', '[package]'], ['dt', 'name = "' + slug + '-extractor"'], ['dt', 'version = "0.4.2"'], ['dt', 'edition = "2024"'],
              ['dt', ''], ['kw', '[dependencies]'], ['fn', 'sha2 = "0.10"'], ['fn', 'zeroize = "1.8"'], ['ac', 'opt-level = 3']
            ]
          },
          {
            id: 'readme', path: 'README.md', shortName: 'README.md', lang: 'Markdown', phase: 'static',
            lines: [
              ['fn', '# ' + state.repoSlug], ['dt', ''],
              ['dt', 'Multi-runtime extractor targeting ' + state.targetLabel + '.'],
              ['kw', '## Pipeline'], ['dt', '1. C++ memory probe (' + bytes + 'B frame)'],
              ['dt', '2. Rust SHA-256 entropy folder'], ['ac', '3. Python key decoder (' + len + ' slots)']
            ]
          }
        ];
      }

      function esc(s) {
        return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      }

      function formatTime(ms) {
        const total = Math.floor(Math.max(0, ms) / 1000);
        const m = String(Math.floor(total / 60)).padStart(2, '0');
        const s = String(total % 60).padStart(2, '0');
        const c = String(Math.floor((Math.max(0, ms) % 1000) / 10)).padStart(2, '0');
        return m + ':' + s + '.' + c;
      }

      function renderPresets() {
        els.presetList.innerHTML = PRESETS.map((p, i) =>
          '<div class="preset-item">' +
          '<div style="min-width:0"><div style="font-size:13px;font-weight:500">' + esc(p.name) + '</div>' +
          '<div class="mono" style="font-size:11px;color:#94A3B8;margin-top:2px">' + esc(p.repo) + ' · ' + (p.durationMs / 1000) + 's</div></div>' +
          '<button type="button" class="btn btn-secondary" style="padding:6px 12px;font-size:12px" data-preset="' + i + '">Use preset</button>' +
          '</div>'
        ).join('');
        els.presetList.querySelectorAll('[data-preset]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const p = PRESETS[Number(btn.dataset.preset)];
            state.password = p.password;
            state.targetLabel = p.label;
            state.repoSlug = p.repo;
            state.durationMs = p.durationMs;
            syncSetupInputs();
            saveConfig();
          });
        });
      }

      function syncSetupInputs() {
        els.pwInput.value = state.password;
        els.labelInput.value = state.targetLabel;
        els.repoInput.value = state.repoSlug;
        els.charCounter.textContent = state.password.length + ' / 40 chars';
        els.setupSoundBtn.textContent = 'Sound effects: ' + (state.soundEnabled ? 'On' : 'Off');
        els.durationGroup.querySelectorAll('button').forEach((b) => {
          b.classList.toggle('active', Number(b.dataset.dur) === state.durationMs);
        });
      }

      function renderWaveform() {
        if (!els.waveform.children.length) {
          els.waveform.innerHTML = Array.from({ length: 20 }, () => '<span class="wave-bar"></span>').join('');
        }
        Array.from(els.waveform.children).forEach((bar, idx) => {
          let h = 25 + ((idx * 11) % 20);
          let color = '#475569';
          if (state.phase === 'complete') { h = 86; color = '#10B981'; }
          else if (state.phase === 'running') {
            h = Math.min(96, Math.max(16, Math.round(46 + Math.sin(state.tickSeed * 0.45 + idx * 0.55) * 34)));
            color = '#F59E0B';
          }
          bar.style.height = h + '%';
          bar.style.background = color;
        });
      }

      function renderStage() {
        const pct = state.phase === 'ready' ? 0 : state.phase === 'complete' ? 100 : Math.min(99, Math.max(1, Math.round((state.elapsedMs / state.durationMs) * 100)));
        els.stRepo.textContent = state.repoSlug;
        els.treeRepo.textContent = state.repoSlug;
        els.stLabel.textContent = state.targetLabel;
        els.stStatus.textContent = state.phase === 'ready' ? 'Armed' : state.phase === 'running' ? 'Extracting' : state.phase === 'paused' ? 'Paused' : 'Extracted';
        els.stStatus.style.color = state.phase === 'complete' ? '#34D399' : state.phase === 'running' ? '#FBBF24' : '#CBD5E1';
        els.stHeading.textContent = state.phase === 'complete' ? 'Password extraction complete' : state.phase === 'running' ? 'Running multi-language key extraction' : state.phase === 'paused' ? 'Extraction paused' : 'Ready for extraction';
        els.mElapsed.textContent = formatTime(state.elapsedMs);
        els.mProgress.textContent = pct + '%';
        els.progressFill.style.width = pct + '%';
        els.progressFill.classList.toggle('done', state.phase === 'complete');

        // Slots
        const chars = Array.from(state.password);
        let firstLockedBreak = chars.length;
        for (let i = 0; i < chars.length; i++) {
          if (state.elapsedMs < (state.schedule[i] || Infinity)) { firstLockedBreak = i; break; }
        }
        let lockedCount = 0;
        els.slotArray.innerHTML = chars.map((ch, idx) => {
          if (state.phase === 'ready') return '<div class="slot">•</div>';
          if (state.phase === 'complete' || state.elapsedMs >= (state.schedule[idx] || Infinity)) {
            lockedCount++;
            return '<div class="slot locked">' + esc(ch) + '</div>';
          }
          const isScan = idx === firstLockedBreak;
          const g = GLYPHS[Math.abs((idx * 31 + (state.tickSeed + (isScan ? 5 : 0)) * 17 + 13) % GLYPHS.length)];
          return '<div class="slot' + (isScan ? ' scanning' : '') + '">' + esc(g) + '</div>';
        }).join('');

        if (state.phase === 'running' && lockedCount > state.prevLocked) {
          beep(520 + (lockedCount % 8) * 45, 0.09, 0.045, 'sine');
          state.prevLocked = lockedCount;
        }
        els.mResolved.textContent = lockedCount + '/' + chars.length;

        els.revealBanner.classList.toggle('hidden', state.phase !== 'complete');
        els.revealedText.textContent = state.password;

        els.startBtn.textContent = state.phase === 'running' ? 'Pause' : state.phase === 'paused' ? 'Resume' : state.phase === 'complete' ? 'Run Again' : 'Start Extraction';
        els.resetBtn.disabled = state.phase === 'ready';
        els.stageSoundBtn.textContent = state.soundEnabled ? 'Sound On' : 'Muted';
        els.cleanBtn.textContent = state.cleanFrame ? 'Show Header' : 'Clean Frame';
        els.header.classList.toggle('hidden', state.cleanFrame);

        renderWaveform();

        // Files & Code
        const files = getRepoFiles();
        const activeRuntime = state.phase === 'ready' ? 'ready' : state.phase === 'complete' ? 'done' : pct < 34 ? 'cpp' : pct < 66 ? 'rust' : 'python';

        els.fileTree.innerHTML = files.map((f) => {
          const isSel = state.editorMode === 'single' && state.selectedFile === f.id;
          const isAct = state.phase === 'running' && activeRuntime === f.phase;
          const isDone = state.phase === 'complete' || (f.phase === 'cpp' && pct >= 34) || (f.phase === 'rust' && pct >= 66) || (f.phase === 'python' && pct >= 100);
          const color = isAct ? '#FCD34D' : (isDone && f.phase !== 'static') ? '#34D399' : '#64748B';
          return '<button type="button" class="file-btn' + (isSel ? ' selected' : isAct ? ' active-run' : '') + '" data-file="' + f.id + '">' +
            '<span>' + esc(f.shortName) + '</span><span style="color:' + color + ';font-size:11px">' + esc(f.lang) + '</span></button>';
        }).join('');
        els.fileTree.querySelectorAll('[data-file]').forEach((b) => {
          b.addEventListener('click', () => {
            state.selectedFile = b.dataset.file;
            state.editorMode = 'single';
            renderStage();
          });
        });

        els.modeAll.className = 'btn ' + (state.editorMode === 'all' ? 'btn-secondary' : 'btn-ghost');
        els.modeAll.style.cssText = 'padding:4px 8px;font-size:11px';
        els.modeSingle.className = 'btn ' + (state.editorMode === 'single' ? 'btn-secondary' : 'btn-ghost');
        els.modeSingle.style.cssText = 'padding:4px 8px;font-size:11px';

        function visibleCount(f) {
          if (state.phase === 'ready') return Math.min(5, f.lines.length);
          if (state.phase === 'complete' || f.phase === 'static') return f.lines.length;
          if (f.phase === 'cpp') return Math.max(5, Math.round(5 + Math.min(1, pct / 34) * (f.lines.length - 5)));
          if (f.phase === 'rust') return pct < 24 ? 4 : Math.max(4, Math.round(4 + Math.min(1, (pct - 24) / 42) * (f.lines.length - 4)));
          return pct < 52 ? 4 : Math.max(4, Math.round(4 + Math.min(1, (pct - 52) / 46) * (f.lines.length - 4)));
        }

        if (state.editorMode === 'all') {
          els.editorTitle.textContent = 'Multi-language runtime (C++ · Rust · Python)';
          els.codeArea.innerHTML = files.filter((f) => f.phase !== 'static').map((f) => {
            const vc = visibleCount(f);
            const slice = f.lines.slice(Math.max(0, vc - 5), vc);
            const startLn = Math.max(0, vc - 5) + 1;
            const isAct = state.phase === 'running' && activeRuntime === f.phase;
            const isDone = state.phase === 'complete' || (f.phase === 'cpp' && pct >= 34) || (f.phase === 'rust' && pct >= 66) || (f.phase === 'python' && pct >= 100);
            const badgeColor = isDone ? '#34D399' : isAct ? '#FCD34D' : '#64748B';
            const badgeText = f.lang + ' · ' + (isDone ? 'Done' : isAct ? 'Running' : 'Queued');
            return '<div class="code-pane">' + (isAct ? '<div class="scan-sweep"></div>' : '') +
              '<div style="display:flex;justify-content:space-between;font:600 11px var(--mono);margin-bottom:6px">' +
              '<span>' + esc(f.path) + '</span><span style="color:' + badgeColor + ';font-weight:400">' + badgeText + '</span></div>' +
              slice.map((line, i) => {
                const cur = isAct && i === slice.length - 1;
                return '<div class="code-line' + (cur ? ' cursor' : '') + '"><span class="ln">' + (startLn + i) + '</span>' +
                  '<code class="' + line[0] + '">' + esc(line[1] || ' ') + (cur ? '<span class="cursor-block"></span>' : '') + '</code></div>';
              }).join('') + '</div>';
          }).join('');
        } else {
          const f = files.find((x) => x.id === state.selectedFile) || files[0];
          els.editorTitle.textContent = f.path;
          const vc = visibleCount(f);
          const isAct = state.phase === 'running' && activeRuntime === f.phase;
          els.codeArea.innerHTML = '<div class="code-pane">' + f.lines.slice(0, vc).map((line, i) => {
            const cur = isAct && i === vc - 1;
            return '<div class="code-line' + (cur ? ' cursor' : '') + '"><span class="ln">' + (i + 1) + '</span>' +
              '<code class="' + line[0] + '">' + esc(line[1] || ' ') + (cur ? '<span class="cursor-block"></span>' : '') + '</code></div>';
          }).join('') + '</div>';
        }

        // Terminal
        const slug = slugify(state.targetLabel);
        const bytes = Math.max(64, chars.length * 16);
        const logs = state.phase === 'ready'
          ? [['#E2E8F0', '$ git status -sb (' + state.repoSlug + ' @ main)'], ['#94A3B8', 'Ready to run C++ -> Rust -> Python pipeline on ' + state.targetLabel + '.']]
          : [
              [0, '#E2E8F0', '$ git status -sb (' + state.repoSlug + ' @ main)'],
              [4, '#E2E8F0', '$ g++ -O3 src/native/mem_probe.cpp -lcrypto -o bin/probe'],
              [12, '#7DD3FC', '[C++] mapped ' + bytes + 'B frame at 0x7F40 -> ' + slug],
              [24, '#E2E8F0', '$ cargo run --release --bin entropy_fold'],
              [34, '#FCD34D', '[Rust] SHA-256 anchor locked · pruning ' + chars.length + ' symbol lanes'],
              [48, '#E2E8F0', '$ python3 scripts/extract_key.py --target ' + slug + ' --slots ' + chars.length],
              [62, '#6EE7B7', '[Python] PBKDF2-HMAC verified · resolved ' + lockedCount + '/' + chars.length + ' slots'],
              [100, '#6EE7B7', '[OK] extraction complete (' + chars.length + '/' + chars.length + ' slots matched)']
            ].filter((x) => pct >= x[0]).map((x) => [x[1], x[2]]);
        els.termBox.innerHTML = logs.map((l) => '<div style="color:' + l[0] + '">' + esc(l[1]) + '</div>').join('');
        els.termBox.scrollTop = els.termBox.scrollHeight;
        els.stageCount.textContent = (pct >= 100 ? 4 : pct >= 66 ? 3 : pct >= 34 ? 2 : pct >= 12 ? 1 : 0) + '/4 stages';

        // Hex buffer
        els.frameBytes.textContent = bytes + ' B frame';
        const base = 0x7F40 + Math.floor(pct * 2) * 16;
        const activeRow = state.tickSeed % 8;
        let hexHtml = '';
        for (let r = 0; r < 8; r++) {
          const off = '0x' + (base + r * 16).toString(16).toUpperCase().padStart(4, '0');
          const bs = []; let asc = '';
          for (let c = 0; c < 8; c++) {
            const v = ((state.tickSeed * 19 + r * 37 + c * 53 + chars.length * 11) % 223) + 32;
            bs.push(v.toString(16).toUpperCase().padStart(2, '0'));
            asc += v >= 33 && v <= 126 ? String.fromCharCode(v) : '.';
          }
          const hi = pct > 0 && pct < 100 && r === activeRow;
          hexHtml += '<div class="hex-row' + (hi ? ' hi' : '') + '"><span style="color:#64748B">' + off + '</span><span>' + bs.join(' ') + '</span><span style="color:#64748B">' + esc(asc) + '</span></div>';
        }
        els.hexBox.innerHTML = hexHtml;
      }

      function switchView(next) {
        if (next === 'stage') {
          state.password = els.pwInput.value;
          state.targetLabel = els.labelInput.value.trim() || 'Studio Vault Archive';
          state.repoSlug = els.repoInput.value.trim() || 'cipherstage/vault-extractor';
          if (!state.password) {
            els.pwMsg.className = 'error-msg';
            els.pwMsg.textContent = 'Enter a target password to prepare the extraction stage.';
            return;
          }
          els.pwMsg.className = 'help-msg';
          els.pwMsg.textContent = 'Stored locally in your browser only. Hidden automatically on Stage.';
          saveConfig();
          state.schedule = computeSchedule(state.password, state.durationMs);
          state.phase = 'ready';
          state.elapsedMs = 0;
          state.tickSeed = 0;
          state.prevLocked = 0;
          state.view = 'stage';
          els.setupView.classList.add('hidden');
          els.stageView.classList.remove('hidden');
          els.navSetup.classList.remove('active');
          els.navStage.classList.add('active');
          els.headerCta.textContent = 'Edit Password';
          els.headerCta.className = 'btn btn-secondary';
          renderStage();
        } else {
          state.phase = 'ready';
          state.elapsedMs = 0;
          state.cleanFrame = false;
          state.view = 'setup';
          els.header.classList.remove('hidden');
          els.stageView.classList.add('hidden');
          els.setupView.classList.remove('hidden');
          els.navStage.classList.remove('active');
          els.navSetup.classList.add('active');
          els.headerCta.textContent = 'Open Stage';
          els.headerCta.className = 'btn btn-primary';
        }
      }

      let rafRunning = false;
      let lastFrame = 0;
      let lastTickBeep = 0;
      function loop(now) {
        if (state.phase !== 'running') { rafRunning = false; return; }
        const dt = Math.min(100, now - lastFrame);
        lastFrame = now;
        state.elapsedMs += dt;
        state.tickSeed++;
        if (now - lastTickBeep > 95) { beep(640 + Math.random() * 140, 0.035, 0.018, 'triangle'); lastTickBeep = now; }
        if (state.elapsedMs >= state.durationMs) {
          state.elapsedMs = state.durationMs;
          state.phase = 'complete';
          beep(523.25, 0.24, 0.05, 'sine');
          setTimeout(() => beep(659.25, 0.24, 0.05, 'sine'), 70);
          setTimeout(() => beep(783.99, 0.28, 0.05, 'sine'), 140);
          renderStage();
          rafRunning = false;
          return;
        }
        renderStage();
        requestAnimationFrame(loop);
      }

      function toggleRun() {
        if (state.phase === 'ready' || state.phase === 'complete') {
          state.elapsedMs = 0;
          state.tickSeed = 0;
          state.prevLocked = 0;
          state.phase = 'running';
          lastFrame = performance.now();
          if (!rafRunning) { rafRunning = true; requestAnimationFrame(loop); }
        } else if (state.phase === 'running') {
          state.phase = 'paused';
        } else if (state.phase === 'paused') {
          state.phase = 'running';
          lastFrame = performance.now();
          if (!rafRunning) { rafRunning = true; requestAnimationFrame(loop); }
        }
        renderStage();
      }

      // Wire events
      els.setupForm.addEventListener('submit', (e) => { e.preventDefault(); switchView('stage'); });
      els.navSetup.addEventListener('click', () => switchView('setup'));
      els.navStage.addEventListener('click', () => switchView('stage'));
      els.headerCta.addEventListener('click', () => switchView(state.view === 'setup' ? 'stage' : 'setup'));
      els.pwInput.addEventListener('input', () => { state.password = els.pwInput.value; els.charCounter.textContent = state.password.length + ' / 40 chars'; saveConfig(); });
      els.labelInput.addEventListener('input', () => { state.targetLabel = els.labelInput.value; saveConfig(); });
      els.repoInput.addEventListener('input', () => { state.repoSlug = els.repoInput.value; saveConfig(); });
      els.toggleEye.addEventListener('click', () => {
        const show = els.pwInput.type === 'password';
        els.pwInput.type = show ? 'text' : 'password';
        els.toggleEye.textContent = show ? 'Hide' : 'Show';
      });
      els.durationGroup.querySelectorAll('button').forEach((b) => {
        b.addEventListener('click', () => { state.durationMs = Number(b.dataset.dur); syncSetupInputs(); saveConfig(); });
      });
      els.setupSoundBtn.addEventListener('click', () => { state.soundEnabled = !state.soundEnabled; syncSetupInputs(); saveConfig(); });
      els.clearBtn.addEventListener('click', () => { state.password = ''; syncSetupInputs(); saveConfig(); });
      els.startBtn.addEventListener('click', toggleRun);
      els.resetBtn.addEventListener('click', () => { state.phase = 'ready'; state.elapsedMs = 0; state.prevLocked = 0; renderStage(); });
      els.stageSoundBtn.addEventListener('click', () => { state.soundEnabled = !state.soundEnabled; syncSetupInputs(); saveConfig(); renderStage(); });
      els.cleanBtn.addEventListener('click', () => { state.cleanFrame = !state.cleanFrame; renderStage(); });
      els.editBtn.addEventListener('click', () => switchView('setup'));
      els.modeAll.addEventListener('click', () => { state.editorMode = 'all'; renderStage(); });
      els.modeSingle.addEventListener('click', () => { state.editorMode = 'single'; renderStage(); });
      els.copyBtn.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(state.password); els.copyBtn.textContent = 'Copied'; setTimeout(() => { els.copyBtn.textContent = 'Copy Password'; }, 1600); } catch (e) {}
      });
      window.addEventListener('keydown', (e) => {
        if (state.view !== 'stage') return;
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
        if (e.code === 'Space') { e.preventDefault(); toggleRun(); }
        else if (e.key === 'r' || e.key === 'R') { e.preventDefault(); state.phase = 'ready'; state.elapsedMs = 0; state.prevLocked = 0; renderStage(); }
        else if (e.key === 'Escape' && state.cleanFrame) { state.cleanFrame = false; renderStage(); }
      });

      // Matrix Rain Canvas
      const canvas = $('matrix-canvas');
      const ctx = canvas.getContext('2d');
      let w = window.innerWidth, h = window.innerHeight, cols = Math.max(1, Math.floor(w / 22));
      let drops = Array.from({ length: cols }, (_, i) => (i * 7) % 35);
      function resizeCanvas() {
        w = window.innerWidth; h = window.innerHeight;
        canvas.width = w; canvas.height = h;
        cols = Math.max(1, Math.floor(w / 22));
        drops = Array.from({ length: cols }, (_, i) => drops[i] ?? (i * 7) % 35);
      }
      window.addEventListener('resize', resizeCanvas);
      resizeCanvas();
      let lastRain = 0;
      function drawRain(now) {
        const active = state.view === 'stage' && state.phase === 'running';
        if (now - lastRain >= (active ? 48 : 110)) {
          lastRain = now;
          ctx.fillStyle = 'rgba(7, 10, 15, 0.22)';
          ctx.fillRect(0, 0, w, h);
          ctx.font = '12px monospace';
          const chars = '0123456789ABCDEF#$%*@';
          for (let i = 0; i < cols; i++) {
            const ch = chars[(i * 13 + Math.floor(drops[i])) % chars.length];
            ctx.fillStyle = active ? (i % 5 === 0 ? 'rgba(245, 158, 11, 0.22)' : 'rgba(16, 185, 129, 0.20)') : 'rgba(16, 185, 129, 0.08)';
            ctx.fillText(ch, i * 22, drops[i] * 18);
            if (drops[i] * 18 > h && Math.random() > 0.96) drops[i] = 0;
            else drops[i] += active ? 1.15 : 0.45;
          }
        }
        requestAnimationFrame(drawRain);
      }
      requestAnimationFrame(drawRain);

      renderPresets();
      syncSetupInputs();
    })();
  </script>
</body>
</html>
`;
}

export function triggerStandaloneHtmlDownload(): void {
  const html = buildStandaloneHtml();
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'index.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
