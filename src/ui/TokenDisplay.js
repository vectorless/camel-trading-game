import { GOODS_TYPES, CARD_THEMES, LAYOUT, GAME_WIDTH } from '../constants.js';

export class TokenDisplay {
  constructor(scene) {
    this.scene = scene;
    this.texts = {};
    this.bonusTexts = {};

    // Create goods token displays
    const spacing = 130;
    const startX = 80;

    for (let i = 0; i < GOODS_TYPES.length; i++) {
      const type = GOODS_TYPES[i];
      const x = startX + i * spacing;

      // Type label
      scene.add.text(x, LAYOUT.tokens.y - 25, type.charAt(0).toUpperCase() + type.slice(1), {
        fontSize: '11px',
        fontFamily: 'Arial',
        color: '#' + CARD_THEMES[type].glow.toString(16).padStart(6, '0'),
        fontStyle: 'bold',
      }).setOrigin(0.5);

      // Values text
      this.texts[type] = scene.add.text(x, LAYOUT.tokens.y, '', {
        fontSize: '12px',
        fontFamily: 'Arial',
        color: '#cccccc',
        align: 'center',
      }).setOrigin(0.5);
    }

    // Bonus token displays
    const bonusX = GAME_WIDTH - 240;
    const bonusSizes = [3, 4, 5];
    for (let i = 0; i < bonusSizes.length; i++) {
      const size = bonusSizes[i];
      const x = bonusX + i * 75;

      scene.add.text(x, LAYOUT.tokens.y - 25, `${size}-card`, {
        fontSize: '11px',
        fontFamily: 'Arial',
        color: '#aaaaaa',
        fontStyle: 'bold',
      }).setOrigin(0.5);

      this.bonusTexts[size] = scene.add.text(x, LAYOUT.tokens.y, '', {
        fontSize: '12px',
        fontFamily: 'Arial',
        color: '#cccccc',
      }).setOrigin(0.5);
    }
  }

  update(goodsTokenStacks, bonusTokenStacks) {
    for (const type of GOODS_TYPES) {
      const stack = goodsTokenStacks[type];
      this.texts[type].setText(stack.length > 0 ? stack.join(' ') : '--');
    }

    for (const size of [3, 4, 5]) {
      const stack = bonusTokenStacks[size];
      this.bonusTexts[size].setText(`x${stack.length}`);
    }
  }
}
