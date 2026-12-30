export type CombatInput = 'L' | 'H';

export type MoveId =
  | 'jab_left'
  | 'cross_right'
  | 'hook_left'
  | 'finisher_combo'
  | 'heavy_strike'
  | 'double_crush'
  | 'sweep_heavy'
  | 'uppercut_launch'
  | 'brutal_slam'
  | 'dodge_counter'
  | 'parry_riposte';

export interface CombatMoveDef {
  id: MoveId;
  name: string;
  inputHint: string;
  dmgMult: number;
  knockMult: number;
  rangeMult: number;
  durationMult: number;
  lungeSpeed: number;
  hitStop: number;
  shake: number;
  fovKick: number;
  cleaveAll?: boolean;
  launchEnemy?: boolean;
  shockwave?: boolean;
  breaksGuard?: boolean;
  isFinisher?: boolean;
  usesLeftArm?: boolean;
  slashPitch?: number; // tilt angle in radians for slash arc
}

export const COMBAT_MOVES: Record<MoveId, CombatMoveDef> = {
  jab_left: {
    id: 'jab_left',
    name: 'Lewy prosty',
    inputHint: 'L',
    dmgMult: 0.88,
    knockMult: 0.55,
    rangeMult: 0.96,
    durationMult: 0.86,
    lungeSpeed: 1.8,
    hitStop: 0.018,
    shake: 0.08,
    fovKick: 0.8,
    usesLeftArm: true,
    slashPitch: 0.05,
  },
  cross_right: {
    id: 'cross_right',
    name: 'Prawy sierp',
    inputHint: 'L → L',
    dmgMult: 1.06,
    knockMult: 0.78,
    rangeMult: 1.02,
    durationMult: 0.94,
    lungeSpeed: 2.3,
    hitStop: 0.024,
    shake: 0.11,
    fovKick: 1.4,
    slashPitch: -0.08,
  },
  hook_left: {
    id: 'hook_left',
    name: 'Lewy hak',
    inputHint: 'L → L → L',
    dmgMult: 1.18,
    knockMult: 0.9,
    rangeMult: 1.04,
    durationMult: 0.98,
    lungeSpeed: 2.8,
    hitStop: 0.028,
    shake: 0.14,
    fovKick: 2.0,
    usesLeftArm: true,
    slashPitch: 0.16,
  },
  finisher_combo: {
    id: 'finisher_combo',
    name: 'Uliczna seria',
    inputHint: 'L → L → L → L',
    dmgMult: 1.62,
    knockMult: 1.55,
    rangeMult: 1.18,
    durationMult: 1.16,
    lungeSpeed: 3.6,
    hitStop: 0.055,
    shake: 0.28,
    fovKick: 4.2,
    cleaveAll: true,
    launchEnemy: true,
    shockwave: true,
    breaksGuard: true,
    isFinisher: true,
    slashPitch: -0.14,
  },
  heavy_strike: {
    id: 'heavy_strike',
    name: 'Ciężki cios',
    inputHint: 'C',
    dmgMult: 1.28,
    knockMult: 1.2,
    rangeMult: 1.08,
    durationMult: 1.0,
    lungeSpeed: 2.9,
    hitStop: 0.036,
    shake: 0.19,
    fovKick: 2.6,
    breaksGuard: true,
    slashPitch: -0.22,
  },
  double_crush: {
    id: 'double_crush',
    name: 'Podwójne rozbicie',
    inputHint: 'C → C',
    dmgMult: 1.72,
    knockMult: 1.65,
    rangeMult: 1.2,
    durationMult: 1.18,
    lungeSpeed: 3.8,
    hitStop: 0.058,
    shake: 0.3,
    fovKick: 4.4,
    cleaveAll: true,
    launchEnemy: true,
    shockwave: true,
    breaksGuard: true,
    isFinisher: true,
    slashPitch: 0.35,
  },
  sweep_heavy: {
    id: 'sweep_heavy',
    name: 'Zamiatacz',
    inputHint: 'L → C',
    dmgMult: 1.48,
    knockMult: 1.38,
    rangeMult: 1.25,
    durationMult: 1.08,
    lungeSpeed: 3.0,
    hitStop: 0.044,
    shake: 0.24,
    fovKick: 3.2,
    cleaveAll: true,
    breaksGuard: true,
    isFinisher: true,
    slashPitch: 0.0,
  },
  uppercut_launch: {
    id: 'uppercut_launch',
    name: 'Podbródkowy',
    inputHint: 'L → L → C',
    dmgMult: 1.68,
    knockMult: 1.45,
    rangeMult: 1.12,
    durationMult: 1.06,
    lungeSpeed: 3.4,
    hitStop: 0.056,
    shake: 0.28,
    fovKick: 4.5,
    launchEnemy: true,
    breaksGuard: true,
    isFinisher: true,
    slashPitch: 0.95,
  },
  brutal_slam: {
    id: 'brutal_slam',
    name: 'Łamacz kości',
    inputHint: 'L → L → L → C',
    dmgMult: 2.05,
    knockMult: 1.85,
    rangeMult: 1.24,
    durationMult: 1.22,
    lungeSpeed: 4.0,
    hitStop: 0.068,
    shake: 0.36,
    fovKick: 5.4,
    cleaveAll: true,
    launchEnemy: true,
    shockwave: true,
    breaksGuard: true,
    isFinisher: true,
    slashPitch: 1.15,
  },
  dodge_counter: {
    id: 'dodge_counter',
    name: 'Kontra z uniku',
    inputHint: 'Unik → Atak',
    dmgMult: 1.5,
    knockMult: 1.35,
    rangeMult: 1.22,
    durationMult: 0.88,
    lungeSpeed: 5.6,
    hitStop: 0.046,
    shake: 0.24,
    fovKick: 4.0,
    cleaveAll: true,
    launchEnemy: true,
    breaksGuard: true,
    isFinisher: true,
    slashPitch: 0.24,
  },
  parry_riposte: {
    id: 'parry_riposte',
    name: 'Kontra po parowaniu',
    inputHint: 'Blok → Atak',
    dmgMult: 1.95,
    knockMult: 1.75,
    rangeMult: 1.26,
    durationMult: 0.92,
    lungeSpeed: 4.8,
    hitStop: 0.065,
    shake: 0.34,
    fovKick: 5.2,
    cleaveAll: true,
    launchEnemy: true,
    shockwave: true,
    breaksGuard: true,
    isFinisher: true,
    slashPitch: 0.4,
  },
};

