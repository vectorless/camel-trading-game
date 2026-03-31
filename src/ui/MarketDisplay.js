import { CardSprite } from './CardSprite.js';
import { CARD_WIDTH, CARD_GAP, GAME_WIDTH, LAYOUT } from '../constants.js';

export class MarketDisplay {
  constructor(scene) {
    this.scene = scene;
    this.cardSprites = [];
    this.onCardClick = null;
  }

  render(market) {
    this.clear();

    const totalWidth = market.length * (CARD_WIDTH + CARD_GAP) - CARD_GAP;
    const startX = (GAME_WIDTH - totalWidth) / 2 + CARD_WIDTH / 2;

    for (let i = 0; i < market.length; i++) {
      const x = startX + i * (CARD_WIDTH + CARD_GAP);
      const sprite = new CardSprite(this.scene, x, LAYOUT.market.y, market[i], true);
      sprite.marketIndex = i;
      this.cardSprites.push(sprite);
    }
  }

  enableInteraction(callback) {
    this.onCardClick = callback;
    for (const sprite of this.cardSprites) {
      sprite.makeInteractive((s) => {
        if (this.onCardClick) this.onCardClick(s);
      });
    }
  }

  disableInteraction() {
    this.onCardClick = null;
    for (const sprite of this.cardSprites) {
      sprite.removeInteractive();
    }
  }

  clear() {
    for (const sprite of this.cardSprites) {
      sprite.destroy();
    }
    this.cardSprites = [];
  }
}
