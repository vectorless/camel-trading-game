import { CARD_COLORS } from '../constants.js';

export class CamelSelector {
  constructor(scene, x, y) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.value = 0;
    this.maxValue = 0;
    this.onChange = null;
    this.container = scene.add.container(x, y);
    this.container.setVisible(false);
    this.elements = [];
  }

  show(maxCamels, onChange) {
    this.destroy();
    this.value = 0;
    this.maxValue = maxCamels;
    this.onChange = onChange;
    this.elements = [];

    if (maxCamels <= 0) return;

    const boxW = 160;
    const boxH = 70;

    // Background box
    const bg = this.scene.add.graphics();
    bg.fillStyle(0x0e1a2e, 0.95);
    bg.fillRoundedRect(-boxW / 2, -boxH / 2, boxW, boxH, 8);
    bg.lineStyle(2, 0xd4a843, 0.6);
    bg.strokeRoundedRect(-boxW / 2, -boxH / 2, boxW, boxH, 8);
    this.container.add(bg);
    this.elements.push(bg);

    // Title label
    const title = this.scene.add.text(0, -boxH / 2 + 12, 'CAMELS TO GIVE', {
      fontSize: '10px',
      fontFamily: '"Courier New", monospace',
      color: '#d4a843',
      fontStyle: 'bold',
      letterSpacing: 1,
    }).setOrigin(0.5);
    this.container.add(title);
    this.elements.push(title);

    // Down chevron (left)
    const chevronDown = this.scene.add.text(-45, 8, '\u25C0', {
      fontSize: '22px',
      fontFamily: 'Arial',
      color: '#d4a843',
    }).setOrigin(0.5);
    chevronDown.setInteractive({ useHandCursor: true });
    chevronDown.on('pointerdown', () => this.decrement());
    chevronDown.on('pointerover', () => chevronDown.setColor('#ffe066'));
    chevronDown.on('pointerout', () => chevronDown.setColor('#d4a843'));
    this.container.add(chevronDown);
    this.elements.push(chevronDown);

    // Value display
    this.valueText = this.scene.add.text(0, 8, '0', {
      fontSize: '24px',
      fontFamily: '"Courier New", monospace',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5);
    this.container.add(this.valueText);
    this.elements.push(this.valueText);

    // Max label
    this.maxText = this.scene.add.text(0, boxH / 2 - 10, `/ ${maxCamels} available`, {
      fontSize: '10px',
      fontFamily: 'Arial',
      color: '#888888',
    }).setOrigin(0.5);
    this.container.add(this.maxText);
    this.elements.push(this.maxText);

    // Up chevron (right)
    const chevronUp = this.scene.add.text(45, 8, '\u25B6', {
      fontSize: '22px',
      fontFamily: 'Arial',
      color: '#d4a843',
    }).setOrigin(0.5);
    chevronUp.setInteractive({ useHandCursor: true });
    chevronUp.on('pointerdown', () => this.increment());
    chevronUp.on('pointerover', () => chevronUp.setColor('#ffe066'));
    chevronUp.on('pointerout', () => chevronUp.setColor('#d4a843'));
    this.container.add(chevronUp);
    this.elements.push(chevronUp);

    this.container.setVisible(true);
    this.updateDisplay();
  }

  increment() {
    if (this.value < this.maxValue) {
      this.value++;
      this.updateDisplay();
      if (this.onChange) this.onChange(this.value);
    }
  }

  decrement() {
    if (this.value > 0) {
      this.value--;
      this.updateDisplay();
      if (this.onChange) this.onChange(this.value);
    }
  }

  updateDisplay() {
    if (this.valueText) {
      this.valueText.setText(String(this.value));
      this.valueText.setColor(this.value > 0 ? '#d4a843' : '#ffffff');
    }
  }

  getValue() {
    return this.value;
  }

  hide() {
    this.container.setVisible(false);
  }

  destroy() {
    for (const el of this.elements) {
      el.destroy();
    }
    this.elements = [];
    this.container.removeAll();
    this.container.setVisible(false);
  }
}
