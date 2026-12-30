export type DistrictId =
  | 'east_alley'
  | 'old_market'
  | 'under_bridge'
  | 'port_district'
  | 'brick_courtyard'
  | 'night_boulevard'
  | 'train_depot'
  | 'concrete_slums'
  | 'neon_bazaar'
  | 'syndicate_plaza'
  | 'subway_entrance'
  | 'rooftop_garage'
  | 'abandoned_mall'
  | 'crimson_tower';

export interface DistrictDef {
  id: DistrictId;
  name: string;
  subtitle: string;
  fogColor: string;
  fogDensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  keyColor: string;
  keyIntensity: number;
  lampColor: string;
  lampBulb: string;
  lampEmissive: string;
  facadeTints: [string, string, string];
  awningColor: string;
  accentSign: string;
  hasBridgeOverpass?: boolean;
  hasMarketStalls?: boolean;
  hasContainers?: boolean;
  hasFireEscapes?: boolean;
  hasNeonSigns?: boolean;
}

export interface LevelDef {
  number: number; // 1..50
  districtId: DistrictId;
  subWaves: number;
  isBossLevel: boolean;
  isMegaBoss?: boolean;
  bossIndex: number; // 0..9
  enemyCountBonus: number;
  coinBonus: number;
}

export const TOTAL_LEVELS = 100;
export const LEVEL_CHAPTERS = [1, 11, 21, 31, 41, 51, 61, 71, 81, 91] as const;

// Expanded world dimensions (1 unit ≈ 1 meter)
export const LANE_BACK_Z = -5.4;
export const LANE_FRONT_Z = 5.8;
export const ROAD_CENTER_Z = 0.6;
export const ROAD_DEPTH = 15.6;
export const NORTH_CURB_Z = -6.7;
export const NORTH_WALK_Z = -8.6;
export const NORTH_BUILDING_Z = -12.1;
export const SOUTH_CURB_Z = 7.8;
export const SOUTH_WALK_Z = 10.1;
export const SOUTH_FENCE_Z = 12.6;
export const SOUTH_BUILDING_Z = 18.6;

// Camera wall collision pull-in limits matching wider avenue
export const CAM_MIN_Z = -9.1;
export const CAM_MAX_Z = 12.0;

// Level / Zone layout: generous 30m combat arena + 14m physical transition passage
export const ZONE_WIDTH = 30;
export const TRANSITION_LENGTH = 14;
export const ZONE_STEP = ZONE_WIDTH + TRANSITION_LENGTH; // 44m per level
export const BLOCK_WIDTH = 10;

// First zone starts centered near x = 0 so title screen feels grounded
export const FIRST_ZONE_MIN_X = -14;

