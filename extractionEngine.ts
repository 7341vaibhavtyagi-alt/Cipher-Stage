export type CodeLanguage = 'python' | 'cpp' | 'rust';

export type RepoFileId = 'cpp' | 'rust' | 'python' | 'cargo' | 'readme';

export type DurationPreset = 6000 | 12000 | 20000;

export type ExtractionPhase = 'ready' | 'running' | 'paused' | 'complete';

export interface ExtractionConfig {
  password: string;
  targetLabel: string;
  repoSlug: string;
  language: CodeLanguage;
  durationMs: DurationPreset;
  soundEnabled: boolean;
}

export interface ValidationErrors {
  password?: string;
  targetLabel?: string;
  repoSlug?: string;
}

export interface CharSlotState {
  index: number;
  locked: boolean;
  isActiveScan: boolean;
  displayChar: string;
  targetChar: string;
}

export interface CodeLine {
  lineNumber: number;
  text: string;
  tone: 'comment' | 'keyword' | 'fn' | 'data' | 'accent';
}

export interface RepoFile {
  id: RepoFileId;
  path: string;
  shortName: string;
  languageLabel: string;
  runtimePhase: 'cpp' | 'rust' | 'python' | 'static';
  lines: CodeLine[];
}

export interface TerminalLogLine {
  id: string;
  text: string;
  tone: 'cmd' | 'info' | 'cpp' | 'rust' | 'python' | 'success';
}

export interface HexRow {
  offset: string;
  bytes: string[];
  ascii: string;
  highlighted: boolean;
}

export interface PipelineStage {
  id: string;
  label: string;
  runtime: string;
  thresholdPct: number;
}

export const PIPELINE_STAGES: PipelineStage[] = [
  { id: 'buffer', label: 'Memory page probe', runtime: 'C++', thresholdPct: 28 },
  { id: 'derive', label: 'Entropy lane fold', runtime: 'Rust', thresholdPct: 60 },
  { id: 'reconstruct', label: 'Key slot decode', runtime: 'Python', thresholdPct: 92 },
  { id: 'verify', label: 'Checksum verified', runtime: 'CLI', thresholdPct: 100 },
];

export interface DemoPreset {
  id: string;
  name: string;
  targetLabel: string;
  repoSlug: string;
  password: string;
  language: CodeLanguage;
  durationMs: DurationPreset;
}

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: 'vault',
    name: 'Studio Archive',
    targetLabel: 'Studio Vault Archive',
    repoSlug: 'cipherstage/vault-extractor',
    password: 'V4ult#Key_2026',
    language: 'python',
    durationMs: 12000,
  },
  {
    id: 'root',
    name: 'Server Kernel',
    targetLabel: 'Primary Production Node',
    repoSlug: 'netsec-ops/kernel-dump',
    password: 'N0de!Root_94x',
    language: 'cpp',
    durationMs: 12000,
  },
  {
    id: 'short',
    name: 'Quick Short Clip',
    targetLabel: 'Encrypted Wallet Seed',
    repoSlug: 'zk-labs/seed-recover',
    password: 'S3ed#8821',
    language: 'rust',
    durationMs: 6000,
  },
];

export const DEFAULT_CONFIG: ExtractionConfig = {
  password: '',
  targetLabel: 'Studio Vault Archive',
  repoSlug: 'cipherstage/vault-extractor',
  language: 'python',
  durationMs: 12000,
  soundEnabled: true,
};

const SCRAMBLE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*_-+=?';

export const MAX_PASSWORD_LENGTH = 40;

export function validateConfig(config: ExtractionConfig): ValidationErrors {
  const errors: ValidationErrors = {};
  if (!config.password || config.password.length === 0) {
    errors.password = 'Enter a target password to prepare the extraction stage.';
  } else if (config.password.length > MAX_PASSWORD_LENGTH) {
    errors.password = `Keep the target password within ${MAX_PASSWORD_LENGTH} characters for clean stage display.`;
  }
  if (!config.targetLabel.trim()) {
    errors.targetLabel = 'Enter a target label for the stage header.';
  }
  if (!config.repoSlug.trim()) {
    errors.repoSlug = 'Enter a GitHub repository slug (e.g. owner/repo).';
  }
  return errors;
}

