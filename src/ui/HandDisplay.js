import { CardSprite } from './CardSprite.js';
import { CARD_WIDTH, CARD_GAP, GAME_WIDTH, LAYOUT } from '../constants.js';

export class HandDisplay {
  constructor(scene, isPlayer) {
    this.scene = scene;
    this.isPlayer = isPlayer;
    this.cardSprites = [];
    this.onCardClick = null;
  }

  render(hand) {
    this.clear();

    const y = this.isPlayer ? LAYOUT.playerHand.y : LAYOUT.aiHand.y;
    const offsetX = this.isPlayer ? 250 : 250;
    const totalWidth = hand.length * (CARD_WIDTH + CARD_GAP) - CARD_GAP;
    const startX = offsetX + (GAME_WIDTH - offsetX - totalWidth) / 2;

    for (let i = 0; i < hand.length; i++) {
      const x = startX + i * (CARD_WIDTH + CARD_GAP);
      const sprite = new CardSprite(this.scene, x, y, hand[i], this.isPlayer);
      sprite.originalY = y;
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
