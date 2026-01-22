import Phaser from 'phaser';
import {
  ENEMY_SMALL_SPEED,
  ENEMY_SMALL_HEALTH,
  ENEMY_SMALL_POINTS,
  SPRITES,
  GAME_HEIGHT,
  GAME_WIDTH
} from '../config/constants.js';

export default class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, type = 'small') {
    const spriteKey = `enemy-${type}`;
    super(scene, x, y, spriteKey);

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.type = type;
    this.setStats(type);
    this.setActive(false);
    this.setVisible(false);

    // Movement pattern state
    this.initialX = x;
    this.moveTimer = 0;
    this.canShoot = false;
    this.lastShot = 0;
    this.shootDelay = 2000;
  }

  setStats(type) {
    switch (type) {
      case 'small':
        this.health = ENEMY_SMALL_HEALTH;
        this.maxHealth = ENEMY_SMALL_HEALTH;
        this.speed = ENEMY_SMALL_SPEED;
        this.points = ENEMY_SMALL_POINTS;
        this.setScale(SPRITES.enemySmall.scale);
        this.canShoot = false;
        break;
      case 'medium':
        this.health = 2;
        this.maxHealth = 2;
        this.speed = 100;
        this.points = 250;
        this.setScale(SPRITES.enemyMedium.scale);
        this.canShoot = false;
        break;
      case 'big':
        this.health = 4;
        this.maxHealth = 4;
        this.speed = 75;
        this.points = 500;
        this.setScale(SPRITES.enemyBig.scale);
        this.canShoot = true;
        this.shootDelay = 1500;
        break;
      default:
        this.health = 1;
        this.maxHealth = 1;
        this.speed = 150;
        this.points = 100;
        this.setScale(3);
        this.canShoot = false;
    }
  }

  spawn(x, y) {
    this.body.reset(x, y);
    this.body.enable = true;
    this.setActive(true);
    this.setVisible(true);
    this.setStats(this.type);
    this.initialX = x;
    this.moveTimer = 0;
    this.lastShot = 0;

    // Set velocity based on type
    this.setVelocityY(this.speed);

    // Play animation
    this.play(`enemy-${this.type}-fly`);
  }

  update(time, delta, player, enemyBullets) {
    if (!this.active) return;

    this.moveTimer += delta;

    // Different movement patterns based on type
    switch (this.type) {
      case 'small':
        // Slight drift
        this.setVelocityX(Math.sin(this.moveTimer * 0.002) * 30);
        break;

      case 'medium':
        // Sine wave pattern
        const waveX = Math.sin(this.moveTimer * 0.003) * 100;
        this.x = this.initialX + waveX;
        break;

      case 'big':
        // Slower, more deliberate movement with occasional stops
        if (this.y < 150) {
          this.setVelocityY(this.speed);
        } else if (this.y < 200) {
          // Slow down and hover
          this.setVelocityY(20);
          this.setVelocityX(Math.sin(this.moveTimer * 0.001) * 50);
        } else {
          this.setVelocityY(this.speed * 0.5);
        }

        // Shooting
        if (this.canShoot && player && player.active && time > this.lastShot + this.shootDelay) {
          this.shoot(player, enemyBullets);
          this.lastShot = time;
        }
        break;
    }
  }

  shoot(player, enemyBullets) {
    if (!enemyBullets) return;

    const bullet = enemyBullets.get(this.x, this.y + 20);
    if (bullet) {
      bullet.fire(this.x, this.y + 20, player.x, player.y);
    }
  }

  hit(damage = 1) {
    this.health -= damage;

    if (this.health <= 0) {
      this.die();
      return true;
    }

    // Flash white on hit
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(50, () => {
      if (this.active) {
        this.clearTint();
      }
    });

    // Show hit effect
    const hitEffect = this.scene.add.sprite(this.x, this.y, 'hit');
    hitEffect.setScale(SPRITES.hit.scale);
    hitEffect.play('hit-anim');
    hitEffect.once('animationcomplete', () => hitEffect.destroy());

    return false;
  }

  die() {
    // Create explosion based on enemy size
    let explosion;
    if (this.type === 'big') {
      explosion = this.scene.add.sprite(this.x, this.y, 'enemy-death');
      explosion.setScale(SPRITES.enemyDeath.scale);
      explosion.play('enemy-death-anim');

      // Screen shake for big enemy death
      this.scene.cameras.main.shake(200, 0.01);
    } else {
      explosion = this.scene.add.sprite(this.x, this.y, 'explosion');
      explosion.setScale(SPRITES.explosion.scale);
      explosion.play('explode');
    }

    explosion.setDepth(5);
    explosion.once('animationcomplete', () => explosion.destroy());

    this.setActive(false);
    this.setVisible(false);
    this.body.enable = false;
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);

    // Deactivate when off screen
    if (this.y > GAME_HEIGHT + 50) {
      this.setActive(false);
      this.setVisible(false);
    }
  }
}

// Factory function to create enemy group with specific type
export function createEnemyGroup(scene, type = 'small') {
  class TypedEnemy extends Enemy {
    constructor(s, x, y) {
      super(s, x, y, type);
    }
  }

  const group = scene.physics.add.group({
    classType: TypedEnemy,
    maxSize: type === 'big' ? 5 : 20,
    runChildUpdate: false // We'll call update manually for more control
  });

  return group;
}
