// Test delle funzioni per le password (lib/password.js): si avviano con  npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creaHash, verificaPassword } from '../lib/password.js';

test("l'hash ha il formato sale:hash ed è lungo 161 caratteri", () => {
  const hash = creaHash('segreta123');
  // 32 caratteri di sale + ":" + 128 caratteri di hash
  assert.equal(hash.length, 161);
  assert.equal(hash.split(':').length, 2);
});

test('la password giusta viene accettata, quella sbagliata no', () => {
  const hash = creaHash('segreta123');
  assert.equal(verificaPassword('segreta123', hash), true);
  assert.equal(verificaPassword('Segreta123', hash), false);
});

test('la stessa password dà hash diversi, grazie al sale casuale', () => {
  assert.notEqual(creaHash('segreta123'), creaHash('segreta123'));
});
