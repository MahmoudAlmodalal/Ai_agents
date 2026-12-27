import assert from 'node:assert/strict';
import test from 'node:test';
import { dueCards, readDeck, rateFront, removeCard, schedule, type Deck } from './flashcards';

const card = { key: 'A', version: '4.1.2', level: 0, dueDay: '2024-02-29' };
const deck: Deck = { cards: [card, { ...card, key: 'B' }], queue: ['A', 'B'], repeated: [] };

test('review intervals use calendar days at month boundaries and daylight saving time', () => {
  assert.equal(schedule(card, 'known', '2024-02-29').dueDay, '2024-03-01');
  const old = process.env.TZ;
  try {
    process.env.TZ = 'America/New_York';
    let current = card;
    for (const due of ['11', '13', '17', '24', '09', '09']) {
      current = schedule(current, 'known', '2024-03-10');
      assert.equal(current.dueDay, (due === '09' ? '2024-04-' : '2024-03-') + due);
    }
    assert.equal(current.level, 5);
    assert.equal(schedule(current, 'again', '2024-11-03').level, 0);
    assert.equal(schedule(current, 'again', '2024-11-03').dueDay, '2024-11-04');
  } finally {
    if (old) process.env.TZ = old;
    else delete process.env.TZ;
  }
});

test('unrevealed and stale ratings are ignored, retry once then tomorrow after resume', () => {
  const day = card.dueDay;
  assert.equal(rateFront(deck, '', 'again', day), deck);
  const next = rateFront(deck, 'A', 'again', day);
  assert.deepEqual(next.queue, ['B', 'A']);
  assert.equal(rateFront(next, 'A', 'again', day), next);
  const resumed = readDeck(structuredClone(next))!;
  const result = rateFront(rateFront(resumed, 'B', 'known', day), 'A', 'again', day);
  assert.deepEqual(result.queue, []);
  assert.deepEqual(dueCards(result.cards, day), []);
  assert.equal(dueCards(result.cards, '2024-03-01').length, 2);
});

test('rounds cap at ten, missing keys can be removed, invalid records are rejected', () => {
  const pool = Array.from({ length: 12 }, (_, i) => ({ ...card, key: String(i) }));
  assert.equal(dueCards(pool, card.dueDay).length, 10);
  assert.deepEqual(removeCard(deck, 'A').queue, ['B']);
  assert.equal(readDeck({ ...deck, repeated: ['missing'] }), null);
  assert.equal(readDeck({ ...deck, cards: [card, card] }), null);
});
