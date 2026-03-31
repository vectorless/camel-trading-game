import { CARD_COUNTS } from '../constants.js';

let nextId = 0;

export function resetIdCounter() {
  nextId = 0;
}

export function createCard(type) {
  return { type, id: nextId++ };
}

export function createDeck() {
  resetIdCounter();
  const cards = [];
  for (const [type, count] of Object.entries(CARD_COUNTS)) {
    for (let i = 0; i < count; i++) {
      cards.push(createCard(type));
    }
  }
  return cards;
}

export function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
