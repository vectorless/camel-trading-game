import { HAND_LIMIT, MARKET_SIZE, EXPENSIVE_GOODS, GOODS_TYPES } from '../constants.js';
import { takeGoodsTokens, takeBonusToken, getDepletedCount } from './TokenStacks.js';

// Refill market from deck
function refillMarket(state) {
  while (state.market.length < MARKET_SIZE && state.deck.length > 0) {
    state.market.push(state.deck.shift());
  }
}

// Check if round should end
function checkRoundEnd(state) {
  if (getDepletedCount(state.goodsTokenStacks) >= 3) {
    state.roundOver = true;
    return true;
  }
  return false;
}

// Take 1 single good from market
export function takeOneGood(state, marketIndex) {
  const player = state.players[state.currentPlayer];
  const card = state.market[marketIndex];

  if (!card || card.type === 'camel') return { success: false, reason: 'Must select a goods card' };
  if (player.hand.length >= HAND_LIMIT) return { success: false, reason: 'Hand is full (7 cards)' };

  // Remove from market, add to hand
  state.market.splice(marketIndex, 1);
  player.hand.push(card);

  // Refill market
  refillMarket(state);

  // Check deck empty after refill
  if (state.deck.length === 0) {
    state.roundOver = true;
  }
  checkRoundEnd(state);

  return { success: true, action: 'take_one', card };
}

// Take all camels from market
export function takeAllCamels(state) {
  const player = state.players[state.currentPlayer];
  const camelCards = state.market.filter(c => c.type === 'camel');

  if (camelCards.length === 0) return { success: false, reason: 'No camels in market' };

  // Remove camels from market, add to herd
  state.market = state.market.filter(c => c.type !== 'camel');
  player.herd.push(...camelCards);

  // Refill market
  refillMarket(state);

  if (state.deck.length === 0) {
    state.roundOver = true;
  }
  checkRoundEnd(state);

  return { success: true, action: 'take_camels', count: camelCards.length };
}

// Exchange goods: take market cards, return hand/herd cards
export function exchangeGoods(state, takeIndices, giveCardIds, giveCamelCount) {
  const player = state.players[state.currentPlayer];

  // Validate: at least 2 cards exchanged
  const totalGive = giveCardIds.length + giveCamelCount;
  if (takeIndices.length < 2) return { success: false, reason: 'Must take at least 2 cards' };
  if (takeIndices.length !== totalGive) return { success: false, reason: 'Must give back same number of cards' };

  // Validate: can't take camels via exchange
  const takeCards = takeIndices.map(i => state.market[i]);
  if (takeCards.some(c => !c || c.type === 'camel')) {
    return { success: false, reason: 'Can only take goods from market in exchange' };
  }

  // Validate: enough camels
  if (giveCamelCount > player.herd.length) {
    return { success: false, reason: 'Not enough camels' };
  }

  // Validate: give cards exist in hand
  const giveCards = [];
  const handCopy = [...player.hand];
  for (const id of giveCardIds) {
    const idx = handCopy.findIndex(c => c.id === id);
    if (idx === -1) return { success: false, reason: 'Card not in hand' };
    giveCards.push(handCopy[idx]);
    handCopy.splice(idx, 1);
  }

  // Validate: no same-type overlap (can't take and return same goods type)
  const takeTypes = new Set(takeCards.map(c => c.type));
  const giveTypes = new Set(giveCards.map(c => c.type));
  for (const t of giveTypes) {
    if (takeTypes.has(t)) {
      return { success: false, reason: `Cannot take and return the same goods type (${t})` };
    }
  }

  // Validate: hand size after exchange
  const newHandSize = player.hand.length - giveCardIds.length + takeIndices.length;
  if (newHandSize > HAND_LIMIT) {
    return { success: false, reason: 'Would exceed hand limit' };
  }

  // Execute exchange
  // Remove taken cards from market (sort descending to splice safely)
  const sortedIndices = [...takeIndices].sort((a, b) => b - a);
  for (const idx of sortedIndices) {
    state.market.splice(idx, 1);
  }

  // Remove give cards from hand
  for (const id of giveCardIds) {
    const idx = player.hand.findIndex(c => c.id === id);
    player.hand.splice(idx, 1);
  }

  // Remove camels from herd
  const returnedCamels = player.herd.splice(0, giveCamelCount);

  // Add taken cards to hand
  player.hand.push(...takeCards);

  // Add returned cards to market
  state.market.push(...giveCards, ...returnedCamels);

  return { success: true, action: 'exchange', taken: takeCards, given: [...giveCards, ...returnedCamels] };
}

// Sell cards of one type
export function sellCards(state, goodType, cardIds) {
  const player = state.players[state.currentPlayer];

  if (!GOODS_TYPES.includes(goodType)) return { success: false, reason: 'Invalid goods type' };

  // Find the cards in hand
  const sellCards = [];
  for (const id of cardIds) {
    const card = player.hand.find(c => c.id === id);
    if (!card) return { success: false, reason: 'Card not in hand' };
    if (card.type !== goodType) return { success: false, reason: 'All cards must be same type' };
    sellCards.push(card);
  }

  const count = sellCards.length;
  if (count === 0) return { success: false, reason: 'Must sell at least 1 card' };

  // Expensive goods require minimum 2
  if (EXPENSIVE_GOODS.includes(goodType) && count < 2) {
    return { success: false, reason: `${goodType} requires selling at least 2 cards` };
  }

  // Execute sale
  // Remove cards from hand
  for (const id of cardIds) {
    const idx = player.hand.findIndex(c => c.id === id);
    player.hand.splice(idx, 1);
  }

  // Add to discard
  state.discard.push(...sellCards);

  // Take goods tokens
  const tokens = takeGoodsTokens(state.goodsTokenStacks, goodType, count);
  player.goodsTokens.push(...tokens.map(v => ({ type: goodType, value: v })));

  // Take bonus token if 3+ cards
  let bonus = null;
  if (count >= 3) {
    bonus = takeBonusToken(state.bonusTokenStacks, count);
    if (bonus !== null) {
      player.bonusTokens.push({ size: Math.min(count, 5), value: bonus });
    }
  }

  checkRoundEnd(state);

  return {
    success: true,
    action: 'sell',
    goodType,
    count,
    tokensEarned: tokens,
    bonusEarned: bonus,
  };
}

export function endTurn(state) {
  state.currentPlayer = 1 - state.currentPlayer;
}
