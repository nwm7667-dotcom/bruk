export type SkinRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface RarityMeta {
  id: SkinRarity;
  label: string;
  weight: number;
  refund: number;
  textClass: string;
  borderClass: string;
  bgClass: string;
  dotColor: string;
}

export const RARITY_META: Record<SkinRarity, RarityMeta> = {
  common: {
    id: 'common',
    label: 'Zwykły',
    weight: 54,
    refund: 25,
    textClass: 'text-stone-300',
    borderClass: 'border-stone-500/35',
    bgClass: 'bg-stone-800/45',
    dotColor: '#a8a29e',
  },
  rare: {
    id: 'rare',
    label: 'Rzadki',
    weight: 29,
    refund: 55,
    textClass: 'text-sky-300',
    borderClass: 'border-sky-600/50',
    bgClass: 'bg-sky-950/35',
    dotColor: '#38bdf8',
  },
  epic: {
    id: 'epic',
    label: 'Epicki',
    weight: 13,
    refund: 110,
    textClass: 'text-purple-300',
    borderClass: 'border-purple-600/55',
    bgClass: 'bg-purple-950/35',
    dotColor: '#c084fc',
  },
  legendary: {
    id: 'legendary',
    label: 'Legendarny',
    weight: 4,
    refund: 220,
    textClass: 'text-amber-300',
    borderClass: 'border-amber-500/65',
    bgClass: 'bg-amber-950/35',
    dotColor: '#fbbf24',
  },
};

export interface SkinDef {
  id: string;
  name: string;
  description: string;
  rarity: SkinRarity;
  jacketColor: string;
  accentColor: string;
  pantsColor: string;
  skinColor: string;
  shoeColor: string;
  hairColor: string;
  headwear: 'beanie' | 'cap' | 'none';
}

export interface WeaponSkinDef {
  id: string;
  name: string;
  description: string;
  rarity: SkinRarity;
  handleColor: string;
  bladeColor: string;
  metalness: number;
  roughness: number;
  clearcoat?: number;
  emissive?: string;
  emissiveIntensity?: number;
}

export type CrateId =
  | 'rust_pack'
  | 'scrap_crate'
  | 'street_skin'
  | 'weapon_crate'
  | 'urban_skin'
  | 'night_mix'
  | 'neon_crate'
  | 'premium_skin'
  | 'forge_weapon'
  | 'elite_mix'
  | 'blade_vault'
  | 'vip_character'
  | 'boss_vault'
  | 'syndicate_gold'
  | 'mythic_drop';

export interface CrateDef {
  id: CrateId;
  name: string;
  shortTag: string;
  description: string;
  cost: number;
  pool: 'character' | 'weapon' | 'both';
  weights: Record<SkinRarity, number>;
  accentClass: string;
  borderClass: string;
}

