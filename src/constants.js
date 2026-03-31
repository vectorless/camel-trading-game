// Card counts per type
export const CARD_COUNTS = {
  diamonds: 6,
  gold: 6,
  silver: 6,
  cloth: 8,
  spice: 8,
  leather: 10,
  camel: 11,
};

export const GOODS_TYPES = ['diamonds', 'gold', 'silver', 'cloth', 'spice', 'leather'];
export const EXPENSIVE_GOODS = ['diamonds', 'gold', 'silver'];

// Goods token values (highest first)
export const GOODS_TOKEN_VALUES = {
  diamonds: [7, 7, 5, 5, 5],
  gold: [6, 6, 5, 5, 5],
  silver: [5, 5, 5, 5, 5],
  cloth: [5, 3, 3, 2, 2, 1, 1],
  spice: [5, 3, 3, 2, 2, 1, 1],
  leather: [4, 3, 2, 1, 1, 1, 1, 1, 1],
};

// Bonus token values (shuffled before use)
export const BONUS_TOKEN_VALUES = {
  3: [1, 1, 2, 2, 2, 3, 3],
  4: [4, 4, 5, 5, 6, 6],
  5: [8, 8, 9, 10, 10],
};

export const CAMEL_TOKEN_VALUE = 5;
export const HAND_LIMIT = 7;
export const MARKET_SIZE = 5;
export const SEALS_TO_WIN = 2;
export const INITIAL_CAMELS_IN_MARKET = 3;

// Card color themes (sci-fi Arabian palette)
// Each type has: primary, dark, glow, accent
export const CARD_THEMES = {
  diamonds: { primary: 0x0a3d6b, dark: 0x061e38, glow: 0x00d4ff, accent: 0x66eeff, symbol: 0x00d4ff },
  gold:     { primary: 0x5c3d0a, dark: 0x2e1e05, glow: 0xffc836, accent: 0xffe066, symbol: 0xffc836 },
  silver:   { primary: 0x3a3a4a, dark: 0x1e1e28, glow: 0xc0d8e8, accent: 0xe0e8f0, symbol: 0xc0d8e8 },
  cloth:    { primary: 0x4a0a3d, dark: 0x280520, glow: 0xff36c8, accent: 0xff80dd, symbol: 0xff36c8 },
  spice:    { primary: 0x5c1a0a, dark: 0x2e0d05, glow: 0xff6a00, accent: 0xffaa44, symbol: 0xff6a00 },
  leather:  { primary: 0x3d2a0a, dark: 0x1e1505, glow: 0xc89650, accent: 0xe0b878, symbol: 0xc89650 },
  camel:    { primary: 0x3d3010, dark: 0x1e1808, glow: 0xd4a843, accent: 0xe8cc77, symbol: 0xd4a843 },
};

// Legacy flat colors (used by herd display etc.)
export const CARD_COLORS = {
  diamonds: 0x00d4ff,
  gold: 0xffc836,
  silver: 0xc0d8e8,
  cloth: 0xff36c8,
  spice: 0xff6a00,
  leather: 0xc89650,
  camel: 0xd4a843,
};

export const CARD_LABELS = {
  diamonds: 'DIAMOND',
  gold: 'GOLD',
  silver: 'SILVER',
  cloth: 'CLOTH',
  spice: 'SPICE',
  leather: 'LEATHER',
  camel: 'CAMEL',
};

// Layout constants
export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;
export const CARD_WIDTH = 90;
export const CARD_HEIGHT = 130;
export const CARD_GAP = 10;

// Y positions for different areas
export const LAYOUT = {
  messageBar: { y: 20 },
  tokens: { y: 80 },
  aiHand: { y: 165 },
  aiHerd: { x: 80, y: 165 },
  market: { y: 310 },
  deckCount: { x: 900, y: 310 },
  actionPanel: { x: 100, y: 500 },
  playerHand: { y: 520 },
  playerHerd: { x: 80, y: 640 },
  score: { y: 680 },
};