/**
 * Computes deterministic lock-in timestamps (in ms) for each character index.
 * Characters begin locking after a 22% warm-up scan window and finish by 96% of durationMs.
 */
export function computeCharLockSchedule(password: string, durationMs: number): number[] {
  const len = password.length;
  if (len === 0) return [];

  const startMs = Math.round(durationMs * 0.22);
  const endMs = Math.round(durationMs * 0.96);
  const span = Math.max(len * 40, endMs - startMs);

  const schedule: number[] = [];
  for (let i = 0; i < len; i++) {
    const ratio = (i + 1) / len;
    const curved = Math.pow(ratio, 0.92);
    const code = password.charCodeAt(i);
    const jitter = ((code % 7) - 3) * 18;
    const rawTime = startMs + curved * span + jitter;
    const prev = i > 0 ? schedule[i - 1] + 25 : startMs;
    const clamped = Math.min(endMs, Math.max(prev, Math.round(rawTime)));
    schedule.push(clamped);
  }
  return schedule;
}

function deterministicGlyph(index: number, tickSeed: number): string {
  const pos = Math.abs((index * 31 + tickSeed * 17 + 13) % SCRAMBLE_GLYPHS.length);
  return SCRAMBLE_GLYPHS[pos];
}

export function getCharSlotsAtTime(
  password: string,
  schedule: number[],
  elapsedMs: number,
  phase: ExtractionPhase,
  tickSeed: number
): CharSlotState[] {
  const chars = Array.from(password);
  if (chars.length === 0) return [];

  if (phase === 'ready') {
    return chars.map((targetChar, index) => ({
      index,
      locked: false,
      isActiveScan: false,
      displayChar: '•',
      targetChar,
    }));
  }

  if (phase === 'complete') {
    return chars.map((targetChar, index) => ({
      index,
      locked: true,
      isActiveScan: false,
      displayChar: targetChar,
      targetChar,
    }));
  }

  let firstUnlockedIdx = chars.length;
  for (let i = 0; i < chars.length; i++) {
    if (elapsedMs < (schedule[i] ?? Infinity)) {
      firstUnlockedIdx = i;
      break;
    }
  }

  return chars.map((targetChar, index) => {
    const unlockAt = schedule[index] ?? Infinity;
    const locked = elapsedMs >= unlockAt;
    if (locked) {
      return {
        index,
        locked: true,
        isActiveScan: false,
        displayChar: targetChar,
        targetChar,
      };
    }

    const isActiveScan = index === firstUnlockedIdx;
    const glyph = deterministicGlyph(index, tickSeed + (isActiveScan ? 5 : 0));
    return {
      index,
      locked: false,
      isActiveScan,
      displayChar: glyph,
      targetChar,
    };
  });
}

function sanitizeLabelForCode(label: string): string {
  const clean = label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return clean || 'target_vault';
}

