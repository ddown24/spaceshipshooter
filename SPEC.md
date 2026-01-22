# Retro 2D Space Shooter - Game Specification

## Overview
A vertical-scrolling retro space shooter built with **Phaser 3** for web browsers. The player controls a spaceship, destroys waves of enemies, collects power-ups, defeats bosses, and competes for high scores.

---

## Requirements

### Functional Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-01 | Player can move ship in all 4 directions within screen bounds | Must Have |
| FR-02 | Player can shoot projectiles continuously while holding fire button | Must Have |
| FR-03 | Enemies spawn in waves with increasing difficulty | Must Have |
| FR-04 | Collision detection between projectiles, enemies, and player | Must Have |
| FR-05 | Player has health/lives system (3 lives) | Must Have |
| FR-06 | Score increases when enemies are destroyed | Must Have |
| FR-07 | Power-ups drop from destroyed enemies | Must Have |
| FR-08 | Boss enemy appears every 5 waves | Must Have |
| FR-09 | Scrolling space background with parallax effect | Should Have |
| FR-10 | Sound effects for shooting, explosions, and power-ups | Should Have |
| FR-11 | High score persistence (localStorage) | Should Have |
| FR-12 | Game over screen with restart option | Must Have |
| FR-13 | Start menu screen | Should Have |
| FR-14 | Pause functionality | Could Have |

### Non-Functional Requirements

| ID | Requirement |
|----|-------------|
| NFR-01 | Target 60 FPS on modern browsers |
| NFR-02 | Responsive canvas scaling (min 800x600) |
| NFR-03 | Keyboard controls (Arrow keys + Space) |
| NFR-04 | Touch controls for mobile compatibility |
| NFR-05 | No external runtime dependencies beyond Phaser 3 |

---

## Game Mechanics

### Player Ship
- **Movement**: 8-directional using arrow keys
- **Speed**: 300 pixels/second
- **Fire rate**: 5 shots/second (upgradeable)
- **Health**: 3 hit points (displayed as lives)
- **Invincibility**: 2 seconds after taking damage

### Enemies

| Type | Health | Speed | Points | Behavior |
|------|--------|-------|--------|----------|
| Small | 1 | 150 | 100 | Moves straight down |
| Medium | 2 | 100 | 250 | Moves in sine wave pattern |
| Big | 4 | 75 | 500 | Moves down, shoots at player |
| Boss | 20+ | 50 | 2000 | Complex patterns, multiple attack phases |

### Power-Ups

| Type | Effect | Duration |
|------|--------|----------|
| Rapid Fire | Double fire rate | 10 seconds |
| Spread Shot | 3-way shot | 10 seconds |
| Shield | Absorbs 1 hit | Until hit |
| Health | Restore 1 life | Instant |

### Wave System
- Wave 1-4: Small enemies only
- Wave 5: **BOSS**
- Wave 6-9: Small + Medium enemies
- Wave 10: **BOSS** (stronger)
- Wave 11+: All enemy types, increasing spawn rate

---

## Milestones

### Milestone 1: Core Gameplay Loop
**Goal**: Playable ship with movement, shooting, and basic enemies

**Features**:
- [x] Phaser 3 project setup with dev server
- [x] Scrolling parallax space background
- [x] Player ship with movement (arrow keys)
- [x] Player shooting (spacebar)
- [x] Basic enemy spawning (small enemies)
- [x] Collision detection (bullets hit enemies, enemies hit player)
- [x] Explosion effects on destruction
- [x] Basic score display (UI text)
- [x] Player death and simple restart

**Playable State**: Player can fly around, shoot enemies, see score, and die/restart.

---

### Milestone 2: Progression System
**Goal**: Full wave system with power-ups and variety

**Features**:
- [x] Wave system with escalating difficulty
- [x] Medium and Big enemy types with different behaviors
- [x] Enemy shooting (Big enemies)
- [x] Power-up drops and effects (all 4 types)
- [x] Lives system with UI hearts
- [x] Hit effects and invincibility frames
- [ ] Sound effects (shooting, explosions, power-ups)
- [x] Game Over screen with final score and stats

**Playable State**: Player can progress through waves, collect power-ups, and experience increasing challenge.

---