export const CRATE_TYPES: CrateDef[] = [
  {
    id: 'rust_pack',
    name: 'Rdzawa Paczka',
    shortTag: 'Start',
    description: 'Najtańszy pakiet startowy — losowa postać lub broń.',
    cost: 50,
    pool: 'both',
    weights: { common: 72, rare: 22, epic: 5, legendary: 1 },
    accentClass: 'text-orange-300',
    borderClass: 'border-orange-700/45',
  },
  {
    id: 'scrap_crate',
    name: 'Złomowisko',
    shortTag: 'Tania',
    description: 'Najtańsza paczka na start — postać lub broń.',
    cost: 75,
    pool: 'both',
    weights: { common: 62, rare: 26, epic: 10, legendary: 2 },
    accentClass: 'text-stone-300',
    borderClass: 'border-stone-600/40',
  },
  {
    id: 'street_skin',
    name: 'Skrzynka Uliczna',
    shortTag: 'Postacie',
    description: 'Klasyczne kurtki i czapki z dzielnicy.',
    cost: 100,
    pool: 'character',
    weights: { common: 54, rare: 29, epic: 13, legendary: 4 },
    accentClass: 'text-stone-200',
    borderClass: 'border-stone-500/40',
  },
  {
    id: 'weapon_crate',
    name: 'Zbrojownia',
    shortTag: 'Broń',
    description: 'Malowania i stopy dla całej broni białej.',
    cost: 120,
    pool: 'weapon',
    weights: { common: 50, rare: 30, epic: 15, legendary: 5 },
    accentClass: 'text-sky-300',
    borderClass: 'border-sky-600/45',
  },
  {
    id: 'urban_skin',
    name: 'Garderoba Miasta',
    shortTag: 'Postacie',
    description: 'Miejski styl — większa szansa na rzadkie kurtki.',
    cost: 140,
    pool: 'character',
    weights: { common: 36, rare: 42, epic: 17, legendary: 5 },
    accentClass: 'text-emerald-300',
    borderClass: 'border-emerald-600/45',
  },
  {
    id: 'night_mix',
    name: 'Nocny Zrzut',
    shortTag: 'Mix',
    description: 'Po połowie ubrania i wykończenia broni.',
    cost: 160,
    pool: 'both',
    weights: { common: 32, rare: 40, epic: 21, legendary: 7 },
    accentClass: 'text-cyan-300',
    borderClass: 'border-cyan-600/45',
  },
  {
    id: 'neon_crate',
    name: 'Neonowy Zrzut',
    shortTag: 'Neon',
    description: 'Świecące wykończenia i stylowe płaszcze z bazaru.',
    cost: 190,
    pool: 'both',
    weights: { common: 18, rare: 42, epic: 30, legendary: 10 },
    accentClass: 'text-fuchsia-300',
    borderClass: 'border-fuchsia-600/50',
  },
  {
    id: 'premium_skin',
    name: 'Skrzynka Premium',
    shortTag: 'Postacie+',
    description: 'Wyższe szanse na rzadkie i epickie postacie.',
    cost: 220,
    pool: 'character',
    weights: { common: 22, rare: 42, epic: 26, legendary: 10 },
    accentClass: 'text-purple-300',
    borderClass: 'border-purple-600/50',
  },
  {
    id: 'forge_weapon',
    name: 'Kuźnia Stali',
    shortTag: 'Broń+',
    description: 'Tylko broń biała — bez zwykłych wykończeń.',
    cost: 240,
    pool: 'weapon',
    weights: { common: 0, rare: 46, epic: 38, legendary: 16 },
    accentClass: 'text-indigo-300',
    borderClass: 'border-indigo-500/50',
  },
  {
    id: 'elite_mix',
    name: 'Czarny Rynek',
    shortTag: 'Elita',
    description: 'Bez zwykłych! Tylko Rzadkie, Epickie i Legendy.',
    cost: 300,
    pool: 'both',
    weights: { common: 0, rare: 38, epic: 42, legendary: 20 },
    accentClass: 'text-amber-300',
    borderClass: 'border-amber-600/50',
  },
  {
    id: 'blade_vault',
    name: 'Skarbiec Ostrzy',
    shortTag: 'Broń Epik+',
    description: 'Wyłącznie epickie i legendarne malowania broni.',
    cost: 360,
    pool: 'weapon',
    weights: { common: 0, rare: 0, epic: 64, legendary: 36 },
    accentClass: 'text-cyan-200',
    borderClass: 'border-cyan-400/60',
  },
  {
    id: 'vip_character',
    name: 'Elita Ulicy',
    shortTag: 'Postać Epik+',
    description: 'Wyłącznie epickie i legendarne skiny postaci.',
    cost: 420,
    pool: 'character',
    weights: { common: 0, rare: 0, epic: 60, legendary: 40 },
    accentClass: 'text-pink-300',
    borderClass: 'border-pink-500/55',
  },
  {
    id: 'boss_vault',
    name: 'Sejf Bossa',
    shortTag: 'Epik+',
    description: 'Wyłącznie Epickie i Legendarne skiny.',
    cost: 480,
    pool: 'both',
    weights: { common: 0, rare: 0, epic: 62, legendary: 38 },
    accentClass: 'text-rose-300',
    borderClass: 'border-rose-600/55',
  },
  {
    id: 'syndicate_gold',
    name: 'Królewski Zrzut',
    shortTag: 'Legenda',
    description: 'Gwarantowany Legendarny skin postaci lub broni!',
    cost: 650,
    pool: 'both',
    weights: { common: 0, rare: 0, epic: 0, legendary: 100 },
    accentClass: 'text-amber-200',
    borderClass: 'border-amber-400/75',
  },
  {
    id: 'mythic_drop',
    name: 'Mityczny Zrzut',
    shortTag: 'Legenda+',
    description: 'Elitarny zrzut z gwarancją najlepszego legendarnego łupu!',
    cost: 900,
    pool: 'both',
    weights: { common: 0, rare: 0, epic: 0, legendary: 100 },
    accentClass: 'text-yellow-200',
    borderClass: 'border-yellow-400/80',
  },
];

