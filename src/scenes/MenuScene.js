import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';
import { drawBackground } from '../ui/Background.js';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create() {
    drawBackground(this);

    // Title
    this.add.text(GAME_WIDTH / 2, 200, 'JAIPUR', {
      fontSize: '72px',
      fontFamily: 'Georgia, serif',
      color: '#FFD700',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, 280, "Become the Maharaja's Personal Trader", {
      fontSize: '20px',
      fontFamily: 'Arial',
      color: '#cccccc',
      fontStyle: 'italic',
    }).setOrigin(0.5);

    // Play button
    const btnWidth = 220;
    const btnHeight = 55;
    const btnX = GAME_WIDTH / 2;
    const btnY = 420;

    const bg = this.add.graphics();
    bg.fillStyle(0x2a4a7f, 1);
    bg.fillRoundedRect(btnX - btnWidth / 2, btnY - btnHeight / 2, btnWidth, btnHeight, 10);
    bg.lineStyle(3, 0xFFD700, 1);
    bg.strokeRoundedRect(btnX - btnWidth / 2, btnY - btnHeight / 2, btnWidth, btnHeight, 10);

    const btnText = this.add.text(btnX, btnY, 'Play vs AI', {
      fontSize: '24px',
      fontFamily: 'Arial',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    const hitArea = this.add.rectangle(btnX, btnY, btnWidth, btnHeight, 0x000000, 0);
    hitArea.setInteractive({ useHandCursor: true });

    hitArea.on('pointerover', () => {
      bg.clear();
      bg.fillStyle(0x3a6aaf, 1);
      bg.fillRoundedRect(btnX - btnWidth / 2, btnY - btnHeight / 2, btnWidth, btnHeight, 10);
      bg.lineStyle(3, 0xFFD700, 1);
      bg.strokeRoundedRect(btnX - btnWidth / 2, btnY - btnHeight / 2, btnWidth, btnHeight, 10);
    });

    hitArea.on('pointerout', () => {
      bg.clear();
      bg.fillStyle(0x2a4a7f, 1);
      bg.fillRoundedRect(btnX - btnWidth / 2, btnY - btnHeight / 2, btnWidth, btnHeight, 10);
      bg.lineStyle(3, 0xFFD700, 1);
      bg.strokeRoundedRect(btnX - btnWidth / 2, btnY - btnHeight / 2, btnWidth, btnHeight, 10);
    });

    hitArea.on('pointerdown', () => {
      this.scene.start('GameScene');
    });

    // How to Play button
    const helpBtnY = 500;
    const helpW = 180;
    const helpH = 42;

    const helpBg = this.add.graphics();
    helpBg.fillStyle(0x1a2a4a, 1);
    helpBg.fillRoundedRect(btnX - helpW / 2, helpBtnY - helpH / 2, helpW, helpH, 8);
    helpBg.lineStyle(2, 0x4a8adf, 1);
    helpBg.strokeRoundedRect(btnX - helpW / 2, helpBtnY - helpH / 2, helpW, helpH, 8);

    this.add.text(btnX, helpBtnY, 'How to Play', {
      fontSize: '18px',
      fontFamily: 'Arial',
      color: '#aaccff',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    const helpHit = this.add.rectangle(btnX, helpBtnY, helpW, helpH, 0x000000, 0);
    helpHit.setInteractive({ useHandCursor: true });
    helpHit.on('pointerover', () => {
      helpBg.clear();
      helpBg.fillStyle(0x2a3a5a, 1);
      helpBg.fillRoundedRect(btnX - helpW / 2, helpBtnY - helpH / 2, helpW, helpH, 8);
      helpBg.lineStyle(2, 0x6aaaff, 1);
      helpBg.strokeRoundedRect(btnX - helpW / 2, helpBtnY - helpH / 2, helpW, helpH, 8);
    });
    helpHit.on('pointerout', () => {
      helpBg.clear();
      helpBg.fillStyle(0x1a2a4a, 1);
      helpBg.fillRoundedRect(btnX - helpW / 2, helpBtnY - helpH / 2, helpW, helpH, 8);
      helpBg.lineStyle(2, 0x4a8adf, 1);
      helpBg.strokeRoundedRect(btnX - helpW / 2, helpBtnY - helpH / 2, helpW, helpH, 8);
    });
    helpHit.on('pointerdown', () => {
      this.scene.start('InstructionsScene', { returnTo: 'MenuScene' });
    });

    // Tagline
    this.add.text(GAME_WIDTH / 2, 570, 'Collect and trade goods to earn the most rupees!\nFirst to 2 Seals of Excellence wins.', {
      fontSize: '14px',
      fontFamily: 'Arial',
      color: '#888888',
      align: 'center',
    }).setOrigin(0.5);
  }
}