### Milestone 3: Boss Battles & Polish
**Goal**: Complete game with bosses, menus, and high scores

**Features**:
- [x] Boss enemy with attack patterns (spread, aimed, sweep, barrage)
- [x] Boss health bar UI with color changes
- [x] Start menu screen with animated background
- [x] Pause menu with resume/restart/main menu options
- [x] High score system (localStorage) - completed in M2
- [x] Screen shake on big explosions and boss attacks
- [ ] Background music (requires audio assets)
- [x] Mobile touch controls (virtual joystick + fire button)
- [x] Final balancing and polish

**Playable State**: Complete game experience from start to finish with replayability.

---

## Asset Manifest

All assets are located in `Legacy Collection/Assets/`

### Player Ship
| Asset | Path | Usage |
|-------|------|-------|
| Ship Spritesheet | `Packs/SpaceShipShooter/spritesheets/ship.png` | Player ship with animation frames |
| Ship Frames | `Packs/SpaceShipShooter/Sprites/Ship/ship1.png` - `ship10.png` | Individual frames if needed |
| Alt: Spaceship Unit | `Misc/spaceship-unit/Spritesheets/Spritesheet.png` | Alternative ship design with thrust |

### Enemies
| Asset | Path | Usage |
|-------|------|-------|
| Small Enemy | `Packs/SpaceShipShooter/spritesheets/enemy-small.png` | Small enemy spritesheet |
| Medium Enemy | `Packs/SpaceShipShooter/spritesheets/enemy-medium.png` | Medium enemy spritesheet |
| Big Enemy | `Packs/SpaceShipShooter/spritesheets/enemy-big.png` | Big enemy spritesheet |
| Alt: Enemy Set | `Packs/SpaceShooter/Space Shooter files/enemy/spritesheet.png` | 5 enemy variations |
| Boss (Top-down) | `Misc/top-down-boss/` | Boss enemy sprites |

### Projectiles
| Asset | Path | Usage |
|-------|------|-------|
| Laser Bolts | `Packs/SpaceShipShooter/spritesheets/laser-bolts.png` | Player bullets |
| Laser Frames | `Packs/SpaceShipShooter/Sprites/Laser Bolts/laser-bolts1.png` - `laser-bolts4.png` | Individual bullet types |
| Enemy Projectile | `Misc/EnemyProjectile/spritesheet.png` | Enemy bullets |
| Alt: Shoot Effects | `Packs/SpaceShooter/Space Shooter files/shoot/shoot1.png`, `shoot2.png` | Alternative bullets |

### Explosions & Effects
| Asset | Path | Usage |
|-------|------|-------|
| Explosion | `Packs/SpaceShipShooter/spritesheets/explosion.png` | Main explosion spritesheet |
| Explosion Frames | `Packs/SpaceShipShooter/Sprites/Explosion/explosion1.png` - `explosion5.png` | Individual frames |
| Alt: Large Explosion | `Misc/Explosion/spritesheet/explosion-animation.png` | 9-frame explosion |
| Hit Effect | `Packs/SpaceShooter/Space Shooter files/Hit/hit.png` | Damage feedback |
| Enemy Death | `Misc/EnemyDeath/spritesheet.png` | 8-frame death animation |
| Muzzle Flash | `Packs/SpaceShooter/Space Shooter files/flash/flash.png` | Shooting effect |

### Advanced Shooting FX (for power-ups)
| Asset | Path | Usage |
|-------|------|-------|
| Bolt | `Misc/Warped shooting fx/Bolt/spritesheet.png` | Rapid fire projectile |
| Pulse | `Misc/Warped shooting fx/Pulse/spritesheet.png` | Spread shot projectile |
| Charged | `Misc/Warped shooting fx/charged/spritesheet.png` | Charged shot |
| Waveform | `Misc/Warped shooting fx/waveform/spritesheet.png` | Special weapon |
| Hit Effects 1-6 | `Misc/Warped shooting fx/hits/Hits-1/` - `Hits-6/` | Various impact effects |

