import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, BACKGROUNDS } from '../config/constants.js';

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create() {
    // Animated background
    this.createBackground();

    // Title
    const title = this.add.text(GAME_WIDTH / 2, 120, 'SPACE\nSHOOTER', {
      fontFamily: 'monospace',
      fontSize: '72px',
      fill: '#ffffff',
      align: 'center',
      stroke: '#000066',
      strokeThickness: 8
    });
    title.setOrigin(0.5);

    // Animate title
    this.tweens.add({
      targets: title,
      y: 130,
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Subtitle
    const subtitle = this.add.text(GAME_WIDTH / 2, 220, 'RETRO EDITION', {
      fontFamily: 'monospace',
      fontSize: '20px',
      fill: '#66ffff'
    });
    subtitle.setOrigin(0.5);

    // Decorative ship
    const ship = this.add.sprite(GAME_WIDTH / 2, 320, 'player-ship');
    ship.setScale(5);
    ship.play('player-idle');

    this.tweens.add({
      targets: ship,
      y: 330,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Play button
    const playButton = this.createButton(
      GAME_WIDTH / 2,
      430,
      'START GAME',
      () => this.startGame()
    );

    // High scores
    const highScore = localStorage.getItem('spaceShooterHighScore') || '0';
    const highWave = localStorage.getItem('spaceShooterHighWave') || '0';

    const highScoreText = this.add.text(
      GAME_WIDTH / 2,
      510,
      `HIGH SCORE: ${highScore}  |  BEST WAVE: ${highWave}`,
      {
        fontFamily: 'monospace',
        fontSize: '16px',
        fill: '#888888'
      }
    );
    highScoreText.setOrigin(0.5);

    // Controls info
    const controlsText = this.add.text(
      GAME_WIDTH / 2,
      GAME_HEIGHT - 60,
      'CONTROLS: Arrow Keys / WASD to move, SPACE to shoot',
      {
        fontFamily: 'monospace',
        fontSize: '14px',
        fill: '#666666'
      }
    );
    controlsText.setOrigin(0.5);

    // Version
    const versionText = this.add.text(
      GAME_WIDTH - 10,
      GAME_HEIGHT - 10,
      'v1.0',
      {
        fontFamily: 'monospace',
        fontSize: '12px',
        fill: '#444444'
      }
    );
    versionText.setOrigin(1, 1);

    // Space to start
    const pressSpace = this.add.text(
      GAME_WIDTH / 2,
      480,
      'Press SPACE or Click to Start',
      {
        fontFamily: 'monospace',
        fontSize: '18px',
        fill: '#66ff66'
      }
    );
    pressSpace.setOrigin(0.5);

    this.tweens.add({
      targets: pressSpace,
      alpha: 0.3,
      duration: 800,
      yoyo: true,
      repeat: -1
    });

    // Input handlers
    this.input.keyboard.once('keydown-SPACE', this.startGame, this);
    this.input.once('pointerdown', this.startGame, this);

    // Floating enemies in background
    this.createBackgroundEnemies();
  }

  createBackground() {
    const bgWidth = 272;
    const bgHeight = 160;
    const scale = Math.max(GAME_WIDTH / bgWidth, GAME_HEIGHT / bgHeight) * 1.2;

    this.bgBack = this.add.tileSprite(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      bgWidth,
      bgHeight * 3,
      'bg-back'
    );
    this.bgBack.setScale(scale);
    this.bgBack.setDepth(0);

    this.bgStars = this.add.tileSprite(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      bgWidth,
      bgHeight * 3,
      'bg-stars'
    );
    this.bgStars.setScale(scale);
    this.bgStars.setDepth(1);

    // Dim overlay
    const overlay = this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0x000000,
      0.5
    );
    overlay.setDepth(2);
  }

  createBackgroundEnemies() {
    // Create some floating enemies for atmosphere
    this.bgEnemies = [];

    for (let i = 0; i < 5; i++) {
      this.time.delayedCall(i * 800, () => {
        this.spawnBackgroundEnemy();
      });
    }

    // Keep spawning
    this.time.addEvent({
      delay: 2000,
      callback: this.spawnBackgroundEnemy,
      callbackScope: this,
      loop: true
    });
  }

  spawnBackgroundEnemy() {
    const types = ['enemy-small', 'enemy-medium'];
    const type = Phaser.Math.RND.pick(types);
    const x = Phaser.Math.Between(50, GAME_WIDTH - 50);

    const enemy = this.add.sprite(x, -30, type);
    enemy.setScale(2);
    enemy.setAlpha(0.4);
    enemy.setDepth(3);
    enemy.play(`${type.replace('-', '-')}-fly`);

    this.tweens.add({
      targets: enemy,
      y: GAME_HEIGHT + 50,
      duration: Phaser.Math.Between(4000, 8000),
      onComplete: () => enemy.destroy()
    });
  }

  createButton(x, y, text, callback) {
    const button = this.add.container(x, y);

    const bg = this.add.rectangle(0, 0, 250, 50, 0x333366, 1);
    bg.setStrokeStyle(2, 0x6666ff);

    const label = this.add.text(0, 0, text, {
      fontFamily: 'monospace',
      fontSize: '24px',
      fill: '#ffffff'
    });
    label.setOrigin(0.5);

    button.add([bg, label]);
    button.setSize(250, 50);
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

  update() {
    // Scroll backgrounds
    if (this.bgBack) {
      this.bgBack.tilePositionY -= 0.5;
    }
    if (this.bgStars) {
      this.bgStars.tilePositionY -= 1;
    }
  }

  startGame() {
    // Transition effect
    this.cameras.main.fadeOut(500, 0, 0, 0);

    this.time.delayedCall(500, () => {
      this.scene.start('GameScene');
    });
  }
}
