import { CAMEL_TOKEN_VALUE, SEALS_TO_WIN } from '../constants.js';

export function scoreRound(state) {
  const scores = [0, 0];
  const breakdown = [{}, {}];

  for (let p = 0; p < 2; p++) {
    const player = state.players[p];

    // Sum goods tokens
    let goodsTotal = 0;
    for (const t of player.goodsTokens) {
      goodsTotal += t.value;
    }
    breakdown[p].goodsTotal = goodsTotal;
    scores[p] += goodsTotal;

    // Sum bonus tokens
    let bonusTotal = 0;
    for (const t of player.bonusTokens) {
      bonusTotal += t.value;
    }
    breakdown[p].bonusTotal = bonusTotal;
    scores[p] += bonusTotal;

    breakdown[p].goodsTokenCount = player.goodsTokens.length;
    breakdown[p].bonusTokenCount = player.bonusTokens.length;
    breakdown[p].camelCount = player.herd.length;
  }

  // Camel token
  let camelWinner = -1;
  if (state.players[0].herd.length > state.players[1].herd.length) {
    camelWinner = 0;
    scores[0] += CAMEL_TOKEN_VALUE;
  } else if (state.players[1].herd.length > state.players[0].herd.length) {
    camelWinner = 1;
    scores[1] += CAMEL_TOKEN_VALUE;
  }
  breakdown[0].camelBonus = camelWinner === 0 ? CAMEL_TOKEN_VALUE : 0;
  breakdown[1].camelBonus = camelWinner === 1 ? CAMEL_TOKEN_VALUE : 0;

  // Determine winner
  let sealWinner;
  if (scores[0] > scores[1]) {
    sealWinner = 0;
  } else if (scores[1] > scores[0]) {
    sealWinner = 1;
  } else {
    // Tiebreaker 1: most bonus tokens
    const b0 = state.players[0].bonusTokens.length;
    const b1 = state.players[1].bonusTokens.length;
    if (b0 > b1) sealWinner = 0;
    else if (b1 > b0) sealWinner = 1;
    else {
      // Tiebreaker 2: most goods tokens
      const g0 = state.players[0].goodsTokens.length;
      const g1 = state.players[1].goodsTokens.length;
      if (g0 > g1) sealWinner = 0;
      else if (g1 > g0) sealWinner = 1;
      else sealWinner = 0; // Final fallback
    }
  }

  state.players[sealWinner].seals++;

  return {
    scores,
    breakdown,
    camelWinner,
    sealWinner,
  };
}

export function checkGameOver(state) {
  for (let p = 0; p < 2; p++) {
    if (state.players[p].seals >= SEALS_TO_WIN) {
      state.gameOver = true;
      state.winner = p;
      return p;
    }
  }
  return null;
}

export function prepareNextRound(state, roundLoser) {
  state.roundNumber++;
  state.roundStartingPlayer = roundLoser;
}
