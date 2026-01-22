import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';

const BOSS_STATES = {
  ENTERING: 'entering',
  IDLE: 'idle',
  ATTACKING: 'attacking',
  ENRAGED: 'enraged',
  DYING: 'dying'
};

const ATTACK_PATTERNS = {
  SPREAD: 'spread',
  AIMED: 'aimed',
  SWEEP: 'sweep',
  BARRAGE: 'barrage'
};

export default class Boss extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, waveNumber = 5) {
    super(scene, x, y, 'boss');

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(1.2);
    this.setDepth(8);

    // Stats scale with wave number
    const multiplier = Math.floor(waveNumber / 5);
    this.maxHealth = 20 + (multiplier * 10);
    this.health = this.maxHealth;
    this.points = 2000 + (multiplier * 500);

    // State
    this.state = BOSS_STATES.ENTERING;
    this.attackTimer = 0;
    this.attackCooldown = 2000;
    this.currentPattern = null;
    this.patternStep = 0;
    this.moveTimer = 0;
    this.targetX = GAME_WIDTH / 2;
    this.enrageThreshold = 0.3; // 30% health

    // Create thrust effect
    this.thrust = scene.add.sprite(x, y + 70, 'boss-thrust');
    this.thrust.play('boss-thrust');
    this.thrust.setScale(1.2);
    this.thrust.setDepth(7);