export function resolveComboMove(
  chain: string,
  input: CombatInput,
  dodgeCounterWindow: number,
  riposteWindow: number
): { move: CombatMoveDef; nextChain: string } {
  if (riposteWindow > 0) {
    return { move: COMBAT_MOVES.parry_riposte, nextChain: '' };
  }
  if (dodgeCounterWindow > 0) {
    return { move: COMBAT_MOVES.dodge_counter, nextChain: '' };
  }

  const candidate = chain + input;
  switch (candidate) {
    case 'L':
      return { move: COMBAT_MOVES.jab_left, nextChain: 'L' };
    case 'LL':
      return { move: COMBAT_MOVES.cross_right, nextChain: 'LL' };
    case 'LLL':
      return { move: COMBAT_MOVES.hook_left, nextChain: 'LLL' };
    case 'LLLL':
      return { move: COMBAT_MOVES.finisher_combo, nextChain: '' };
    case 'LH':
      return { move: COMBAT_MOVES.sweep_heavy, nextChain: '' };
    case 'LLH':
      return { move: COMBAT_MOVES.uppercut_launch, nextChain: '' };
    case 'LLLH':
      return { move: COMBAT_MOVES.brutal_slam, nextChain: '' };
    case 'H':
      return { move: COMBAT_MOVES.heavy_strike, nextChain: 'H' };
    case 'HH':
      return { move: COMBAT_MOVES.double_crush, nextChain: '' };
    case 'HL':
      return { move: COMBAT_MOVES.cross_right, nextChain: 'LL' };
    default:
      if (input === 'H') {
        return { move: COMBAT_MOVES.heavy_strike, nextChain: 'H' };
      }
      return { move: COMBAT_MOVES.jab_left, nextChain: 'L' };
  }
}
