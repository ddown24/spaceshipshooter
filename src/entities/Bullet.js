import Phaser from 'phaser';
import { BULLET_SPEED, SPRITES } from '../config/constants.js';

export default class Bullet extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'laser-bolts', 0);

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(SPRITES.laserBolts.scale);
    this.speed = BULLET_SPEED;
    this.setActive(false);
    this.setVisible(false);
  }

  fire(x, y) {
    this.body.reset(x, y);
    this.setActive(true);
    this.setVisible(true);
    this.setVelocityY(-this.speed);
    this.setVelocityX(0);
    this.setRotation(0);
    this.setFrame(0);
  }

  fireAngled(x, y, angleDegrees) {
    this.body.reset(x, y);
    this.setActive(true);
    this.setVisible(true);

    const angleRad = Phaser.Math.DegToRad(angleDegrees - 90); // -90 because up is our base direction
    this.setVelocity(
      Math.cos(angleRad) * this.speed,
      Math.sin(angleRad) * this.speed
    );
    this.setRotation(Phaser.Math.DegToRad(angleDegrees));
    this.setFrame(1); // Different frame for spread shots
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);

    // Deactivate when off screen
    if (this.y < -10 || this.x < -10 || this.x > this.scene.cameras.main.width + 10) {
      this.setActive(false);
      this.setVisible(false);
    }
  }
}

export function createBulletGroup(scene) {
  const group = scene.physics.add.group({
    classType: Bullet,
    maxSize: 100, // More bullets for spread shot
    runChildUpdate: true
  });
  return group;
}