export const DISTRICTS: DistrictDef[] = [
  {
    id: 'east_alley',
    name: 'Aleja Wschodnia',
    subtitle: 'Stare kamienice',
    fogColor: '#0c0e13',
    fogDensity: 0.036,
    hemiSky: '#4f6078',
    hemiGround: '#141214',
    hemiIntensity: 0.52,
    keyColor: '#adc2db',
    keyIntensity: 1.15,
    lampColor: '#dca252',
    lampBulb: '#fde68a',
    lampEmissive: '#d69230',
    facadeTints: ['#534b4d', '#43464f', '#4e4846'],
    awningColor: '#3b1619',
    accentSign: '#d97706',
  },
  {
    id: 'old_market',
    name: 'Stare Targowisko',
    subtitle: 'Opuszczone stragany',
    fogColor: '#121011',
    fogDensity: 0.034,
    hemiSky: '#635964',
    hemiGround: '#1a1412',
    hemiIntensity: 0.56,
    keyColor: '#cfb59b',
    keyIntensity: 1.12,
    lampColor: '#e08b3e',
    lampBulb: '#fed7aa',
    lampEmissive: '#c26924',
    facadeTints: ['#594941', '#4f433d', '#473e3c'],
    awningColor: '#2d3b2b',
    accentSign: '#ca8a04',
    hasMarketStalls: true,
  },
  {
    id: 'under_bridge',
    name: 'Pod Mostem',
    subtitle: 'Wiadukt stalowy',
    fogColor: '#090d14',
    fogDensity: 0.04,
    hemiSky: '#3b536b',
    hemiGround: '#101318',
    hemiIntensity: 0.48,
    keyColor: '#8baac9',
    keyIntensity: 1.08,
    lampColor: '#6fa4d9',
    lampBulb: '#dbeafe',
    lampEmissive: '#3b82f6',
    facadeTints: ['#393e45', '#32373e', '#40444a'],
    awningColor: '#1e293b',
    accentSign: '#38bdf8',
    hasBridgeOverpass: true,
  },
  {
    id: 'port_district',
    name: 'Dzielnica Portowa',
    subtitle: 'Magazyny i kontenery',
    fogColor: '#0a1218',
    fogDensity: 0.033,
    hemiSky: '#47687d',
    hemiGround: '#0e1418',
    hemiIntensity: 0.58,
    keyColor: '#98bdd1',
    keyIntensity: 1.18,
    lampColor: '#84c5c9',
    lampBulb: '#cffafe',
    lampEmissive: '#0891b2',
    facadeTints: ['#313e47', '#2c3940', '#3d3936'],
    awningColor: '#172e36',
    accentSign: '#22d3ee',
    hasContainers: true,
  },
  {
    id: 'brick_courtyard',
    name: 'Ceglane Podwórze',
    subtitle: 'Zakłady fabryczne',
    fogColor: '#130d0f',
    fogDensity: 0.036,
    hemiSky: '#5c4b52',
    hemiGround: '#171011',
    hemiIntensity: 0.5,
    keyColor: '#c9a6a1',
    keyIntensity: 1.12,
    lampColor: '#d97a4a',
    lampBulb: '#fecaca',
    lampEmissive: '#b94b28',
    facadeTints: ['#5c3834', '#4d3331', '#543d39'],
    awningColor: '#2c181a',
    accentSign: '#ef4444',
    hasFireEscapes: true,
  },
  {
    id: 'night_boulevard',
    name: 'Nocny Bulwar',
    subtitle: 'Główna arteria',
    fogColor: '#0a0c16',
    fogDensity: 0.032,
    hemiSky: '#4a5680',
    hemiGround: '#111018',
    hemiIntensity: 0.58,
    keyColor: '#a3b3d9',
    keyIntensity: 1.22,
    lampColor: '#c8a96e',
    lampBulb: '#fef08a',
    lampEmissive: '#b88c34',
    facadeTints: ['#2c313d', '#262b36', '#333642'],
    awningColor: '#281822',
    accentSign: '#f59e0b',
    hasNeonSigns: true,
  },
  {
    id: 'train_depot',
    name: 'Zajezdnia Kolejowa',
    subtitle: 'Tory i bocznice',
    fogColor: '#10120e',
    fogDensity: 0.035,
    hemiSky: '#586250',
    hemiGround: '#15140f',
    hemiIntensity: 0.52,
    keyColor: '#bcc2a7',
    keyIntensity: 1.12,
    lampColor: '#d6a44e',
    lampBulb: '#fef3c7',
    lampEmissive: '#a16207',
    facadeTints: ['#464a3e', '#3d3f35', '#4e463a'],
    awningColor: '#272c22',
    accentSign: '#a3e635',
    hasContainers: true,
    hasBridgeOverpass: true,
  },
  {
    id: 'concrete_slums',
    name: 'Betonowe Blokowisko',
    subtitle: 'Szare podwórka',
    fogColor: '#0e1015',
    fogDensity: 0.038,
    hemiSky: '#51586a',
    hemiGround: '#121317',
    hemiIntensity: 0.5,
    keyColor: '#a8b0c4',
    keyIntensity: 1.08,
    lampColor: '#9cb0cc',
    lampBulb: '#e2e8f0',
    lampEmissive: '#64748b',
    facadeTints: ['#43464f', '#3b3e47', '#4b4e57'],
    awningColor: '#20242c',
    accentSign: '#94a3b8',
    hasFireEscapes: true,
  },
  {
    id: 'neon_bazaar',
    name: 'Nocny Bazar',
    subtitle: 'Ciemne arkady',
    fogColor: '#120a14',
    fogDensity: 0.033,
    hemiSky: '#6a4a73',
    hemiGround: '#140c16',
    hemiIntensity: 0.58,
    keyColor: '#d4a6db',
    keyIntensity: 1.18,
    lampColor: '#e879a8',
    lampBulb: '#fbcfe8',
    lampEmissive: '#db2777',
    facadeTints: ['#3b2c40', '#312638', '#442f3e'],
    awningColor: '#36192c',
    accentSign: '#e879f9',
    hasMarketStalls: true,
    hasNeonSigns: true,
  },
  {
    id: 'syndicate_plaza',
    name: 'Plac Syndykatu',
    subtitle: 'Siedziba bossów',
    fogColor: '#0c0b09',
    fogDensity: 0.03,
    hemiSky: '#695b45',
    hemiGround: '#12100b',
    hemiIntensity: 0.56,
    keyColor: '#dfd1b0',
    keyIntensity: 1.24,
    lampColor: '#e5b857',
    lampBulb: '#fef9c3',
    lampEmissive: '#ca8a04',
    facadeTints: ['#242220', '#1c1b1a', '#2e2922'],
    awningColor: '#382412',
    accentSign: '#fbbf24',
    hasNeonSigns: true,
    hasFireEscapes: true,
  },
  {
    id: 'subway_entrance',
    name: 'Wejście do Metra',
    subtitle: 'Podziemny węzeł',
    fogColor: '#081212',
    fogDensity: 0.036,
    hemiSky: '#3b6b66',
    hemiGround: '#0d1514',
    hemiIntensity: 0.54,
    keyColor: '#98d1ca',
    keyIntensity: 1.15,
    lampColor: '#5fd4b8',
    lampBulb: '#ccfbf1',
    lampEmissive: '#0d9488',
    facadeTints: ['#283836', '#212e2d', '#31423e'],
    awningColor: '#13312e',
    accentSign: '#2dd4bf',
    hasNeonSigns: true,
  },
  {
    id: 'rooftop_garage',
    name: 'Garaż Piętrowy',
    subtitle: 'Betonowe rampy',
    fogColor: '#11100d',
    fogDensity: 0.035,
    hemiSky: '#635c4d',
    hemiGround: '#15130f',
    hemiIntensity: 0.52,
    keyColor: '#d9caa7',
    keyIntensity: 1.14,
    lampColor: '#e8a23f',
    lampBulb: '#fef3c7',
    lampEmissive: '#b45309',
    facadeTints: ['#403e39', '#36342f', '#4a4740'],
    awningColor: '#29251e',
    accentSign: '#f59e0b',
    hasBridgeOverpass: true,
    hasFireEscapes: true,
  },
  {
    id: 'abandoned_mall',
    name: 'Opuszczona Galeria',
    subtitle: 'Rozbite witryny',
    fogColor: '#110b16',
    fogDensity: 0.033,
    hemiSky: '#634d75',
    hemiGround: '#140f1a',
    hemiIntensity: 0.57,
    keyColor: '#cca8e3',
    keyIntensity: 1.2,
    lampColor: '#c084fc',
    lampBulb: '#f3e8ff',
    lampEmissive: '#9333ea',
    facadeTints: ['#393045', '#2f273b', '#443752'],
    awningColor: '#2e1d40',
    accentSign: '#c084fc',
    hasMarketStalls: true,
    hasNeonSigns: true,
  },
  {
    id: 'crimson_tower',
    name: 'Czerwona Wieża',
    subtitle: 'Twierdza finałowa',
    fogColor: '#14080a',
    fogDensity: 0.031,
    hemiSky: '#6e3f45',
    hemiGround: '#16090b',
    hemiIntensity: 0.54,
    keyColor: '#e3a8a8',
    keyIntensity: 1.24,
    lampColor: '#ef4444',
    lampBulb: '#fee2e2',
    lampEmissive: '#b91c1c',
    facadeTints: ['#2e1d1f', '#241618', '#382124'],
    awningColor: '#451217',
    accentSign: '#f87171',
    hasNeonSigns: true,
    hasFireEscapes: true,
  },
];