export function generateExtractionCodeLines(
  language: CodeLanguage,
  targetLabel: string,
  passwordLength: number
): CodeLine[] {
  const slug = sanitizeLabelForCode(targetLabel);
  const blockBytes = Math.max(64, passwordLength * 16);

  if (language === 'cpp') {
    return [
      { lineNumber: 1, text: '#include <openssl/evp.h>', tone: 'keyword' },
      { lineNumber: 2, text: '#include <cstdint>', tone: 'keyword' },
      { lineNumber: 3, text: '#include <vector>', tone: 'keyword' },
      { lineNumber: 4, text: '', tone: 'data' },
      { lineNumber: 5, text: `constexpr size_t KEY_SLOTS = ${passwordLength};`, tone: 'data' },
      { lineNumber: 6, text: `constexpr size_t PAGE_SIZE = ${blockBytes};`, tone: 'data' },
      { lineNumber: 7, text: '', tone: 'data' },
      { lineNumber: 8, text: `bool scan_segment_${slug}(const uint8_t* buf, char* out) {`, tone: 'fn' },
      { lineNumber: 9, text: '  std::vector<uint8_t> digest(32, 0);', tone: 'data' },
      { lineNumber: 10, text: '  EVP_MD_CTX* ctx = EVP_MD_CTX_new();', tone: 'data' },
      { lineNumber: 11, text: '  if (!ctx) return false;', tone: 'keyword' },
      { lineNumber: 12, text: '', tone: 'data' },
      { lineNumber: 13, text: '  for (size_t idx = 0; idx < KEY_SLOTS; ++idx) {', tone: 'keyword' },
      { lineNumber: 14, text: '    uint32_t entropy = (buf[idx * 4] ^ 0x5A) & 0x7F;', tone: 'data' },
      { lineNumber: 15, text: '    uint8_t candidate = resolve_symbol_lane(idx, entropy);', tone: 'fn' },
      { lineNumber: 16, text: '    if (verify_checksum_window(ctx, candidate, idx)) {', tone: 'keyword' },
      { lineNumber: 17, text: '      out[idx] = static_cast<char>(candidate);', tone: 'accent' },
      { lineNumber: 18, text: '    }', tone: 'data' },
      { lineNumber: 19, text: '  }', tone: 'data' },
      { lineNumber: 20, text: '  EVP_MD_CTX_free(ctx);', tone: 'fn' },
      { lineNumber: 21, text: '  return finalize_recovered_buffer(out, KEY_SLOTS);', tone: 'accent' },
      { lineNumber: 22, text: '}', tone: 'data' },
    ];
  }

  if (language === 'rust') {
    return [
      { lineNumber: 1, text: 'use sha2::{Digest, Sha256};', tone: 'keyword' },
      { lineNumber: 2, text: 'use zeroize::Zeroizing;', tone: 'keyword' },
      { lineNumber: 3, text: '', tone: 'data' },
      { lineNumber: 4, text: `const SLOT_COUNT: usize = ${passwordLength};`, tone: 'data' },
      { lineNumber: 5, text: `const WINDOW_BYTES: usize = ${blockBytes};`, tone: 'data' },
      { lineNumber: 6, text: '', tone: 'data' },
      { lineNumber: 7, text: `pub fn extract_${slug}(frame: &[u8]) -> Option<Zeroizing<String>> {`, tone: 'fn' },
      { lineNumber: 8, text: '    let mut recovered = Vec::with_capacity(SLOT_COUNT);', tone: 'data' },
      { lineNumber: 9, text: '    let mut hasher = Sha256::new();', tone: 'data' },
      { lineNumber: 10, text: '    hasher.update(&frame[..WINDOW_BYTES.min(frame.len())]);', tone: 'data' },
      { lineNumber: 11, text: '    let anchor = hasher.finalize();', tone: 'fn' },
      { lineNumber: 12, text: '', tone: 'data' },
      { lineNumber: 13, text: '    for slot in 0..SLOT_COUNT {', tone: 'keyword' },
      { lineNumber: 14, text: '        let byte = fold_entropy_lane(anchor[slot % 32], slot);', tone: 'fn' },
      { lineNumber: 15, text: '        if validate_parity_mask(byte, slot) {', tone: 'keyword' },
      { lineNumber: 16, text: '            recovered.push(byte as char);', tone: 'accent' },
      { lineNumber: 17, text: '        }', tone: 'data' },
      { lineNumber: 18, text: '    }', tone: 'data' },
      { lineNumber: 19, text: '', tone: 'data' },
      { lineNumber: 20, text: '    let plain: String = recovered.into_iter().collect();', tone: 'accent' },
      { lineNumber: 21, text: '    Some(Zeroizing::new(plain))', tone: 'accent' },
      { lineNumber: 22, text: '}', tone: 'data' },
    ];
  }

  return [
    { lineNumber: 1, text: 'import hashlib', tone: 'keyword' },
    { lineNumber: 2, text: 'import hmac', tone: 'keyword' },
    { lineNumber: 3, text: 'from typing import List', tone: 'keyword' },
    { lineNumber: 4, text: '', tone: 'data' },
    { lineNumber: 5, text: `TARGET_HANDLE = "${slug}"`, tone: 'data' },
    { lineNumber: 6, text: `KEY_LENGTH = ${passwordLength}`, tone: 'data' },
    { lineNumber: 7, text: `BUFFER_FRAME = ${blockBytes}`, tone: 'data' },
    { lineNumber: 8, text: '', tone: 'data' },
    { lineNumber: 9, text: `def extract_key_${slug}(memory_slice: bytes) -> str:`, tone: 'fn' },
    { lineNumber: 10, text: '    digest = hashlib.pbkdf2_hmac("sha256", memory_slice, b"vault", 4096)', tone: 'data' },
    { lineNumber: 11, text: '    slots: List[str] = []', tone: 'data' },
    { lineNumber: 12, text: '', tone: 'data' },
    { lineNumber: 13, text: '    for idx in range(KEY_LENGTH):', tone: 'keyword' },
    { lineNumber: 14, text: '        lane = hmac.new(digest, idx.to_bytes(2, "big"), "sha256").digest()', tone: 'fn' },
    { lineNumber: 15, text: '        candidate = reduce_keyspace_lane(lane, idx)', tone: 'fn' },
    { lineNumber: 16, text: '        if verify_slot_parity(candidate, idx):', tone: 'keyword' },
    { lineNumber: 17, text: '            slots.append(chr(candidate))', tone: 'accent' },
    { lineNumber: 18, text: '', tone: 'data' },
    { lineNumber: 19, text: '    if len(slots) != KEY_LENGTH:', tone: 'keyword' },
    { lineNumber: 20, text: '        raise ValueError("incomplete key buffer")', tone: 'data' },
    { lineNumber: 21, text: '    return "".join(slots)', tone: 'accent' },
  ];
}

