import { addDays, validDay } from './studyPlan';

export const CARD_KEY = 'study:cards:v1';
export type Card = { key: string; version: string; dueDay: string; level: number };
export type Deck = { cards: Card[]; queue: string[]; repeated: string[] };
export type Rating = 'again' | 'known';
const intervals = [1, 3, 7, 14, 30];

export function schedule(card: Card, rating: Rating, today: string): Card {
  const known = rating === 'known';
  return {
    ...card,
    dueDay: addDays(today, known ? intervals[Math.min(card.level, intervals.length - 1)] : 1),
    level: known ? Math.min(card.level + 1, intervals.length) : 0,
  };
}

export function readDeck(data: Deck | undefined): Deck | null {
  if (data === undefined) return { cards: [], queue: [], repeated: [] };
  if (!Array.isArray(data?.cards) || !data.cards.every(c => c && typeof c.key === 'string' && c.key &&
    typeof c.version === 'string' && c.version && validDay(c.dueDay) &&
    Number.isInteger(c.level) && c.level >= 0 && c.level <= intervals.length)) return null;
  const keys = new Set(data.cards.map(c => c.key));
  const validList = (list: string[], available: Set<string>) => Array.isArray(list) &&
    list.length <= 10 && list.every(key => available.has(key)) && new Set(list).size === list.length;
  if (keys.size !== data.cards.length || !validList(data.queue, keys) ||
      !validList(data.repeated, new Set(data.queue))) return null;
  return data;
}

export function dueCards(cards: Card[], today: string) {
  return cards.filter(c => c.dueDay <= today)
    .sort((a, b) => a.dueDay.localeCompare(b.dueDay) || a.key.localeCompare(b.key)).slice(0, 10);
}

export function removeCard(deck: Deck, key: string): Deck {
  return {
    cards: deck.cards.filter(c => c.key !== key),
    queue: deck.queue.filter(k => k !== key), repeated: deck.repeated.filter(k => k !== key),
  };
}

export function rateFront(deck: Deck, revealed: string, rating: Rating, today: string): Deck {
  if (!revealed || revealed !== deck.queue[0]) return deck;
  const next = removeCard(deck, revealed);
  next.cards = deck.cards.map(c => c.key === revealed ? schedule(c, rating, today) : c);
  if (rating === 'again' && !deck.repeated.includes(revealed)) {
    next.queue.push(revealed);
    next.repeated.push(revealed);
  }
  return next;
}