### Power-Ups
| Asset | Path | Usage |
|-------|------|-------|
| Power-up Spritesheet | `Packs/SpaceShipShooter/spritesheets/power-up.png` | All power-ups |
| Power-up 1 | `Packs/SpaceShipShooter/Sprites/PowerUps/power-up1.png` | Rapid Fire |
| Power-up 2 | `Packs/SpaceShipShooter/Sprites/PowerUps/power-up2.png` | Spread Shot |
| Power-up 3 | `Packs/SpaceShipShooter/Sprites/PowerUps/power-up3.png` | Shield |
| Power-up 4 | `Packs/SpaceShipShooter/Sprites/PowerUps/power-up4.png` | Health |

### Backgrounds
| Asset | Path | Usage |
|-------|------|-------|
| Stars Layer | `Packs/SpaceShooter/Space Shooter files/background/layered/bg-stars.png` | Parallax front layer |
| Planet Layer | `Packs/SpaceShooter/Space Shooter files/background/layered/bg-planet.png` | Parallax middle layer |
| Back Layer | `Packs/SpaceShooter/Space Shooter files/background/layered/bg-back.png` | Parallax back layer |
| Alt: Blue Stars | `Environments/space_background_pack/Blue Version/layered/blue-stars.png` | Alternative style |
| Alt: Blue Back | `Environments/space_background_pack/Blue Version/layered/blue-back.png` | Alternative style |
| Planets | `Environments/space_background_pack/Blue Version/layered/prop-planet-big.png` | Decorative |
| Asteroids | `Packs/SpaceShooter/Space Shooter files/asteroids/asteroid.png` | Obstacles |
| Asteroid Small | `Packs/SpaceShooter/Space Shooter files/asteroids/asteroid-small.png` | Small obstacles |

### UI Elements
| Asset | Path | Usage |
|-------|------|-------|
| Preview/Reference | `Packs/SpaceShooter/Preview.png` | Style reference |
| Preview/Reference | `Packs/SpaceShipShooter/previews/` | Style reference |

---

## Project Structure

```
Game 1/
├── SPEC.md
├── index.html
├── package.json
├── src/
│   ├── main.js              # Phaser game config & entry point
│   ├── scenes/
│   │   ├── BootScene.js     # Asset preloading
│   │   ├── MenuScene.js     # Start menu
│   │   ├── GameScene.js     # Main gameplay
│   │   ├── GameOverScene.js # Game over screen
│   │   └── PauseScene.js    # Pause overlay
│   ├── entities/
│   │   ├── Player.js        # Player ship class
│   │   ├── Enemy.js         # Base enemy class
│   │   ├── EnemySmall.js    # Small enemy
│   │   ├── EnemyMedium.js   # Medium enemy
│   │   ├── EnemyBig.js      # Big enemy
│   │   ├── Boss.js          # Boss enemy
│   │   ├── Bullet.js        # Projectile class
│   │   └── PowerUp.js       # Power-up class
│   ├── managers/
│   │   ├── WaveManager.js   # Enemy wave spawning
│   │   ├── ScoreManager.js  # Score & high score
│   │   └── AudioManager.js  # Sound effects & music
│   └── config/
│       └── constants.js     # Game constants
├── assets/
│   ├── sprites/            # Copied/processed sprites
│   ├── audio/              # Sound effects & music
│   └── fonts/              # Bitmap fonts (if any)
└── Legacy Collection/       # Source pixel art assets
```

---

## Controls

### Keyboard
| Key | Action |
|-----|--------|
| Arrow Up / W | Move up |
| Arrow Down / S | Move down |
| Arrow Left / A | Move left |
| Arrow Right / D | Move right |
| Space | Fire |
| Escape / P | Pause |

### Touch (Mobile)
- Virtual joystick (left side) for movement
- Auto-fire when moving, or tap right side to fire

---

## Technical Notes

1. **Phaser 3 Version**: Use latest stable (3.70+)
2. **Build Tool**: Vite for fast dev server and bundling
3. **Sprite Loading**: Use atlases where possible for performance
4. **Object Pooling**: Implement for bullets and enemies to reduce GC
5. **Responsive Scaling**: Use Phaser's Scale Manager with FIT mode

---

## Success Criteria

The game is complete when:
1. A player can start a new game from the menu
2. Survive at least 10 waves with increasing difficulty
3. Defeat at least 2 boss encounters
4. Collect and use all 4 power-up types
5. See their high score saved and displayed
6. Play smoothly at 60 FPS on Chrome/Firefox/Safari
