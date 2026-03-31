import { GOODS_TYPES, EXPENSIVE_GOODS, HAND_LIMIT } from '../constants.js';
import { takeOneGood, takeAllCamels, exchangeGoods, sellCards } from './TurnManager.js';
import { getDepletedCount } from './TokenStacks.js';

const TYPE_PRIORITY = { diamonds: 6, gold: 5, silver: 4, spice: 3, cloth: 2, leather: 1 };

function countByType(cards) {
  const counts = {};
  for (const c of cards) {
    counts[c.type] = (counts[c.type] || 0) + 1;
  }
  return counts;
}

function getTopTokenValue(goodsTokenStacks, type) {
  const stack = goodsTokenStacks[type];
  return stack && stack.length > 0 ? stack[0] : 0;
}

function totalTokenValue(goodsTokenStacks, type, count) {
  const stack = goodsTokenStacks[type];
  let sum = 0;
  for (let i = 0; i < Math.min(count, stack.length); i++) sum += stack[i];
  return sum;
}

// ============================================================
// MAIN ENTRY
// ============================================================

export function aiDecide(state, character) {
  const difficulty = character?.difficulty || 'medium';
  switch (difficulty) {
    case 'easy': return aiEasy(state, character);
    case 'hard': return aiHard(state, character);
    default: return aiMedium(state, character);
  }
}

// ============================================================
// EASY AI - Makes suboptimal choices, sells too early, hoards
// ============================================================

function aiEasy(state, char) {
  const name = char.shortName;
  const ai = state.players[1];
  const hand = ai.hand;
  const herd = ai.herd;
  const handCounts = countByType(hand);
  const marketGoods = state.market.filter(c => c.type !== 'camel');
  const marketCamels = state.market.filter(c => c.type === 'camel');

  // 30% chance of random suboptimal action
  if (Math.random() < 0.3) {
    // Take camels even if only 1-2
    if (marketCamels.length > 0) {
      return doTakeCamels(state, name);
    }
  }

  // Sell if holding 2+ of anything (sells too eagerly, even cheap goods)
  for (const type of [...GOODS_TYPES].reverse()) { // Sells cheap first (suboptimal)
    const count = handCounts[type] || 0;
    if (count >= 2 && !(EXPENSIVE_GOODS.includes(type) && count < 2)) {
      return doSell(state, type, hand.filter(c => c.type === type), name);
    }
  }

  // Take a random market good (not the best one)
  if (hand.length < HAND_LIMIT && marketGoods.length > 0) {
    const randomIdx = Math.floor(Math.random() * marketGoods.length);
    const card = marketGoods[randomIdx];
    const idx = state.market.indexOf(card);
    return doTakeOne(state, idx, name);
  }

  // Take camels
  if (marketCamels.length > 0) {
    return doTakeCamels(state, name);
  }

  // Sell anything
  for (const type of GOODS_TYPES) {
    const count = handCounts[type] || 0;
    if (count > 0 && !(EXPENSIVE_GOODS.includes(type) && count < 2)) {
      return doSell(state, type, hand.filter(c => c.type === type), name);
    }
  }

  return { action: 'none', description: `${name} has no valid moves` };
}

// ============================================================
// MEDIUM AI - Greedy strategy (original)
// ============================================================

function aiMedium(state, char) {
  const name = char.shortName;
  const ai = state.players[1];
  const hand = ai.hand;
  const herd = ai.herd;
  const handCounts = countByType(hand);
  const marketGoods = state.market.filter(c => c.type !== 'camel');
  const marketCamels = state.market.filter(c => c.type === 'camel');

  // 1. Sell expensive goods if holding 2+
  for (const type of EXPENSIVE_GOODS) {
    if ((handCounts[type] || 0) >= 2) {
      return doSell(state, type, hand.filter(c => c.type === type), name);
    }
  }

  // 2. Sell any good if holding 3+
  for (const type of GOODS_TYPES) {
    if ((handCounts[type] || 0) >= 3) {
      return doSell(state, type, hand.filter(c => c.type === type), name);
    }
  }

  // 3. Take best single good
  if (hand.length < HAND_LIMIT && marketGoods.length > 0) {
    const sorted = [...marketGoods].sort((a, b) => {
      const va = getTopTokenValue(state.goodsTokenStacks, a.type);
      const vb = getTopTokenValue(state.goodsTokenStacks, b.type);
      if (vb !== va) return vb - va;
      return (TYPE_PRIORITY[b.type] || 0) - (TYPE_PRIORITY[a.type] || 0);
    });
    const best = sorted[0];
    const idx = state.market.indexOf(best);
    if (idx !== -1) return doTakeOne(state, idx, name);
  }

  // 4. Exchange
  if (marketGoods.length >= 2 && (hand.length + herd.length) >= 2) {
    const result = tryExchange(state, name);
    if (result) return result;
  }

  // 5. Take camels if 3+
  if (marketCamels.length >= 3) return doTakeCamels(state, name);

  // 6. Take any good
  if (hand.length < HAND_LIMIT && marketGoods.length > 0) {
    const idx = state.market.findIndex(c => c.type !== 'camel');
    if (idx !== -1) return doTakeOne(state, idx, name);
  }

  // 7. Sell anything
  for (const type of GOODS_TYPES) {
    const count = handCounts[type] || 0;
    if (count > 0 && !(EXPENSIVE_GOODS.includes(type) && count < 2)) {
      return doSell(state, type, hand.filter(c => c.type === type), name);
    }
  }

  // 8. Take camels
  if (marketCamels.length > 0) return doTakeCamels(state, name);

  if (marketGoods.length > 0 && hand.length < HAND_LIMIT) {
    return doTakeOne(state, state.market.findIndex(c => c.type !== 'camel'), name);
  }

  return { action: 'none', description: `${name} has no valid moves` };
}

