// Game dimensions
export const GAME_WIDTH = 800;
export const GAME_HEIGHT = 600;

// Player settings
export const PLAYER_SPEED = 300;
export const PLAYER_FIRE_RATE = 200; // ms between shots
export const PLAYER_LIVES = 3;
export const PLAYER_INVINCIBILITY_TIME = 2000; // ms

// Bullet settings
export const BULLET_SPEED = 500;
export const ENEMY_BULLET_SPEED = 300;

// Enemy settings
export const ENEMY_SPAWN_RATE = 1500; // ms between spawns
export const ENEMY_SMALL_SPEED = 150;
export const ENEMY_SMALL_HEALTH = 1;
export const ENEMY_SMALL_POINTS = 100;

// Sprite frame configurations
export const SPRITES = {
  player: {
    key: 'player-ship',
    frameWidth: 16,
    frameHeight: 24,
    frames: 10,
    scale: 3
  },
  enemySmall: {
    key: 'enemy-small',
    frameWidth: 16,
    frameHeight: 16,
    frames: 2,
    scale: 3
  },
  enemyMedium: {
    key: 'enemy-medium',
    frameWidth: 32,
    frameHeight: 16,
    frames: 2,
    scale: 2
  },
  enemyBig: {
    key: 'enemy-big',
    frameWidth: 32,
    frameHeight: 32,
    frames: 2,
    scale: 2
  },
  laserBolts: {
    key: 'laser-bolts',
    frameWidth: 16,
    frameHeight: 16,
    frames: 4,
    scale: 2
  },
  explosion: {
    key: 'explosion',
    frameWidth: 16,
    frameHeight: 16,
    frames: 5,
    scale: 3
  },
  explosionLarge: {
    key: 'explosion-large',
    frameWidth: 112,
    frameHeight: 128,
    frames: 9,
    scale: 1
  },
  enemyDeath: {
    key: 'enemy-death',
    frameWidth: 48,
    frameHeight: 48,
    frames: 8,
    scale: 1.5
  },
  hit: {
    key: 'hit',
    frameWidth: 16,
    frameHeight: 16,
    frames: 5,
    scale: 2
  },
  hitEffect: {
    key: 'hit-effect',
    frameWidth: 32,
    frameHeight: 32,
    frames: 5,
    scale: 1.5
  },
  bolt: {
    key: 'bolt',
    frameWidth: 48,
    frameHeight: 32,
    frames: 4,
    scale: 1
  },
  enemyProjectile: {
    key: 'enemy-projectile',
    frameWidth: 16,
    frameHeight: 16,
    frames: 2,
    scale: 2
  }
};

// Background settings
export const BACKGROUNDS = {
  back: { key: 'bg-back', scrollSpeed: 0.5 },
  planet: { key: 'bg-planet', scrollSpeed: 1 },
  stars: { key: 'bg-stars', scrollSpeed: 2 }
};