// 100 distinct campaign levels cycling across all 14 visual districts
// Every 5 levels shifts district atmosphere; bosses appear on 3,6,9,... + megabosses on 10,20,...,100!
export const LEVELS: LevelDef[] = Array.from({ length: TOTAL_LEVELS }, (_, idx) => {
  const num = idx + 1;
  const distIdx = Math.floor(idx / 5) % DISTRICTS.length;
  const isMegaBoss = num % 10 === 0;
  const isBossLevel = isMegaBoss || num % 3 === 0;
  const bossCountSoFar = Math.floor(num / 3) + Math.floor(num / 10);
  const subWaves =
    num <= 4
      ? 1
      : num <= 20
        ? 2
        : num === 100
          ? 4
          : num === 50 || num % 10 === 0
            ? 3
            : num % 5 === 0
              ? 3
              : 2;
  return {
    number: num,
    districtId: DISTRICTS[distIdx].id,
    subWaves,
    isBossLevel,
    isMegaBoss,
    bossIndex: isMegaBoss
      ? Math.min(9, (Math.floor(num / 10) + 4) % 10)
      : bossCountSoFar % 10,
    enemyCountBonus: Math.min(7, Math.floor(idx / 12)),
    coinBonus: isMegaBoss
      ? num === 100
        ? 1000
        : num === 50
          ? 500
          : 220
      : isBossLevel
        ? 85
        : 25,
  };
});

