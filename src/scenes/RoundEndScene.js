import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';
import { getCharacter } from '../game/Characters.js';

export class RoundEndScene extends Phaser.Scene {
  constructor() {
    super({ key: 'RoundEndScene' });
  }

  init(data) {
    this.result = data.result;
    this.state = data.state;
    this.isGameOver = data.isGameOver;
    this.character = getCharacter(this.state._characterId);
  }

  create() {
    const { scores, breakdown, camelWinner, sealWinner } = this.result;

    // Semi-transparent overlay
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.85);

    // Title
    const winnerLabel = sealWinner === 0 ? 'You win the round!' : `${this.character.shortName} wins the round!`;
    this.add.text(GAME_WIDTH / 2, 80, winnerLabel, {
      fontSize: '36px',
      fontFamily: 'Georgia, serif',
      color: sealWinner === 0 ? '#00FF88' : '#FF6666',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    // Score breakdown
    const labels = ['You', this.character.shortName];
    const startY = 160;
    const colX = [GAME_WIDTH / 2 - 150, GAME_WIDTH / 2 + 150];

    // Headers
    for (let p = 0; p < 2; p++) {
      this.add.text(colX[p], startY, labels[p], {
        fontSize: '22px', fontFamily: 'Arial', color: '#FFD700', fontStyle: 'bold',
      }).setOrigin(0.5);
    }

    const rows = [
      ['Goods Tokens', p => `${breakdown[p].goodsTotal} rupees (${breakdown[p].goodsTokenCount} tokens)`],
      ['Bonus Tokens', p => `${breakdown[p].bonusTotal} rupees (${breakdown[p].bonusTokenCount} tokens)`],
      ['Camels', p => `${breakdown[p].camelCount} camels ${breakdown[p].camelBonus > 0 ? '(+5 rupees)' : ''}`],
      ['TOTAL', p => `${scores[p]} rupees`],
    ];

    for (let r = 0; r < rows.length; r++) {
      const y = startY + 50 + r * 40;
      const [label, valueFn] = rows[r];
      const isTotal = r === rows.length - 1;

      this.add.text(GAME_WIDTH / 2, y, label, {
        fontSize: isTotal ? '18px' : '14px',
        fontFamily: 'Arial',
        color: isTotal ? '#FFD700' : '#999999',
        fontStyle: isTotal ? 'bold' : 'normal',
      }).setOrigin(0.5);

      for (let p = 0; p < 2; p++) {
        this.add.text(colX[p], y + 20, valueFn(p), {
          fontSize: isTotal ? '20px' : '15px',
          fontFamily: 'Arial',
          color: isTotal ? '#ffffff' : '#cccccc',
          fontStyle: isTotal ? 'bold' : 'normal',
        }).setOrigin(0.5);
      }
    }

    // Seals status
    const sealsY = startY + 50 + rows.length * 40 + 40;
    this.add.text(GAME_WIDTH / 2, sealsY, `Seals  -  You: ${this.state.players[0].seals}  |  ${this.character.shortName}: ${this.state.players[1].seals}`, {
      fontSize: '18px', fontFamily: 'Arial', color: '#FFD700', fontStyle: 'bold',
    }).setOrigin(0.5);

    // Continue button
    const btnY = GAME_HEIGHT - 100;
    const btnLabel = this.isGameOver ? 'See Winner' : 'Next Round';

    const bg = this.add.graphics();
    bg.fillStyle(0x2a4a7f, 1);
    bg.fillRoundedRect(GAME_WIDTH / 2 - 100, btnY - 22, 200, 44, 8);
    bg.lineStyle(2, 0x4a8adf, 1);
    bg.strokeRoundedRect(GAME_WIDTH / 2 - 100, btnY - 22, 200, 44, 8);

    this.add.text(GAME_WIDTH / 2, btnY, btnLabel, {
      fontSize: '18px', fontFamily: 'Arial', color: '#ffffff', fontStyle: 'bold',
    }).setOrigin(0.5);

    const hitArea = this.add.rectangle(GAME_WIDTH / 2, btnY, 200, 44, 0x000000, 0);
    hitArea.setInteractive({ useHandCursor: true });
    hitArea.on('pointerdown', () => {
      if (this.isGameOver) {
        this.scene.start('GameOverScene', { winner: this.state.winner, state: this.state });
      } else {
        this.scene.start('GameScene', { state: this.state });
      }
    });
  }
}
