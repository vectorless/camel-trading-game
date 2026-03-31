import { GOODS_TYPES, EXPENSIVE_GOODS, HAND_LIMIT } from '../constants.js';
import { takeOneGood, takeAllCamels, exchangeGoods, sellCards } from './TurnManager.js';

// Priority values for goods types (for deciding what to take)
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

export function aiDecide(state) {
  const ai = state.players[1];
  const hand = ai.hand;
  const herd = ai.herd;
  const handCounts = countByType(hand);
  const marketGoods = state.market.filter(c => c.type !== 'camel');
  const marketCamels = state.market.filter(c => c.type === 'camel');

  // 1. Sell expensive goods if holding 2+
  for (const type of EXPENSIVE_GOODS) {
    if ((handCounts[type] || 0) >= 2) {
      const cards = hand.filter(c => c.type === type);
      return doSell(state, type, cards);
    }
  }

  // 2. Sell any good if holding 3+
  for (const type of GOODS_TYPES) {
    if ((handCounts[type] || 0) >= 3) {
      const cards = hand.filter(c => c.type === type);
      return doSell(state, type, cards);
    }
  }

  // 3. Take a single high-value good from market (if hand not full)
  if (hand.length < HAND_LIMIT && marketGoods.length > 0) {
    // Sort market goods by priority
    const sorted = [...marketGoods].sort((a, b) => {
      const va = getTopTokenValue(state.goodsTokenStacks, a.type);
      const vb = getTopTokenValue(state.goodsTokenStacks, b.type);
      if (vb !== va) return vb - va;
      return (TYPE_PRIORITY[b.type] || 0) - (TYPE_PRIORITY[a.type] || 0);
    });

    const best = sorted[0];
    const idx = state.market.indexOf(best);
    if (idx !== -1) {
      return doTakeOne(state, idx);
    }
  }

  // 4. Exchange if can get 2+ valuable goods using camels/low-value goods
  if (marketGoods.length >= 2 && (hand.length + herd.length) >= 2) {
    const exchangeResult = tryExchange(state);
    if (exchangeResult) return exchangeResult;
  }

  // 5. Take all camels if 3+ in market
  if (marketCamels.length >= 3) {
    return doTakeCamels(state);
  }

  // 6. Take single good (any) if hand not full
  if (hand.length < HAND_LIMIT && marketGoods.length > 0) {
    const idx = state.market.findIndex(c => c.type !== 'camel');
    if (idx !== -1) return doTakeOne(state, idx);
  }

  // 7. Sell any goods as fallback
  for (const type of GOODS_TYPES) {
    const count = handCounts[type] || 0;
    if (count > 0) {
      if (EXPENSIVE_GOODS.includes(type) && count < 2) continue;
      const cards = hand.filter(c => c.type === type);
      return doSell(state, type, cards);
    }
  }

  // 8. Take camels as last resort
  if (marketCamels.length > 0) {
    return doTakeCamels(state);
  }

  // Absolute fallback: take any market card
  if (marketGoods.length > 0 && hand.length < HAND_LIMIT) {
    return doTakeOne(state, state.market.findIndex(c => c.type !== 'camel'));
  }

  return { action: 'none', description: 'AI has no valid moves' };
}

function doTakeOne(state, marketIndex) {
  const card = state.market[marketIndex];
  const result = takeOneGood(state, marketIndex);
  return {
    action: 'take_one',
    description: `AI took 1 ${card.type} from market`,
    result,
  };
}

function doTakeCamels(state) {
  const count = state.market.filter(c => c.type === 'camel').length;
  const result = takeAllCamels(state);
  return {
    action: 'take_camels',
    description: `AI took ${count} camels from market`,
    result,
  };
}

function doSell(state, type, cards) {
  const ids = cards.map(c => c.id);
  const result = sellCards(state, type, ids);
  let desc = `AI sold ${cards.length} ${type}`;
  if (result.success) {
    const total = result.tokensEarned.reduce((s, v) => s + v, 0);
    desc += ` for ${total} rupees`;
    if (result.bonusEarned !== null) {
      desc += ` (+${result.bonusEarned} bonus)`;
    }
  }
  return { action: 'sell', description: desc, result };
}

function tryExchange(state) {
  const ai = state.players[1];
  const marketGoods = state.market.filter(c => c.type !== 'camel');

  // Sort market goods by value
  const sorted = [...marketGoods].sort((a, b) => {
    return (TYPE_PRIORITY[b.type] || 0) - (TYPE_PRIORITY[a.type] || 0);
  });

  // Try to take the top 2 goods
  const toTake = sorted.slice(0, Math.min(3, sorted.length));
  if (toTake.length < 2) return null;

  const takeIndices = toTake.map(c => state.market.indexOf(c));
  const takeTypes = new Set(toTake.map(c => c.type));

  // Figure out what to give back
  const giveCardIds = [];
  const availableHand = ai.hand.filter(c => !takeTypes.has(c.type));

  // Sort hand by least valuable first
  availableHand.sort((a, b) => (TYPE_PRIORITY[a.type] || 0) - (TYPE_PRIORITY[b.type] || 0));

  for (const card of availableHand) {
    if (giveCardIds.length >= toTake.length) break;
    giveCardIds.push(card.id);
  }

  const camelsNeeded = toTake.length - giveCardIds.length;
  if (camelsNeeded > ai.herd.length) return null;
  if (giveCardIds.length + camelsNeeded < 2) return null;

  // Check hand limit
  const newHandSize = ai.hand.length - giveCardIds.length + toTake.length;
  if (newHandSize > HAND_LIMIT) return null;

  const result = exchangeGoods(state, takeIndices, giveCardIds, camelsNeeded);
  if (!result.success) return null;

  const takenTypes = toTake.map(c => c.type).join(', ');
  return {
    action: 'exchange',
    description: `AI exchanged for ${takenTypes}`,
    result,
  };
}
