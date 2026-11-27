const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const manifest = require('../package.json');

function loadClient() {
  let definition;
  const context = {
    window: { __ModuleLoader__: { load(value) { definition = value; } } },
    console,
    setInterval,
    clearInterval,
    setTimeout,
    clearTimeout,
  };
  const source = fs.readFileSync(path.join(__dirname, '..', 'client.js'), 'utf8');
  vm.runInNewContext(source, context, { filename: 'client.js' });
  assert.equal(definition.id, manifest.name);
  const module = definition.factory((id) => {
    if (id === 'react-dom') return { createPortal() {} };
    return { createElement() {} };
  });
  assert.equal(module.name, manifest.name);
  return module._test;
}

const logic = loadClient();
const settings = { offWorkTime: '18:00', workdays: [1, 2, 3, 4, 5] };

test('counts down to the configured time on a workday', () => {
  const now = new Date(2026, 10, 26, 14, 0, 0, 0);
  const result = logic.getCountdownState(now, settings);
  assert.equal(result.status, 'counting');
  assert.equal(result.remainingMs, 4 * 60 * 60 * 1000);
});

test('shows done at and after the off-work time', () => {
  assert.equal(logic.getCountdownState(new Date(2026, 10, 26, 18, 0, 0), settings).status, 'done');
  assert.equal(logic.getCountdownState(new Date(2026, 10, 26, 23, 30, 0), settings).remainingMs, 0);
});

test('shows rest on a non-workday', () => {
  const result = logic.getCountdownState(new Date(2026, 10, 28, 10, 0, 0), settings);
  assert.deepEqual({ ...result }, { status: 'rest', remainingMs: 0 });
});

test('rounds up partial seconds and pads the display', () => {
  assert.equal(logic.formatDuration(3 * 3600000 + 2 * 60000 + 100), '03:02:01');
  assert.equal(logic.formatDuration(0), '00:00:00');
  assert.equal(logic.formatDuration(-100), '00:00:00');
});

test('normalizes and clamps the floating window position', () => {
  assert.equal(logic.normalizePosition(null), null);
  assert.equal(logic.normalizePosition({ x: '20', y: 30 }), null);
  const normalized = logic.normalizePosition({ x: 20.4, y: 30.6 });
  assert.deepEqual({ ...normalized }, { x: 20, y: 31 });
  const clamped = logic.clampPosition({ x: 900, y: -20 }, 800, 600, { width: 380, height: 100 });
  assert.deepEqual({ ...clamped }, { x: 412, y: 8 });
});

test('normalizes malformed stored settings', () => {
  const fallback = logic.normalizeSettings({ offWorkTime: '25:70', workdays: [] });
  const custom = logic.normalizeSettings({ offWorkTime: '17:30', workdays: [6, 1, 6, -1, 9, '2'] });
  assert.deepEqual({ ...fallback, workdays: [...fallback.workdays] }, settings);
  assert.deepEqual(
    { ...custom, workdays: [...custom.workdays] },
    { offWorkTime: '17:30', workdays: [1, 6] },
  );
});
