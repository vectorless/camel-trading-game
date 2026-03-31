import { GAME_WIDTH, LAYOUT } from '../constants.js';

export class MessageBar {
  constructor(scene) {
    this.scene = scene;

    this.bg = scene.add.graphics();
    this.bg.fillStyle(0x0e1a2e, 0.9);
    this.bg.fillRect(0, 0, GAME_WIDTH, 40);

    this.text = scene.add.text(GAME_WIDTH / 2, LAYOUT.messageBar.y, '', {
      fontSize: '16px',
      fontFamily: 'Arial',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5);
  }

  show(message, color = '#ffffff') {
    this.text.setText(message);
    this.text.setColor(color);
  }

  destroy() {
    this.bg.destroy();
    this.text.destroy();
  }
}
