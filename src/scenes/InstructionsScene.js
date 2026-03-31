import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';
import { drawBackground } from '../ui/Background.js';

export class InstructionsScene extends Phaser.Scene {
  constructor() {
    super({ key: 'InstructionsScene' });
  }

  init(data) {
    this.returnTo = data?.returnTo || 'MenuScene';
    this.returnData = data?.returnData || {};
  }

  create() {
    drawBackground(this);

    // Semi-transparent overlay for readability
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.6);

    // Title
    this.add.text(GAME_WIDTH / 2, 35, 'HOW TO PLAY', {
      fontSize: '32px',
      fontFamily: 'Georgia, serif',
      color: '#FFD700',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    // Scrollable content area
    const contentX = 80;
    const contentW = GAME_WIDTH - 160;
    const startY = 70;

    const sections = [
      {
        title: 'GOAL',
        text: 'Earn more rupees than the AI by trading goods. Win 2 Seals of Excellence (best of 3 rounds) to become the Maharaja\'s personal trader.',
      },
      {
        title: 'YOUR TURN - Choose one action:',
        text: '',
      },
      {
        title: 'Take 1 Good',
        text: 'Pick one goods card (not camel) from the market. It goes into your hand and the market is refilled from the deck.',
        indent: true,
      },
      {
        title: 'Exchange',
        text: 'Take 2+ goods from the market, then return the same number of cards from your hand and/or camels from your herd. You cannot take and return the same goods type.',
        indent: true,
      },
      {
        title: 'Take Camels',
        text: 'Take ALL camels from the market into your herd. Market is refilled from the deck. Camels are used for exchanges and the player with the most earns 5 bonus rupees.',
        indent: true,
      },
      {
        title: 'Sell Cards',
        text: 'Discard cards of one type to earn goods tokens (highest values first). Selling 3+ cards earns a bonus token. Diamonds, Gold, and Silver require selling at least 2 cards.',
        indent: true,
      },
      {
        title: 'IMPORTANT RULES',
        text: '- Hand limit: 7 cards (camels don\'t count)\n- Bonus tokens: 3 cards = 1-3 rupees, 4 cards = 4-6, 5+ cards = 8-10\n- Round ends when 3 token types run out OR the deck is empty\n- Tied scores? Most bonus tokens wins. Still tied? Most goods tokens.',
      },
      {
        title: 'STRATEGY TIPS',
        text: '- Sell expensive goods (diamonds, gold, silver) early for higher token values\n- Big sales (3+ cards) earn valuable bonus tokens\n- Camels are useful for exchanges but taking them opens the market for your opponent',
      },
    ];

    let y = startY;
    for (const section of sections) {
      const xOff = section.indent ? 20 : 0;

      this.add.text(contentX + xOff, y, section.title, {
        fontSize: section.indent ? '14px' : '16px',
        fontFamily: 'Arial',
        color: section.indent ? '#00d4ff' : '#FFD700',
        fontStyle: 'bold',
      });
      y += section.indent ? 18 : 22;

      if (section.text) {
        const body = this.add.text(contentX + xOff + (section.indent ? 10 : 0), y, section.text, {
          fontSize: '13px',
          fontFamily: 'Arial',
          color: '#cccccc',
          lineSpacing: 4,
          wordWrap: { width: contentW - xOff - (section.indent ? 10 : 0) },
        });
        y += body.height + 10;
      }
    }

    // Back button
    const btnY = GAME_HEIGHT - 45;
    const btnW = 180;
    const btnH = 40;

    const bg = this.add.graphics();
    bg.fillStyle(0x2a4a7f, 1);
    bg.fillRoundedRect(GAME_WIDTH / 2 - btnW / 2, btnY - btnH / 2, btnW, btnH, 8);
    bg.lineStyle(2, 0x4a8adf, 1);
    bg.strokeRoundedRect(GAME_WIDTH / 2 - btnW / 2, btnY - btnH / 2, btnW, btnH, 8);

    this.add.text(GAME_WIDTH / 2, btnY, 'Back', {
      fontSize: '18px',
      fontFamily: 'Arial',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    const hitArea = this.add.rectangle(GAME_WIDTH / 2, btnY, btnW, btnH, 0x000000, 0);
    hitArea.setInteractive({ useHandCursor: true });
    hitArea.on('pointerover', () => {
      bg.clear();
      bg.fillStyle(0x3a6aaf, 1);
      bg.fillRoundedRect(GAME_WIDTH / 2 - btnW / 2, btnY - btnH / 2, btnW, btnH, 8);
      bg.lineStyle(2, 0x6aaaff, 1);
      bg.strokeRoundedRect(GAME_WIDTH / 2 - btnW / 2, btnY - btnH / 2, btnW, btnH, 8);
    });
    hitArea.on('pointerout', () => {
      bg.clear();
      bg.fillStyle(0x2a4a7f, 1);
      bg.fillRoundedRect(GAME_WIDTH / 2 - btnW / 2, btnY - btnH / 2, btnW, btnH, 8);
      bg.lineStyle(2, 0x4a8adf, 1);
      bg.strokeRoundedRect(GAME_WIDTH / 2 - btnW / 2, btnY - btnH / 2, btnW, btnH, 8);
    });
    hitArea.on('pointerdown', () => {
      this.scene.start(this.returnTo, this.returnData);
    });
  }
}