// ============================================================
// HARD AI - Strategic, considers opponent, times sales, hoards
// for big bonuses, blocks opponent's sets
// ============================================================

function aiHard(state, char) {
  const name = char.shortName;
  const ai = state.players[1];
  const player = state.players[0];
  const hand = ai.hand;
  const herd = ai.herd;
  const handCounts = countByType(hand);
  const playerCounts = countByType(player.hand);
  const marketGoods = state.market.filter(c => c.type !== 'camel');
  const marketCamels = state.market.filter(c => c.type === 'camel');

  // Check if round is nearing end
  const depleted = getDepletedCount(state.goodsTokenStacks);
  const nearEnd = depleted >= 2 || state.deck.length <= 5;

  // === Priority 1: Sell 4+ for big bonus ===
  for (const type of GOODS_TYPES) {
    if ((handCounts[type] || 0) >= 4) {
      return doSell(state, type, hand.filter(c => c.type === type), name);
    }
  }

  // === Priority 2: Sell 3 expensive goods (high token value + bonus) ===
  for (const type of EXPENSIVE_GOODS) {
    if ((handCounts[type] || 0) >= 3) {
      return doSell(state, type, hand.filter(c => c.type === type), name);
    }
  }

  // === Priority 3: Block opponent - take what they're collecting ===
  if (hand.length < HAND_LIMIT && marketGoods.length > 0) {
    let blockCard = null;
    let blockScore = 0;
    for (const card of marketGoods) {
      const pCount = playerCounts[card.type] || 0;
      const tokenVal = getTopTokenValue(state.goodsTokenStacks, card.type);
      // Score: how much opponent wants this * token value
      const score = pCount * 3 + tokenVal;
      if (pCount >= 2 && score > blockScore) {
        blockScore = score;
        blockCard = card;
      }
    }
    if (blockCard && blockScore > 8) {
      const idx = state.market.indexOf(blockCard);
      return doTakeOne(state, idx, name);
    }
  }

  // === Priority 4: Sell expensive goods if holding 2+ and tokens are still valuable ===
  for (const type of EXPENSIVE_GOODS) {
    const count = handCounts[type] || 0;
    if (count >= 2) {
      const tokenVal = totalTokenValue(state.goodsTokenStacks, type, count);
      if (tokenVal >= count * 4 || nearEnd) {
        return doSell(state, type, hand.filter(c => c.type === type), name);
      }
    }
  }

  // === Priority 5: Sell 3+ of any type for bonus ===
  for (const type of GOODS_TYPES) {
    if ((handCounts[type] || 0) >= 3) {
      return doSell(state, type, hand.filter(c => c.type === type), name);
    }
  }

  // === Priority 6: Exchange for high-value goods, prefer collecting sets ===
  if (marketGoods.length >= 2 && (hand.length + herd.length) >= 2) {
    const result = tryExchangeSmart(state, name, handCounts);
    if (result) return result;
  }

  // === Priority 7: Take single high-value good, prefer types we already hold ===
  if (hand.length < HAND_LIMIT && marketGoods.length > 0) {
    const sorted = [...marketGoods].sort((a, b) => {
      const va = getTopTokenValue(state.goodsTokenStacks, a.type);
      const vb = getTopTokenValue(state.goodsTokenStacks, b.type);
      // Prefer types we already have (building sets)
      const setA = (handCounts[a.type] || 0) * 2;
      const setB = (handCounts[b.type] || 0) * 2;
      return (vb + setB) - (va + setA);
    });
    const best = sorted[0];
    const idx = state.market.indexOf(best);
    if (idx !== -1) return doTakeOne(state, idx, name);
  }

  // === Priority 8: Take camels strategically ===
  // Only take if opponent's hand is full or 3+ camels available
  if (marketCamels.length >= 2 && (player.hand.length >= 6 || marketCamels.length >= 3)) {
    return doTakeCamels(state, name);
  }

  // === Fallback: sell if near end ===
  if (nearEnd) {
    for (const type of GOODS_TYPES) {
      const count = handCounts[type] || 0;
      if (count > 0 && !(EXPENSIVE_GOODS.includes(type) && count < 2)) {
        return doSell(state, type, hand.filter(c => c.type === type), name);
      }
    }
  }

  // Take any good
  if (hand.length < HAND_LIMIT && marketGoods.length > 0) {
    const idx = state.market.findIndex(c => c.type !== 'camel');
    if (idx !== -1) return doTakeOne(state, idx, name);
  }

  // Take camels
  if (marketCamels.length > 0) return doTakeCamels(state, name);

  // Sell anything
  for (const type of GOODS_TYPES) {
    const count = handCounts[type] || 0;
    if (count > 0 && !(EXPENSIVE_GOODS.includes(type) && count < 2)) {
      return doSell(state, type, hand.filter(c => c.type === type), name);
    }
  }

  return { action: 'none', description: `${name} has no valid moves` };
}

