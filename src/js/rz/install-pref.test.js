import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createStore } from './store.js';

const memoryStorage = () => { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; } }; };

test('opting in to installation is remembered on the device, for every page', () => {
  const storage = memoryStorage();
  createStore({ storage }).setInstallPref(true);
  assert.equal(createStore({ storage }).installPref(), true);
});

test('"I\'ll install them myself" turns it off for the next blinds', () => {
  const storage = memoryStorage();
  const a = createStore({ storage });
  a.setInstallPref(true);
  a.setInstallPref(false);
  assert.equal(createStore({ storage }).installPref(), false);
});

test('the opt-in never touches the cart: lines already there keep their own installation', () => {
  const src = readFileSync(new URL('../rz-ui/install-optin.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /cart(\/|\.js)|addBlindsToCart|syncCartUI/);
});