export const CRATE_COST = 50; // minimum crate price for UI highlights
export const DEFAULT_SKIN_ID = 'night_drifter';
export const DEFAULT_WEAPON_SKIN_ID = 'factory';
const INVENTORY_KEY = 'bruk_3d_inventory_v1';

export const SKINS: SkinDef[] = [
  {
    id: 'night_drifter',
    name: 'Nocny Włóczęga',
    description: 'Klasyczna kurtka z mokrej skóry i szara czapka.',
    rarity: 'common',
    jacketColor: '#1f2730',
    accentColor: '#787f8a',
    pantsColor: '#151920',
    skinColor: '#c9a890',
    shoeColor: '#111114',
    hairColor: '#1a1513',
    headwear: 'beanie',
  },
  {
    id: 'port_docker',
    name: 'Doker z Portu',
    description: 'Gruba granatowa bosmanka i oliwkowa bluza.',
    rarity: 'common',
    jacketColor: '#1e2c3d',
    accentColor: '#4c5742',
    pantsColor: '#1e252e',
    skinColor: '#c4a28b',
    shoeColor: '#1b1410',
    hairColor: '#292018',
    headwear: 'beanie',
  },
  {
    id: 'alley_runner',
    name: 'Zaułek',
    description: 'Grafitowa kurtka robocza i rdzawy podkoszulek.',
    rarity: 'common',
    jacketColor: '#2c2f36',
    accentColor: '#6b3e33',
    pantsColor: '#17191d',
    skinColor: '#b89279',
    shoeColor: '#121214',
    hairColor: '#171412',
    headwear: 'cap',
  },
  {
    id: 'concrete_grey',
    name: 'Beton',
    description: 'Popielata wiatrówka i ciemny dżins miejski.',
    rarity: 'common',
    jacketColor: '#434852',
    accentColor: '#22262e',
    pantsColor: '#1a1f28',
    skinColor: '#cfb09a',
    shoeColor: '#141518',
    hairColor: '#26201c',
    headwear: 'cap',
  },
  {
    id: 'rust_wolf',
    name: 'Rdzawy Wilk',
    description: 'Ciemna skóra oxblood i czarna czapka z daszkiem.',
    rarity: 'rare',
    jacketColor: '#4a1d1f',
    accentColor: '#2b2d34',
    pantsColor: '#14161a',
    skinColor: '#c9a890',
    shoeColor: '#181010',
    hairColor: '#161311',
    headwear: 'cap',
  },
  {
    id: 'night_camo',
    name: 'Moro Nocne',
    description: 'Taktyczna oliwkowa kurtka z piaskowym kapturem.',
    rarity: 'rare',
    jacketColor: '#2c3828',
    accentColor: '#8f846b',
    pantsColor: '#1b2019',
    skinColor: '#b58d74',
    shoeColor: '#1a1814',
    hairColor: '#1d1814',
    headwear: 'beanie',
  },
  {
    id: 'silver_dawn',
    name: 'Srebrny Świt',
    description: 'Stalowoszary bomber i jasnoszara bluza.',
    rarity: 'rare',
    jacketColor: '#56606e',
    accentColor: '#cbd5e1',
    pantsColor: '#1e222b',
    skinColor: '#cfb09a',
    shoeColor: '#181a1f',
    hairColor: '#362d26',
    headwear: 'none',
  },
  {
    id: 'crimson_street',
    name: 'Karmazyn',
    description: 'Głęboka czerwona skóra — wizytówka nocnego bruku.',
    rarity: 'epic',
    jacketColor: '#6f181c',
    accentColor: '#18181b',
    pantsColor: '#121316',
    skinColor: '#c4a28b',
    shoeColor: '#140c0d',
    hairColor: '#141110',
    headwear: 'none',
  },
  {
    id: 'bridge_shadow',
    name: 'Cień Mostu',
    description: 'Matowy czarny płaszcz i krwawy akcent bluzy.',
    rarity: 'epic',
    jacketColor: '#14151a',
    accentColor: '#881c22',
    pantsColor: '#0e0f13',
    skinColor: '#b89279',
    shoeColor: '#0c0c0e',
    hairColor: '#111010',
    headwear: 'beanie',
  },
  {
    id: 'old_boxer',
    name: 'Stary Bokser',
    description: 'Przetarta brązowa kurtka lotnicza i ciężkie buty.',
    rarity: 'epic',
    jacketColor: '#5c3b24',
    accentColor: '#32363f',
    pantsColor: '#1b2029',
    skinColor: '#c29b82',
    shoeColor: '#24160e',
    hairColor: '#2a221d',
    headwear: 'none',
  },
  {
    id: 'king_of_cobble',
    name: 'Król Bruku',
    description: 'Czarna skóra premium z matowym złotym akcentem.',
    rarity: 'legendary',
    jacketColor: '#17171b',
    accentColor: '#a68232',
    pantsColor: '#131317',
    skinColor: '#c9a890',
    shoeColor: '#1f190c',
    hairColor: '#191411',
    headwear: 'none',
  },
  {
    id: 'night_wraith',
    name: 'Widmo Nocy',
    description: 'Chłodna lodowosrebrna kurtka przeciwdeszczowa i ciemny kaptur.',
    rarity: 'legendary',
    jacketColor: '#69788a',
    accentColor: '#13151b',
    pantsColor: '#101218',
    skinColor: '#d4baa6',
    shoeColor: '#2a1216',
    hairColor: '#1f2329',
    headwear: 'cap',
  },
  {
    id: 'harbor_watch',
    name: 'Strażnik Portu',
    description: 'Stalowoniebieska parka przeciwdeszczowa i grafitowa czapka.',
    rarity: 'rare',
    jacketColor: '#243c4d',
    accentColor: '#64748b',
    pantsColor: '#141a22',
    skinColor: '#c4a28b',
    shoeColor: '#141210',
    hairColor: '#201a16',
    headwear: 'beanie',
  },
  {
    id: 'iron_syndicate',
    name: 'Syndykat',
    description: 'Długi ciemny płaszcz i głęboka czerwień elity miasta.',
    rarity: 'legendary',
    jacketColor: '#1b1d24',
    accentColor: '#991b1b',
    pantsColor: '#0e0f13',
    skinColor: '#c9a890',
    shoeColor: '#1a0c0e',
    hairColor: '#141210',
    headwear: 'none',
  },
  {
    id: 'night_medic',
    name: 'Nocny Ratownik',
    description: 'Ciemnozielona kurtka z białymi pasami odblaskowymi.',
    rarity: 'common',
    jacketColor: '#1c3b36',
    accentColor: '#d1d5db',
    pantsColor: '#141c1b',
    skinColor: '#c4a28b',
    shoeColor: '#101414',
    hairColor: '#1b1613',
    headwear: 'beanie',
  },
  {
    id: 'metro_guard',
    name: 'Ochroniarz Metra',
    description: 'Granatowy mundur patrolowy i stalowy kołnierz.',
    rarity: 'common',
    jacketColor: '#1b2638',
    accentColor: '#4b5563',
    pantsColor: '#111620',
    skinColor: '#b9937b',
    shoeColor: '#0f1014',
    hairColor: '#171412',
    headwear: 'cap',
  },
  {
    id: 'yellow_taxi',
    name: 'Nocny Kierowca',
    description: 'Musztardowa kurtka z czarną szachownicą ulicy.',
    rarity: 'rare',
    jacketColor: '#a17c1a',
    accentColor: '#14151a',
    pantsColor: '#181a20',
    skinColor: '#c9a890',
    shoeColor: '#121215',
    hairColor: '#261e18',
    headwear: 'cap',
  },
  {
    id: 'toxic_punk',
    name: 'Toksyczny Punk',
    description: 'Czarna skóra z limonkowym suwakiem i ćwiekami.',
    rarity: 'rare',
    jacketColor: '#181a1c',
    accentColor: '#65a30d',
    pantsColor: '#121417',
    skinColor: '#ceb09a',
    shoeColor: '#0f1110',
    hairColor: '#365314',
    headwear: 'none',
  },
  {
    id: 'arctic_coat',
    name: 'Zimny Płaszcz',
    description: 'Jasnoszara parka zimowa i błękitny szalik.',
    rarity: 'rare',
    jacketColor: '#8d99a6',
    accentColor: '#1d4ed8',
    pantsColor: '#1c232d',
    skinColor: '#d4baa6',
    shoeColor: '#161a20',
    hairColor: '#2e2721',
    headwear: 'beanie',
  },
  {
    id: 'velvet_mafia',
    name: 'Aksamitna Mafia',
    description: 'Śliwkowy płaszcz i czarny golf z wyższych sfer.',
    rarity: 'epic',
    jacketColor: '#3b1d36',
    accentColor: '#141216',
    pantsColor: '#100e13',
    skinColor: '#c9a890',
    shoeColor: '#120d11',
    hairColor: '#171414',
    headwear: 'none',
  },
  {
    id: 'copper_baron',
    name: 'Miedziany Baron',
    description: 'Brązowa skóra z miedzianym obszyciem i ciemnym dżinsem.',
    rarity: 'epic',
    jacketColor: '#6c3e24',
    accentColor: '#b87333',
    pantsColor: '#1a1512',
    skinColor: '#bf987f',
    shoeColor: '#1a100a',
    hairColor: '#241a14',
    headwear: 'cap',
  },
  {
    id: 'cyber_ghost',
    name: 'Cyber Widmo',
    description: 'Ciemnografitowy kombinezon z cyjanowym paskiem.',
    rarity: 'legendary',
    jacketColor: '#141c24',
    accentColor: '#06b6d4',
    pantsColor: '#0c1218',
    skinColor: '#cfb4a0',
    shoeColor: '#08181f',
    hairColor: '#0f172a',
    headwear: 'beanie',
  },
  {
    id: 'golden_boxer',
    name: 'Złoty Bokser',
    description: 'Mistrzowska kurtka w kolorze polerowanego złota i obsydianu.',
    rarity: 'legendary',
    jacketColor: '#b58d24',
    accentColor: '#14120e',
    pantsColor: '#141310',
    skinColor: '#c49e84',
    shoeColor: '#261d08',
    hairColor: '#17120e',
    headwear: 'none',
  },
  {
    id: 'blood_emperor',
    name: 'Krwawy Cesarz',
    description: 'Szkarłatny płaszcz finałowej twierdzy ze złotym akcentem.',
    rarity: 'legendary',
    jacketColor: '#7a1019',
    accentColor: '#d9a441',
    pantsColor: '#12080a',
    skinColor: '#c9a890',
    shoeColor: '#24080a',
    hairColor: '#120d0d',
    headwear: 'none',
  },
];

