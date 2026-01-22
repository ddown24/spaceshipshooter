import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';

export default class PauseScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PauseScene' });
  }

  create() {
    // Semi-transparent overlay
    const overlay = this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0x000000,
      0.7
    );

    // Pause text
    const pauseText = this.add.text(GAME_WIDTH / 2, 150, 'PAUSED', {
      fontFamily: 'monospace',
      fontSize: '64px',
      fill: '#ffffff',
      stroke: '#000000',
      strokeThickness: 6
    });
    pauseText.setOrigin(0.5);

    // Pulsing effect
    this.tweens.add({
      targets: pauseText,
      alpha: 0.7,
      duration: 800,
      yoyo: true,
      repeat: -1
    });

    // Resume button
    this.createButton(
      GAME_WIDTH / 2,
      300,
      'RESUME',
      () => this.resumeGame()
    );

    // Restart button
    this.createButton(
      GAME_WIDTH / 2,
      370,
      'RESTART',
      () => this.restartGame()
    );

    // Main Menu button
    this.createButton(
      GAME_WIDTH / 2,
      440,
      'MAIN MENU',
      () => this.goToMenu()
    );

    // Instructions
    const instructionText = this.add.text(
      GAME_WIDTH / 2,
      GAME_HEIGHT - 60,
      'Press ESC or P to Resume',
      {
        fontFamily: 'monospace',
        fontSize: '16px',
        fill: '#888888'
      }
    );
    instructionText.setOrigin(0.5);

    // Keyboard handlers
    this.input.keyboard.on('keydown-ESC', this.resumeGame, this);
    this.input.keyboard.on('keydown-P', this.resumeGame, this);
  }

  createButton(x, y, text, callback) {
    const button = this.add.container(x, y);

    const bg = this.add.rectangle(0, 0, 220, 45, 0x333366, 1);
    bg.setStrokeStyle(2, 0x6666ff);

    const label = this.add.text(0, 0, text, {
      fontFamily: 'monospace',
      fontSize: '20px',
      fill: '#ffffff'
    });
    label.setOrigin(0.5);

    button.add([bg, label]);
    button.setSize(220, 45);
    button.setInteractive({ useHandCursor: true });

    button.on('pointerover', () => {
      bg.setFillStyle(0x4444aa);
      this.tweens.add({
        targets: button,
        scale: 1.05,
        duration: 100
      });
    });

    button.on('pointerout', () => {
      bg.setFillStyle(0x333366);
      this.tweens.add({
        targets: button,
        scale: 1,
        duration: 100
      });
    });

    button.on('pointerdown', callback);

    return button;
  }

  resumeGame() {
    this.scene.resume('GameScene');
    this.scene.stop();
  }

  restartGame() {
    this.scene.stop('GameScene');
    this.scene.start('GameScene');
  }

  goToMenu() {
    this.scene.stop('GameScene');
    this.scene.start('MenuScene');
  }
}
