import { createDeck, shuffle } from './Deck.js';
import { createGoodsTokens, createBonusTokens } from './TokenStacks.js';
import { INITIAL_CAMELS_IN_MARKET, MARKET_SIZE } from '../constants.js';

function createPlayer() {
  return {
    hand: [],
    herd: [],
    goodsTokens: [],
    bonusTokens: [],
    seals: 0,
  };
}

export function createGameState() {
  return {
    deck: [],
    market: [],
    discard: [],
    players: [createPlayer(), createPlayer()],
    goodsTokenStacks: createGoodsTokens(),
    bonusTokenStacks: createBonusTokens(),
    currentPlayer: 0,
    roundNumber: 1,
    roundStartingPlayer: 0,
    roundOver: false,
    gameOver: false,
    winner: null,
  };
}

export function setupRound(state) {
  // Reset per-round state
  state.discard = [];
  state.roundOver = false;
  state.players[0].hand = [];
  state.players[0].herd = [];
  state.players[0].goodsTokens = [];
  state.players[0].bonusTokens = [];
  state.players[1].hand = [];
  state.players[1].herd = [];
  state.players[1].goodsTokens = [];
  state.players[1].bonusTokens = [];

  // Create and shuffle deck
  const allCards = createDeck();
  shuffle(allCards);

  // Separate out 3 camels for market
  const camels = [];
  const rest = [];
  for (const card of allCards) {
    if (card.type === 'camel' && camels.length < INITIAL_CAMELS_IN_MARKET) {
      camels.push(card);
    } else {
      rest.push(card);
    }
  }

  shuffle(rest);

  // Market starts with 3 camels
  state.market = [...camels];

  // Deal 5 cards to each player
  for (let p = 0; p < 2; p++) {
    for (let i = 0; i < 5; i++) {
      state.players[p].hand.push(rest.shift());
    }
  }

  // Remaining cards form the deck
  state.deck = rest;

  // Draw 2 more cards to fill market to 5
  for (let i = 0; i < MARKET_SIZE - INITIAL_CAMELS_IN_MARKET; i++) {
    if (state.deck.length > 0) {
      state.market.push(state.deck.shift());
    }
  }

  // Move camels from hands to herds
  for (let p = 0; p < 2; p++) {
    const player = state.players[p];
    const nonCamels = [];
    for (const card of player.hand) {
      if (card.type === 'camel') {
        player.herd.push(card);
      } else {
        nonCamels.push(card);
      }
    }
    player.hand = nonCamels;
  }

  // Reset token stacks
  state.goodsTokenStacks = createGoodsTokens();
  state.bonusTokenStacks = createBonusTokens();

  // Set starting player
  state.currentPlayer = state.roundStartingPlayer;
}