export const WEAPON_SKINS: WeaponSkinDef[] = [
  {
    id: 'factory',
    name: 'Fabryczna stal',
    description: 'Klasyczne surowce każdej broni.',
    rarity: 'common',
    handleColor: '#3f3f46',
    bladeColor: '#94a3b8',
    metalness: 0.8,
    roughness: 0.34,
  },
  {
    id: 'matte_black',
    name: 'Matowy grafit',
    description: 'Ciemna oksydowana powłoka taktyczna.',
    rarity: 'common',
    handleColor: '#111216',
    bladeColor: '#2b2f38',
    metalness: 0.65,
    roughness: 0.56,
  },
  {
    id: 'rust_iron',
    name: 'Stara rdza',
    description: 'Surowe utlenione żelazo z portowych doków.',
    rarity: 'common',
    handleColor: '#36231a',
    bladeColor: '#693c28',
    metalness: 0.45,
    roughness: 0.78,
  },
  {
    id: 'olive_mil',
    name: 'Oliwka polowa',
    description: 'Matowy militarny lakier odporny na deszcz.',
    rarity: 'common',
    handleColor: '#23281d',
    bladeColor: '#48543d',
    metalness: 0.38,
    roughness: 0.62,
  },
  {
    id: 'blued_steel',
    name: 'Oksyda błękitna',
    description: 'Chłodna granatowa stal z ciemnym uchwytem.',
    rarity: 'rare',
    handleColor: '#2c1e16',
    bladeColor: '#2f4562',
    metalness: 0.9,
    roughness: 0.24,
    clearcoat: 0.4,
  },
  {
    id: 'charred_oak',
    name: 'Spalone drewno',
    description: 'Węglowy czarny chwyt i żarzone akcenty.',
    rarity: 'rare',
    handleColor: '#1b1410',
    bladeColor: '#5c3c29',
    metalness: 0.35,
    roughness: 0.46,
    clearcoat: 0.55,
  },
  {
    id: 'aged_copper',
    name: 'Patynowana miedź',
    description: 'Ciężka ruda miedź z połyskiem w świetle latarni.',
    rarity: 'rare',
    handleColor: '#1c1816',
    bladeColor: '#9f5d3f',
    metalness: 0.92,
    roughness: 0.28,
  },
  {
    id: 'crimson_oxide',
    name: 'Karmazynowy lakier',
    description: 'Ciemnoczerwone anodowane wykończenie premium.',
    rarity: 'epic',
    handleColor: '#151519',
    bladeColor: '#8d1f26',
    metalness: 0.88,
    roughness: 0.22,
    clearcoat: 0.8,
  },
  {
    id: 'chrome_mirror',
    name: 'Chrom uliczny',
    description: 'Lustrzany chrom odbijający mokrą ulicę.',
    rarity: 'epic',
    handleColor: '#1d2026',
    bladeColor: '#cfd8e3',
    metalness: 0.98,
    roughness: 0.12,
    clearcoat: 1.0,
  },
  {
    id: 'black_gold',
    name: 'Czarne złoto',
    description: 'Szczotkowany mosiądz i hebanowa rękojeść.',
    rarity: 'legendary',
    handleColor: '#121215',
    bladeColor: '#c9a246',
    metalness: 0.96,
    roughness: 0.2,
    clearcoat: 0.85,
    emissive: '#3d2b06',
    emissiveIntensity: 0.35,
  },
  {
    id: 'arctic_damascus',
    name: 'Zimny damast',
    description: 'Lodowosrebrna stal z chłodną poświatą krawędzi.',
    rarity: 'legendary',
    handleColor: '#141a24',
    bladeColor: '#b7d4ec',
    metalness: 0.96,
    roughness: 0.14,
    clearcoat: 1.0,
    emissive: '#1e3a5f',
    emissiveIntensity: 0.42,
  },
  {
    id: 'burnt_bronze',
    name: 'Palony brąz',
    description: 'Przyciemniony mosiądz z ciepłym metalicznym połyskiem.',
    rarity: 'rare',
    handleColor: '#211812',
    bladeColor: '#8c6239',
    metalness: 0.88,
    roughness: 0.3,
    clearcoat: 0.35,
  },
  {
    id: 'obsidian_edge',
    name: 'Obsydian',
    description: 'Głęboka czerń z fioletowym odbiciem nocnego nieba.',
    rarity: 'epic',
    handleColor: '#0e0c14',
    bladeColor: '#2e2640',
    metalness: 0.94,
    roughness: 0.18,
    clearcoat: 0.95,
    emissive: '#3b0764',
    emissiveIntensity: 0.32,
  },
  {
    id: 'blood_gold',
    name: 'Krwawy mosiądz',
    description: 'Złocista stal i rękojeść w kolorze zakrzepłego karmazynu.',
    rarity: 'legendary',
    handleColor: '#5c1418',
    bladeColor: '#d4a346',
    metalness: 0.96,
    roughness: 0.16,
    clearcoat: 1.0,
    emissive: '#591616',
    emissiveIntensity: 0.38,
  },
  {
    id: 'ash_wood',
    name: 'Popielaty jesion',
    description: 'Jasne surowe drewno i ciemna taśma na chwycie.',
    rarity: 'common',
    handleColor: '#1c1917',
    bladeColor: '#7c736a',
    metalness: 0.12,
    roughness: 0.84,
  },
  {
    id: 'navy_coat',
    name: 'Granatowy lakier',
    description: 'Prosta przemysłowa farba stoczniowa.',
    rarity: 'common',
    handleColor: '#171c24',
    bladeColor: '#2a3d59',
    metalness: 0.45,
    roughness: 0.52,
  },
  {
    id: 'moss_iron',
    name: 'Mszyste żelazo',
    description: 'Zawilgocony metal z zielonkawym nalotem.',
    rarity: 'common',
    handleColor: '#1f241c',
    bladeColor: '#485942',
    metalness: 0.62,
    roughness: 0.64,
  },
  {
    id: 'cobalt_alloy',
    name: 'Stop kobaltowy',
    description: 'Chłodna hartowana stal z jasnym połyskiem.',
    rarity: 'rare',
    handleColor: '#141923',
    bladeColor: '#3b6ea5',
    metalness: 0.92,
    roughness: 0.24,
    clearcoat: 0.6,
  },
  {
    id: 'rose_steel',
    name: 'Różowa stal',
    description: 'Anodowany stop o metalicznym odcieniu różu.',
    rarity: 'rare',
    handleColor: '#211519',
    bladeColor: '#b56e7b',
    metalness: 0.9,
    roughness: 0.26,
    clearcoat: 0.5,
  },
  {
    id: 'hazard_yellow',
    name: 'Ostrzegawczy żółty',
    description: 'Lakier budowlany widoczny w najciemniejszej alei.',
    rarity: 'rare',
    handleColor: '#171717',
    bladeColor: '#ca8a04',
    metalness: 0.42,
    roughness: 0.34,
    clearcoat: 0.65,
  },
  {
    id: 'neon_cyan',
    name: 'Neonowy cyjan',
    description: 'Połyskująca klinga z elektryczną błękitną poświatą.',
    rarity: 'epic',
    handleColor: '#0e1720',
    bladeColor: '#22d3ee',
    metalness: 0.92,
    roughness: 0.16,
    clearcoat: 1.0,
    emissive: '#0891b2',
    emissiveIntensity: 0.42,
  },
  {
    id: 'emerald_jade',
    name: 'Szmaragdowy hart',
    description: 'Ciężka ciemnozielona stal z królewskim lakierem.',
    rarity: 'epic',
    handleColor: '#0d1914',
    bladeColor: '#10b981',
    metalness: 0.9,
    roughness: 0.18,
    clearcoat: 0.9,
    emissive: '#065f46',
    emissiveIntensity: 0.35,
  },
  {
    id: 'magma_core',
    name: 'Rdzeń magmy',
    description: 'Rozżarzony węgiel i ogniste żyłki na ostrzu.',
    rarity: 'legendary',
    handleColor: '#1c0f0c',
    bladeColor: '#ea580c',
    metalness: 0.88,
    roughness: 0.2,
    clearcoat: 0.8,
    emissive: '#9a3412',
    emissiveIntensity: 0.52,
  },
  {
    id: 'royal_diamond',
    name: 'Królewski diament',
    description: 'Krystalicznie czysta stal o oślepiającym blasku.',
    rarity: 'legendary',
    handleColor: '#181c28',
    bladeColor: '#e0f2fe',
    metalness: 0.98,
    roughness: 0.08,
    clearcoat: 1.0,
    emissive: '#7dd3fc',
    emissiveIntensity: 0.45,
  },
];

