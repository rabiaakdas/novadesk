import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatHistoryDetail } from './history.ts';

const transitions = [
  ['Open → InProgress', 'Açık → İşlemde'],
  ['InProgress → Resolved', 'İşlemde → Çözüldü'],
  ['Resolved → Closed', 'Çözüldü → Kapalı'],
  ['Resolved → InProgress', 'Çözüldü → İşlemde'],
];

for (const [detail, expected] of transitions) {
  test(`localizes ${detail}`, () => {
    assert.equal(formatHistoryDetail({ action: 'StatusChanged', detail }), expected);
  });
}

const unchangedDetails = [
  '',
  'Open',
  'Open InProgress',
  'Open -> InProgress',
  'Open→InProgress',
  'Open → InProgress → Resolved',
  ' → InProgress',
  'Open → ',
  'Unknown → InProgress',
  'Open → Unknown',
  'Unknown → Unknown',
  'open → InProgress',
  ' Open → InProgress',
  'Open → InProgress ',
  'Open → InProgress\n',
  'Open  → InProgress',
  'Open →  InProgress',
  'Açık → İşlemde',
  'toString → InProgress',
  'Open → constructor',
  '__proto__ → Closed',
];

for (const detail of unchangedDetails) {
  test(`preserves malformed or unknown detail ${JSON.stringify(detail)}`, () => {
    assert.equal(formatHistoryDetail({ action: 'StatusChanged', detail }), detail);
  });
}

for (const action of ['Created', 'Assigned', 'Updated', 'CommentAdded', 'statuschanged', '']) {
  test(`preserves detail for action ${JSON.stringify(action)}`, () => {
    const detail = 'Open → InProgress';
    assert.equal(formatHistoryDetail({ action, detail }), detail);
  });
}

test('does not mutate the history entry', () => {
  const entry = Object.freeze({ action: 'StatusChanged', detail: 'Open → InProgress' });
  assert.equal(formatHistoryDetail(entry), 'Açık → İşlemde');
  assert.equal(entry.detail, 'Open → InProgress');
});
