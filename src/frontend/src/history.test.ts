import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatHistoryDetail, formatHistoryEntry } from './history.ts';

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

const changes = [
  { action: 'Edited', field: 'Title', oldValue: 'Eski başlık', newValue: 'Yeni başlık', title: 'Başlık değiştirildi', previous: 'Eski başlık', next: 'Yeni başlık' },
  { action: 'Edited', field: 'Category', oldValue: 'Teknik', newValue: 'Fatura', title: 'Kategori değiştirildi', previous: 'Teknik', next: 'Fatura' },
  { action: 'Assigned', field: 'Assignment', oldValue: null, newValue: 'Demo A', title: 'Atama değiştirildi', previous: 'Atanmamış', next: 'Demo A' },
  { action: 'Assigned', field: 'Assignment', oldValue: 'Demo A', newValue: 'Demo B', title: 'Atama değiştirildi', previous: 'Demo A', next: 'Demo B' },
  { action: 'Assigned', field: 'Assignment', oldValue: 'Demo A', newValue: null, title: 'Atama değiştirildi', previous: 'Demo A', next: 'Atanmamış' },
  { action: 'Assigned', field: 'Assignment', oldValue: null, newValue: null, title: 'Atama değiştirildi', previous: 'Atanmamış', next: 'Atanmamış' },
];
for (const entry of changes) {
  test(`structured ${entry.field}: ${entry.previous} -> ${entry.next}`, () => {
    assert.deepEqual(formatHistoryEntry({ ...entry, detail: 'Legacy detail' }), { title: entry.title, change: { previous: entry.previous, next: entry.next } });
  });
}
for (const [value, label] of [['Low', 'Düşük'], ['Normal', 'Normal'], ['High', 'Yüksek'], ['Urgent', 'Acil']]) {
  test(`structured priority ${value}`, () => {
    assert.deepEqual(formatHistoryEntry({ action: 'Edited', field: 'Priority', oldValue: value, newValue: value }), { title: 'Öncelik değiştirildi', change: { previous: label, next: label } });
  });
}
for (const [detail, expected] of transitions) {
  test(`structured status ${detail}`, () => {
    const [oldValue, newValue] = detail.split(' → ');
    const [previous, next] = expected.split(' → ');
    assert.deepEqual(formatHistoryEntry({ action: 'StatusChanged', field: 'Status', oldValue, newValue }), { title: 'Durum değiştirildi', change: { previous, next } });
  });
}
for (const values of [{}, { oldValue: null, newValue: null }, { oldValue: 'Secret old description', newValue: 'Secret new description' }]) {
  test(`description hides values ${JSON.stringify(values)}`, () => {
    assert.deepEqual(formatHistoryEntry({ action: 'Edited', field: 'Description', detail: 'Legacy', ...values }), { title: 'Açıklama güncellendi.' });
  });
}
for (const field of [undefined, null]) {
  test(`legacy status field ${field}`, () => {
    assert.deepEqual(formatHistoryEntry({ action: 'StatusChanged', field, detail: 'Open → InProgress' }), { title: 'Açık → İşlemde' });
  });
}
for (const action of ['Created', 'Commented', 'Edited', 'Assigned', 'Unknown']) {
  test(`legacy ${action} unchanged`, () => {
    assert.deepEqual(formatHistoryEntry({ action, detail: 'Mevcut işlem metni' }), { title: 'Mevcut işlem metni' });
  });
}
const malformed = [
  { action: 'Edited', field: 'Unknown', oldValue: 'A', newValue: 'B' },
  { action: 'Unknown', field: 'Title', oldValue: 'A', newValue: 'B' },
  { action: 'Created', field: 'Title', oldValue: 'A', newValue: 'B' },
  { action: 'Commented', field: 'Description', oldValue: 'A', newValue: 'B' },
  { action: 'Assigned', field: 'Title', oldValue: 'A', newValue: 'B' },
  { action: 'Edited', field: 'Status', oldValue: 'Open', newValue: 'Closed' },
  { action: 'Edited', field: 'Priority', oldValue: 'Unknown', newValue: 'High' },
  { action: 'Edited', field: 'Priority', oldValue: 'Low', newValue: 'constructor' },
  { action: 'StatusChanged', field: 'Status', oldValue: 'toString', newValue: 'Open' },
  { action: 'StatusChanged', field: 'Status', oldValue: 'Open', newValue: '__proto__' },
];
for (const entry of malformed) {
  test(`fallback for ${JSON.stringify(entry)}`, () => {
    assert.deepEqual(formatHistoryEntry({ ...entry, detail: 'Orijinal metin' }), { title: 'Orijinal metin' });
  });
}
for (const value of [undefined, null, 42, {}, [], '', '   ']) {
  for (const field of ['Title', 'Category', 'Priority', 'Status', 'Assignment']) {
    if (field === 'Assignment' && value === null) continue;
    test(`invalid ${field} value ${JSON.stringify(value)}`, () => {
      const action = field === 'Status' ? 'StatusChanged' : field === 'Assignment' ? 'Assigned' : 'Edited';
      const valid = field === 'Status' ? 'Open' : field === 'Priority' ? 'Normal' : 'Demo';
      for (const values of [{ oldValue: value, newValue: valid }, { oldValue: valid, newValue: value }]) {
        assert.deepEqual(formatHistoryEntry({ action, field, ...values, detail: 'Fallback' }), { title: 'Fallback' });
      }
    });
  }
}
for (const detail of [undefined, null, 42, {}, []]) {
  test(`invalid detail ${JSON.stringify(detail)} is safe`, () => {
    assert.deepEqual(formatHistoryEntry({ action: 'StatusChanged', detail }), { title: 'İşlem ayrıntısı mevcut değil.' });
  });
}
for (const field of ['Title', 'Category', 'Assignment']) {
  test(`long text and special characters preserved as text: ${field}`, () => {
    const text = '<script>alert("x")</script> & <b>İsim</b>\n' + 'Uzun'.repeat(100);
    const entry = Object.freeze({ action: field === 'Assignment' ? 'Assigned' : 'Edited', field, oldValue: text, newValue: text + ' yeni' });
    assert.deepEqual(formatHistoryEntry(entry).change, { previous: text, next: text + ' yeni' });
    assert.equal(entry.oldValue, text);
  });
}
