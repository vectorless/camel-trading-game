import { LAYOUT } from '../constants.js';

export class ActionPanel {
  constructor(scene) {
    this.scene = scene;
    this.buttons = {};
    this.container = scene.add.container(LAYOUT.actionPanel.x, LAYOUT.actionPanel.y);
    this.visible = false;
  }

  createButton(label, key, y, callback) {
    const btnWidth = 150;
    const btnHeight = 35;

    const bg = this.scene.add.graphics();
    bg.fillStyle(0x2a4a7f, 1);
    bg.fillRoundedRect(-btnWidth / 2, y - btnHeight / 2, btnWidth, btnHeight, 6);
    bg.lineStyle(2, 0x4a8adf, 1);
    bg.strokeRoundedRect(-btnWidth / 2, y - btnHeight / 2, btnWidth, btnHeight, 6);

    const text = this.scene.add.text(0, y, label, {
      fontSize: '14px',
      fontFamily: 'Arial',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    // Hit area
    const hitArea = this.scene.add.rectangle(0, y, btnWidth, btnHeight, 0x000000, 0);
    hitArea.setInteractive({ useHandCursor: true });

    hitArea.on('pointerover', () => {
      bg.clear();
      bg.fillStyle(0x3a6aaf, 1);
      bg.fillRoundedRect(-btnWidth / 2, y - btnHeight / 2, btnWidth, btnHeight, 6);
      bg.lineStyle(2, 0x6aaaff, 1);
      bg.strokeRoundedRect(-btnWidth / 2, y - btnHeight / 2, btnWidth, btnHeight, 6);
    });

    hitArea.on('pointerout', () => {
      bg.clear();
      bg.fillStyle(0x2a4a7f, 1);
      bg.fillRoundedRect(-btnWidth / 2, y - btnHeight / 2, btnWidth, btnHeight, 6);
      bg.lineStyle(2, 0x4a8adf, 1);
      bg.strokeRoundedRect(-btnWidth / 2, y - btnHeight / 2, btnWidth, btnHeight, 6);
    });

    hitArea.on('pointerdown', () => callback());

    this.container.add([bg, text, hitArea]);
    this.buttons[key] = { bg, text, hitArea };
  }

  show(callbacks) {
    this.container.removeAll(true);
    this.buttons = {};

    this.createButton('Take 1 Good', 'takeOne', -60, callbacks.takeOne);
    this.createButton('Exchange', 'exchange', -15, callbacks.exchange);
    this.createButton('Take Camels', 'takeCamels', 30, callbacks.takeCamels);
    this.createButton('Sell Cards', 'sell', 75, callbacks.sell);

    this.container.setVisible(true);
    this.visible = true;
  }

  showConfirmCancel(onConfirm, onCancel) {
    this.container.removeAll(true);
    this.buttons = {};

    this.createButton('Confirm', 'confirm', -15, onConfirm);
    this.createButton('Cancel', 'cancel', 30, onCancel);

    this.container.setVisible(true);
    this.visible = true;
  }

  hide() {
    this.container.setVisible(false);
    this.visible = false;
  }

  destroy() {
    this.container.destroy();
  }
}
