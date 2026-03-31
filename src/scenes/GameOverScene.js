import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';
import { getCharacter } from '../game/Characters.js';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' });
  }

  init(data) {
    this.winner = data.winner;
    this.character = getCharacter(data.state?._characterId);
  }

  create() {
    const isPlayerWin = this.winner === 0;

    this.add.text(GAME_WIDTH / 2, 200, isPlayerWin ? 'VICTORY!' : 'DEFEAT', {
      fontSize: '64px',
      fontFamily: 'Georgia, serif',
      color: isPlayerWin ? '#FFD700' : '#FF4444',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, 290, isPlayerWin
      ? (this.character.winText || "You are the Maharaja's personal trader!")
      : (this.character.loseText || `${this.character.name} has earned the Maharaja's favor.`), {
      fontSize: '20px',
      fontFamily: 'Arial',
      color: '#cccccc',
    }).setOrigin(0.5);

    // Play Again button
    const btnY = 420;
    const bg = this.add.graphics();
    bg.fillStyle(0x2a4a7f, 1);
    bg.fillRoundedRect(GAME_WIDTH / 2 - 110, btnY - 25, 220, 50, 10);
    bg.lineStyle(3, 0xFFD700, 1);
    bg.strokeRoundedRect(GAME_WIDTH / 2 - 110, btnY - 25, 220, 50, 10);

    this.add.text(GAME_WIDTH / 2, btnY, 'Play Again', {
      fontSize: '22px', fontFamily: 'Arial', color: '#ffffff', fontStyle: 'bold',
    }).setOrigin(0.5);

    const hitArea = this.add.rectangle(GAME_WIDTH / 2, btnY, 220, 50, 0x000000, 0);
    hitArea.setInteractive({ useHandCursor: true });
    hitArea.on('pointerdown', () => {
      this.scene.start('MenuScene');
    });
  }
}