// Smart exchange for hard AI: prioritize collecting sets
function tryExchangeSmart(state, name, handCounts) {
  const ai = state.players[1];
  const marketGoods = state.market.filter(c => c.type !== 'camel');

  // Score market goods by: types we already hold (building sets) + type priority
  const scored = marketGoods.map(c => ({
    card: c,
    score: (handCounts[c.type] || 0) * 4 + (TYPE_PRIORITY[c.type] || 0) + getTopTokenValue(state.goodsTokenStacks, c.type),
  })).sort((a, b) => b.score - a.score);

  const toTake = scored.slice(0, Math.min(3, scored.length)).map(s => s.card);
  if (toTake.length < 2) return null;

  const takeIndices = toTake.map(c => state.market.indexOf(c));
  const takeTypes = new Set(toTake.map(c => c.type));

  const giveCardIds = [];
  // Give back types we have fewest of (don't break our sets)
  const availableHand = ai.hand.filter(c => !takeTypes.has(c.type));
  availableHand.sort((a, b) => {
    const countA = handCounts[a.type] || 0;
    const countB = handCounts[b.type] || 0;
    if (countA !== countB) return countA - countB; // Give singles first
    return (TYPE_PRIORITY[a.type] || 0) - (TYPE_PRIORITY[b.type] || 0);
  });

  for (const card of availableHand) {
    if (giveCardIds.length >= toTake.length) break;
    giveCardIds.push(card.id);
  }

  const camelsNeeded = toTake.length - giveCardIds.length;
  if (camelsNeeded > ai.herd.length) return null;
  if (giveCardIds.length + camelsNeeded < 2) return null;

  const newHandSize = ai.hand.length - giveCardIds.length + toTake.length;
  if (newHandSize > HAND_LIMIT) return null;

  const result = exchangeGoods(state, takeIndices, giveCardIds, camelsNeeded);
  if (!result.success) return null;

  const takenTypes = toTake.map(c => c.type).join(', ');
  return { action: 'exchange', description: `${name} exchanged for ${takenTypes}`, result };
}

// ============================================================
// SHARED HELPERS
// ============================================================

function doTakeOne(state, marketIndex, name) {
  const card = state.market[marketIndex];
  const result = takeOneGood(state, marketIndex);
  return { action: 'take_one', description: `${name} took 1 ${card.type} from market`, result };
}

function doTakeCamels(state, name) {
  const count = state.market.filter(c => c.type === 'camel').length;
  const result = takeAllCamels(state);
  return { action: 'take_camels', description: `${name} took ${count} camels from market`, result };
}

function doSell(state, type, cards, name) {
  const ids = cards.map(c => c.id);
  const result = sellCards(state, type, ids);
  let desc = `${name} sold ${cards.length} ${type}`;
  if (result.success) {
    const total = result.tokensEarned.reduce((s, v) => s + v, 0);
    desc += ` for ${total} rupees`;
    if (result.bonusEarned !== null) desc += ` (+${result.bonusEarned} bonus)`;
  }
  return { action: 'sell', description: desc, result };
}

function tryExchange(state, name) {
  const ai = state.players[1];
  const marketGoods = state.market.filter(c => c.type !== 'camel');
  const sorted = [...marketGoods].sort((a, b) => (TYPE_PRIORITY[b.type] || 0) - (TYPE_PRIORITY[a.type] || 0));

  const toTake = sorted.slice(0, Math.min(3, sorted.length));
  if (toTake.length < 2) return null;

  const takeIndices = toTake.map(c => state.market.indexOf(c));
  const takeTypes = new Set(toTake.map(c => c.type));

  const giveCardIds = [];
  const availableHand = ai.hand.filter(c => !takeTypes.has(c.type));
  availableHand.sort((a, b) => (TYPE_PRIORITY[a.type] || 0) - (TYPE_PRIORITY[b.type] || 0));

  for (const card of availableHand) {
    if (giveCardIds.length >= toTake.length) break;
    giveCardIds.push(card.id);
  }

  const camelsNeeded = toTake.length - giveCardIds.length;
  if (camelsNeeded > ai.herd.length) return null;
  if (giveCardIds.length + camelsNeeded < 2) return null;

  const newHandSize = ai.hand.length - giveCardIds.length + toTake.length;
  if (newHandSize > HAND_LIMIT) return null;

  const result = exchangeGoods(state, takeIndices, giveCardIds, camelsNeeded);
  if (!result.success) return null;

  const takenTypes = toTake.map(c => c.type).join(', ');
  return { action: 'exchange', description: `${name} exchanged for ${takenTypes}`, result };
}
