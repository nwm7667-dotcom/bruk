import { MoveId } from './combatMoves';
import { DistrictId } from './worldConfig';

export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type Difficulty = 'easy' | 'normal' | 'hard';

export type CameraMode = '3p' | '2p' | '1p';

export interface CameraModeConfig {
  id: CameraMode;
  label: string;
  shortLabel: string;
}

export const CAMERA_MODES: CameraModeConfig[] = [
  { id: '3p', label: '3. osoba', shortLabel: '3. os.' },
  { id: '2p', label: '2. osoba', shortLabel: '2. os.' },
  { id: '1p', label: '1. osoba', shortLabel: '1. os.' },
];

export interface DifficultyConfig {
  id: Difficulty;
  label: string;
  description: string;
  enemyHpMult: number;
  enemyDamageMult: number;
  enemySpeedMult: number;
  enemyAggrMult: number;
  scoreMult: number;
}

export const DIFFICULTIES: Record<Difficulty, DifficultyConfig> = {
  easy: {
    id: 'easy',
    label: 'Spokojna ulica',
    description: 'Mniej obrażeń i spokojniejsze tempo',
    enemyHpMult: 0.78,
    enemyDamageMult: 0.65,
    enemySpeedMult: 0.88,
    enemyAggrMult: 0.78,
    scoreMult: 0.8,
  },
  normal: {
    id: 'normal',
    label: 'Twardy bruk',
    description: 'Realistyczna, twarda walka wręcz',
    enemyHpMult: 1,
    enemyDamageMult: 1,
    enemySpeedMult: 1,
    enemyAggrMult: 1,
    scoreMult: 1,
  },
  hard: {
    id: 'hard',
    label: 'Bez litości',
    description: 'Szybsze ataki i wytrzymalsi wrogowie',
    enemyHpMult: 1.32,
    enemyDamageMult: 1.3,
    enemySpeedMult: 1.14,
    enemyAggrMult: 1.25,
    scoreMult: 1.5,
  },
};

export type WeaponKind = 'fists' | 'bat' | 'pipe' | 'crowbar' | 'knife' | 'hammer';

export interface WeaponDef {
  kind: WeaponKind;
  name: string;
  damage: number;
  heavyDamage: number;
  range: number;
  zRange: number;
  swingTime: number;
  heavySwingTime: number;
  knockback: number;
  heavyKnockback: number;
  maxDurability: number; // 0 = infinite
  smearColor: string;
  bladeColor: string;
  handleColor: string;
  hitSound: 'flesh' | 'wood' | 'metal' | 'blade' | 'heavy';
  breaksCratesFast?: boolean;
  cleaveAll?: boolean;
}

export interface BossHudInfo {
  name: string;
  hp: number;
  maxHp: number;
}

export type BannerInfo =
  | { type: 'zone'; zone: number; districtId: DistrictId }
  | { type: 'boss'; bossIndex: number }
  | { type: 'victory50' }
  | { type: 'victory100' };

export interface HudSnapshot {
  hp: number;
  maxHp: number;
  score: number;
  zone: number;
  totalLevels: number;
  zoneId: DistrictId;
  zoneName: string;
  enemiesRemaining: number;
  koCount: number;
  coinsEarned: number;
  combo: number;
  maxCombo: number;
  weaponKind: WeaponKind;
  weaponName: string;
  weaponDurability: number;
  weaponMaxDurability: number;
  nearbyWeaponKind: WeaponKind | null;
  nearbyWeaponName: string | null;
  dodgeReadyRatio: number;
  dodgeCharges: number;
  dodgeMaxCharges: number;
  dodgeRechargeRatio: number;
  isSprinting: boolean;
  cameraMode: CameraMode;
  goPrompt: boolean;
  nextZoneId: DistrictId | null;
  nextZoneName: string | null;
  distanceToGate: number | null;
  comboMoveId: MoveId | null;
  comboMoveState: 'perfect_parry' | 'perfect_dodge' | 'block' | null;
  comboMoveName: string | null;
  comboChain: string;
  isGuarding: boolean;
  riposteReady: boolean;
  boss: (BossHudInfo & { bossIndex: number }) | null;
  banner: string | null;
  bannerInfo: BannerInfo | null;
}

export interface GameRecords {
  bestScore: number;
  bestZone: number;
  bestCombo: number;
}

export interface RunSummary {
  score: number;
  zone: number;
  koCount: number;
  coinsEarned: number;
  maxCombo: number;
  difficulty: Difficulty;
  isNewBestScore: boolean;
  isNewBestZone: boolean;
}