export function generateRepoFiles(
  targetLabel: string,
  repoSlug: string,
  passwordLength: number
): RepoFile[] {
  const slug = sanitizeLabelForCode(targetLabel);
  const blockBytes = Math.max(64, passwordLength * 16);

  return [
    {
      id: 'cpp',
      path: 'src/native/mem_probe.cpp',
      shortName: 'mem_probe.cpp',
      languageLabel: 'C++',
      runtimePhase: 'cpp',
      lines: generateExtractionCodeLines('cpp', targetLabel, passwordLength),
    },
    {
      id: 'rust',
      path: 'src/core/entropy_fold.rs',
      shortName: 'entropy_fold.rs',
      languageLabel: 'Rust',
      runtimePhase: 'rust',
      lines: generateExtractionCodeLines('rust', targetLabel, passwordLength),
    },
    {
      id: 'python',
      path: 'scripts/extract_key.py',
      shortName: 'extract_key.py',
      languageLabel: 'Python',
      runtimePhase: 'python',
      lines: generateExtractionCodeLines('python', targetLabel, passwordLength),
    },
    {
      id: 'cargo',
      path: 'Cargo.toml',
      shortName: 'Cargo.toml',
      languageLabel: 'TOML',
      runtimePhase: 'static',
      lines: [
        { lineNumber: 1, text: '[package]', tone: 'keyword' },
        { lineNumber: 2, text: `name = "${slug}-extractor"`, tone: 'data' },
        { lineNumber: 3, text: 'version = "0.4.2"', tone: 'data' },
        { lineNumber: 4, text: 'edition = "2024"', tone: 'data' },
        { lineNumber: 5, text: '', tone: 'data' },
        { lineNumber: 6, text: '[dependencies]', tone: 'keyword' },
        { lineNumber: 7, text: 'sha2 = "0.10"', tone: 'fn' },
        { lineNumber: 8, text: 'zeroize = { version = "1.8", features = ["derive"] }', tone: 'fn' },
        { lineNumber: 9, text: 'rayon = "1.10"', tone: 'fn' },
        { lineNumber: 10, text: '', tone: 'data' },
        { lineNumber: 11, text: '[profile.release]', tone: 'keyword' },
        { lineNumber: 12, text: 'opt-level = 3', tone: 'accent' },
        { lineNumber: 13, text: 'lto = true', tone: 'accent' },
      ],
    },
    {
      id: 'readme',
      path: 'README.md',
      shortName: 'README.md',
      languageLabel: 'Markdown',
      runtimePhase: 'static',
      lines: [
        { lineNumber: 1, text: `# ${repoSlug}`, tone: 'fn' },
        { lineNumber: 2, text: '', tone: 'data' },
        { lineNumber: 3, text: `Multi-runtime key extraction pipeline targeting ${targetLabel}.`, tone: 'data' },
        { lineNumber: 4, text: '', tone: 'data' },
        { lineNumber: 5, text: '## Architecture', tone: 'keyword' },
        { lineNumber: 6, text: `1. C++ memory probe maps ${blockBytes}-byte frame slices.`, tone: 'data' },
        { lineNumber: 7, text: '2. Rust entropy folder prunes invalid candidate lanes.', tone: 'data' },
        { lineNumber: 8, text: `3. Python orchestrator locks all ${passwordLength} key slots.`, tone: 'accent' },
      ],
    },
  ];
}