export const HEADWEAR_LABELS: Record<SkinDef['headwear'], string> = {
  beanie: 'Czapka zimowa',
  cap: 'Z daszkiem',
  none: 'Bez czapki',
};

export function getSkinById(id: string): SkinDef {
  return SKINS.find((s) => s.id === id) || SKINS[0];
}

export function getWeaponSkinById(id: string): WeaponSkinDef {
  return WEAPON_SKINS.find((s) => s.id === id) || WEAPON_SKINS[0];
}

export function getCrateById(id: CrateId): CrateDef {
  return CRATE_TYPES.find((c) => c.id === id) || CRATE_TYPES[0];
}

export type CrateDrop =
  | { kind: 'character'; item: SkinDef }
  | { kind: 'weapon'; item: WeaponSkinDef };

function pickRarity(weights: Record<SkinRarity, number>): SkinRarity {
  const order: SkinRarity[] = ['common', 'rare', 'epic', 'legendary'];
  const total = order.reduce((acc, r) => acc + weights[r], 0);
  let roll = Math.random() * total;
  for (const r of order) {
    roll -= weights[r];
    if (roll <= 0) return r;
  }
  return 'rare';
}

export function rollCrate(crateId: CrateId): CrateDrop {
  const crate = getCrateById(crateId);
  const rarity = pickRarity(crate.weights);
  const kind: 'character' | 'weapon' =
    crate.pool === 'both'
      ? Math.random() < 0.5
        ? 'character'
        : 'weapon'
      : crate.pool;

  if (kind === 'character') {
    const candidates = SKINS.filter((s) => s.rarity === rarity);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] || SKINS[0];
    return { kind: 'character', item: chosen };
  }
  const candidates = WEAPON_SKINS.filter((s) => s.rarity === rarity);
  const chosen = candidates[Math.floor(Math.random() * candidates.length)] || WEAPON_SKINS[0];
  return { kind: 'weapon', item: chosen };
}

