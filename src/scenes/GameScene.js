import Phaser from 'phaser';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  BACKGROUNDS,
  PLAYER_LIVES
} from '../config/constants.js';
import Player from '../entities/Player.js';
import { createBulletGroup } from '../entities/Bullet.js';
import { createEnemyGroup } from '../entities/Enemy.js';
import { createEnemyBulletGroup } from '../entities/EnemyBullet.js';
import { createPowerUpGroup } from '../entities/PowerUp.js';
import Boss from '../entities/Boss.js';
import WaveManager from '../managers/WaveManager.js';

export default class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  create() {
    // Fade in
    this.cameras.main.fadeIn(500, 0, 0, 0);

    // Game state
    this.score = 0;
    this.enemiesKilled = 0;
    this.gameOver = false;
    this.isPaused = false;
    this.currentBoss = null;

    // Create parallax background
    this.createBackground();

    // Create player
    this.player = new Player(this, GAME_WIDTH / 2, GAME_HEIGHT - 100);

    // Create bullet groups
    this.bullets = createBulletGroup(this);
    this.enemyBullets = createEnemyBulletGroup(this);

    // Create enemy groups for each type
    this.enemiesSmall = createEnemyGroup(this, 'small');
    this.enemiesMedium = createEnemyGroup(this, 'medium');
    this.enemiesBig = createEnemyGroup(this, 'big');

    // Create power-up group
    this.powerUps = createPowerUpGroup(this);

    // Setup collisions
    this.setupCollisions();

    // Create UI
    this.createUI();

    // Create boss health bar (hidden initially)
    this.createBossHealthBar();

    // Create mobile touch controls
    this.createTouchControls();

    // Create wave manager
    this.waveManager = new WaveManager(this);

    // Listen for events
    this.events.on('spawnEnemy', this.spawnEnemy, this);
    this.events.on('waveComplete', this.onWaveComplete, this);
    this.events.on('livesChanged', this.updateLivesDisplay, this);
    this.events.on('bossHealthChanged', this.updateBossHealthBar, this);
    this.events.on('bossDied', this.onBossDied, this);
    this.events.on('bossReady', this.onBossReady, this);

    // Pause key handlers
    this.input.keyboard.on('keydown-ESC', this.togglePause, this);
    this.input.keyboard.on('keydown-P', this.togglePause, this);

    // Add decorative asteroids
    this.createAsteroids();

    // Start first wave after short delay
    this.time.delayedCall(1000, () => {
      this.waveManager.startWave(1);
    });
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

    this.bgPlanet = this.add.tileSprite(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      bgWidth,
      bgHeight * 3,
      'bg-planet'
    );
    this.bgPlanet.setScale(scale);
    this.bgPlanet.setDepth(1);