    this.play('boss-idle');
  }

  spawn() {
    this.setActive(true);
    this.setVisible(true);
    this.body.enable = true;
    this.thrust.setVisible(true);

    // Start position above screen
    this.setPosition(GAME_WIDTH / 2, -100);

    // Entrance animation
    this.state = BOSS_STATES.ENTERING;
    this.scene.tweens.add({
      targets: [this, this.thrust],
      y: '+=220',
      duration: 2000,
      ease: 'Power2',
      onComplete: () => {
        this.state = BOSS_STATES.IDLE;
        this.scene.events.emit('bossReady');
      }
    });

    // Warning text
    const warningText = this.scene.add.text(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      'WARNING!\nBOSS APPROACHING',
      {
        fontFamily: 'monospace',
        fontSize: '32px',
        fill: '#ff0000',
        align: 'center',
        stroke: '#000000',
        strokeThickness: 4
      }
    );
    warningText.setOrigin(0.5);
    warningText.setDepth(100);

    this.scene.tweens.add({
      targets: warningText,
      alpha: 0,
      scale: 1.5,
      duration: 2000,
      onComplete: () => warningText.destroy()
    });

    // Screen shake
    this.scene.cameras.main.shake(500, 0.01);
  }

  update(time, delta, player, enemyBullets) {
    if (!this.active || this.state === BOSS_STATES.DYING) return;

    // Update thrust position
    this.thrust.setPosition(this.x, this.y + 70);

    if (this.state === BOSS_STATES.ENTERING) return;

    // Check for enrage
    if (this.health / this.maxHealth <= this.enrageThreshold && this.state !== BOSS_STATES.ENRAGED) {
      this.enterEnragedState();
    }

    // Movement
    this.updateMovement(time, delta);

    // Attacks
    this.attackTimer += delta;
    if (this.attackTimer >= this.attackCooldown && player && player.active) {
      this.performAttack(player, enemyBullets);
      this.attackTimer = 0;
    }
  }

  updateMovement(time, delta) {
    this.moveTimer += delta;

    // Sinusoidal horizontal movement
    const amplitude = this.state === BOSS_STATES.ENRAGED ? 150 : 100;
    const speed = this.state === BOSS_STATES.ENRAGED ? 0.002 : 0.001;

    this.x = GAME_WIDTH / 2 + Math.sin(this.moveTimer * speed) * amplitude;

    // Slight vertical bob
    this.y = 120 + Math.sin(this.moveTimer * speed * 0.5) * 20;
  }

  enterEnragedState() {
    this.state = BOSS_STATES.ENRAGED;
    this.attackCooldown = 1200; // Faster attacks

    // Visual feedback
    this.setTint(0xff6666);

    // Screen shake
    this.scene.cameras.main.shake(300, 0.02);

    // Warning text
    const text = this.scene.add.text(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      'BOSS ENRAGED!',
      {
        fontFamily: 'monospace',
        fontSize: '28px',
        fill: '#ff0000',
        stroke: '#000000',
        strokeThickness: 4
      }
    );
    text.setOrigin(0.5);
    text.setDepth(100);

    this.scene.tweens.add({
      targets: text,
      alpha: 0,
      y: text.y - 30,
      duration: 1500,
      onComplete: () => text.destroy()
    });
  }

  performAttack(player, enemyBullets) {
    // Choose random attack pattern
    const patterns = Object.values(ATTACK_PATTERNS);
    const pattern = Phaser.Math.RND.pick(patterns);

    this.state = BOSS_STATES.ATTACKING;

    switch (pattern) {
      case ATTACK_PATTERNS.SPREAD:
        this.spreadAttack(enemyBullets);
        break;
      case ATTACK_PATTERNS.AIMED:
        this.aimedAttack(player, enemyBullets);
        break;
      case ATTACK_PATTERNS.SWEEP:
        this.sweepAttack(enemyBullets);
        break;
      case ATTACK_PATTERNS.BARRAGE:
        this.barrageAttack(enemyBullets);
        break;
    }

    // Return to idle/enraged after attack
    this.scene.time.delayedCall(500, () => {
      if (this.health / this.maxHealth <= this.enrageThreshold) {
        this.state = BOSS_STATES.ENRAGED;
      } else {
        this.state = BOSS_STATES.IDLE;
      }
    });
  }

  spreadAttack(enemyBullets) {
    // Fire bullets in a spread pattern
    const numBullets = this.state === BOSS_STATES.ENRAGED ? 9 : 5;
    const spreadAngle = 120;
    const startAngle = 90 - spreadAngle / 2;

    for (let i = 0; i < numBullets; i++) {
      const angle = startAngle + (spreadAngle / (numBullets - 1)) * i;
      this.fireBullet(enemyBullets, angle);
    }
  }

  aimedAttack(player, enemyBullets) {
    // Fire directly at player
    const angle = Phaser.Math.RadToDeg(
      Phaser.Math.Angle.Between(this.x, this.y, player.x, player.y)
    );

    const numShots = this.state === BOSS_STATES.ENRAGED ? 3 : 1;
    for (let i = 0; i < numShots; i++) {
      this.scene.time.delayedCall(i * 150, () => {
        if (this.active) {
          this.fireBullet(enemyBullets, angle + Phaser.Math.Between(-10, 10));
        }
      });
    }
  }

  sweepAttack(enemyBullets) {
    // Sweep of bullets from side to side
    const numBullets = 7;
    const delay = 100;

    for (let i = 0; i < numBullets; i++) {
      this.scene.time.delayedCall(i * delay, () => {
        if (this.active) {
          const angle = 45 + (90 / numBullets) * i;
          this.fireBullet(enemyBullets, angle);
        }
      });
    }
  }

  barrageAttack(enemyBullets) {
    // Rapid fire straight down
    const numBullets = this.state === BOSS_STATES.ENRAGED ? 8 : 5;
    const delay = 80;

    for (let i = 0; i < numBullets; i++) {
      this.scene.time.delayedCall(i * delay, () => {
        if (this.active) {
          this.fireBullet(enemyBullets, 90 + Phaser.Math.Between(-15, 15));
        }
      });
    }
  }

  fireBullet(enemyBullets, angleDegrees) {
    const bullet = enemyBullets.get(this.x, this.y + 50);
    if (bullet) {
      const angleRad = Phaser.Math.DegToRad(angleDegrees);
      const speed = 250;
      bullet.body.reset(this.x, this.y + 50);
      bullet.setActive(true);
      bullet.setVisible(true);
      bullet.setVelocity(
        Math.cos(angleRad) * speed,
        Math.sin(angleRad) * speed
      );
      bullet.setScale(2.5);
      bullet.play('enemy-projectile-anim');
    }
  }

  hit(damage = 1) {
    this.health -= damage;

    // Flash effect
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(50, () => {
      if (this.active) {
        if (this.state === BOSS_STATES.ENRAGED) {
          this.setTint(0xff6666);
        } else {
          this.clearTint();
        }
      }
    });

    // Emit health update event
    this.scene.events.emit('bossHealthChanged', this.health, this.maxHealth);

    // Screen shake on hit
    this.scene.cameras.main.shake(100, 0.005);

    if (this.health <= 0) {
      this.die();
      return true;
    }

    return false;
  }

  die() {
    this.state = BOSS_STATES.DYING;
    this.body.enable = false;

    // Epic death sequence
    this.scene.cameras.main.shake(1000, 0.03);

    // Multiple explosions
    const numExplosions = 8;
    for (let i = 0; i < numExplosions; i++) {
      this.scene.time.delayedCall(i * 150, () => {
        if (this.scene) {
          const offsetX = Phaser.Math.Between(-80, 80);
          const offsetY = Phaser.Math.Between(-60, 60);

          const explosion = this.scene.add.sprite(
            this.x + offsetX,
            this.y + offsetY,
            'explosion-large'
          );
          explosion.setScale(0.8);
          explosion.setDepth(50);
          explosion.play('explode-large');
          explosion.once('animationcomplete', () => explosion.destroy());

          this.scene.cameras.main.flash(100, 255, 200, 100);
        }
      });
    }

    // Final big explosion
    this.scene.time.delayedCall(numExplosions * 150 + 200, () => {
      if (this.scene) {
        // Giant explosion
        const finalExplosion = this.scene.add.sprite(this.x, this.y, 'explosion-large');
        finalExplosion.setScale(2);
        finalExplosion.setDepth(50);
        finalExplosion.play('explode-large');
        finalExplosion.once('animationcomplete', () => finalExplosion.destroy());

        // Screen flash
        this.scene.cameras.main.flash(500, 255, 255, 255);

        // Hide boss
        this.setVisible(false);
        this.thrust.setVisible(false);
        this.setActive(false);

        // Emit death event
        this.scene.events.emit('bossDied', this.points);
      }
    });
  }

  destroy() {
    if (this.thrust) {
      this.thrust.destroy();
    }
    super.destroy();
  }
}
