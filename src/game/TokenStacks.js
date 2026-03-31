import { GOODS_TOKEN_VALUES, BONUS_TOKEN_VALUES } from '../constants.js';
import { shuffle } from './Deck.js';

export function createGoodsTokens() {
  const stacks = {};
  for (const [type, values] of Object.entries(GOODS_TOKEN_VALUES)) {
    stacks[type] = [...values];
  }
  return stacks;
}

export function createBonusTokens() {
  const stacks = {};
  for (const [size, values] of Object.entries(BONUS_TOKEN_VALUES)) {
    stacks[size] = shuffle([...values]);
  }
  return stacks;
}

export function takeGoodsTokens(stacks, type, count) {
  const taken = [];
  const available = stacks[type];
  const toTake = Math.min(count, available.length);
  for (let i = 0; i < toTake; i++) {
    taken.push(available.shift());
  }
  return taken;
}

export function takeBonusToken(stacks, cardCount) {
  const size = Math.min(cardCount, 5);
  if (size < 3) return null;
  const pile = stacks[size];
  if (!pile || pile.length === 0) return null;
  return pile.shift();
}

export function getDepletedCount(goodsTokens) {
  let count = 0;
  for (const values of Object.values(goodsTokens)) {
    if (values.length === 0) count++;
  }
  return count;
}
