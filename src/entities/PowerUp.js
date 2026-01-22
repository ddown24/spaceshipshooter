import Phaser from 'phaser';
import { GAME_HEIGHT } from '../config/constants.js';

export const POWERUP_TYPES = {
  RAPID_FIRE: 0,
  SPREAD_SHOT: 1,
  SHIELD: 2,
  HEALTH: 3
};

export const POWERUP_CONFIG = {
  [POWERUP_TYPES.RAPID_FIRE]: {
    name: 'Rapid Fire',
    color: 0xff6600,
    duration: 10000
  },
  [POWERUP_TYPES.SPREAD_SHOT]: {
    name: 'Spread Shot',
    color: 0x00ffff,
    duration: 10000
  },
  [POWERUP_TYPES.SHIELD]: {
    name: 'Shield',
    color: 0x00ff00,
    duration: null // Until hit
  },
  [POWERUP_TYPES.HEALTH]: {
    name: 'Health',
    color: 0xff0066,
    duration: null // Instant
  }
};

export default class PowerUp extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'power-up', 0);

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(2.5);
    this.setActive(false);
    this.setVisible(false);
    this.powerUpType = POWERUP_TYPES.RAPID_FIRE;
  }

  spawn(x, y, type = null) {
    // Random type if not specified
    if (type === null) {
      const types = Object.values(POWERUP_TYPES);
      type = Phaser.Math.RND.pick(types);
    }

    this.powerUpType = type;
    this.body.reset(x, y);
    this.setActive(true);
    this.setVisible(true);

    // Set frame based on type
    this.setFrame(type);

    // Set tint based on type
    const config = POWERUP_CONFIG[type];
    this.setTint(config.color);

    // Float downward slowly
    this.setVelocityY(80);

    // Gentle side-to-side motion
    this.scene.tweens.add({
      targets: this,
      x: x + 30,
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Pulsing glow effect
    this.scene.tweens.add({
      targets: this,
      scale: 3,
      duration: 500,
      yoyo: true,
      repeat: -1
    });
  }

  collect() {
    const config = POWERUP_CONFIG[this.powerUpType];

    // Show pickup text
    const text = this.scene.add.text(this.x, this.y, config.name.toUpperCase(), {
      fontFamily: 'monospace',
      fontSize: '16px',
      fill: '#' + config.color.toString(16).padStart(6, '0'),
      stroke: '#000000',
      strokeThickness: 3
    });
    text.setOrigin(0.5);
    text.setDepth(100);

    this.scene.tweens.add({
      targets: text,
      y: text.y - 40,
      alpha: 0,
      duration: 800,
      onComplete: () => text.destroy()
    });

    // Particle burst effect
    this.createCollectEffect();

    this.setActive(false);
    this.setVisible(false);

    return {
      type: this.powerUpType,
      config: config
    };
  }

  createCollectEffect() {
    // Simple particle burst using tweens
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const particle = this.scene.add.rectangle(
        this.x,
        this.y,
        6,
        6,
        POWERUP_CONFIG[this.powerUpType].color
      );
      particle.setDepth(50);

      this.scene.tweens.add({
        targets: particle,
        x: this.x + Math.cos(angle) * 50,
        y: this.y + Math.sin(angle) * 50,
        alpha: 0,
        scale: 0,
        duration: 400,
        onComplete: () => particle.destroy()
      });
    }
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);

    // Deactivate when off screen
    if (this.y > GAME_HEIGHT + 30) {
      this.setActive(false);
      this.setVisible(false);
    }
  }
}

export function createPowerUpGroup(scene) {
  return scene.physics.add.group({
    classType: PowerUp,
    maxSize: 10,
    runChildUpdate: true
  });
}