    this.bgStars = this.add.tileSprite(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      bgWidth,
      bgHeight * 3,
      'bg-stars'
    );
    this.bgStars.setScale(scale);
    this.bgStars.setDepth(2);
  }

  createAsteroids() {
    this.asteroids = this.physics.add.group();

    for (let i = 0; i < 3; i++) {
      this.spawnAsteroid();
    }

    this.time.addEvent({
      delay: 5000,
      callback: this.spawnAsteroid,
      callbackScope: this,
      loop: true
    });
  }

  spawnAsteroid() {
    const x = Phaser.Math.Between(50, GAME_WIDTH - 50);
    const isSmall = Math.random() > 0.5;
    const asteroid = this.asteroids.create(
      x,
      -50,
      isSmall ? 'asteroid-small' : 'asteroid'
    );

    if (asteroid) {
      asteroid.setScale(isSmall ? 2 : 1.5);
      asteroid.setVelocityY(Phaser.Math.Between(30, 60));
      asteroid.setVelocityX(Phaser.Math.Between(-20, 20));
      asteroid.setAngularVelocity(Phaser.Math.Between(-50, 50));
      asteroid.setDepth(3);
      asteroid.checkWorldBounds = true;
      asteroid.outOfBoundsKill = true;
    }
  }

  createUI() {
    // Score
    this.scoreText = this.add.text(20, 20, 'SCORE: 0', {
      fontFamily: 'monospace',
      fontSize: '24px',
      fill: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4
    });
    this.scoreText.setDepth(100);

    // Lives display with hearts
    this.livesContainer = this.add.container(20, 55);
    this.livesContainer.setDepth(100);
    this.heartSprites = [];
    this.createHeartsDisplay();

    // Wave text
    this.waveText = this.add.text(GAME_WIDTH - 20, 20, 'WAVE 1', {
      fontFamily: 'monospace',
      fontSize: '20px',
      fill: '#66ff66',
      stroke: '#000000',
      strokeThickness: 3
    });
    this.waveText.setOrigin(1, 0);
    this.waveText.setDepth(100);

    // Enemies remaining
    this.enemiesText = this.add.text(GAME_WIDTH - 20, 50, '', {
      fontFamily: 'monospace',
      fontSize: '16px',
      fill: '#ffaa00',
      stroke: '#000000',
      strokeThickness: 2
    });
    this.enemiesText.setOrigin(1, 0);
    this.enemiesText.setDepth(100);

    // Pause hint
    this.pauseHint = this.add.text(GAME_WIDTH / 2, 20, 'ESC to Pause', {
      fontFamily: 'monospace',
      fontSize: '12px',
      fill: '#444444'
    });
    this.pauseHint.setOrigin(0.5, 0);
    this.pauseHint.setDepth(100);
  }

  createBossHealthBar() {
    this.bossHealthContainer = this.add.container(GAME_WIDTH / 2, 30);
    this.bossHealthContainer.setDepth(100);
    this.bossHealthContainer.setVisible(false);

    // Boss name
    const bossName = this.add.text(0, -15, 'BOSS', {
      fontFamily: 'monospace',
      fontSize: '14px',
      fill: '#ff0000'
    });
    bossName.setOrigin(0.5);

    // Health bar background
    const barBg = this.add.rectangle(0, 5, 304, 20, 0x333333);
    barBg.setStrokeStyle(2, 0x666666);

    // Health bar fill
    this.bossHealthBar = this.add.rectangle(-150, 5, 300, 16, 0xff0000);
    this.bossHealthBar.setOrigin(0, 0.5);

    this.bossHealthContainer.add([bossName, barBg, this.bossHealthBar]);
  }

  updateBossHealthBar(health, maxHealth) {
    const percent = health / maxHealth;
    this.bossHealthBar.setScale(percent, 1);

    // Change color based on health
    if (percent <= 0.3) {
      this.bossHealthBar.setFillStyle(0xff0000);
    } else if (percent <= 0.6) {
      this.bossHealthBar.setFillStyle(0xffaa00);
    } else {
      this.bossHealthBar.setFillStyle(0x00ff00);
    }
  }

  createHeartsDisplay() {
    this.heartSprites.forEach(h => h.destroy());
    this.heartSprites = [];

    const heartSize = 20;
    const spacing = 25;

    for (let i = 0; i < PLAYER_LIVES; i++) {
      const heart = this.add.text(i * spacing, 0, '❤', {
        fontSize: `${heartSize}px`,
        fill: i < this.player.lives ? '#ff0000' : '#333333'
      });
      this.livesContainer.add(heart);
      this.heartSprites.push(heart);
    }
  }

  updateLivesDisplay(lives) {
    this.heartSprites.forEach((heart, i) => {
      heart.setStyle({ fill: i < lives ? '#ff0000' : '#333333' });

      if (i === lives) {
        this.tweens.add({
          targets: heart,
          scale: 1.5,
          alpha: 0,
          duration: 300,
          onComplete: () => {
            heart.setScale(1);
            heart.setAlpha(1);
          }
        });
      }
    });
  }

  createTouchControls() {
    // Only create on touch devices
    if (!this.sys.game.device.input.touch) return;

    // Virtual joystick area (left side)
    this.joystickBase = this.add.circle(120, GAME_HEIGHT - 120, 60, 0x333333, 0.5);
    this.joystickBase.setDepth(200);
    this.joystickBase.setScrollFactor(0);

    this.joystickThumb = this.add.circle(120, GAME_HEIGHT - 120, 30, 0x666666, 0.8);
    this.joystickThumb.setDepth(201);
    this.joystickThumb.setScrollFactor(0);

    // Fire button (right side)
    this.fireButton = this.add.circle(GAME_WIDTH - 100, GAME_HEIGHT - 120, 50, 0xff3333, 0.6);
    this.fireButton.setDepth(200);
    this.fireButton.setScrollFactor(0);
    this.fireButton.setInteractive();

    const fireText = this.add.text(GAME_WIDTH - 100, GAME_HEIGHT - 120, 'FIRE', {
      fontFamily: 'monospace',
      fontSize: '16px',
      fill: '#ffffff'
    });
    fireText.setOrigin(0.5);
    fireText.setDepth(201);

    // Touch state
    this.touchState = {
      isMoving: false,
      isFiring: false,
      startX: 0,
      startY: 0,
      moveX: 0,
      moveY: 0
    };

    // Joystick input
    this.input.on('pointerdown', (pointer) => {
      if (pointer.x < GAME_WIDTH / 2) {
        this.touchState.isMoving = true;
        this.touchState.startX = pointer.x;
        this.touchState.startY = pointer.y;
      }
    });

    this.input.on('pointermove', (pointer) => {
      if (this.touchState.isMoving && pointer.x < GAME_WIDTH / 2) {
        const dx = pointer.x - this.touchState.startX;
        const dy = pointer.y - this.touchState.startY;
        const maxDist = 50;

        this.touchState.moveX = Phaser.Math.Clamp(dx / maxDist, -1, 1);
        this.touchState.moveY = Phaser.Math.Clamp(dy / maxDist, -1, 1);

        // Update thumb position
        this.joystickThumb.setPosition(
          120 + this.touchState.moveX * 30,
          GAME_HEIGHT - 120 + this.touchState.moveY * 30
        );
      }
    });

    this.input.on('pointerup', (pointer) => {
      if (pointer.x < GAME_WIDTH / 2) {
        this.touchState.isMoving = false;
        this.touchState.moveX = 0;
        this.touchState.moveY = 0;
        this.joystickThumb.setPosition(120, GAME_HEIGHT - 120);
      }
    });

    // Fire button
    this.fireButton.on('pointerdown', () => {
      this.touchState.isFiring = true;
    });

    this.fireButton.on('pointerup', () => {
      this.touchState.isFiring = false;
    });

    this.fireButton.on('pointerout', () => {
      this.touchState.isFiring = false;
    });
  }

  setupCollisions() {
    [this.enemiesSmall, this.enemiesMedium, this.enemiesBig].forEach(group => {
      this.physics.add.overlap(
        this.bullets,
        group,
        this.bulletHitEnemy,
        null,
        this
      );

      this.physics.add.overlap(
        this.player,
        group,
        this.enemyHitPlayer,
        null,
        this
      );
    });

    this.physics.add.overlap(
      this.player,
      this.enemyBullets,
      this.enemyBulletHitPlayer,
      null,
      this
    );

    this.physics.add.overlap(
      this.player,
      this.powerUps,
      this.collectPowerUp,
      null,
      this
    );
  }

  spawnEnemy(type, x, y) {
    if (type === 'boss') {
      this.spawnBoss();
      return;
    }

    let group;
    switch (type) {
      case 'medium':
        group = this.enemiesMedium;
        break;
      case 'big':
        group = this.enemiesBig;
        break;
      default:
        group = this.enemiesSmall;
    }

    const enemy = group.get(x, y);
    if (enemy) {
      enemy.spawn(x, y);
    }
  }

  spawnBoss() {
    const waveNumber = this.waveManager.getCurrentWave();
    this.currentBoss = new Boss(this, GAME_WIDTH / 2, -100, waveNumber);
    this.currentBoss.spawn();

    // Show boss health bar
    this.bossHealthContainer.setVisible(true);
    this.updateBossHealthBar(this.currentBoss.health, this.currentBoss.maxHealth);

    // Setup boss collision
    this.physics.add.overlap(
      this.bullets,
      this.currentBoss,
      this.bulletHitBoss,
      null,
      this
    );

    this.physics.add.overlap(
      this.player,
      this.currentBoss,
      this.playerHitBoss,
      null,
      this
    );
  }

  onBossReady() {
    // Boss has finished entering, combat begins
  }

  onBossDied(points) {
    this.addScore(points);
    this.enemiesKilled++;

    // Hide boss health bar
    this.bossHealthContainer.setVisible(false);

    // Drop multiple power-ups
    for (let i = 0; i < 3; i++) {
      this.time.delayedCall(i * 200, () => {
        this.spawnPowerUp(
          this.currentBoss.x + Phaser.Math.Between(-50, 50),
          this.currentBoss.y + Phaser.Math.Between(-30, 30)
        );
      });
    }

    // Wave complete
    this.waveManager.onEnemyKilled();
    this.currentBoss = null;
  }

  bulletHitBoss(bullet, boss) {
    if (!bullet.active || !boss.active) return;

    bullet.setActive(false);
    bullet.setVisible(false);

    boss.hit(1);
  }

  playerHitBoss(player, boss) {
    if (!player.active || !boss.active || player.isInvincible) return;

    const isDead = player.hit();

    if (isDead) {
      this.handleGameOver();
    }
  }

  bulletHitEnemy(bullet, enemy) {
    if (!bullet.active || !enemy.active) return;

    bullet.setActive(false);
    bullet.setVisible(false);

    const killed = enemy.hit(1);

    if (killed) {
      this.addScore(enemy.points);
      this.enemiesKilled++;
      this.waveManager.onEnemyKilled();

      const dropChance = enemy.type === 'big' ? 0.5 : enemy.type === 'medium' ? 0.25 : 0.1;
      if (Math.random() < dropChance) {
        this.spawnPowerUp(enemy.x, enemy.y);
      }
    }
  }

  enemyHitPlayer(player, enemy) {
    if (!player.active || !enemy.active || player.isInvincible) return;

    enemy.die();
    this.waveManager.onEnemyKilled();

    const isDead = player.hit();

    if (isDead) {
      this.handleGameOver();
    }
  }

  enemyBulletHitPlayer(player, bullet) {
    if (!player.active || !bullet.active || player.isInvincible) return;

    bullet.setActive(false);
    bullet.setVisible(false);

    const isDead = player.hit();

    if (isDead) {
      this.handleGameOver();
    }
  }

  collectPowerUp(player, powerUp) {
    if (!player.active || !powerUp.active) return;

    const data = powerUp.collect();
    player.applyPowerUp(data);
    this.addScore(50);
  }

  spawnPowerUp(x, y) {
    const powerUp = this.powerUps.get(x, y);
    if (powerUp) {
      powerUp.spawn(x, y);
    }
  }

  addScore(points) {
    this.score += points;
    this.scoreText.setText(`SCORE: ${this.score}`);

    this.tweens.add({
      targets: this.scoreText,
      scale: 1.2,
      duration: 50,
      yoyo: true
    });
  }

  onWaveComplete(waveNumber) {
    const bonus = waveNumber * 500;
    this.addScore(bonus);

    const bonusText = this.add.text(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2 + 50,
      `WAVE BONUS: +${bonus}`,
      {
        fontFamily: 'monospace',
        fontSize: '24px',
        fill: '#ffff00',
        stroke: '#000000',
        strokeThickness: 3
      }
    );
    bonusText.setOrigin(0.5);
    bonusText.setDepth(100);

    this.tweens.add({
      targets: bonusText,
      alpha: 0,
      y: bonusText.y - 30,
      delay: 1000,
      duration: 500,
      onComplete: () => bonusText.destroy()
    });
  }

  togglePause() {
    if (this.gameOver) return;

    this.scene.launch('PauseScene');
    this.scene.pause();
  }

  update(time, delta) {
    if (this.gameOver) return;

    // Update parallax background
    this.bgBack.tilePositionY -= BACKGROUNDS.back.scrollSpeed;
    this.bgPlanet.tilePositionY -= BACKGROUNDS.planet.scrollSpeed;
    this.bgStars.tilePositionY -= BACKGROUNDS.stars.scrollSpeed;

    // Handle touch controls
    if (this.touchState) {
      this.player.touchInput = this.touchState;
    }

    // Update player
    this.player.update(time, this.bullets);

    // Update all enemies
    [this.enemiesSmall, this.enemiesMedium, this.enemiesBig].forEach(group => {
      group.children.each(enemy => {
        if (enemy.active) {
          enemy.update(time, delta, this.player, this.enemyBullets);
        }
      });
    });

    // Update boss
    if (this.currentBoss && this.currentBoss.active) {
      this.currentBoss.update(time, delta, this.player, this.enemyBullets);
    }

    // Update UI
    if (this.waveManager) {
      this.waveText.setText(`WAVE ${this.waveManager.getCurrentWave()}`);
      if (this.waveManager.isWaveInProgress()) {
        this.enemiesText.setText(`ENEMIES: ${this.waveManager.enemiesRemaining}`);
      } else {
        this.enemiesText.setText('');
      }
    }

    // Clean up off-screen asteroids
    this.asteroids.children.each((asteroid) => {
      if (asteroid && asteroid.y > GAME_HEIGHT + 100) {
        asteroid.destroy();
      }
    });
  }

  handleGameOver() {
    this.gameOver = true;

    if (this.waveManager) {
      this.waveManager.destroy();
    }

    this.cameras.main.flash(500, 255, 0, 0);
    this.cameras.main.shake(500, 0.02);

    this.time.delayedCall(1500, () => {
      this.scene.start('GameOverScene', {
        score: this.score,
        wave: this.waveManager ? this.waveManager.getCurrentWave() : 1,
        enemiesKilled: this.enemiesKilled
      });
    });
  }
}
