import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, SPRITES } from '../config/constants.js';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    // Create loading bar
    const progressBar = this.add.graphics();
    const progressBox = this.add.graphics();
    progressBox.fillStyle(0x222222, 0.8);
    progressBox.fillRect(GAME_WIDTH / 2 - 160, GAME_HEIGHT / 2 - 25, 320, 50);

    const loadingText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 50, 'Loading...', {
      font: '20px monospace',
      fill: '#ffffff'
    }).setOrigin(0.5);

    const percentText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2, '0%', {
      font: '18px monospace',
      fill: '#ffffff'
    }).setOrigin(0.5);

    this.load.on('progress', (value) => {
      progressBar.clear();
      progressBar.fillStyle(0x00ff00, 1);
      progressBar.fillRect(GAME_WIDTH / 2 - 150, GAME_HEIGHT / 2 - 15, 300 * value, 30);
      percentText.setText(parseInt(value * 100) + '%');
    });

    this.load.on('complete', () => {
      progressBar.destroy();
      progressBox.destroy();
      loadingText.destroy();
      percentText.destroy();
    });

    // Load backgrounds
    this.load.image('bg-back', 'assets/backgrounds/bg-back.png');
    this.load.image('bg-planet', 'assets/backgrounds/bg-planet.png');
    this.load.image('bg-stars', 'assets/backgrounds/bg-stars.png');

    // Load player ship spritesheet (5 columns x 2 rows = 10 frames)
    this.load.spritesheet('player-ship', 'assets/sprites/player-ship.png', {
      frameWidth: SPRITES.player.frameWidth,
      frameHeight: SPRITES.player.frameHeight
    });

    // Load enemy spritesheets
    this.load.spritesheet('enemy-small', 'assets/sprites/enemy-small.png', {
      frameWidth: SPRITES.enemySmall.frameWidth,
      frameHeight: SPRITES.enemySmall.frameHeight
    });

    this.load.spritesheet('enemy-medium', 'assets/sprites/enemy-medium.png', {
      frameWidth: SPRITES.enemyMedium.frameWidth,
      frameHeight: SPRITES.enemyMedium.frameHeight
    });

    this.load.spritesheet('enemy-big', 'assets/sprites/enemy-big.png', {
      frameWidth: SPRITES.enemyBig.frameWidth,
      frameHeight: SPRITES.enemyBig.frameHeight
    });

    // Load projectile spritesheets
    this.load.spritesheet('laser-bolts', 'assets/sprites/laser-bolts.png', {
      frameWidth: SPRITES.laserBolts.frameWidth,
      frameHeight: SPRITES.laserBolts.frameHeight
    });

    this.load.spritesheet('enemy-projectile', 'assets/sprites/enemy-projectile.png', {
      frameWidth: SPRITES.enemyProjectile.frameWidth,
      frameHeight: SPRITES.enemyProjectile.frameHeight
    });

    this.load.spritesheet('bolt', 'assets/sprites/bolt.png', {
      frameWidth: SPRITES.bolt.frameWidth,
      frameHeight: SPRITES.bolt.frameHeight
    });

    // Load explosion spritesheets
    this.load.spritesheet('explosion', 'assets/sprites/explosion.png', {
      frameWidth: SPRITES.explosion.frameWidth,
      frameHeight: SPRITES.explosion.frameHeight
    });

    this.load.spritesheet('explosion-large', 'assets/sprites/explosion-large.png', {
      frameWidth: SPRITES.explosionLarge.frameWidth,
      frameHeight: SPRITES.explosionLarge.frameHeight
    });

    this.load.spritesheet('enemy-death', 'assets/sprites/enemy-death.png', {
      frameWidth: SPRITES.enemyDeath.frameWidth,
      frameHeight: SPRITES.enemyDeath.frameHeight
    });

    // Load hit effects
    this.load.spritesheet('hit', 'assets/sprites/hit.png', {
      frameWidth: SPRITES.hit.frameWidth,
      frameHeight: SPRITES.hit.frameHeight
    });

    this.load.spritesheet('hit-effect', 'assets/sprites/hit-effect.png', {
      frameWidth: SPRITES.hitEffect.frameWidth,
      frameHeight: SPRITES.hitEffect.frameHeight
    });

    // Load static images
    this.load.image('flash', 'assets/sprites/flash.png');
    this.load.image('asteroid', 'assets/sprites/asteroid.png');
    this.load.image('asteroid-small', 'assets/sprites/asteroid-small.png');

    // Load power-ups
    this.load.spritesheet('power-up', 'assets/sprites/power-up.png', {
      frameWidth: 16,
      frameHeight: 16
    });

    // Load boss sprites
    this.load.spritesheet('boss', 'assets/sprites/boss.png', {
      frameWidth: 192,
      frameHeight: 144
    });

    this.load.spritesheet('boss-thrust', 'assets/sprites/boss-thrust.png', {
      frameWidth: 128,
      frameHeight: 48
    });

    this.load.image('boss-bolt', 'assets/sprites/boss-bolt.png');

    this.load.spritesheet('boss-rays', 'assets/sprites/boss-rays.png', {
      frameWidth: 64,
      frameHeight: 224
    });
  }

  create() {
    // Create animations
    this.createAnimations();

    // Start menu scene
    this.scene.start('MenuScene');
  }

  createAnimations() {
    // Player ship idle animation (frames 0-4 are normal, 5-9 are banked)
    this.anims.create({
      key: 'player-idle',
      frames: this.anims.generateFrameNumbers('player-ship', { start: 0, end: 1 }),
      frameRate: 10,
      repeat: -1
    });

    this.anims.create({
      key: 'player-left',
      frames: this.anims.generateFrameNumbers('player-ship', { start: 2, end: 3 }),
      frameRate: 10,
      repeat: -1
    });

    this.anims.create({
      key: 'player-right',
      frames: this.anims.generateFrameNumbers('player-ship', { start: 4, end: 5 }),
      frameRate: 10,
      repeat: -1
    });

    // Enemy small animation
    this.anims.create({
      key: 'enemy-small-fly',
      frames: this.anims.generateFrameNumbers('enemy-small', { start: 0, end: 1 }),
      frameRate: 8,
      repeat: -1
    });

    // Enemy medium animation
    this.anims.create({
      key: 'enemy-medium-fly',
      frames: this.anims.generateFrameNumbers('enemy-medium', { start: 0, end: 1 }),
      frameRate: 8,
      repeat: -1
    });

    // Enemy big animation
    this.anims.create({
      key: 'enemy-big-fly',
      frames: this.anims.generateFrameNumbers('enemy-big', { start: 0, end: 1 }),
      frameRate: 6,
      repeat: -1
    });

    // Explosion animation
    this.anims.create({
      key: 'explode',
      frames: this.anims.generateFrameNumbers('explosion', { start: 0, end: 4 }),
      frameRate: 15,
      repeat: 0
    });

    // Large explosion animation
    this.anims.create({
      key: 'explode-large',
      frames: this.anims.generateFrameNumbers('explosion-large', { start: 0, end: 8 }),
      frameRate: 15,
      repeat: 0
    });

    // Enemy death animation
    this.anims.create({
      key: 'enemy-death-anim',
      frames: this.anims.generateFrameNumbers('enemy-death', { start: 0, end: 7 }),
      frameRate: 15,
      repeat: 0
    });

    // Hit effect animation (4 frames)
    this.anims.create({
      key: 'hit-anim',
      frames: this.anims.generateFrameNumbers('hit', { start: 0, end: 3 }),
      frameRate: 20,
      repeat: 0
    });

    // Hit effect 2 animation
    this.anims.create({
      key: 'hit-effect-anim',
      frames: this.anims.generateFrameNumbers('hit-effect', { start: 0, end: 4 }),
      frameRate: 20,
      repeat: 0
    });

    // Bolt animation
    this.anims.create({
      key: 'bolt-anim',
      frames: this.anims.generateFrameNumbers('bolt', { start: 0, end: 3 }),
      frameRate: 12,
      repeat: -1
    });

    // Enemy projectile animation
    this.anims.create({
      key: 'enemy-projectile-anim',
      frames: this.anims.generateFrameNumbers('enemy-projectile', { start: 0, end: 1 }),
      frameRate: 10,
      repeat: -1
    });

    // Power-up animations
    this.anims.create({
      key: 'powerup-anim',
      frames: this.anims.generateFrameNumbers('power-up', { start: 0, end: 3 }),
      frameRate: 8,
      repeat: -1
    });

    // Boss animations
    this.anims.create({
      key: 'boss-idle',
      frames: this.anims.generateFrameNumbers('boss', { start: 0, end: 4 }),
      frameRate: 8,
      repeat: -1
    });

    this.anims.create({
      key: 'boss-thrust',
      frames: this.anims.generateFrameNumbers('boss-thrust', { start: 0, end: 1 }),
      frameRate: 10,
      repeat: -1
    });

    this.anims.create({
      key: 'boss-rays',
      frames: this.anims.generateFrameNumbers('boss-rays', { start: 0, end: 10 }),
      frameRate: 15,
      repeat: 0
    });
  }
}
