import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';

export default class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' });
  }

  init(data) {
    this.finalScore = data.score || 0;
    this.waveReached = data.wave || 1;
    this.enemiesKilled = data.enemiesKilled || 0;
  }

  create() {
    // Dark overlay
    const overlay = this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0x000000,
      0.8
    );

    // Game Over text
    const gameOverText = this.add.text(GAME_WIDTH / 2, 100, 'GAME OVER', {
      fontFamily: 'monospace',
      fontSize: '64px',
      fill: '#ff0000',
      stroke: '#000000',
      strokeThickness: 6
    });
    gameOverText.setOrigin(0.5);

    this.tweens.add({
      targets: gameOverText,
      scale: { from: 0.5, to: 1 },
      alpha: { from: 0, to: 1 },
      duration: 500,
      ease: 'Back.easeOut'
    });

    // Stats container
    const statsY = 200;
    const lineHeight = 45;

    // Final Score
    const scoreLabel = this.add.text(GAME_WIDTH / 2, statsY, 'FINAL SCORE', {
      fontFamily: 'monospace',
      fontSize: '20px',
      fill: '#888888'
    });
    scoreLabel.setOrigin(0.5);
    scoreLabel.setAlpha(0);

    const scoreValue = this.add.text(GAME_WIDTH / 2, statsY + 30, `${this.finalScore}`, {
      fontFamily: 'monospace',
      fontSize: '48px',
      fill: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4
    });
    scoreValue.setOrigin(0.5);
    scoreValue.setAlpha(0);

    // Wave Reached
    const waveLabel = this.add.text(GAME_WIDTH / 2, statsY + 100, 'WAVE REACHED', {
      fontFamily: 'monospace',
      fontSize: '18px',
      fill: '#888888'
    });
    waveLabel.setOrigin(0.5);
    waveLabel.setAlpha(0);

    const waveValue = this.add.text(GAME_WIDTH / 2, statsY + 125, `${this.waveReached}`, {
      fontFamily: 'monospace',
      fontSize: '36px',
      fill: '#66ff66',
      stroke: '#000000',
      strokeThickness: 3
    });
    waveValue.setOrigin(0.5);
    waveValue.setAlpha(0);

    // Enemies Killed
    const enemiesLabel = this.add.text(GAME_WIDTH / 2, statsY + 180, 'ENEMIES DESTROYED', {
      fontFamily: 'monospace',
      fontSize: '18px',
      fill: '#888888'
    });
    enemiesLabel.setOrigin(0.5);
    enemiesLabel.setAlpha(0);

    const enemiesValue = this.add.text(GAME_WIDTH / 2, statsY + 205, `${this.enemiesKilled}`, {
      fontFamily: 'monospace',
      fontSize: '36px',
      fill: '#ff6600',
      stroke: '#000000',
      strokeThickness: 3
    });
    enemiesValue.setOrigin(0.5);
    enemiesValue.setAlpha(0);

    // Animate stats in sequence
    const statsElements = [
      { targets: [scoreLabel, scoreValue], delay: 300 },
      { targets: [waveLabel, waveValue], delay: 500 },
      { targets: [enemiesLabel, enemiesValue], delay: 700 }
    ];

    statsElements.forEach(({ targets, delay }) => {
      this.tweens.add({
        targets,
        alpha: 1,
        y: '-=10',
        delay,
        duration: 400
      });
    });

    // High score check
    const highScore = parseInt(localStorage.getItem('spaceShooterHighScore') || '0');
    const highWave = parseInt(localStorage.getItem('spaceShooterHighWave') || '0');

    if (this.finalScore > highScore) {
      localStorage.setItem('spaceShooterHighScore', this.finalScore.toString());
    }
    if (this.waveReached > highWave) {
      localStorage.setItem('spaceShooterHighWave', this.waveReached.toString());
    }

    const isNewHighScore = this.finalScore > highScore;

    // High score display
    const highScoreY = statsY + 280;

    if (isNewHighScore) {
      const newHighScoreText = this.add.text(
        GAME_WIDTH / 2,
        highScoreY,
        '★ NEW HIGH SCORE! ★',
        {
          fontFamily: 'monospace',
          fontSize: '28px',
          fill: '#ffff00',
          stroke: '#000000',
          strokeThickness: 4
        }
      );
      newHighScoreText.setOrigin(0.5);
      newHighScoreText.setAlpha(0);

      this.tweens.add({
        targets: newHighScoreText,
        alpha: 1,
        delay: 900,
        duration: 500
      });

      this.tweens.add({
        targets: newHighScoreText,
        scale: 1.1,
        duration: 500,
        yoyo: true,
        repeat: -1,
        delay: 1400
      });
    } else {
      const highScoreText = this.add.text(
        GAME_WIDTH / 2,
        highScoreY,
        `HIGH SCORE: ${highScore}  |  BEST WAVE: ${Math.max(highWave, this.waveReached)}`,
        {
          fontFamily: 'monospace',
          fontSize: '18px',
          fill: '#666666'
        }
      );
      highScoreText.setOrigin(0.5);
      highScoreText.setAlpha(0);

      this.tweens.add({
        targets: highScoreText,
        alpha: 1,
        delay: 900,
        duration: 500
      });
    }

    // Restart instruction
    const restartText = this.add.text(
      GAME_WIDTH / 2,
      GAME_HEIGHT - 80,
      'PRESS SPACE OR CLICK TO PLAY AGAIN',
      {
        fontFamily: 'monospace',
        fontSize: '20px',
        fill: '#66ff66',
        stroke: '#000000',
        strokeThickness: 3
      }
    );
    restartText.setOrigin(0.5);
    restartText.setAlpha(0);

    this.tweens.add({
      targets: restartText,
      alpha: 1,
      delay: 1100,
      duration: 500
    });

    this.tweens.add({
      targets: restartText,
      alpha: 0.5,
      duration: 500,
      yoyo: true,
      repeat: -1,
      delay: 1600
    });

    // Input handling
    this.time.delayedCall(1200, () => {
      this.input.keyboard.once('keydown-SPACE', this.restartGame, this);
      this.input.once('pointerdown', this.restartGame, this);
    });
  }

  restartGame() {
    this.scene.start('GameScene');
  }
}
