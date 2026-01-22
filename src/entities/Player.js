import Phaser from 'phaser';
import {
  PLAYER_SPEED,
  PLAYER_FIRE_RATE,
  PLAYER_LIVES,
  PLAYER_INVINCIBILITY_TIME,
  SPRITES,
  GAME_WIDTH,
  GAME_HEIGHT
} from '../config/constants.js';
import { POWERUP_TYPES } from './PowerUp.js';

export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'player-ship');

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(SPRITES.player.scale);
    this.setCollideWorldBounds(true);
    this.setDepth(10);

    this.body.setSize(12, 20);
    this.body.setOffset(2, 2);

    // Player state
    this.lives = PLAYER_LIVES;
    this.maxLives = PLAYER_LIVES;
    this.isInvincible = false;
    this.lastFired = 0;
    this.baseFireRate = PLAYER_FIRE_RATE;
    this.fireRate = PLAYER_FIRE_RATE;

    // Power-up state
    this.hasShield = false;
    this.hasRapidFire = false;
    this.hasSpreadShot = false;
    this.shieldSprite = null;
    this.powerUpTimers = {};

    // Start idle animation
    this.play('player-idle');

    // Setup keyboard controls
    this.cursors = scene.input.keyboard.createCursorKeys();
    this.wasd = scene.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D
    });
    this.spaceKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    // Create shield sprite (hidden initially)
    this.createShieldSprite();
  }

  createShieldSprite() {
    this.shieldSprite = this.scene.add.ellipse(this.x, this.y, 70, 80, 0x00ff00, 0.3);
    this.shieldSprite.setStrokeStyle(2, 0x00ff00, 0.8);
    this.shieldSprite.setDepth(11);
    this.shieldSprite.setVisible(false);
  }

  update(time, bullets) {
    this.handleMovement();
    this.handleShooting(time, bullets);

    // Update shield position
    if (this.shieldSprite) {
      this.shieldSprite.setPosition(this.x, this.y);
    }
  }

  handleMovement() {
    const speed = PLAYER_SPEED;
    let velocityX = 0;
    let velocityY = 0;

    // Check keyboard input
    const leftPressed = this.cursors.left.isDown || this.wasd.left.isDown;
    const rightPressed = this.cursors.right.isDown || this.wasd.right.isDown;
    const upPressed = this.cursors.up.isDown || this.wasd.up.isDown;
    const downPressed = this.cursors.down.isDown || this.wasd.down.isDown;

    // Check touch input
    const touchLeft = this.touchInput && this.touchInput.moveX < -0.3;
    const touchRight = this.touchInput && this.touchInput.moveX > 0.3;
    const touchUp = this.touchInput && this.touchInput.moveY < -0.3;
    const touchDown = this.touchInput && this.touchInput.moveY > 0.3;

    if (leftPressed || touchLeft) {
      velocityX = -speed * (touchLeft ? Math.abs(this.touchInput.moveX) : 1);
      if (this.anims.currentAnim?.key !== 'player-left') {
        this.play('player-left');
      }
    } else if (rightPressed || touchRight) {
      velocityX = speed * (touchRight ? Math.abs(this.touchInput.moveX) : 1);
      if (this.anims.currentAnim?.key !== 'player-right') {
        this.play('player-right');
      }
    } else {
      if (this.anims.currentAnim?.key !== 'player-idle') {
        this.play('player-idle');
      }
    }

    if (upPressed || touchUp) {
      velocityY = -speed * (touchUp ? Math.abs(this.touchInput.moveY) : 1);
    } else if (downPressed || touchDown) {
      velocityY = speed * (touchDown ? Math.abs(this.touchInput.moveY) : 1);
    }

    if (velocityX !== 0 && velocityY !== 0) {
      velocityX *= 0.707;
      velocityY *= 0.707;
    }

    this.setVelocity(velocityX, velocityY);
  }

  handleShooting(time, bullets) {
    const firePressed = this.spaceKey.isDown || (this.touchInput && this.touchInput.isFiring);

    if (firePressed && time > this.lastFired) {
      this.lastFired = time + this.fireRate;
      this.shoot(bullets);
    }
  }

  shoot(bullets) {
    if (this.hasSpreadShot) {
      // 3-way spread shot
      const angles = [-15, 0, 15];
      angles.forEach(angle => {
        const bullet = bullets.get(this.x, this.y - 20);
        if (bullet) {
          bullet.fireAngled(this.x, this.y - 20, angle);
        }
      });
    } else {
      // Single shot
      const bullet = bullets.get(this.x, this.y - 20);
      if (bullet) {
        bullet.fire(this.x, this.y - 20);
      }
    }

    // Muzzle flash
    const flash = this.scene.add.image(this.x, this.y - 30, 'flash');
    flash.setScale(2);
    flash.setDepth(9);
    this.scene.tweens.add({
      targets: flash,
      alpha: 0,
      scale: 3,
      duration: 100,
      onComplete: () => flash.destroy()
    });
  }

  applyPowerUp(powerUpData) {
    const { type, config } = powerUpData;

    switch (type) {
      case POWERUP_TYPES.RAPID_FIRE:
        this.activateRapidFire(config.duration);
        break;
      case POWERUP_TYPES.SPREAD_SHOT:
        this.activateSpreadShot(config.duration);
        break;
      case POWERUP_TYPES.SHIELD:
        this.activateShield();
        break;
      case POWERUP_TYPES.HEALTH:
        this.addHealth();
        break;
    }
  }

  activateRapidFire(duration) {
    this.hasRapidFire = true;
    this.fireRate = this.baseFireRate / 2;

    // Visual indicator
    this.setTint(0xff6600);

    // Clear existing timer
    if (this.powerUpTimers.rapidFire) {
      this.powerUpTimers.rapidFire.remove();
    }

    this.powerUpTimers.rapidFire = this.scene.time.delayedCall(duration, () => {
      this.hasRapidFire = false;
      this.fireRate = this.baseFireRate;
      if (!this.hasSpreadShot && !this.hasShield) {
        this.clearTint();
      }
    });
  }

  activateSpreadShot(duration) {
    this.hasSpreadShot = true;

    // Visual indicator
    this.setTint(0x00ffff);

    if (this.powerUpTimers.spreadShot) {
      this.powerUpTimers.spreadShot.remove();
    }

    this.powerUpTimers.spreadShot = this.scene.time.delayedCall(duration, () => {
      this.hasSpreadShot = false;
      if (!this.hasRapidFire && !this.hasShield) {
        this.clearTint();
      }
    });
  }

  activateShield() {
    this.hasShield = true;
    this.shieldSprite.setVisible(true);

    // Pulsing shield effect
    this.scene.tweens.add({
      targets: this.shieldSprite,
      alpha: { from: 0.3, to: 0.6 },
      scale: { from: 1, to: 1.1 },
      duration: 500,
      yoyo: true,
      repeat: -1
    });
  }

  deactivateShield() {
    this.hasShield = false;
    this.shieldSprite.setVisible(false);
    this.scene.tweens.killTweensOf(this.shieldSprite);

    // Shield break effect
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const shard = this.scene.add.rectangle(
        this.x + Math.cos(angle) * 30,
        this.y + Math.sin(angle) * 30,
        8, 4, 0x00ff00
      );
      shard.setRotation(angle);
      shard.setDepth(50);

      this.scene.tweens.add({
        targets: shard,
        x: shard.x + Math.cos(angle) * 60,
        y: shard.y + Math.sin(angle) * 60,
        alpha: 0,
        duration: 500,
        onComplete: () => shard.destroy()
      });
    }
  }

  addHealth() {
    if (this.lives < this.maxLives) {
      this.lives++;
      this.scene.events.emit('livesChanged', this.lives);

      // Heal effect
      this.scene.tweens.add({
        targets: this,
        tint: 0xff0066,
        duration: 100,
        yoyo: true,
        repeat: 2,
        onComplete: () => {
          if (!this.hasRapidFire && !this.hasSpreadShot) {
            this.clearTint();
          }
        }
      });
    }
  }

  hit() {
    if (this.isInvincible) return false;

    // Shield absorbs hit
    if (this.hasShield) {
      this.deactivateShield();
      return false;
    }

    this.lives--;
    this.scene.events.emit('livesChanged', this.lives);

    if (this.lives <= 0) {
      this.die();
      return true;
    }

    // Become invincible
    this.isInvincible = true;

    // Flash effect
    this.scene.tweens.add({
      targets: this,
      alpha: 0.3,
      duration: 100,
      yoyo: true,
      repeat: 10,
      onComplete: () => {
        this.alpha = 1;
        this.isInvincible = false;
      }
    });

    // Hit effect
    const hitEffect = this.scene.add.sprite(this.x, this.y, 'hit-effect');
    hitEffect.setScale(SPRITES.hitEffect.scale);
    hitEffect.play('hit-effect-anim');
    hitEffect.once('animationcomplete', () => hitEffect.destroy());

    return false;
  }

  die() {
    const explosion = this.scene.add.sprite(this.x, this.y, 'explosion-large');
    explosion.setScale(1);
    explosion.play('explode-large');
    explosion.once('animationcomplete', () => explosion.destroy());

    this.setActive(false);
    this.setVisible(false);
    this.body.enable = false;

    if (this.shieldSprite) {
      this.shieldSprite.setVisible(false);
    }
  }

  reset() {
    this.lives = PLAYER_LIVES;
    this.isInvincible = false;
    this.hasShield = false;
    this.hasRapidFire = false;
    this.hasSpreadShot = false;
    this.fireRate = this.baseFireRate;

    // Clear power-up timers
    Object.values(this.powerUpTimers).forEach(timer => {
      if (timer) timer.remove();
    });
    this.powerUpTimers = {};

    this.setPosition(GAME_WIDTH / 2, GAME_HEIGHT - 100);
    this.setActive(true);
    this.setVisible(true);
    this.body.enable = true;
    this.alpha = 1;
    this.clearTint();
    this.play('player-idle');

    if (this.shieldSprite) {
      this.shieldSprite.setVisible(false);
    }
  }
}
