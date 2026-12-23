import test from 'node:test';
import assert from 'node:assert/strict';
import { sourceLabel } from '../src/source-label.js';
test('source labels are bilingual with Bengali digits', () => {
  assert.equal(sourceLabel('Q2:152'), 'Qur’an 2:152');
  assert.equal(sourceLabel('Q20:25-26', 'bn'), 'কুরআন ২০:২৫-২৬');
  assert.equal(sourceLabel('BM'), 'Bukhari & Muslim');
  assert.equal(sourceLabel('ADT', 'bn'), 'আবু দাউদ ও তিরমিজি');
  assert.equal(sourceLabel(''), '');
});

