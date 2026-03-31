import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';
import { drawBackground } from '../ui/Background.js';
import { CHARACTERS } from '../game/Characters.js';
import { drawMalik, drawZara, drawOracle } from '../ui/Portraits.js';

const CHAR_LIST = ['malik', 'zara', 'oracle'];

export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create() {
    drawBackground(this);

    // Title
    this.add.text(GAME_WIDTH / 2, 60, 'JAIPUR', {
      fontSize: '64px',
      fontFamily: 'Georgia, serif',
      color: '#FFD700',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, 120, "Become the Maharaja's Personal Trader", {
      fontSize: '18px',
      fontFamily: 'Arial',
      color: '#cccccc',
      fontStyle: 'italic',
    }).setOrigin(0.5);

    // "Choose your opponent" label
    this.add.text(GAME_WIDTH / 2, 170, 'CHOOSE YOUR OPPONENT', {
      fontSize: '14px',
      fontFamily: '"Courier New", monospace',
      color: '#888888',
      letterSpacing: 3,
    }).setOrigin(0.5);

    // Character cards
    const cardW = 240;
    const cardH = 340;
    const gap = 30;
    const totalW = CHAR_LIST.length * cardW + (CHAR_LIST.length - 1) * gap;
    const startX = (GAME_WIDTH - totalW) / 2 + cardW / 2;
    const cardY = 370;

    for (let i = 0; i < CHAR_LIST.length; i++) {
      const char = CHARACTERS[CHAR_LIST[i]];
      const cx = startX + i * (cardW + gap);
      this.createCharacterCard(cx, cardY, cardW, cardH, char);
    }

    // How to Play button (bottom)
    const helpY = GAME_HEIGHT - 40;
    const helpW = 140;
    const helpH = 32;

    const helpBg = this.add.graphics();
    helpBg.fillStyle(0x1a2a4a, 0.8);
    helpBg.fillRoundedRect(GAME_WIDTH / 2 - helpW / 2, helpY - helpH / 2, helpW, helpH, 6);
    helpBg.lineStyle(1, 0x4a8adf, 0.6);
    helpBg.strokeRoundedRect(GAME_WIDTH / 2 - helpW / 2, helpY - helpH / 2, helpW, helpH, 6);

    this.add.text(GAME_WIDTH / 2, helpY, 'How to Play', {
      fontSize: '14px',
      fontFamily: 'Arial',
      color: '#aaccff',
    }).setOrigin(0.5);

    const helpHit = this.add.rectangle(GAME_WIDTH / 2, helpY, helpW, helpH, 0x000000, 0);
    helpHit.setInteractive({ useHandCursor: true });
    helpHit.on('pointerover', () => {
      helpBg.clear();
      helpBg.fillStyle(0x2a3a5a, 0.9);
      helpBg.fillRoundedRect(GAME_WIDTH / 2 - helpW / 2, helpY - helpH / 2, helpW, helpH, 6);
      helpBg.lineStyle(1, 0x6aaaff, 0.8);
      helpBg.strokeRoundedRect(GAME_WIDTH / 2 - helpW / 2, helpY - helpH / 2, helpW, helpH, 6);
    });
    helpHit.on('pointerout', () => {
      helpBg.clear();
      helpBg.fillStyle(0x1a2a4a, 0.8);
      helpBg.fillRoundedRect(GAME_WIDTH / 2 - helpW / 2, helpY - helpH / 2, helpW, helpH, 6);
      helpBg.lineStyle(1, 0x4a8adf, 0.6);
      helpBg.strokeRoundedRect(GAME_WIDTH / 2 - helpW / 2, helpY - helpH / 2, helpW, helpH, 6);
    });
    helpHit.on('pointerdown', () => {
      this.scene.start('InstructionsScene', { returnTo: 'MenuScene' });
    });
  }

  createCharacterCard(cx, cy, w, h, char) {
    const accentHex = '#' + char.accentColor.toString(16).padStart(6, '0');
    const diffColors = { easy: '#44cc66', medium: '#d4a843', hard: '#aa44ff' };
    const diffColor = diffColors[char.difficulty];

    // Card background
    const bg = this.add.graphics();
    bg.fillStyle(0x0a0e1a, 0.9);
    bg.fillRoundedRect(cx - w / 2, cy - h / 2, w, h, 10);
    bg.lineStyle(2, char.accentColor, 0.4);
    bg.strokeRoundedRect(cx - w / 2, cy - h / 2, w, h, 10);

    // Difficulty badge at top
    bg.fillStyle(char.accentColor, 0.15);
    bg.fillRoundedRect(cx - w / 2 + 4, cy - h / 2 + 4, w - 8, 24, { tl: 8, tr: 8, bl: 0, br: 0 });

    this.add.text(cx, cy - h / 2 + 16, char.difficultyLabel, {
      fontSize: '11px',
      fontFamily: '"Courier New", monospace',
      color: diffColor,
      fontStyle: 'bold',
      letterSpacing: 2,
    }).setOrigin(0.5);

    // Portrait area
    const portraitG = this.add.graphics();
    const portraitY = cy - h / 2 + 100;

    // Portrait circle background
    portraitG.fillStyle(char.accentColor, 0.08);
    portraitG.fillCircle(cx, portraitY, 45);
    portraitG.lineStyle(1, char.accentColor, 0.25);
    portraitG.strokeCircle(cx, portraitY, 45);

    // Draw the portrait (larger, centered)
    this.drawMenuPortrait(portraitG, cx, portraitY, char);

    // Name
    this.add.text(cx, cy - h / 2 + 160, char.name, {
      fontSize: '16px',
      fontFamily: 'Georgia, serif',
      color: accentHex,
      fontStyle: 'bold',
      align: 'center',
    }).setOrigin(0.5);

    // Title
    this.add.text(cx, cy - h / 2 + 182, char.title, {
      fontSize: '11px',
      fontFamily: '"Courier New", monospace',
      color: '#666666',
    }).setOrigin(0.5);

    // Description / flavor text
    const flavorTexts = {
      malik: 'A wide-eyed apprentice still\nlearning the trade. Prone to\nmistakes and impulse buys.',
      zara: 'A seasoned cyber-merchant\nwith sharp instincts. Never\nmisses a profitable deal.',
      oracle: 'An enigmatic shadow broker\nwho reads the market\'s fate.\nBlocks your moves ruthlessly.',
    };

    this.add.text(cx, cy - h / 2 + 220, flavorTexts[char.id], {
      fontSize: '11px',
      fontFamily: 'Arial',
      color: '#999999',
      align: 'center',
      lineSpacing: 3,
    }).setOrigin(0.5);

    // Challenge button
    const btnY = cy + h / 2 - 35;
    const btnW = w - 40;
    const btnH = 40;

    const btnBg = this.add.graphics();
    this.drawBtn(btnBg, cx, btnY, btnW, btnH, char.accentColor, false);

    this.add.text(cx, btnY, `Challenge ${char.shortName}`, {
      fontSize: '15px',
      fontFamily: 'Arial',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    const hit = this.add.rectangle(cx, btnY, btnW, btnH, 0x000000, 0);
    hit.setInteractive({ useHandCursor: true });
    hit.on('pointerover', () => this.drawBtn(btnBg, cx, btnY, btnW, btnH, char.accentColor, true));
    hit.on('pointerout', () => this.drawBtn(btnBg, cx, btnY, btnW, btnH, char.accentColor, false));
    hit.on('pointerdown', () => {
      this.scene.start('GameScene', { characterId: char.id });
    });
  }

  drawBtn(g, cx, cy, w, h, accent, hover) {
    g.clear();
    const r = (accent >> 16) & 0xff;
    const gr = (accent >> 8) & 0xff;
    const b = accent & 0xff;
    const baseColor = hover
      ? ((Math.min(r + 30, 255) << 16) | (Math.min(gr + 30, 255) << 8) | Math.min(b + 30, 255))
      : ((Math.floor(r * 0.4) << 16) | (Math.floor(gr * 0.4) << 8) | Math.floor(b * 0.4));
    g.fillStyle(baseColor, 1);
    g.fillRoundedRect(cx - w / 2, cy - h / 2, w, h, 8);
    g.lineStyle(2, accent, hover ? 1 : 0.6);
    g.strokeRoundedRect(cx - w / 2, cy - h / 2, w, h, 8);
  }

  drawMenuPortrait(g, cx, cy, char) {
    switch (char.portrait) {
      case 'malik': drawMalik(g, cx, cy); break;
      case 'oracle': drawOracle(g, cx, cy); break;
      default: drawZara(g, cx, cy); break;
    }
  }
}