export interface PlayerInventory {
  coins: number;
  unlockedSkinIds: string[];
  equippedSkinId: string;
  unlockedWeaponSkinIds: string[];
  equippedWeaponSkinId: string;
}

export function loadInventory(): PlayerInventory {
  try {
    const raw = localStorage.getItem(INVENTORY_KEY);
    if (!raw) {
      return {
        coins: 0,
        unlockedSkinIds: [DEFAULT_SKIN_ID],
        equippedSkinId: DEFAULT_SKIN_ID,
        unlockedWeaponSkinIds: [DEFAULT_WEAPON_SKIN_ID],
        equippedWeaponSkinId: DEFAULT_WEAPON_SKIN_ID,
      };
    }
    const p = JSON.parse(raw) as Partial<PlayerInventory>;
    const coins = typeof p.coins === 'number' && Number.isFinite(p.coins) ? Math.max(0, Math.floor(p.coins)) : 0;

    const validCharIds = new Set(SKINS.map((s) => s.id));
    const rawChars = Array.isArray(p.unlockedSkinIds) ? p.unlockedSkinIds : [];
    const unlockedSkinIds = Array.from(
      new Set([DEFAULT_SKIN_ID, ...rawChars.filter((id): id is string => typeof id === 'string' && validCharIds.has(id))])
    );
    const equippedSkinId =
      typeof p.equippedSkinId === 'string' && unlockedSkinIds.includes(p.equippedSkinId)
        ? p.equippedSkinId
        : DEFAULT_SKIN_ID;

    const validWepIds = new Set(WEAPON_SKINS.map((s) => s.id));
    const rawWeps = Array.isArray(p.unlockedWeaponSkinIds) ? p.unlockedWeaponSkinIds : [];
    const unlockedWeaponSkinIds = Array.from(
      new Set([
        DEFAULT_WEAPON_SKIN_ID,
        ...rawWeps.filter((id): id is string => typeof id === 'string' && validWepIds.has(id)),
      ])
    );
    const equippedWeaponSkinId =
      typeof p.equippedWeaponSkinId === 'string' && unlockedWeaponSkinIds.includes(p.equippedWeaponSkinId)
        ? p.equippedWeaponSkinId
        : DEFAULT_WEAPON_SKIN_ID;

    return {
      coins,
      unlockedSkinIds,
      equippedSkinId,
      unlockedWeaponSkinIds,
      equippedWeaponSkinId,
    };
  } catch {
    return {
      coins: 0,
      unlockedSkinIds: [DEFAULT_SKIN_ID],
      equippedSkinId: DEFAULT_SKIN_ID,
      unlockedWeaponSkinIds: [DEFAULT_WEAPON_SKIN_ID],
      equippedWeaponSkinId: DEFAULT_WEAPON_SKIN_ID,
    };
  }
}

export function saveInventory(inv: PlayerInventory): void {
  try {
    localStorage.setItem(INVENTORY_KEY, JSON.stringify(inv));
  } catch {
    // ignore storage errors
  }
}
