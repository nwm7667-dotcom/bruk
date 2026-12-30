import { CameraMode, Difficulty, WeaponKind } from './game/brawlerTypes';
import { MoveId } from './game/combatMoves';
import { CrateId, SkinDef, SkinRarity } from './game/skins';
import { DistrictId } from './game/worldConfig';

export type Language = 'pl' | 'en' | 'de' | 'ru';

export interface LanguageOption {
  id: Language;
  label: string;
  shortLabel: string;
  locale: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { id: 'pl', label: 'Polski', shortLabel: 'PL', locale: 'pl-PL' },
  { id: 'en', label: 'English', shortLabel: 'EN', locale: 'en-US' },
  { id: 'de', label: 'Deutsch', shortLabel: 'DE', locale: 'de-DE' },
  { id: 'ru', label: 'Русский', shortLabel: 'RU', locale: 'ru-RU' },
];

const LANGUAGE_KEY = 'bruk_3d_language_v1';

export function loadLanguage(): Language {
  try {
    const saved = localStorage.getItem(LANGUAGE_KEY);
    if (saved === 'pl' || saved === 'en' || saved === 'de' || saved === 'ru') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'pl';
}

export function saveLanguage(lang: Language): void {
  try {
    localStorage.setItem(LANGUAGE_KEY, lang);
  } catch {
    // ignore storage errors
  }
}

export function getLocale(lang: Language): string {
  return LANGUAGE_OPTIONS.find((l) => l.id === lang)?.locale ?? 'pl-PL';
}

export function formatDecimal(value: number, lang: Language): string {
  const s = value.toFixed(1);
  return lang === 'en' ? s : s.replace('.', ',');
}

export interface TranslationPack {
  meta: {
    title: string;
    description: string;
  };
  common: {
    language: string;
    sound: string;
    muted: string;
    muteSound: string;
    unmuteSound: string;
    pause: string;
    resume: string;
    restart: string;
    menu: string;
    mainMenu: string;
    start: string;
    playAgain: string;
    close: string;
    skinsAndCrates: string;
  };
  title: {
    brandTag: string;
    tagline: string;
    difficultyAria: string;
    cameraView: string;
    bestScore: (score: string) => string;
    bestZone: (zone: number) => string;
    maxCombo: (combo: number) => string;
    keyMove: string;
    keyLightCombo: string;
    keyHeavyStrike: string;
    keyPickupWeapon: string;
    keyDodge: string;
    keySprint: string;
    keyCamera: string;
    keyRotate360: string;
    keyResetCamera: string;
    keySpaceShift: string;
    keyMouseArrows: string;
    keyLightBinding: string;
    keyHeavyBinding: string;
    startChapter: string;
  };
  cameraModes: Record<CameraMode, { label: string; shortLabel: string }>;
  difficulties: Record<Difficulty, { label: string; description: string }>;
  hud: {
    health: string;
    critical: string;
    alwaysReady: string;
    zone: (n: number) => string;
    zoneGateLabel: (n: number) => string;
    score: string;
    ko: string;
    coins: string;
    combo: string;
    cameraKeyTitle: (label: string, key: string) => string;
    cameraSettings: string;
    cameraSettingsTitle: string;
    cameraSensitivity: string;
    invertY: string;
    resetCameraKey: string;
    cameraHint: string;
    pickup: (weapon: string) => string;
    gateOpen: string;
    next: string;
    riposteReady: string;
    guardActive: string;
    perfectParry: string;
    perfectDodge: string;
    block: string;
    sprint: string;
    dodgeLabel: string;
    keyLightShort: string;
    keyHeavyShort: string;
    bossLabel: string;
    bossBanner: (name: string) => string;
    zoneBanner: (zone: number, districtName: string) => string;
    victory50Banner: string;
    victory100Banner: string;
    zoneOfTotal: (n: number, total: number) => string;
  };
  pause: {
    title: string;
    subtitle: string;
    resetCamera: string;
    combosTitle: string;
    comboSweep: string;
    comboUppercut: string;
    comboBreaker: string;
    comboBlockParry: string;
    comboDodgeCounter: string;
    comboLegend: string;
  };
  gameOver: {
    title: string;
    newBestScore: string;
    newBestZone: string;
    finalScore: string;
    zoneReached: string;
    knockedOut: string;
    coinsEarned: string;
    skinsAndCratesCoins: (coins: number) => string;
  };
  touch: {
    moveAria: string;
    pickupAria: string;
    guardAria: string;
    dodgeAria: string;
    heavyAria: string;
    lightAria: string;
  };
  skinsModal: {
    title: string;
    chooseCrate: (count: number) => string;
    priceRange: string;
    odds: string;
    rarityShort: Record<SkinRarity, string>;
    spinning: string;
    openCrate: (cost: number) => string;
    missingCoins: (missing: number) => string;
    weaponPrefix: string;
    characterSkinPrefix: string;
    weaponSkinPrefix: string;
    duplicateRefund: (refund: number) => string;
    newBadge: string;
    equipNow: string;
    charactersTab: (unlocked: number, total: number) => string;
    weaponsTab: (unlocked: number, total: number) => string;
    appliesToWeapons: string;
    equipped: string;
    equip: string;
    locked: string;
  };
  rarities: Record<SkinRarity, string>;
  headwear: Record<SkinDef['headwear'], string>;
  weapons: Record<WeaponKind, string>;
  districts: Record<DistrictId, { name: string; subtitle: string }>;
  moves: Record<MoveId, string>;
  bossNames: string[];
  crates: Record<CrateId, { name: string; shortTag: string; description: string }>;
  characterSkins: Record<string, { name: string; description: string }>;
  weaponSkins: Record<string, { name: string; description: string }>;
}

export const TRANSLATIONS: Record<Language, TranslationPack> = {
  pl: {
    meta: {
      title: 'Bruk 3D — Bijatyka Uliczna',
      description: 'Trójwymiarowa bijatyka uliczna z bronią białą, kombosami, falami przeciwników i bossami.',
    },
    common: {
      language: 'Język',
      sound: 'Dźwięk',
      muted: 'Wyciszono',
      muteSound: 'Wycisz dźwięk',
      unmuteSound: 'Włącz dźwięk',
      pause: 'Pauza',
      resume: 'Wznów',
      restart: 'Od nowa',
      menu: 'Menu',
      mainMenu: 'Menu główne',
      start: 'Start',
      playAgain: 'Zagraj ponownie',
      close: 'Zamknij',
      skinsAndCrates: 'Skiny i skrzynki',
    },
    title: {
      brandTag: 'Bijatyka uliczna',
      tagline: 'Deszcz, ciemny bruk i bezwzględne gangi. Łap za kij, rurę, łom, nóż albo młot i przetrwaj kolejną noc.',
      difficultyAria: 'Poziom trudności',
      cameraView: 'Widok kamery',
      bestScore: (score) => `Rekord: ${score} pkt`,
      bestZone: (zone) => `Najlepsza strefa: ${zone}`,
      maxCombo: (combo) => `Maks. kombo: ${combo}×`,
      keyMove: 'Ruch',
      keyLightCombo: 'Szybkie kombo',
      keyHeavyStrike: 'Ciężki cios',
      keyPickupWeapon: 'Podnieś broń',
      keyDodge: 'Unik',
      keySprint: 'Sprint',
      keyCamera: 'Kamera',
      keyRotate360: 'Obrót 360°',
      keyResetCamera: 'Reset kamery',
      keySpaceShift: 'Spacja / Shift',
      keyMouseArrows: 'Mysz / Strzałki / Q',
      keyLightBinding: 'J / LPM',
      keyHeavyBinding: 'K / PPM',
      startChapter: 'Poziom startowy (100 poziomów)',
    },
    cameraModes: {
      '3p': { label: '3. osoba', shortLabel: '3. os.' },
      '2p': { label: '2. osoba', shortLabel: '2. os.' },
      '1p': { label: '1. osoba', shortLabel: '1. os.' },
    },
    difficulties: {
      easy: { label: 'Spokojna ulica', description: 'Mniej obrażeń i spokojniejsze tempo' },
      normal: { label: 'Twardy bruk', description: 'Realistyczna, twarda walka wręcz' },
      hard: { label: 'Bez litości', description: 'Szybsze ataki i wytrzymalsi wrogowie' },
    },
    hud: {
      health: 'Zdrowie',
      critical: 'Krytyczne',
      alwaysReady: 'Zawsze gotowe',
      zone: (n) => `Strefa ${n}`,
      zoneGateLabel: (n) => `STREFA ${n}`,
      score: 'Wynik',
      ko: 'KO',
      coins: 'Monety',
      combo: 'Kombo',
      cameraKeyTitle: (label, key) => `${label} (klawisz ${key} lub V)`,
      cameraSettings: 'Ustawienia kamery',
      cameraSettingsTitle: 'Ustawienia kamery i czułości',
      cameraSensitivity: 'Czułość kamery',
      invertY: 'Odwróć oś Y',
      resetCameraKey: 'Resetuj kamerę (R)',
      cameraHint: 'Przeciągnij myszą lub strzałkami / Q, by obrócić 360°. Kółko myszy przybliża, L blokuje kursor.',
      pickup: (weapon) => `Podnieś: ${weapon}`,
      gateOpen: 'Brama otwarta',
      next: 'Dalej',
      riposteReady: 'Kontra gotowa! Uderz teraz (L / C)',
      guardActive: 'Blok aktywny',
      perfectParry: 'Idealne parowanie!',
      perfectDodge: 'Idealny unik!',
      block: 'Blok',
      sprint: 'Sprint',
      dodgeLabel: 'Uniki',
      keyLightShort: 'L',
      keyHeavyShort: 'C',
      bossLabel: 'Boss',
      bossBanner: (name) => `Boss: ${name}`,
      zoneBanner: (zone, districtName) => `Poziom ${zone} · ${districtName}`,
      victory50Banner: 'Poziom 50 ukończony! +500 monet',
      victory100Banner: 'Legenda Bruku! Poziom 100 ukończony! +1000 monet',
      zoneOfTotal: (n, total) => (n <= total ? `Poziom ${n}/${total}` : `Poziom ${n}`),
    },
    pause: {
      title: 'Pauza',
      subtitle: 'Walka wstrzymana.',
      resetCamera: 'Reset kamery',
      combosTitle: 'Kombinacje i obrona',
      comboSweep: 'Zamiatacz',
      comboUppercut: 'Podbródkowy',
      comboBreaker: 'Łamacz kości',
      comboBlockParry: 'Blok / Parowanie',
      comboDodgeCounter: 'Spacja + Atak',
      comboLegend: 'Kontra z uniku (L = J/LPM, C = K/PPM)',
    },
    gameOver: {
      title: 'Nokaut',
      newBestScore: 'Nowy rekord punktowy',
      newBestZone: 'Nowa najlepsza strefa',
      finalScore: 'Wynik końcowy',
      zoneReached: 'Osiągnięta strefa',
      knockedOut: 'Znokautowani',
      coinsEarned: 'Zdobyte monety',
      skinsAndCratesCoins: (coins) => `Skiny i skrzynki (${coins} monet)`,
    },
    touch: {
      moveAria: 'Sterowanie postacią',
      pickupAria: 'Podnieś broń',
      guardAria: 'Blok i parowanie',
      dodgeAria: 'Unik',
      heavyAria: 'Ciężki cios',
      lightAria: 'Szybki atak',
    },
    skinsModal: {
      title: 'Skrzynie i Skiny',
      chooseCrate: (count) => `Wybierz skrzynkę (${count})`,
      priceRange: 'Od taniej (50) po Mityczny Zrzut (900)',
      odds: 'Szanse',
      rarityShort: { common: 'Zw.', rare: 'Rz.', epic: 'Ep.', legendary: 'Leg.' },
      spinning: 'Losowanie...',
      openCrate: (cost) => `Otwórz · ${cost} monet`,
      missingCoins: (missing) => `Brakuje Ci jeszcze ${missing} monet. Nokautuj przeciwników (+20 do +120 monet za bossa).`,
      weaponPrefix: 'Broń',
      characterSkinPrefix: 'Skin postaci',
      weaponSkinPrefix: 'Skin broni',
      duplicateRefund: (refund) => `Duplikat (+${refund} monet)`,
      newBadge: 'Nowy!',
      equipNow: 'Załóż teraz',
      charactersTab: (u, t) => `Postacie (${u}/${t})`,
      weaponsTab: (u, t) => `Broń biała (${u}/${t})`,
      appliesToWeapons: 'Działa na kij, rurę, łom, nóż i młot.',
      equipped: 'Założony',
      equip: 'Załóż',
      locked: 'Zablokowany',
    },
    rarities: {
      common: 'Zwykły',
      rare: 'Rzadki',
      epic: 'Epicki',
      legendary: 'Legendarny',
    },
    headwear: {
      beanie: 'Czapka zimowa',
      cap: 'Z daszkiem',
      none: 'Bez czapki',
    },
    weapons: {
      fists: 'Gołe pięści',
      bat: 'Kij bejsbolowy',
      pipe: 'Rura stalowa',
      crowbar: 'Łom',
      knife: 'Nóż roboczy',
      hammer: 'Młot kowalski',
    },
    districts: {
      east_alley: { name: 'Aleja Wschodnia', subtitle: 'Stare kamienice' },
      old_market: { name: 'Stare Targowisko', subtitle: 'Opuszczone stragany' },
      under_bridge: { name: 'Pod Mostem', subtitle: 'Wiadukt stalowy' },
      port_district: { name: 'Dzielnica Portowa', subtitle: 'Magazyny i kontenery' },
      brick_courtyard: { name: 'Ceglane Podwórze', subtitle: 'Zakłady fabryczne' },
      night_boulevard: { name: 'Nocny Bulwar', subtitle: 'Główna arteria' },
      train_depot: { name: 'Zajezdnia Kolejowa', subtitle: 'Tory i bocznice' },
      concrete_slums: { name: 'Betonowe Blokowisko', subtitle: 'Szare podwórka' },
      neon_bazaar: { name: 'Nocny Bazar', subtitle: 'Ciemne arkady' },
      syndicate_plaza: { name: 'Plac Syndykatu', subtitle: 'Siedziba bossów' },
      subway_entrance: { name: 'Wejście do Metra', subtitle: 'Podziemny węzeł' },
      rooftop_garage: { name: 'Garaż Piętrowy', subtitle: 'Betonowe rampy' },
      abandoned_mall: { name: 'Opuszczona Galeria', subtitle: 'Rozbite witryny' },
      crimson_tower: { name: 'Czerwona Wieża', subtitle: 'Twierdza finałowa' },
    },
    moves: {
      jab_left: 'Lewy prosty',
      cross_right: 'Prawy sierp',
      hook_left: 'Lewy hak',
      finisher_combo: 'Uliczna seria',
      heavy_strike: 'Ciężki cios',
      double_crush: 'Podwójne rozbicie',
      sweep_heavy: 'Zamiatacz',
      uppercut_launch: 'Podbródkowy',
      brutal_slam: 'Łamacz kości',
      dodge_counter: 'Kontra z uniku',
      parry_riposte: 'Kontra po parowaniu',
    },
    bossNames: [
      'Żelazny',
      'Młot z Portu',
      'Rzeźnik z Alei',
      'Kowal',
      'Komisarz Doku',
      'Sędzia Betonu',
      'Szef Zajezdni',
      'Król Neonu',
      'Pięść Syndykatu',
      'Władca Bruku',
    ],
    crates: {
      rust_pack: { name: 'Rdzawa Paczka', shortTag: 'Start', description: 'Najtańszy pakiet startowy — losowa postać lub broń.' },
      scrap_crate: { name: 'Złomowisko', shortTag: 'Tania', description: 'Budżetowa paczka — postać lub broń.' },
      street_skin: { name: 'Skrzynka Uliczna', shortTag: 'Postacie', description: 'Klasyczne kurtki i czapki z dzielnicy.' },
      weapon_crate: { name: 'Zbrojownia', shortTag: 'Broń', description: 'Malowania i stopy dla całej broni białej.' },
      urban_skin: { name: 'Garderoba Miasta', shortTag: 'Postacie', description: 'Miejski styl — większa szansa na rzadkie kurtki.' },
      night_mix: { name: 'Nocny Zrzut', shortTag: 'Mix', description: 'Po połowie ubrania i wykończenia broni.' },
      neon_crate: { name: 'Neonowy Zrzut', shortTag: 'Neon', description: 'Świecące wykończenia i stylowe płaszcze z bazaru.' },
      premium_skin: { name: 'Skrzynka Premium', shortTag: 'Postacie+', description: 'Wyższe szanse na rzadkie i epickie postacie.' },
      forge_weapon: { name: 'Kuźnia Stali', shortTag: 'Broń+', description: 'Tylko broń biała — bez zwykłych wykończeń.' },
      elite_mix: { name: 'Czarny Rynek', shortTag: 'Elita', description: 'Bez zwykłych! Tylko Rzadkie, Epickie i Legendy.' },
      blade_vault: { name: 'Skarbiec Ostrzy', shortTag: 'Broń Epik+', description: 'Wyłącznie epickie i legendarne malowania broni.' },
      vip_character: { name: 'Elita Ulicy', shortTag: 'Postać Epik+', description: 'Wyłącznie epickie i legendarne skiny postaci.' },
      boss_vault: { name: 'Sejf Bossa', shortTag: 'Epik+', description: 'Wyłącznie Epickie i Legendarne skiny.' },
      syndicate_gold: { name: 'Królewski Zrzut', shortTag: 'Legenda', description: 'Gwarantowany Legendarny skin postaci lub broni!' },
      mythic_drop: { name: 'Mityczny Zrzut', shortTag: 'Legenda+', description: 'Elitarny zrzut z gwarancją legendarnego łupu!' },
    },
    characterSkins: {
      night_drifter: { name: 'Nocny Włóczęga', description: 'Klasyczna kurtka z mokrej skóry i szara czapka.' },
      port_docker: { name: 'Doker z Portu', description: 'Gruba granatowa bosmanka i oliwkowa bluza.' },
      alley_runner: { name: 'Zaułek', description: 'Grafitowa kurtka robocza i rdzawy podkoszulek.' },
      concrete_grey: { name: 'Beton', description: 'Popielata wiatrówka i ciemny dżins miejski.' },
      rust_wolf: { name: 'Rdzawy Wilk', description: 'Ciemna skóra oxblood i czarna czapka z daszkiem.' },
      night_camo: { name: 'Moro Nocne', description: 'Taktyczna oliwkowa kurtka z piaskowym kapturem.' },
      silver_dawn: { name: 'Srebrny Świt', description: 'Stalowoszary bomber i jasnoszara bluza.' },
      crimson_street: { name: 'Karmazyn', description: 'Głęboka czerwona skóra — wizytówka nocnego bruku.' },
      bridge_shadow: { name: 'Cień Mostu', description: 'Matowy czarny płaszcz i krwawy akcent bluzy.' },
      old_boxer: { name: 'Stary Bokser', description: 'Przetarta brązowa kurtka lotnicza i ciężkie buty.' },
      king_of_cobble: { name: 'Król Bruku', description: 'Czarna skóra premium z matowym złotym akcentem.' },
      night_wraith: { name: 'Widmo Nocy', description: 'Chłodna lodowosrebrna kurtka przeciwdeszczowa i ciemny kaptur.' },
      harbor_watch: { name: 'Strażnik Portu', description: 'Stalowoniebieska parka przeciwdeszczowa i grafitowa czapka.' },
      iron_syndicate: { name: 'Syndykat', description: 'Długi ciemny płaszcz i głęboka czerwień elity miasta.' },
      night_medic: { name: 'Nocny Ratownik', description: 'Ciemnozielona kurtka z białymi pasami odblaskowymi.' },
      metro_guard: { name: 'Ochroniarz Metra', description: 'Granatowy mundur patrolowy i stalowy kołnierz.' },
      yellow_taxi: { name: 'Nocny Kierowca', description: 'Musztardowa kurtka z czarną szachownicą ulicy.' },
      toxic_punk: { name: 'Toksyczny Punk', description: 'Czarna skóra z limonkowym suwakiem i ćwiekami.' },
      arctic_coat: { name: 'Zimny Płaszcz', description: 'Jasnoszara parka zimowa i błękitny szalik.' },
      velvet_mafia: { name: 'Aksamitna Mafia', description: 'Śliwkowy płaszcz i czarny golf z wyższych sfer.' },
      copper_baron: { name: 'Miedziany Baron', description: 'Brązowa skóra z miedzianym obszyciem i ciemnym dżinsem.' },
      cyber_ghost: { name: 'Cyber Widmo', description: 'Ciemnografitowy kombinezon z cyjanowym paskiem.' },
      golden_boxer: { name: 'Złoty Bokser', description: 'Mistrzowska kurtka w kolorze polerowanego złota.' },
      blood_emperor: { name: 'Krwawy Cesarz', description: 'Szkarłatny płaszcz finałowej twierdzy ze złotem.' },
    },
    weaponSkins: {
      factory: { name: 'Fabryczna stal', description: 'Klasyczne surowce każdej broni.' },
      matte_black: { name: 'Matowy grafit', description: 'Ciemna oksydowana powłoka taktyczna.' },
      rust_iron: { name: 'Stara rdza', description: 'Surowe utlenione żelazo z portowych doków.' },
      olive_mil: { name: 'Oliwka polowa', description: 'Matowy militarny lakier odporny na deszcz.' },
      blued_steel: { name: 'Oksyda błękitna', description: 'Chłodna granatowa stal z ciemnym uchwytem.' },
      charred_oak: { name: 'Spalone drewno', description: 'Węglowy czarny chwyt i żarzone akcenty.' },
      aged_copper: { name: 'Patynowana miedź', description: 'Ciężka ruda miedź z połyskiem w świetle latarni.' },
      crimson_oxide: { name: 'Karmazynowy lakier', description: 'Ciemnoczerwone anodowane wykończenie premium.' },
      chrome_mirror: { name: 'Chrom uliczny', description: 'Lustrzany chrom odbijający mokrą ulicę.' },
      black_gold: { name: 'Czarne złoto', description: 'Szczotkowany mosiądz i hebanowa rękojeść.' },
      arctic_damascus: { name: 'Zimny damast', description: 'Lodowosrebrna stal z chłodną poświatą krawędzi.' },
      burnt_bronze: { name: 'Palony brąz', description: 'Przyciemniony mosiądz z ciepłym metalicznym połyskiem.' },
      obsidian_edge: { name: 'Obsydian', description: 'Głęboka czerń z fioletowym odbiciem nocnego nieba.' },
      blood_gold: { name: 'Krwawy mosiądz', description: 'Złocista stal i rękojeść w kolorze zakrzepłego karmazynu.' },
      ash_wood: { name: 'Popielaty jesion', description: 'Jasne surowe drewno i ciemna taśma na chwycie.' },
      navy_coat: { name: 'Granatowy lakier', description: 'Prosta przemysłowa farba stoczniowa.' },
      moss_iron: { name: 'Mszyste żelazo', description: 'Zawilgocony metal z zielonkawym nalotem.' },
      cobalt_alloy: { name: 'Stop kobaltowy', description: 'Chłodna hartowana stal z jasnym połyskiem.' },
      rose_steel: { name: 'Różowa stal', description: 'Anodowany stop o metalicznym odcieniu różu.' },
      hazard_yellow: { name: 'Ostrzegawczy żółty', description: 'Lakier budowlany widoczny w najciemniejszej alei.' },
      neon_cyan: { name: 'Neonowy cyjan', description: 'Połyskująca klinga z elektryczną błękitną poświatą.' },
      emerald_jade: { name: 'Szmaragdowy hart', description: 'Ciężka ciemnozielona stal z królewskim lakierem.' },
      magma_core: { name: 'Rdzeń magmy', description: 'Rozżarzony węgiel i ogniste żyłki na ostrzu.' },
      royal_diamond: { name: 'Królewski diament', description: 'Krystalicznie czysta stal o oślepiającym blasku.' },
    },
  },

  en: {
    meta: {
      title: 'Bruk 3D — Street Brawler',
      description: '3D street brawler with melee weapons, combo chains, enemy waves, and bosses.',
    },
    common: {
      language: 'Language',
      sound: 'Sound',
      muted: 'Muted',
      muteSound: 'Mute sound',
      unmuteSound: 'Unmute sound',
      pause: 'Pause',
      resume: 'Resume',
      restart: 'Restart',
      menu: 'Menu',
      mainMenu: 'Main menu',
      start: 'Start',
      playAgain: 'Play again',
      close: 'Close',
      skinsAndCrates: 'Skins & crates',
    },
    title: {
      brandTag: 'Street brawler',
      tagline: 'Rain, wet cobblestones, and ruthless gangs. Grab a bat, pipe, crowbar, knife, or hammer and survive another night.',
      difficultyAria: 'Difficulty level',
      cameraView: 'Camera view',
      bestScore: (score) => `Best: ${score} pts`,
      bestZone: (zone) => `Best zone: ${zone}`,
      maxCombo: (combo) => `Max combo: ${combo}×`,
      keyMove: 'Move',
      keyLightCombo: 'Light combo',
      keyHeavyStrike: 'Heavy strike',
      keyPickupWeapon: 'Pick up weapon',
      keyDodge: 'Dodge',
      keySprint: 'Sprint',
      keyCamera: 'Camera',
      keyRotate360: '360° orbit',
      keyResetCamera: 'Reset camera',
      keySpaceShift: 'Space / Shift',
      keyMouseArrows: 'Mouse / Arrows / Q',
      keyLightBinding: 'J / LMB',
      keyHeavyBinding: 'K / RMB',
      startChapter: 'Starting level (100 levels)',
    },
    cameraModes: {
      '3p': { label: '3rd person', shortLabel: '3rd' },
      '2p': { label: '2nd person', shortLabel: '2nd' },
      '1p': { label: '1st person', shortLabel: '1st' },
    },
    difficulties: {
      easy: { label: 'Quiet street', description: 'Lower damage and a calmer pace' },
      normal: { label: 'Hard cobble', description: 'Gritty, balanced close-quarters fighting' },
      hard: { label: 'No mercy', description: 'Faster attacks and tougher enemies' },
    },
    hud: {
      health: 'Health',
      critical: 'Critical',
      alwaysReady: 'Always ready',
      zone: (n) => `Zone ${n}`,
      zoneGateLabel: (n) => `ZONE ${n}`,
      score: 'Score',
      ko: 'KO',
      coins: 'Coins',
      combo: 'Combo',
      cameraKeyTitle: (label, key) => `${label} (key ${key} or V)`,
      cameraSettings: 'Camera settings',
      cameraSettingsTitle: 'Camera & sensitivity settings',
      cameraSensitivity: 'Camera sensitivity',
      invertY: 'Invert Y axis',
      resetCameraKey: 'Reset camera (R)',
      cameraHint: 'Drag mouse or use arrows / Q to orbit 360°. Mouse wheel zooms, L locks cursor.',
      pickup: (weapon) => `Pick up: ${weapon}`,
      gateOpen: 'Gate open',
      next: 'Forward',
      riposteReady: 'Counter ready! Strike now (L / H)',
      guardActive: 'Guard active',
      perfectParry: 'Perfect parry!',
      perfectDodge: 'Perfect dodge!',
      block: 'Block',
      sprint: 'Sprint',
      dodgeLabel: 'Dodges',
      keyLightShort: 'L',
      keyHeavyShort: 'H',
      bossLabel: 'Boss',
      bossBanner: (name) => `Boss: ${name}`,
      zoneBanner: (zone, districtName) => `Level ${zone} · ${districtName}`,
      victory50Banner: 'Level 50 cleared! +500 coins',
      victory100Banner: 'Cobble Legend! Level 100 cleared! +1000 coins',
      zoneOfTotal: (n, total) => (n <= total ? `Level ${n}/${total}` : `Level ${n}`),
    },
    pause: {
      title: 'Paused',
      subtitle: 'Fight suspended.',
      resetCamera: 'Reset camera',
      combosTitle: 'Combos & defense',
      comboSweep: 'Sweeper',
      comboUppercut: 'Uppercut',
      comboBreaker: 'Bone breaker',
      comboBlockParry: 'Block / Parry',
      comboDodgeCounter: 'Space + Attack',
      comboLegend: 'Dodge counter (L = J/LMB, H = K/RMB)',
    },
    gameOver: {
      title: 'Knocked Out',
      newBestScore: 'New high score',
      newBestZone: 'New best zone',
      finalScore: 'Final score',
      zoneReached: 'Zone reached',
      knockedOut: 'KOs',
      coinsEarned: 'Coins earned',
      skinsAndCratesCoins: (coins) => `Skins & crates (${coins} coins)`,
    },
    touch: {
      moveAria: 'Character movement',
      pickupAria: 'Pick up weapon',
      guardAria: 'Block and parry',
      dodgeAria: 'Dodge',
      heavyAria: 'Heavy strike',
      lightAria: 'Light attack',
    },
    skinsModal: {
      title: 'Crates & Skins',
      chooseCrate: (count) => `Choose a crate (${count})`,
      priceRange: 'From starter (50) to Mythic Drop (900)',
      odds: 'Odds',
      rarityShort: { common: 'Cmn.', rare: 'Rare', epic: 'Epic', legendary: 'Leg.' },
      spinning: 'Spinning...',
      openCrate: (cost) => `Open · ${cost} coins`,
      missingCoins: (missing) => `You need ${missing} more coins. Knock out enemies (+20 to +120 per boss).`,
      weaponPrefix: 'Weapon',
      characterSkinPrefix: 'Character skin',
      weaponSkinPrefix: 'Weapon skin',
      duplicateRefund: (refund) => `Duplicate (+${refund} coins)`,
      newBadge: 'New!',
      equipNow: 'Equip now',
      charactersTab: (u, t) => `Characters (${u}/${t})`,
      weaponsTab: (u, t) => `Weapons (${u}/${t})`,
      appliesToWeapons: 'Applies to bat, pipe, crowbar, knife, and hammer.',
      equipped: 'Equipped',
      equip: 'Equip',
      locked: 'Locked',
    },
    rarities: {
      common: 'Common',
      rare: 'Rare',
      epic: 'Epic',
      legendary: 'Legendary',
    },
    headwear: {
      beanie: 'Beanie',
      cap: 'Cap',
      none: 'No hat',
    },
    weapons: {
      fists: 'Bare fists',
      bat: 'Baseball bat',
      pipe: 'Steel pipe',
      crowbar: 'Crowbar',
      knife: 'Utility knife',
      hammer: 'Sledgehammer',
    },
    districts: {
      east_alley: { name: 'East Alley', subtitle: 'Old tenements' },
      old_market: { name: 'Old Market', subtitle: 'Abandoned stalls' },
      under_bridge: { name: 'Under the Bridge', subtitle: 'Steel viaduct' },
      port_district: { name: 'Port District', subtitle: 'Docks & containers' },
      brick_courtyard: { name: 'Brick Courtyard', subtitle: 'Factory yards' },
      night_boulevard: { name: 'Night Boulevard', subtitle: 'Main avenue' },
      train_depot: { name: 'Train Depot', subtitle: 'Tracks & sidings' },
      concrete_slums: { name: 'Concrete Projects', subtitle: 'Grey courtyards' },
      neon_bazaar: { name: 'Night Bazaar', subtitle: 'Dark arcades' },
      syndicate_plaza: { name: 'Syndicate Plaza', subtitle: 'Boss stronghold' },
      subway_entrance: { name: 'Subway Entrance', subtitle: 'Underground hub' },
      rooftop_garage: { name: 'Multi-Story Garage', subtitle: 'Concrete ramps' },
      abandoned_mall: { name: 'Abandoned Mall', subtitle: 'Shattered glass' },
      crimson_tower: { name: 'Crimson Tower', subtitle: 'Final fortress' },
    },
    moves: {
      jab_left: 'Left jab',
      cross_right: 'Right hook',
      hook_left: 'Left hook',
      finisher_combo: 'Street flurry',
      heavy_strike: 'Heavy strike',
      double_crush: 'Double crush',
      sweep_heavy: 'Sweeper',
      uppercut_launch: 'Uppercut',
      brutal_slam: 'Bone breaker',
      dodge_counter: 'Dodge counter',
      parry_riposte: 'Parry riposte',
    },
    bossNames: [
      'Ironclad',
      'Port Hammer',
      'Alley Butcher',
      'Blacksmith',
      'Dock Warden',
      'Concrete Judge',
      'Depot Chief',
      'Neon King',
      'Syndicate Fist',
      'Cobble Sovereign',
    ],
    crates: {
      rust_pack: { name: 'Rust Pack', shortTag: 'Start', description: 'Cheapest starter pack — random fighter or weapon.' },
      scrap_crate: { name: 'Scrapyard', shortTag: 'Budget', description: 'Budget crate — character or weapon.' },
      street_skin: { name: 'Street Crate', shortTag: 'Skins', description: 'Classic neighborhood jackets and hats.' },
      weapon_crate: { name: 'Armory', shortTag: 'Weapons', description: 'Finishes and alloys for all melee weapons.' },
      urban_skin: { name: 'City Wardrobe', shortTag: 'Skins', description: 'Urban look — higher odds for rare jackets.' },
      night_mix: { name: 'Night Drop', shortTag: 'Mix', description: 'Equal split of outfits and weapon finishes.' },
      neon_crate: { name: 'Neon Drop', shortTag: 'Neon', description: 'Glowing finishes and stylish bazaar coats.' },
      premium_skin: { name: 'Premium Crate', shortTag: 'Skins+', description: 'Higher odds for rare and epic characters.' },
      forge_weapon: { name: 'Steel Forge', shortTag: 'Weapons+', description: 'Melee weapons only — no common finishes.' },
      elite_mix: { name: 'Black Market', shortTag: 'Elite', description: 'No commons! Only Rare, Epic, and Legendary.' },
      blade_vault: { name: 'Blade Vault', shortTag: 'Weapon Epic+', description: 'Exclusively Epic and Legendary weapon finishes.' },
      vip_character: { name: 'Street Elite', shortTag: 'Skin Epic+', description: 'Exclusively Epic and Legendary character skins.' },
      boss_vault: { name: 'Boss Vault', shortTag: 'Epic+', description: 'Exclusively Epic and Legendary skins.' },
      syndicate_gold: { name: 'Royal Drop', shortTag: 'Legend', description: 'Guaranteed Legendary character or weapon skin!' },
      mythic_drop: { name: 'Mythic Drop', shortTag: 'Legend+', description: 'Elite drop with guaranteed legendary loot!' },
    },
    characterSkins: {
      night_drifter: { name: 'Night Drifter', description: 'Classic wet leather jacket and grey beanie.' },
      port_docker: { name: 'Port Docker', description: 'Heavy navy peacoat and olive hoodie.' },
      alley_runner: { name: 'Alley Runner', description: 'Graphite work jacket and rust undershirt.' },
      concrete_grey: { name: 'Concrete', description: 'Ash windbreaker and dark urban denim.' },
      rust_wolf: { name: 'Rust Wolf', description: 'Dark oxblood leather and black cap.' },
      night_camo: { name: 'Night Camo', description: 'Tactical olive jacket with sand hood.' },
      silver_dawn: { name: 'Silver Dawn', description: 'Steel-grey bomber and light grey hoodie.' },
      crimson_street: { name: 'Crimson', description: 'Deep red leather — signature of the night street.' },
      bridge_shadow: { name: 'Bridge Shadow', description: 'Matte black coat with blood-red accent.' },
      old_boxer: { name: 'Old Boxer', description: 'Worn brown flight jacket and heavy boots.' },
      king_of_cobble: { name: 'King of Cobble', description: 'Premium black leather with matte gold trim.' },
      night_wraith: { name: 'Night Wraith', description: 'Icy silver rain jacket and dark hood.' },
      harbor_watch: { name: 'Harbor Watch', description: 'Steel-blue rain parka and graphite beanie.' },
      iron_syndicate: { name: 'Syndicate', description: 'Long dark coat and deep crimson of the city elite.' },
      night_medic: { name: 'Night Medic', description: 'Dark green jacket with crisp reflective stripes.' },
      metro_guard: { name: 'Metro Guard', description: 'Navy patrol uniform with steel collar.' },
      yellow_taxi: { name: 'Night Driver', description: 'Mustard jacket with black street checker trim.' },
      toxic_punk: { name: 'Toxic Punk', description: 'Black leather with lime zipper and studs.' },
      arctic_coat: { name: 'Cold Parka', description: 'Light grey winter parka with cobalt scarf.' },
      velvet_mafia: { name: 'Velvet Mafia', description: 'Plum trench coat over black turtleneck.' },
      copper_baron: { name: 'Copper Baron', description: 'Brown leather with copper trim and dark denim.' },
      cyber_ghost: { name: 'Cyber Ghost', description: 'Dark graphite suit with glowing cyan stripe.' },
      golden_boxer: { name: 'Golden Boxer', description: 'Champion jacket in polished gold and obsidian.' },
      blood_emperor: { name: 'Blood Emperor', description: 'Scarlet fortress coat trimmed in gold.' },
    },
    weaponSkins: {
      factory: { name: 'Factory Steel', description: 'Classic raw materials for every weapon.' },
      matte_black: { name: 'Matte Graphite', description: 'Dark oxidized tactical coating.' },
      rust_iron: { name: 'Old Rust', description: 'Raw weathered iron from the harbor docks.' },
      olive_mil: { name: 'Field Olive', description: 'Matte military finish resistant to rain.' },
      blued_steel: { name: 'Blued Steel', description: 'Cool navy steel with a dark grip.' },
      charred_oak: { name: 'Charred Oak', description: 'Charcoal black handle with scorched accents.' },
      aged_copper: { name: 'Aged Copper', description: 'Heavy red copper glowing under streetlights.' },
      crimson_oxide: { name: 'Crimson Oxide', description: 'Deep red anodized premium finish.' },
      chrome_mirror: { name: 'Street Chrome', description: 'Mirror chrome reflecting the wet avenue.' },
      black_gold: { name: 'Black Gold', description: 'Brushed brass with an ebony handle.' },
      arctic_damascus: { name: 'Cold Damascus', description: 'Ice-silver steel with a cool glowing edge.' },
      burnt_bronze: { name: 'Burnt Bronze', description: 'Darkened brass with a warm metallic sheen.' },
      obsidian_edge: { name: 'Obsidian', description: 'Deep black with a violet night-sky gleam.' },
      blood_gold: { name: 'Blood Brass', description: 'Golden steel with a dark crimson handle.' },
      ash_wood: { name: 'Ash Wood', description: 'Pale raw wood wrapped in dark grip tape.' },
      navy_coat: { name: 'Navy Coat', description: 'Industrial shipyard paint finish.' },
      moss_iron: { name: 'Moss Iron', description: 'Damp iron worn by green patina.' },
      cobalt_alloy: { name: 'Cobalt Alloy', description: 'Cool tempered steel with bright sheen.' },
      rose_steel: { name: 'Rose Steel', description: 'Anodized alloy with metallic rose tint.' },
      hazard_yellow: { name: 'Hazard Yellow', description: 'Construction finish visible in any dark alley.' },
      neon_cyan: { name: 'Neon Cyan', description: 'Polished blade with an electric cyan glow.' },
      emerald_jade: { name: 'Emerald Jade', description: 'Heavy green steel under royal clearcoat.' },
      magma_core: { name: 'Magma Core', description: 'Glowing ember veins seared across the blade.' },
      royal_diamond: { name: 'Royal Diamond', description: 'Crystal-bright steel with dazzling gleam.' },
    },
  },

  de: {
    meta: {
      title: 'Bruk 3D — Straßenkampf',
      description: '3D-Straßenbrawler mit Nahkampfwaffen, Kombos, Gegnerwellen und Bossen.',
    },
    common: {
      language: 'Sprache',
      sound: 'Ton',
      muted: 'Stumm',
      muteSound: 'Ton aus',
      unmuteSound: 'Ton an',
      pause: 'Pause',
      resume: 'Fortsetzen',
      restart: 'Neu starten',
      menu: 'Menü',
      mainMenu: 'Hauptmenü',
      start: 'Start',
      playAgain: 'Nochmal spielen',
      close: 'Schließen',
      skinsAndCrates: 'Skins & Kisten',
    },
    title: {
      brandTag: 'Straßenkampf',
      tagline: 'Regen, dunkles Pflaster und gnadenlose Gangs. Schnapp dir Schläger, Rohr, Brecheisen, Messer oder Hammer und überlebe die Nacht.',
      difficultyAria: 'Schwierigkeitsgrad',
      cameraView: 'Kameraansicht',
      bestScore: (score) => `Rekord: ${score} Pkt.`,
      bestZone: (zone) => `Beste Zone: ${zone}`,
      maxCombo: (combo) => `Max. Kombo: ${combo}×`,
      keyMove: 'Bewegen',
      keyLightCombo: 'Schnelle Kombo',
      keyHeavyStrike: 'Schwerer Schlag',
      keyPickupWeapon: 'Waffe aufheben',
      keyDodge: 'Ausweichen',
      keySprint: 'Sprint',
      keyCamera: 'Kamera',
      keyRotate360: '360°-Drehung',
      keyResetCamera: 'Kamera zurücksetzen',
      keySpaceShift: 'Leertaste / Shift',
      keyMouseArrows: 'Maus / Pfeile / Q',
      keyLightBinding: 'J / LMT',
      keyHeavyBinding: 'K / RMT',
      startChapter: 'Startlevel (100 Level)',
    },
    cameraModes: {
      '3p': { label: '3. Person', shortLabel: '3. P.' },
      '2p': { label: '2. Person', shortLabel: '2. P.' },
      '1p': { label: '1. Person', shortLabel: '1. P.' },
    },
    difficulties: {
      easy: { label: 'Ruhige Straße', description: 'Weniger Schaden und ruhigeres Tempo' },
      normal: { label: 'Hartes Pflaster', description: 'Realistischer, harter Nahkampf' },
      hard: { label: 'Keine Gnade', description: 'Schnellere Angriffe und zähere Gegner' },
    },
    hud: {
      health: 'Leben',
      critical: 'Kritisch',
      alwaysReady: 'Immer bereit',
      zone: (n) => `Zone ${n}`,
      zoneGateLabel: (n) => `ZONE ${n}`,
      score: 'Punkte',
      ko: 'KO',
      coins: 'Münzen',
      combo: 'Kombo',
      cameraKeyTitle: (label, key) => `${label} (Taste ${key} oder V)`,
      cameraSettings: 'Kameraeinstellungen',
      cameraSettingsTitle: 'Kamera- & Empfindlichkeitseinstellungen',
      cameraSensitivity: 'Empfindlichkeit',
      invertY: 'Y-Achse umkehren',
      resetCameraKey: 'Kamera zurücksetzen (R)',
      cameraHint: 'Mit Maus ziehen oder Pfeile / Q für 360°. Mausrad zoomt, L sperrt den Zeiger.',
      pickup: (weapon) => `Aufheben: ${weapon}`,
      gateOpen: 'Tor offen',
      next: 'Weiter',
      riposteReady: 'Konter bereit! Jetzt schlagen (L / S)',
      guardActive: 'Block aktiv',
      perfectParry: 'Perfekte Parade!',
      perfectDodge: 'Perfekt ausgewichen!',
      block: 'Block',
      sprint: 'Sprint',
      dodgeLabel: 'Ausweichen',
      keyLightShort: 'L',
      keyHeavyShort: 'S',
      bossLabel: 'Boss',
      bossBanner: (name) => `Boss: ${name}`,
      zoneBanner: (zone, districtName) => `Level ${zone} · ${districtName}`,
      victory50Banner: 'Level 50 geschafft! +500 Münzen',
      victory100Banner: 'Pflasterlegende! Level 100 geschafft! +1000 Münzen',
      zoneOfTotal: (n, total) => (n <= total ? `Level ${n}/${total}` : `Level ${n}`),
    },
    pause: {
      title: 'Pause',
      subtitle: 'Kampf pausiert.',
      resetCamera: 'Kamera zurück',
      combosTitle: 'Kombos & Abwehr',
      comboSweep: 'Feger',
      comboUppercut: 'Aufwärtshaken',
      comboBreaker: 'Knochenbrecher',
      comboBlockParry: 'Block / Parade',
      comboDodgeCounter: 'Leertaste + Angriff',
      comboLegend: 'Ausweichkonter (L = J/LMT, S = K/RMT)',
    },
    gameOver: {
      title: 'K.O.',
      newBestScore: 'Neuer Punkterekord',
      newBestZone: 'Neue beste Zone',
      finalScore: 'Endpunktzahl',
      zoneReached: 'Erreichte Zone',
      knockedOut: 'K.O.s',
      coinsEarned: 'Verdiente Münzen',
      skinsAndCratesCoins: (coins) => `Skins & Kisten (${coins} Münzen)`,
    },
    touch: {
      moveAria: 'Charaktersteuerung',
      pickupAria: 'Waffe aufheben',
      guardAria: 'Block und Parade',
      dodgeAria: 'Ausweichen',
      heavyAria: 'Schwerer Schlag',
      lightAria: 'Schneller Angriff',
    },
    skinsModal: {
      title: 'Kisten & Skins',
      chooseCrate: (count) => `Kiste wählen (${count})`,
      priceRange: 'Von günstig (50) bis Mythischer Abwurf (900)',
      odds: 'Chancen',
      rarityShort: { common: 'Gew.', rare: 'Selt.', epic: 'Ep.', legendary: 'Leg.' },
      spinning: 'Ziehung...',
      openCrate: (cost) => `Öffnen · ${cost} Münzen`,
      missingCoins: (missing) => `Dir fehlen noch ${missing} Münzen. Besiege Gegner (+20 bis +120 pro Boss).`,
      weaponPrefix: 'Waffe',
      characterSkinPrefix: 'Charakter-Skin',
      weaponSkinPrefix: 'Waffen-Skin',
      duplicateRefund: (refund) => `Duplikat (+${refund} Münzen)`,
      newBadge: 'Neu!',
      equipNow: 'Jetzt anlegen',
      charactersTab: (u, t) => `Charaktere (${u}/${t})`,
      weaponsTab: (u, t) => `Nahkampfwaffen (${u}/${t})`,
      appliesToWeapons: 'Gilt für Schläger, Rohr, Brecheisen, Messer und Hammer.',
      equipped: 'Angelegt',
      equip: 'Anlegen',
      locked: 'Gesperrt',
    },
    rarities: {
      common: 'Gewöhnlich',
      rare: 'Selten',
      epic: 'Episch',
      legendary: 'Legendär',
    },
    headwear: {
      beanie: 'Mütze',
      cap: 'Kappe',
      none: 'Ohne Mütze',
    },
    weapons: {
      fists: 'Bloße Fäuste',
      bat: 'Baseballschläger',
      pipe: 'Stahlrohr',
      crowbar: 'Brecheisen',
      knife: 'Arbeitsmesser',
      hammer: 'Vorschlaghammer',
    },
    districts: {
      east_alley: { name: 'Ostgasse', subtitle: 'Alte Mietshäuser' },
      old_market: { name: 'Alter Markt', subtitle: 'Verlassene Stände' },
      under_bridge: { name: 'Unter der Brücke', subtitle: 'Stahlviadukt' },
      port_district: { name: 'Hafenviertel', subtitle: 'Lager & Container' },
      brick_courtyard: { name: 'Ziegelhof', subtitle: 'Fabrikanlagen' },
      night_boulevard: { name: 'Nachtboulevard', subtitle: 'Hauptstraße' },
      train_depot: { name: 'Bahndepot', subtitle: 'Gleise & Rampen' },
      concrete_slums: { name: 'Betonviertel', subtitle: 'Graue Höfe' },
      neon_bazaar: { name: 'Nachtbasar', subtitle: 'Dunkle Arkaden' },
      syndicate_plaza: { name: 'Syndikatsplatz', subtitle: 'Boss-Zentrale' },
      subway_entrance: { name: 'U-Bahn-Eingang', subtitle: 'Untergrundknoten' },
      rooftop_garage: { name: 'Parkhaus', subtitle: 'Betonrampen' },
      abandoned_mall: { name: 'Verlassene Galerie', subtitle: 'Zerbrochene Fenster' },
      crimson_tower: { name: 'Roter Turm', subtitle: 'Endfestung' },
    },
    moves: {
      jab_left: 'Linker Jab',
      cross_right: 'Rechter Haken',
      hook_left: 'Linker Haken',
      finisher_combo: 'Straßenserie',
      heavy_strike: 'Schwerer Schlag',
      double_crush: 'Doppelbrecher',
      sweep_heavy: 'Feger',
      uppercut_launch: 'Aufwärtshaken',
      brutal_slam: 'Knochenbrecher',
      dodge_counter: 'Ausweichkonter',
      parry_riposte: 'Parade-Konter',
    },
    bossNames: [
      'Der Eiserne',
      'Hafenhammer',
      'Gassenschlächter',
      'Schmied',
      'Kaikommissar',
      'Betonrichter',
      'Depotchef',
      'Neonkönig',
      'Syndikatsfaust',
      'Pflasterfürst',
    ],
    crates: {
      rust_pack: { name: 'Rostpaket', shortTag: 'Start', description: 'Günstigstes Startpaket — Charakter oder Waffe.' },
      scrap_crate: { name: 'Schrottplatz', shortTag: 'Günstig', description: 'Budget-Kiste — Charakter oder Waffe.' },
      street_skin: { name: 'Straßenkiste', shortTag: 'Skins', description: 'Klassische Jacken und Mützen aus dem Viertel.' },
      weapon_crate: { name: 'Waffenkammer', shortTag: 'Waffen', description: 'Lackierungen und Legierungen für Nahkampfwaffen.' },
      urban_skin: { name: 'Stadtgarderobe', shortTag: 'Skins', description: 'Urbaner Stil — mehr Chance auf seltene Jacken.' },
      night_mix: { name: 'Nachtabwurf', shortTag: 'Mix', description: 'Halb Outfits, halb Waffen-Finishes.' },
      neon_crate: { name: 'Neon-Abwurf', shortTag: 'Neon', description: 'Leuchtende Finishes und edle Basarmäntel.' },
      premium_skin: { name: 'Premium-Kiste', shortTag: 'Skins+', description: 'Höhere Chance auf seltene und epische Charaktere.' },
      forge_weapon: { name: 'Stahlschmiede', shortTag: 'Waffen+', description: 'Nur Nahkampfwaffen — keine gewöhnlichen Skins.' },
      elite_mix: { name: 'Schwarzmarkt', shortTag: 'Elite', description: 'Ohne Gewöhnlich! Nur Selten, Episch und Legendär.' },
      blade_vault: { name: 'Klingentresor', shortTag: 'Waffe Episch+', description: 'Nur epische und legendäre Waffen-Finishes.' },
      vip_character: { name: 'Straßenelite', shortTag: 'Skin Episch+', description: 'Nur epische und legendäre Charakter-Skins.' },
      boss_vault: { name: 'Boss-Tresor', shortTag: 'Episch+', description: 'Nur Epische und Legendäre Skins.' },
      syndicate_gold: { name: 'Königsabwurf', shortTag: 'Legende', description: 'Garantierter Legendärer Charakter- oder Waffen-Skin!' },
      mythic_drop: { name: 'Mythischer Abwurf', shortTag: 'Legende+', description: 'Elite-Abwurf mit garantierter Legende!' },
    },
    characterSkins: {
      night_drifter: { name: 'Nachtstreuner', description: 'Klassische nasse Lederjacke und graue Mütze.' },
      port_docker: { name: 'Hafenarbeiter', description: 'Dicker marineblauer Mantel und olivgrüner Hoodie.' },
      alley_runner: { name: 'Gassenläufer', description: 'Graphitgraue Arbeitsjacke und rostiges Shirt.' },
      concrete_grey: { name: 'Beton', description: 'Aschgrauer Windbreaker und dunkle Jeans.' },
      rust_wolf: { name: 'Rostwolf', description: 'Dunkles Oxblood-Leder und schwarze Kappe.' },
      night_camo: { name: 'Nacht-Tarn', description: 'Taktische olivgrüne Jacke mit Sandkapuze.' },
      silver_dawn: { name: 'Silberne Dämmerung', description: 'Stahlgraue Bomberjacke und hellgrauer Hoodie.' },
      crimson_street: { name: 'Karmesin', description: 'Tiefrotes Leder — Markenzeichen der Nacht.' },
      bridge_shadow: { name: 'Brückenschatten', description: 'Matter schwarzer Mantel mit blutrotem Akzent.' },
      old_boxer: { name: 'Alter Boxer', description: 'Abgetragene braune Fliegerjacke und schwere Stiefel.' },
      king_of_cobble: { name: 'König des Pflasters', description: 'Edles schwarzes Leder mit mattem Goldakzent.' },
      night_wraith: { name: 'Nachtgespenst', description: 'Eissilberne Regenjacke und dunkle Kapuze.' },
      harbor_watch: { name: 'Hafenwache', description: 'Stahlblauer Regenparka und graphitgraue Mütze.' },
      iron_syndicate: { name: 'Syndikat', description: 'Langer dunkler Mantel und tiefes Rot der Elite.' },
      night_medic: { name: 'Nachtsanitäter', description: 'Dunkelgrüne Jacke mit weißen Reflexstreifen.' },
      metro_guard: { name: 'U-Bahn-Wache', description: 'Marineblaue Streifenuniform und Stahlkragen.' },
      yellow_taxi: { name: 'Nachtfahrer', description: 'Senfgelbe Jacke mit schwarzem Straßenmuster.' },
      toxic_punk: { name: 'Gift-Punk', description: 'Schwarzes Leder mit limettengrünem Reißverschluss.' },
      arctic_coat: { name: 'Kalter Parka', description: 'Hellgrauer Winterparka mit blauem Schal.' },
      velvet_mafia: { name: 'Samt-Mafia', description: 'Pflaumenfarbener Mantel über schwarzem Rollkragen.' },
      copper_baron: { name: 'Kupferbaron', description: 'Braunes Leder mit Kupferbesatz und dunkler Jeans.' },
      cyber_ghost: { name: 'Cyber-Geist', description: 'Graphitanzug mit leuchtendem Cyan-Streifen.' },
      golden_boxer: { name: 'Goldboxer', description: 'Meisterjacke aus poliertem Gold und Obsidian.' },
      blood_emperor: { name: 'Blutkaiser', description: 'Scharlachroter Festungsmantel mit Gold.' },
    },
    weaponSkins: {
      factory: { name: 'Fabrikstahl', description: 'Klassisches Rohmaterial jeder Waffe.' },
      matte_black: { name: 'Mattgraphit', description: 'Dunkle oxidierte Taktikbeschichtung.' },
      rust_iron: { name: 'Alter Rost', description: 'Rohes verwittertes Eisen aus den Hafendocks.' },
      olive_mil: { name: 'Feldoliv', description: 'Matter Militärlack, regenfest.' },
      blued_steel: { name: 'Bläustahl', description: 'Kühler marineblauer Stahl mit dunklem Griff.' },
      charred_oak: { name: 'Verkohlte Eiche', description: 'Kohleschwarzer Griff und glühende Akzente.' },
      aged_copper: { name: 'Patiniertes Kupfer', description: 'Schweres rotes Kupfer im Laternenlicht.' },
      crimson_oxide: { name: 'Karmesinlack', description: 'Tiefrotes eloxiertes Premium-Finish.' },
      chrome_mirror: { name: 'Straßenchrom', description: 'Spiegelchrom, der die nasse Straße reflektiert.' },
      black_gold: { name: 'Schwarzgold', description: 'Gebürstetes Messing und Ebenholzgriff.' },
      arctic_damascus: { name: 'Kalter Damast', description: 'Eissilberner Stahl mit kühlem Kantenleuchten.' },
      burnt_bronze: { name: 'Gebrannte Bronze', description: 'Dunkles Messing mit warmem Metallglanz.' },
      obsidian_edge: { name: 'Obsidian', description: 'Tiefschwarz mit violettem Nachthimmel-Schimmer.' },
      blood_gold: { name: 'Blutmessing', description: 'Goldener Stahl mit tiefkarmesinrotem Griff.' },
      ash_wood: { name: 'Eschenholz', description: 'Helles Rohholz mit dunklem Griffband.' },
      navy_coat: { name: 'Marinelack', description: 'Schlichte Werftfarbe für den Alltag.' },
      moss_iron: { name: 'Mooseisen', description: 'Feuchtes Metall mit grünlicher Patina.' },
      cobalt_alloy: { name: 'Kobaltlegierung', description: 'Kühler gehärteter Stahl mit hellem Glanz.' },
      rose_steel: { name: 'Rosenstahl', description: 'Eloxierte Legierung in metallischem Rosé.' },
      hazard_yellow: { name: 'Warngelb', description: 'Baulack, in jeder dunklen Gasse sichtbar.' },
      neon_cyan: { name: 'Neon-Cyan', description: 'Polierte Klinge mit elektrischem Cyan-Schimmer.' },
      emerald_jade: { name: 'Smaragd-Jade', description: 'Schwerer grüner Stahl mit edlem Klarlack.' },
      magma_core: { name: 'Magmakern', description: 'Glühende Glutadern auf der Klinge.' },
      royal_diamond: { name: 'Königsdiamant', description: 'Kristallklarer Stahl mit blendendem Glanz.' },
    },
  },

  ru: {
    meta: {
      title: 'Bruk 3D — Уличная драка',
      description: 'Трёхмерная уличная драка с холодным оружием, комбо, волнами врагов и боссами.',
    },
    common: {
      language: 'Язык',
      sound: 'Звук',
      muted: 'Без звука',
      muteSound: 'Выключить звук',
      unmuteSound: 'Включить звук',
      pause: 'Пауза',
      resume: 'Продолжить',
      restart: 'Заново',
      menu: 'Меню',
      mainMenu: 'Главное меню',
      start: 'Старт',
      playAgain: 'Играть снова',
      close: 'Закрыть',
      skinsAndCrates: 'Скины и кейсы',
    },
    title: {
      brandTag: 'Уличная драка',
      tagline: 'Дождь, мокрая брусчатка и безжалостные банды. Хватай биту, трубу, лом, нож или молот и переживи ещё одну ночь.',
      difficultyAria: 'Уровень сложности',
      cameraView: 'Вид камеры',
      bestScore: (score) => `Рекорд: ${score} очк.`,
      bestZone: (zone) => `Лучшая зона: ${zone}`,
      maxCombo: (combo) => `Макс. комбо: ${combo}×`,
      keyMove: 'Движение',
      keyLightCombo: 'Быстрое комбо',
      keyHeavyStrike: 'Тяжёлый удар',
      keyPickupWeapon: 'Взять оружие',
      keyDodge: 'Уклонение',
      keySprint: 'Спринт',
      keyCamera: 'Камера',
      keyRotate360: 'Обзор 360°',
      keyResetCamera: 'Сброс камеры',
      keySpaceShift: 'Пробел / Shift',
      keyMouseArrows: 'Мышь / Стрелки / Q',
      keyLightBinding: 'J / ЛКМ',
      keyHeavyBinding: 'K / ПКМ',
      startChapter: 'Стартовый уровень (100 уровней)',
    },
    cameraModes: {
      '3p': { label: '3-е лицо', shortLabel: '3-е' },
      '2p': { label: '2-е лицо', shortLabel: '2-е' },
      '1p': { label: '1-е лицо', shortLabel: '1-е' },
    },
    difficulties: {
      easy: { label: 'Тихая улица', description: 'Меньше урона и спокойный темп' },
      normal: { label: 'Жёсткий асфальт', description: 'Реалистичный, жёсткий ближний бой' },
      hard: { label: 'Без пощады', description: 'Быстрые атаки и живучие враги' },
    },
    hud: {
      health: 'Здоровье',
      critical: 'Критическое',
      alwaysReady: 'Всегда готово',
      zone: (n) => `Зона ${n}`,
      zoneGateLabel: (n) => `ЗОНА ${n}`,
      score: 'Счёт',
      ko: 'НОК.',
      coins: 'Монеты',
      combo: 'Комбо',
      cameraKeyTitle: (label, key) => `${label} (клавиша ${key} или V)`,
      cameraSettings: 'Настройки камеры',
      cameraSettingsTitle: 'Настройки камеры и чувствительности',
      cameraSensitivity: 'Чувствительность',
      invertY: 'Инверсия оси Y',
      resetCameraKey: 'Сбросить камеру (R)',
      cameraHint: 'Тяните мышью или жмите стрелки / Q для 360°. Колёсико — зум, L — захват курсора.',
      pickup: (weapon) => `Взять: ${weapon}`,
      gateOpen: 'Ворота открыты',
      next: 'Вперёд',
      riposteReady: 'Контратака готова! Бей сейчас (Л / Т)',
      guardActive: 'Блок активен',
      perfectParry: 'Идеальное парирование!',
      perfectDodge: 'Идеальное уклонение!',
      block: 'Блок',
      sprint: 'Спринт',
      dodgeLabel: 'Уклоны',
      keyLightShort: 'Л',
      keyHeavyShort: 'Т',
      bossLabel: 'Босс',
      bossBanner: (name) => `Босс: ${name}`,
      zoneBanner: (zone, districtName) => `Уровень ${zone} · ${districtName}`,
      victory50Banner: 'Уровень 50 пройден! +500 монет',
      victory100Banner: 'Легенда брусчатки! Уровень 100 пройден! +1000 монет',
      zoneOfTotal: (n, total) => (n <= total ? `Уровень ${n}/${total}` : `Уровень ${n}`),
    },
    pause: {
      title: 'Пауза',
      subtitle: 'Бой приостановлен.',
      resetCamera: 'Сброс камеры',
      combosTitle: 'Комбинации и защита',
      comboSweep: 'Размашистый',
      comboUppercut: 'Апперкот',
      comboBreaker: 'Костолом',
      comboBlockParry: 'Блок / Парирование',
      comboDodgeCounter: 'Пробел + Атака',
      comboLegend: 'Контратака (Л = J/ЛКМ, Т = K/ПКМ)',
    },
    gameOver: {
      title: 'Нокаут',
      newBestScore: 'Новый рекорд очков',
      newBestZone: 'Новая лучшая зона',
      finalScore: 'Итоговый счёт',
      zoneReached: 'Достигнутая зона',
      knockedOut: 'Нокаутов',
      coinsEarned: 'Заработано монет',
      skinsAndCratesCoins: (coins) => `Скины и кейсы (${coins} монет)`,
    },
    touch: {
      moveAria: 'Управление персонажем',
      pickupAria: 'Подобрать оружие',
      guardAria: 'Блок и парирование',
      dodgeAria: 'Уклонение',
      heavyAria: 'Тяжёлый удар',
      lightAria: 'Быстрая атака',
    },
    skinsModal: {
      title: 'Кейсы и скины',
      chooseCrate: (count) => `Выберите кейс (${count})`,
      priceRange: 'От стартового (50) до Мифического (900)',
      odds: 'Шансы',
      rarityShort: { common: 'Об.', rare: 'Ред.', epic: 'Эп.', legendary: 'Лег.' },
      spinning: 'Открытие...',
      openCrate: (cost) => `Открыть · ${cost} монет`,
      missingCoins: (missing) => `Не хватает ещё ${missing} монет. Вырубайте врагов (+20 до +120 за босса).`,
      weaponPrefix: 'Оружие',
      characterSkinPrefix: 'Скин персонажа',
      weaponSkinPrefix: 'Скин оружия',
      duplicateRefund: (refund) => `Дубликат (+${refund} монет)`,
      newBadge: 'Новый!',
      equipNow: 'Надеть сейчас',
      charactersTab: (u, t) => `Персонажи (${u}/${t})`,
      weaponsTab: (u, t) => `Оружие (${u}/${t})`,
      appliesToWeapons: 'Работает на биту, трубу, лом, нож и молот.',
      equipped: 'Надето',
      equip: 'Надеть',
      locked: 'Закрыто',
    },
    rarities: {
      common: 'Обычный',
      rare: 'Редкий',
      epic: 'Эпический',
      legendary: 'Легендарный',
    },
    headwear: {
      beanie: 'Шапка',
      cap: 'Кепка',
      none: 'Без шапки',
    },
    weapons: {
      fists: 'Голые кулаки',
      bat: 'Бейсбольная бита',
      pipe: 'Стальная труба',
      crowbar: 'Лом',
      knife: 'Рабочий нож',
      hammer: 'Кувалда',
    },
    districts: {
      east_alley: { name: 'Восточный переулок', subtitle: 'Старые дома' },
      old_market: { name: 'Старый рынок', subtitle: 'Заброшенные лавки' },
      under_bridge: { name: 'Под мостом', subtitle: 'Стальной виадук' },
      port_district: { name: 'Портовый район', subtitle: 'Склады и контейнеры' },
      brick_courtyard: { name: 'Кирпичный двор', subtitle: 'Заводские цеха' },
      night_boulevard: { name: 'Ночной бульвар', subtitle: 'Главная улица' },
      train_depot: { name: 'Ж/д депо', subtitle: 'Пути и рампы' },
      concrete_slums: { name: 'Бетонный квартал', subtitle: 'Серые дворы' },
      neon_bazaar: { name: 'Ночной базар', subtitle: 'Тёмные аркады' },
      syndicate_plaza: { name: 'Площадь Синдиката', subtitle: 'Цитадель боссов' },
      subway_entrance: { name: 'Вход в метро', subtitle: 'Подземный узел' },
      rooftop_garage: { name: 'Паркинг', subtitle: 'Бетонные рампы' },
      abandoned_mall: { name: 'Заброшенная галерея', subtitle: 'Разбитые витрины' },
      crimson_tower: { name: 'Красная башня', subtitle: 'Финальная крепость' },
    },
    moves: {
      jab_left: 'Левый джеб',
      cross_right: 'Правый хук',
      hook_left: 'Левый хук',
      finisher_combo: 'Уличная серия',
      heavy_strike: 'Тяжёлый удар',
      double_crush: 'Двойной пролом',
      sweep_heavy: 'Размашистый',
      uppercut_launch: 'Апперкот',
      brutal_slam: 'Костолом',
      dodge_counter: 'Контра после уклона',
      parry_riposte: 'Ответный удар',
    },
    bossNames: [
      'Железный',
      'Портовый Молот',
      'Мясник с аллеи',
      'Кузнец',
      'Комендант дока',
      'Судья бетона',
      'Шеф депо',
      'Король неона',
      'Кулак Синдиката',
      'Владыка брусчатки',
    ],
    crates: {
      rust_pack: { name: 'Ржавый набор', shortTag: 'Старт', description: 'Самый дешёвый старт — боец или оружие.' },
      scrap_crate: { name: 'Свалка', shortTag: 'Дёшево', description: 'Бюджетный кейс — персонаж или оружие.' },
      street_skin: { name: 'Уличный кейс', shortTag: 'Персонажи', description: 'Классические куртки и шапки с района.' },
      weapon_crate: { name: 'Оружейная', shortTag: 'Оружие', description: 'Раскраски и сплавы для холодного оружия.' },
      urban_skin: { name: 'Гардероб города', shortTag: 'Персонажи', description: 'Городской стиль — выше шанс на редкие куртки.' },
      night_mix: { name: 'Ночной сброс', shortTag: 'Микс', description: 'Пополам одежда и отделка оружия.' },
      neon_crate: { name: 'Неоновый сброс', shortTag: 'Неон', description: 'Светящиеся отделки и стильные плащи.' },
      premium_skin: { name: 'Премиум кейс', shortTag: 'Персонажи+', description: 'Выше шанс на редких и эпических бойцов.' },
      forge_weapon: { name: 'Стальная кузня', shortTag: 'Оружие+', description: 'Только оружие — без обычных раскрасок.' },
      elite_mix: { name: 'Чёрный рынок', shortTag: 'Элита', description: 'Без обычных! Только Редкие, Эпические и Легенды.' },
      blade_vault: { name: 'Сейф клинков', shortTag: 'Оружие Эпик+', description: 'Только эпические и легендарные раскраски оружия.' },
      vip_character: { name: 'Элита улицы', shortTag: 'Скин Эпик+', description: 'Только эпические и легендарные скины бойцов.' },
      boss_vault: { name: 'Сейф босса', shortTag: 'Эпик+', description: 'Только Эпические и Легендарные скины.' },
      syndicate_gold: { name: 'Королевский сброс', shortTag: 'Легенда', description: 'Гарантированный Легендарный скин!' },
      mythic_drop: { name: 'Мифический сброс', shortTag: 'Легенда+', description: 'Элитный кейс с гарантированной легендой!' },
    },
    characterSkins: {
      night_drifter: { name: 'Ночной бродяга', description: 'Классическая мокрая кожанка и серая шапка.' },
      port_docker: { name: 'Портовый докер', description: 'Плотный тёмно-синий бушлат и оливковое худи.' },
      alley_runner: { name: 'Переулок', description: 'Графитовая рабочая куртка и ржавая майка.' },
      concrete_grey: { name: 'Бетон', description: 'Пепельная ветровка и тёмные джинсы.' },
      rust_wolf: { name: 'Ржавый волк', description: 'Тёмно-бордовая кожа и чёрная кепка.' },
      night_camo: { name: 'Ночной камуфляж', description: 'Тактическая оливковая куртка и песочный капюшон.' },
      silver_dawn: { name: 'Серебряный рассвет', description: 'Стально-серый бомбер и светло-серое худи.' },
      crimson_street: { name: 'Кармазин', description: 'Глубокая красная кожа — символ ночной улицы.' },
      bridge_shadow: { name: 'Тень моста', description: 'Матовое чёрное пальто с кровавым акцентом.' },
      old_boxer: { name: 'Старый боксёр', description: 'Потёртая коричневая куртка и тяжёлые ботинки.' },
      king_of_cobble: { name: 'Король брусчатки', description: 'Премиум чёрная кожа с матовым золотом.' },
      night_wraith: { name: 'Ночной призрак', description: 'Ледяная серебристая куртка и тёмный капюшон.' },
      harbor_watch: { name: 'Страж порта', description: 'Стально-синяя парка от дождя и серая шапка.' },
      iron_syndicate: { name: 'Синдикат', description: 'Длинное тёмное пальто и бордовый цвет элиты.' },
      night_medic: { name: 'Ночной медик', description: 'Тёмно-зелёная куртка со светоотражателями.' },
      metro_guard: { name: 'Охранник метро', description: 'Тёмно-синяя форма и стальной воротник.' },
      yellow_taxi: { name: 'Ночной водитель', description: 'Горчичная куртка с чёрной отделкой.' },
      toxic_punk: { name: 'Токсичный панк', description: 'Чёрная кожа с лаймовой молнией.' },
      arctic_coat: { name: 'Зимнее пальто', description: 'Светло-серая парка и синий шарф.' },
      velvet_mafia: { name: 'Бархатная мафия', description: 'Сливовое пальто и чёрная водолазка.' },
      copper_baron: { name: 'Медный барон', description: 'Коричневая кожа с медной отделкой.' },
      cyber_ghost: { name: 'Кибер-призрак', description: 'Графитовый костюм с голубой полосой.' },
      golden_boxer: { name: 'Золотой боксёр', description: 'Чемпионская куртка из золота и обсидиана.' },
      blood_emperor: { name: 'Кровавый император', description: 'Алый плащ финальной крепости с золотом.' },
    },
    weaponSkins: {
      factory: { name: 'Заводская сталь', description: 'Классический сырой металл каждого оружия.' },
      matte_black: { name: 'Матовый графит', description: 'Тёмное оксидированное тактическое покрытие.' },
      rust_iron: { name: 'Старая ржавчина', description: 'Суровое ржавое железо из портовых доков.' },
      olive_mil: { name: 'Полевая олива', description: 'Матовый армейский лак, стойкий к дождю.' },
      blued_steel: { name: 'Воронёная сталь', description: 'Холодная синеватая сталь с тёмной рукоятью.' },
      charred_oak: { name: 'Обугленный дуб', description: 'Угольная рукоять и обожжённые акценты.' },
      aged_copper: { name: 'Состаренная медь', description: 'Тяжёлая красная медь с блеском фонарей.' },
      crimson_oxide: { name: 'Кармазиновый лак', description: 'Тёмно-красное анодированное покрытие.' },
      chrome_mirror: { name: 'Уличный хром', description: 'Зеркальный хром, отражающий мокрый асфальт.' },
      black_gold: { name: 'Чёрное золото', description: 'Шлифованная латунь и эбеновая рукоять.' },
      arctic_damascus: { name: 'Холодный дамаск', description: 'Ледяная сталь с холодным свечением кромки.' },
      burnt_bronze: { name: 'Жжёная бронза', description: 'Тёмная латунь с тёплым металлическим отливом.' },
      obsidian_edge: { name: 'Обсидиан', description: 'Глубокий чёрный с фиолетовым отблеском ночи.' },
      blood_gold: { name: 'Кровавая латунь', description: 'Золотистая сталь и тёмно-багровая рукоять.' },
      ash_wood: { name: 'Пепельный ясень', description: 'Светлое дерево и тёмная лента на рукояти.' },
      navy_coat: { name: 'Флотский лак', description: 'Простая промышленная корабельная краска.' },
      moss_iron: { name: 'Мшистое железо', description: 'Сырой металл с зеленоватым налётом.' },
      cobalt_alloy: { name: 'Кобальтовый сплав', description: 'Холодная закалённая сталь с ярким блеском.' },
      rose_steel: { name: 'Розовая сталь', description: 'Анодированный сплав с розовым оттенком.' },
      hazard_yellow: { name: 'Сигнальный жёлтый', description: 'Заметный лак даже в тёмном переулке.' },
      neon_cyan: { name: 'Неоновый циан', description: 'Блестящий клинок с голубым свечением.' },
      emerald_jade: { name: 'Изумрудная сталь', description: 'Тяжёлый зелёный металл под лаком.' },
      magma_core: { name: 'Ядро магмы', description: 'Огненные прожилки на тёмном клинке.' },
      royal_diamond: { name: 'Королевский алмаз', description: 'Кристально чистая сталь с ярким сиянием.' },
    },
  },
};