export function getLevelDef(zoneNum: number): LevelDef {
  if (zoneNum >= 1 && zoneNum <= TOTAL_LEVELS) {
    return LEVELS[zoneNum - 1];
  }
  const distIdx = Math.floor((zoneNum - 1) / 5) % DISTRICTS.length;
  const isMegaBoss = zoneNum % 10 === 0;
  const isBossLevel = isMegaBoss || zoneNum % 3 === 0;
  return {
    number: zoneNum,
    districtId: DISTRICTS[distIdx].id,
    subWaves: zoneNum % 5 === 0 ? 3 : 2,
    isBossLevel,
    isMegaBoss,
    bossIndex: (zoneNum - 1) % 10,
    enemyCountBonus: Math.min(8, Math.floor((zoneNum - 1) / 12)),
    coinBonus: isMegaBoss ? 280 : isBossLevel ? 100 : 35,
  };
}

export function getZoneBounds(zoneNum: number): {
  minX: number;
  maxX: number;
  gateX: number;
  nextZoneMinX: number;
} {
  const minX = FIRST_ZONE_MIN_X + (zoneNum - 1) * ZONE_STEP;
  const maxX = minX + ZONE_WIDTH;
  return {
    minX,
    maxX,
    gateX: maxX,
    nextZoneMinX: maxX + TRANSITION_LENGTH,
  };
}

export function getDistrictForZone(zoneNum: number): DistrictDef {
  const lvl = getLevelDef(zoneNum);
  return DISTRICTS.find((d) => d.id === lvl.districtId) || DISTRICTS[0];
}

export function getDistrictForWorldX(x: number): DistrictDef {
  const rel = x - FIRST_ZONE_MIN_X;
  const zoneNum = Math.max(1, Math.floor((rel + TRANSITION_LENGTH * 0.45) / ZONE_STEP) + 1);
  return getDistrictForZone(zoneNum);
}
