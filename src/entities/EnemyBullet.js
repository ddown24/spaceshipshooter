import Phaser from 'phaser';
import { ENEMY_BULLET_SPEED, GAME_HEIGHT } from '../config/constants.js';

export default class EnemyBullet extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy-projectile', 0);

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(2);
    this.speed = ENEMY_BULLET_SPEED;
    this.setActive(false);
    this.setVisible(false);

    // Play animation
    this.play('enemy-projectile-anim');
  }

  fire(x, y, targetX = null, targetY = null) {
    this.body.reset(x, y);
    this.setActive(true);
    this.setVisible(true);

    if (targetX !== null && targetY !== null) {
      // Aim at target
      const angle = Phaser.Math.Angle.Between(x, y, targetX, targetY);
      this.setVelocity(
        Math.cos(angle) * this.speed,
        Math.sin(angle) * this.speed
      );
      this.setRotation(angle + Math.PI / 2);
    } else {
      // Straight down
      this.setVelocityY(this.speed);
    }

    this.play('enemy-projectile-anim');
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);

    // Deactivate when off screen
    if (this.y > GAME_HEIGHT + 20 || this.y < -20 ||
        this.x < -20 || this.x > this.scene.cameras.main.width + 20) {
      this.setActive(false);
      this.setVisible(false);
    }
  }
}

export function createEnemyBulletGroup(scene) {
  return scene.physics.add.group({
    classType: EnemyBullet,
    maxSize: 50,
    runChildUpdate: true
  });
}
