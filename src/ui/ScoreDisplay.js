import { GAME_WIDTH, LAYOUT } from '../constants.js';

export class ScoreDisplay {
  constructor(scene, characterName) {
    this.characterName = characterName || 'AI';
    this.scene = scene;

    this.bg = scene.add.graphics();
    this.bg.fillStyle(0x0e1a2e, 0.9);
    this.bg.fillRect(0, LAYOUT.score.y - 20, GAME_WIDTH, 40);

    this.sealText = scene.add.text(GAME_WIDTH / 2 - 150, LAYOUT.score.y, '', {
      fontSize: '15px',
      fontFamily: 'Arial',
      color: '#FFD700',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    this.roundText = scene.add.text(GAME_WIDTH / 2 + 150, LAYOUT.score.y, '', {
      fontSize: '15px',
      fontFamily: 'Arial',
      color: '#aaaaaa',
    }).setOrigin(0.5);

    this.deckText = scene.add.text(LAYOUT.deckCount.x, LAYOUT.deckCount.y, '', {
      fontSize: '14px',
      fontFamily: 'Arial',
      color: '#888888',
    }).setOrigin(0.5);

    this.handCountText = scene.add.text(GAME_WIDTH - 80, LAYOUT.playerHand.y - 80, '', {
      fontSize: '12px',
      fontFamily: 'Arial',
      color: '#888888',
    }).setOrigin(0.5);
  }

  update(state) {
    const p0seals = state.players[0].seals;
    const p1seals = state.players[1].seals;
    this.sealText.setText(
      `Seals  -  You: ${'★'.repeat(p0seals)}${'☆'.repeat(2 - p0seals)}  |  ${this.characterName}: ${'★'.repeat(p1seals)}${'☆'.repeat(2 - p1seals)}`
    );
    this.roundText.setText(`Round ${state.roundNumber}`);
    this.deckText.setText(`Deck: ${state.deck.length}`);
    this.handCountText.setText(`Hand: ${state.players[0].hand.length}/7`);
  }

  destroy() {
    this.bg.destroy();
    this.sealText.destroy();
    this.roundText.destroy();
    this.deckText.destroy();
    this.handCountText.destroy();
  }
}