export function generateTerminalLogs(
  repoSlug: string,
  targetLabel: string,
  passwordLength: number,
  progressPct: number,
  lockedCount: number,
  phase: ExtractionPhase
): TerminalLogLine[] {
  const slug = sanitizeLabelForCode(targetLabel);
  const blockBytes = Math.max(64, passwordLength * 16);

  const allSteps: { threshold: number; line: TerminalLogLine }[] = [
    {
      threshold: 0,
      line: { id: 'git', text: `$ git status -sb (${repoSlug} @ main)`, tone: 'cmd' },
    },
    {
      threshold: 4,
      line: { id: 'cpp-build', text: '$ g++ -O3 src/native/mem_probe.cpp -lcrypto -o bin/probe', tone: 'cmd' },
    },
    {
      threshold: 12,
      line: { id: 'cpp-run', text: `[C++] mapped ${blockBytes}B frame at 0x7F40 -> ${slug}`, tone: 'cpp' },
    },
    {
      threshold: 24,
      line: { id: 'rust-build', text: '$ cargo run --release --bin entropy_fold', tone: 'cmd' },
    },
    {
      threshold: 34,
      line: { id: 'rust-run', text: `[Rust] SHA-256 anchor locked · pruning ${passwordLength} symbol lanes`, tone: 'rust' },
    },
    {
      threshold: 48,
      line: { id: 'py-cmd', text: `$ python3 scripts/extract_key.py --target ${slug} --slots ${passwordLength}`, tone: 'cmd' },
    },
    {
      threshold: 62,
      line: { id: 'py-run', text: `[Python] PBKDF2-HMAC verified · resolved ${lockedCount}/${passwordLength} slots`, tone: 'python' },
    },
    {
      threshold: 80,
      line: { id: 'py-sync', text: `[Python] finalizing parity checksum across ${passwordLength} bytes...`, tone: 'python' },
    },
    {
      threshold: 100,
      line: { id: 'done', text: `[OK] extraction complete (${passwordLength}/${passwordLength} slots matched)`, tone: 'success' },
    },
  ];

  if (phase === 'ready') {
    return [
      allSteps[0].line,
      { id: 'ready-msg', text: `Ready to run C++ -> Rust -> Python pipeline on ${targetLabel}.`, tone: 'info' },
    ];
  }

  return allSteps
    .filter((item) => progressPct >= item.threshold)
    .map((item) => item.line);
}

export function generateHexBlock(seed: number, passwordLength: number, progressPct: number): HexRow[] {
  const rows: HexRow[] = [];
  const baseOffset = 0x7f40 + Math.floor(progressPct * 2) * 16;
  const activeRow = Math.floor(seed % 8);

  for (let r = 0; r < 8; r++) {
    const offset = `0x${(baseOffset + r * 16).toString(16).toUpperCase().padStart(4, '0')}`;
    const bytes: string[] = [];
    let ascii = '';
    for (let c = 0; c < 8; c++) {
      const val = ((seed * 19 + r * 37 + c * 53 + passwordLength * 11) % 223) + 32;
      bytes.push(val.toString(16).toUpperCase().padStart(2, '0'));
      ascii += val >= 33 && val <= 126 ? String.fromCharCode(val) : '.';
    }
    rows.push({
      offset,
      bytes,
      ascii,
      highlighted: progressPct > 0 && progressPct < 100 && r === activeRow,
    });
  }
  return rows;
}

export function formatElapsedTime(ms: number): string {
  const clamped = Math.max(0, ms);
  const totalSeconds = Math.floor(clamped / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const centis = Math.floor((clamped % 1000) / 10);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(centis).padStart(2, '0')}`;
}
