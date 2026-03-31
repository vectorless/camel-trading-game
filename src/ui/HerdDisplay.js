import { CARD_COLORS, LAYOUT } from '../constants.js';

export class HerdDisplay {
  constructor(scene, isPlayer) {
    this.scene = scene;
    this.isPlayer = isPlayer;

    const y = isPlayer ? LAYOUT.playerHerd.y : LAYOUT.aiHerd.y;
    const x = isPlayer ? LAYOUT.playerHerd.x : LAYOUT.aiHerd.x;

    // Camel icon background
    this.bg = scene.add.graphics();
    this.bg.fillStyle(CARD_COLORS.camel, 0.3);
    this.bg.fillRoundedRect(x - 45, y - 20, 90, 40, 8);

    this.text = scene.add.text(x, y, '', {
      fontSize: '16px',
      fontFamily: 'Arial',
      color: '#F4A460',
      fontStyle: 'bold',
    }).setOrigin(0.5);
  }

  update(herdCount) {
    this.text.setText(`Camels: ${herdCount}`);
  }

  destroy() {
    this.bg.destroy();
    this.text.destroy();
  }
}
