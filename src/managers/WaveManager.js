import Phaser from 'phaser';
import { GAME_WIDTH } from '../config/constants.js';

export default class WaveManager {
  constructor(scene) {
    this.scene = scene;
    this.currentWave = 0;
    this.enemiesRemaining = 0;
    this.enemiesSpawned = 0;
    this.waveInProgress = false;
    this.betweenWaves = false;
    this.spawnTimer = null;
  }

  getWaveConfig(waveNumber) {
    const isBossWave = waveNumber % 5 === 0 && waveNumber > 0;

    if (isBossWave) {
      return {
        isBoss: true,
        enemies: {
          small: 0,
          medium: 0,
          big: 0,
          boss: 1
        },
        spawnDelay: 2000,
        message: `BOSS WAVE ${waveNumber}`
      };
    }

    // Progressive difficulty
    const baseSmall = 5 + Math.floor(waveNumber * 1.5);
    const baseMedium = waveNumber >= 3 ? Math.floor((waveNumber - 2) * 1.2) : 0;
    const baseBig = waveNumber >= 6 ? Math.floor((waveNumber - 5) * 0.8) : 0;

    // Spawn delay decreases with waves (faster spawning)
    const spawnDelay = Math.max(400, 1500 - (waveNumber * 100));

    return {
      isBoss: false,
      enemies: {
        small: baseSmall,
        medium: baseMedium,
        big: baseBig,
        boss: 0
      },
      spawnDelay: spawnDelay,
      message: `WAVE ${waveNumber}`
    };
  }

  startWave(waveNumber) {
    this.currentWave = waveNumber;
    this.waveConfig = this.getWaveConfig(waveNumber);
    this.enemiesSpawned = 0;
    this.totalEnemies = this.waveConfig.enemies.small +
                        this.waveConfig.enemies.medium +
                        this.waveConfig.enemies.big +
                        this.waveConfig.enemies.boss;
    this.enemiesRemaining = this.totalEnemies;
    this.waveInProgress = true;
    this.betweenWaves = false;

    // Track how many of each type we've spawned
    this.spawnedCounts = {
      small: 0,
      medium: 0,
      big: 0,
      boss: 0
    };

    // Show wave announcement
    this.showWaveAnnouncement(this.waveConfig.message, this.waveConfig.isBoss);

    // Start spawning after announcement
    this.scene.time.delayedCall(2000, () => {
      this.startSpawning();
    });
  }

  showWaveAnnouncement(message, isBoss = false) {
    const text = this.scene.add.text(
      this.scene.cameras.main.centerX,
      this.scene.cameras.main.centerY,
      message,
      {
        fontFamily: 'monospace',
        fontSize: isBoss ? '48px' : '36px',
        fill: isBoss ? '#ff0000' : '#ffffff',
        stroke: '#000000',
        strokeThickness: 6
      }
    );
    text.setOrigin(0.5);
    text.setDepth(100);
    text.setAlpha(0);

    // Animate in
    this.scene.tweens.add({
      targets: text,
      alpha: 1,
      scale: { from: 0.5, to: 1.2 },
      duration: 500,
      ease: 'Back.easeOut',
      onComplete: () => {
        // Hold then fade out
        this.scene.tweens.add({
          targets: text,
          alpha: 0,
          y: text.y - 50,
          delay: 1000,
          duration: 500,
          onComplete: () => text.destroy()
        });
      }
    });

    if (isBoss) {
      // Screen shake for boss announcement
      this.scene.cameras.main.shake(300, 0.01);
    }
  }

  startSpawning() {
    if (!this.waveInProgress) return;

    this.spawnTimer = this.scene.time.addEvent({
      delay: this.waveConfig.spawnDelay,
      callback: this.spawnNextEnemy,
      callbackScope: this,
      loop: true
    });
  }

  spawnNextEnemy() {
    if (this.enemiesSpawned >= this.totalEnemies) {
      if (this.spawnTimer) {
        this.spawnTimer.remove();
        this.spawnTimer = null;
      }
      return;
    }

    // Determine which enemy type to spawn
    const type = this.getNextEnemyType();
    if (!type) return;

    const x = Phaser.Math.Between(60, GAME_WIDTH - 60);

    // Emit spawn event for GameScene to handle
    this.scene.events.emit('spawnEnemy', type, x, -30);

    this.spawnedCounts[type]++;
    this.enemiesSpawned++;
  }

  getNextEnemyType() {
    const config = this.waveConfig.enemies;

    // Prioritize spawning in order: small, medium, big, boss
    // But randomize a bit for variety
    const available = [];

    if (this.spawnedCounts.small < config.small) available.push('small');
    if (this.spawnedCounts.medium < config.medium) available.push('medium');
    if (this.spawnedCounts.big < config.big) available.push('big');
    if (this.spawnedCounts.boss < config.boss) available.push('boss');

    if (available.length === 0) return null;

    // Weight towards smaller enemies earlier in the wave
    if (available.includes('small') && Math.random() < 0.6) return 'small';
    if (available.includes('medium') && Math.random() < 0.5) return 'medium';

    return Phaser.Math.RND.pick(available);
  }

  onEnemyKilled() {
    this.enemiesRemaining--;

    if (this.enemiesRemaining <= 0 && this.waveInProgress) {
      this.endWave();
    }
  }

  endWave() {
    this.waveInProgress = false;
    this.betweenWaves = true;

    if (this.spawnTimer) {
      this.spawnTimer.remove();
      this.spawnTimer = null;
    }

    // Show wave complete message
    const completeText = this.scene.add.text(
      this.scene.cameras.main.centerX,
      this.scene.cameras.main.centerY,
      'WAVE COMPLETE!',
      {
        fontFamily: 'monospace',
        fontSize: '32px',
        fill: '#00ff00',
        stroke: '#000000',
        strokeThickness: 4
      }
    );
    completeText.setOrigin(0.5);
    completeText.setDepth(100);

    this.scene.tweens.add({
      targets: completeText,
      alpha: 0,
      y: completeText.y - 30,
      delay: 1500,
      duration: 500,
      onComplete: () => {
        completeText.destroy();
        // Start next wave after delay
        this.scene.time.delayedCall(1000, () => {
          this.startWave(this.currentWave + 1);
        });
      }
    });

    // Emit wave complete event
    this.scene.events.emit('waveComplete', this.currentWave);
  }

  getCurrentWave() {
    return this.currentWave;
  }

  isWaveInProgress() {
    return this.waveInProgress;
  }

  destroy() {
    if (this.spawnTimer) {
      this.spawnTimer.remove();
    }
  }
}
