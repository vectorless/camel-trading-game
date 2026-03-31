import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from './constants.js';
import { BootScene } from './scenes/BootScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { GameScene } from './scenes/GameScene.js';
import { RoundEndScene } from './scenes/RoundEndScene.js';
import { GameOverScene } from './scenes/GameOverScene.js';
import { InstructionsScene } from './scenes/InstructionsScene.js';

const config = {
  type: Phaser.AUTO,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#16213e',
  scene: [BootScene, MenuScene, GameScene, RoundEndScene, GameOverScene, InstructionsScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
};

new Phaser.Game(config);
