import { GAME_WIDTH } from '../constants.js';
import { getDialogue } from '../game/Characters.js';
import { drawMalik, drawZara, drawOracle } from './Portraits.js';

export class NpcDisplay {
  constructor(scene, character) {
    this.scene = scene;
    this.character = character;

    const px = GAME_WIDTH - 155;
    const py = 155;
    this.px = px;
    this.py = py;

    // Panel background
    this.panelBg = scene.add.graphics();
    this.panelBg.fillStyle(0x0a0e1a, 0.85);
    this.panelBg.fillRoundedRect(px - 75, py - 55, 150, 110, 6);
    this.panelBg.lineStyle(1, character.accentColor, 0.3);
    this.panelBg.strokeRoundedRect(px - 75, py - 55, 150, 110, 6);

    // Draw portrait
    this.portrait = scene.add.graphics();
    this.drawPortrait(px - 42, py - 10, character.portrait);

    // Name
    const accentHex = '#' + character.accentColor.toString(16).padStart(6, '0');
    this.nameText = scene.add.text(px + 10, py - 42, character.shortName, {
      fontSize: '14px',
      fontFamily: 'Georgia, serif',
      color: accentHex,
      fontStyle: 'bold',
    }).setOrigin(0, 0);

    // Title
    this.titleText = scene.add.text(px + 10, py - 26, character.title, {
      fontSize: '9px',
      fontFamily: '"Courier New", monospace',
      color: '#6a5a3a',
    }).setOrigin(0, 0);

    // Difficulty badge
    const diffColors = { easy: '#44cc66', medium: '#d4a843', hard: '#aa44ff' };
    this.diffText = scene.add.text(px + 10, py - 14, character.difficultyLabel, {
      fontSize: '8px',
      fontFamily: '"Courier New", monospace',
      color: diffColors[character.difficulty] || '#888888',
      fontStyle: 'bold',
    }).setOrigin(0, 0);

    // Dialogue bubble
    this.bubbleBg = scene.add.graphics();
    this.dialogueText = scene.add.text(px, py + 26, '', {
      fontSize: '10px',
      fontFamily: 'Arial',
      color: '#cccccc',
      fontStyle: 'italic',
      align: 'center',
      wordWrap: { width: 136 },
      lineSpacing: 2,
    }).setOrigin(0.5, 0);

    this.say('idle');
  }

  drawPortrait(cx, cy, type) {
    const g = this.portrait;
    switch (type) {
      case 'malik': drawMalik(g, cx, cy); break;
      case 'oracle': drawOracle(g, cx, cy); break;
      default: drawZara(g, cx, cy); break;
    }
  }

  say(event) {
    const line = getDialogue(this.character, event);
    this.dialogueText.setText(`"${line}"`);

    this.bubbleBg.clear();
    const textH = this.dialogueText.height;
    this.bubbleBg.fillStyle(0x0a0e1a, 0.6);
    this.bubbleBg.fillRoundedRect(this.px - 72, this.py + 22, 144, textH + 10, 4);
  }

  destroy() {
    this.panelBg.destroy();
    this.portrait.destroy();
    this.nameText.destroy();
    this.titleText.destroy();
    this.diffText.destroy();
    this.bubbleBg.destroy();
    this.dialogueText.destroy();
  }
}
