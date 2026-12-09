import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCharLockSchedule,
  DEFAULT_CONFIG,
  formatElapsedTime,
  generateExtractionCodeLines,
  generateHexBlock,
  generateRepoFiles,
  generateTerminalLogs,
  getCharSlotsAtTime,
  validateConfig,
} from './extractionEngine';

test('validateConfig requires non-empty password, target label, and repo slug', () => {
  const emptyResult = validateConfig({ ...DEFAULT_CONFIG, password: '' });
  assert.ok(emptyResult.password);

  const emptyLabel = validateConfig({ ...DEFAULT_CONFIG, password: 'Secret123', targetLabel: '   ' });
  assert.ok(emptyLabel.targetLabel);

  const emptyRepo = validateConfig({ ...DEFAULT_CONFIG, password: 'Secret123', repoSlug: '  ' });
  assert.ok(emptyRepo.repoSlug);

  const valid = validateConfig({
    ...DEFAULT_CONFIG,
    password: 'Secret123',
    targetLabel: 'Vault',
    repoSlug: 'cipherstage/vault-extractor',
  });
  assert.equal(valid.password, undefined);
  assert.equal(valid.targetLabel, undefined);
  assert.equal(valid.repoSlug, undefined);
});

test('computeCharLockSchedule produces strictly increasing timestamps within duration', () => {
  const password = 'MyRealPassword!99';
  const durationMs = 12000;
  const schedule = computeCharLockSchedule(password, durationMs);

  assert.equal(schedule.length, password.length);
  for (let i = 0; i < schedule.length; i++) {
    assert.ok(schedule[i] > 0 && schedule[i] <= durationMs);
    if (i > 0) {
      assert.ok(schedule[i] > schedule[i - 1], `Expected schedule[${i}] > schedule[${i - 1}]`);
    }
  }
});

test('getCharSlotsAtTime keeps password masked in ready state and reveals exact password on complete', () => {
  const password = 'Pass#2026';
  const schedule = computeCharLockSchedule(password, 6000);

  const readySlots = getCharSlotsAtTime(password, schedule, 0, 'ready', 1);
  assert.equal(readySlots.length, password.length);
  assert.ok(readySlots.every((s) => !s.locked && s.displayChar === '•'));

  const midElapsed = schedule[3] + 1;
  const midSlots = getCharSlotsAtTime(password, schedule, midElapsed, 'running', 4);
  assert.equal(midSlots[0].locked, true);
  assert.equal(midSlots[3].locked, true);
  assert.equal(midSlots[3].displayChar, password[3]);
  assert.equal(midSlots[4].locked, false);
  assert.equal(midSlots[4].isActiveScan, true);

  const completeSlots = getCharSlotsAtTime(password, schedule, 6000, 'complete', 99);
  assert.ok(completeSlots.every((s) => s.locked));
  assert.equal(completeSlots.map((s) => s.displayChar).join(''), password);
});

test('generateExtractionCodeLines never leaks the raw password and adapts to language', () => {
  const secret = 'UltraSecret_42';
  const pyLines = generateExtractionCodeLines('python', 'Studio Vault', secret.length);
  const cppLines = generateExtractionCodeLines('cpp', 'Studio Vault', secret.length);
  const rustLines = generateExtractionCodeLines('rust', 'Studio Vault', secret.length);

  assert.ok(pyLines.some((l) => l.text.includes('def extract_key_studio_vault')));
  assert.ok(cppLines.some((l) => l.text.includes('scan_segment_studio_vault')));
  assert.ok(rustLines.some((l) => l.text.includes('pub fn extract_studio_vault')));

  const allText = [...pyLines, ...cppLines, ...rustLines].map((l) => l.text).join('\n');
  assert.equal(allText.includes(secret), false);
});

test('generateRepoFiles includes C++, Rust, Python, Cargo.toml, and README without leaking password', () => {
  const files = generateRepoFiles('Studio Vault', 'cipherstage/vault-extractor', 12);
  assert.equal(files.length, 5);
  assert.ok(files.some((f) => f.id === 'cpp' && f.path.endsWith('.cpp')));
  assert.ok(files.some((f) => f.id === 'rust' && f.path.endsWith('.rs')));
  assert.ok(files.some((f) => f.id === 'python' && f.path.endsWith('.py')));
  assert.ok(files.some((f) => f.id === 'cargo' && f.shortName === 'Cargo.toml'));
  assert.ok(files.some((f) => f.id === 'readme' && f.shortName === 'README.md'));
});

test('generateTerminalLogs progresses through git, g++, cargo, python3, and completion', () => {
  const readyLogs = generateTerminalLogs('cipherstage/vault-extractor', 'Studio Vault', 10, 0, 0, 'ready');
  assert.equal(readyLogs.length, 2);

  const doneLogs = generateTerminalLogs('cipherstage/vault-extractor', 'Studio Vault', 10, 100, 10, 'complete');
  assert.ok(doneLogs.some((l) => l.text.includes('g++')));
  assert.ok(doneLogs.some((l) => l.text.includes('cargo')));
  assert.ok(doneLogs.some((l) => l.text.includes('python3')));
  assert.ok(doneLogs.some((l) => l.tone === 'success'));
});

test('generateHexBlock returns 8 formatted rows with 8 hex bytes each', () => {
  const rows = generateHexBlock(5, 12, 50);
  assert.equal(rows.length, 8);
  assert.ok(rows.every((r) => r.bytes.length === 8 && r.offset.startsWith('0x')));
});

test('formatElapsedTime formats minutes, seconds, and centiseconds accurately', () => {
  assert.equal(formatElapsedTime(0), '00:00.00');
  assert.equal(formatElapsedTime(12340), '00:12.34');
  assert.equal(formatElapsedTime(65090), '01:05.09');
});
