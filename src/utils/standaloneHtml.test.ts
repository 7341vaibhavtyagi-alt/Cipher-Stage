import test from 'node:test';
import assert from 'node:assert/strict';
import { buildStandaloneHtml } from './standaloneHtml';

test('buildStandaloneHtml produces a complete self-contained HTML5 document', () => {
  const html = buildStandaloneHtml();

  assert.ok(html.startsWith('<!doctype html>'));
  assert.ok(html.includes('<style>'));
  assert.ok(html.includes('<script>'));
  assert.ok(html.includes('id="matrix-canvas"'));
  assert.ok(html.includes('mem_probe.cpp'));
  assert.ok(html.includes('entropy_fold.rs'));
  assert.ok(html.includes('extract_key.py'));
  assert.equal(html.includes('/src/main.tsx'), false);
});
