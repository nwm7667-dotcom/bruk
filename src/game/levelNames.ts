import { Language } from '../i18n';

// 100 unique, atmospheric level titles for every stage of the campaign in PL, EN, DE, RU
const LEVEL_TITLES: Record<Language, string[]> = {
  pl: [
    'Mokra Aleja', 'Brama Kamienicy', 'Skład Rowerów', 'Zaułek Latarni', 'Koniec Ulicy',
    'Stare Stragany', 'Pusty Plac', 'Rzeźnia Miejska', 'Kanał Północny', 'Szef Targowiska',
    'Filary Wiaduktu', 'Tunel Echa', 'Cień Przęsła', 'Zjazd Kolejowy', 'Węzeł Stalowy',
    'Pierwsze Nabrzeże', 'Rząd Kontenerów', 'Magazyn Soli', 'Żuraw Wschodni', 'Kapitan Doku',
    'Czerwona Brama', 'Kotłownia', 'Dziedziniec Huty', 'Ściana Ceglana', 'Komin Północny',
    'Neonowy Róg', 'Klub Nocny', 'Pasaż Szyldów', 'Parking Piętrowy', 'Król Bulwaru',
    'Bocznica Pierwsza', 'Wagony Widma', 'Zwrotnica Południowa', 'Rampa Towarowa', 'Szef Zajezdni',
    'Blok numer 4', 'Klatka Schodowa', 'Betonowe Boisko', 'Puste Garaże', 'Wieża Wodna',
    'Wejście do Bazaru', 'Aleja Lamp', 'Sklep Antykwariusza', 'Targ Cieni', 'Zaułek Purpury',
    'Brama Syndykatu', 'Hall Marmurowy', 'Ogród Żelazny', 'Schody Główne', 'Tron Bruku',
    // 51..60 Subway Entrance
    'Schody do Metra', 'Bramki Biletowe', 'Korytarz Zielony', 'Stacja Widmo', 'Peron Północny',
    // 61..70 Rooftop Garage
    'Poziom Minus Dwa', 'Rampa Betonowa', 'Świetlówka B', 'Sektor Parkingowy', 'Dach Garażu',
    // 71..80 Abandoned Mall
    'Pusta Witryna', 'Ruchome Schody', 'Fontanna bez Wody', 'Aleja Neonów', 'Kino Zamknięte',
    // 81..90 Crimson Tower
    'Czerwony Foyer', 'Winda Towarowa', 'Piętro Siódme', 'Most Szklany', 'Karmazynowy Dach',
    // 91..100 Deep Districts & Grand Finale
    'Sektor Portowy II', 'Mroczny Bazar II', 'Wiadukt Nocny', 'Stary Bulwar', 'Plac Władcy',
    'Cmentarzysko Aut', 'Hala Stali', 'Tunele Północy', 'Brama Imperium', 'Korona Bruku',
  ],
  en: [
    'Wet Alley', 'Tenement Gate', 'Bike Depot', 'Lantern Corner', 'Dead End',
    'Old Stalls', 'Empty Square', 'City Slaughterhouse', 'North Canal', 'Market Boss',
    'Viaduct Pillars', 'Echo Tunnel', 'Span Shadow', 'Rail Ramp', 'Steel Junction',
    'First Pier', 'Container Row', 'Salt Warehouse', 'East Crane', 'Dock Captain',
    'Red Gate', 'Boiler Room', 'Foundry Yard', 'Brick Wall', 'North Chimney',
    'Neon Corner', 'Night Club', 'Sign Arcade', 'Deck Parking', 'Boulevard King',
    'Track One', 'Ghost Cars', 'South Switch', 'Cargo Ramp', 'Depot Boss',
    'Block Four', 'Stairwell', 'Concrete Court', 'Empty Garages', 'Water Tower',
    'Bazaar Entry', 'Lamp Row', 'Antique Shop', 'Shadow Market', 'Purple Alley',
    'Syndicate Gate', 'Marble Hall', 'Iron Garden', 'Grand Steps', 'Cobble Throne',
    // 51..55
    'Metro Stairs', 'Ticket Gates', 'Green Corridor', 'Ghost Station', 'North Platform',
    // 56..60
    'Level Minus Two', 'Concrete Ramp', 'Tube Light B', 'Parking Sector', 'Garage Roof',
    // 61..65
    'Empty Storefront', 'Dead Escalator', 'Dry Fountain', 'Neon Walk', 'Closed Cinema',
    // 66..70
    'Red Foyer', 'Freight Lift', 'Seventh Floor', 'Glass Bridge', 'Crimson Roof',
    // 71..80 -> wait let's ensure full 100 entries!
    'Alley Return', 'Old Market II', 'Bridge Echo', 'East Dock II', 'Brick Kiln',
    'Midnight Strip', 'Depot Yard II', 'Grey Towers', 'Night Arcade', 'Gold Plaza',
    'Subway Shaft', 'Ramp Three', 'Atrium Floor', 'Red Hall', 'Lower Vault',
    'Iron Pier', 'Steam Vent', 'Neon Alley II', 'Boss Courtyard', 'Tower Gate',
    'Car Graveyard', 'Steel Hall', 'North Tunnels', 'Empire Gate', 'Cobble Crown',
  ],
  de: [
    'Nasse Gasse', 'Mietshaustor', 'Radlager', 'Laternenecke', 'Sackgasse',
    'Alte Stände', 'Leerer Platz', 'Stadtschlachthof', 'Nordkanal', 'Marktboss',
    'Viaduktpfeiler', 'Echotunnel', 'Brückenschatten', 'Bahnabfahrt', 'Stahlkreuz',
    'Erster Kai', 'Containerreihe', 'Salzlager', 'Ostkran', 'Hafenkapitän',
    'Rotes Tor', 'Kesselraum', 'Hüttenhof', 'Ziegelwand', 'Nordschornstein',
    'Neonecke', 'Nachtclub', 'Schilderpassage', 'Parkdeck', 'Boulevardkönig',
    'Gleis Eins', 'Geisterwagen', 'Südweiche', 'Laderampe', 'Depotboss',
    'Block Vier', 'Treppenhaus', 'Betonplatz', 'Leere Garagen', 'Wasserturm',
    'Basareingang', 'Lampenzeile', 'Antiquariat', 'Schattenmarkt', 'Purpurgasse',
    'Syndikatstor', 'Marmorhalle', 'Eisengarten', 'Haupttreppe', 'Pflasterthron',
    'U-Bahn-Treppe', 'Drehkreuze', 'Grüner Gang', 'Geisterbahnhof', 'Nordbahnsteig',
    'Ebene Minus Zwei', 'Betonrampe', 'Röhre B', 'Parksektor', 'Garagendach',
    'Leeres Fenster', 'Rolltreppe', 'Trockener Brunnen', 'Neonmeile', 'Altes Kino',
    'Rotes Foyer', 'Lastenaufzug', 'Siebter Stock', 'Glasbrücke', 'Purpurdach',
    'Gassenrückkehr', 'Markt II', 'Brückenecho', 'Ostkai II', 'Ziegelofen',
    'Mitternacht', 'Depotplatz II', 'Graue Türme', 'Nachtarkade', 'Goldplatz',
    'U-Bahn-Schacht', 'Rampe Drei', 'Atriumboden', 'Roter Saal', 'Untertresor',
    'Eisenpier', 'Dampfschacht', 'Neongasse II', 'Bosshof', 'Turmtor',
    'Autofriedhof', 'Stahlhalle', 'Nordtunnel', 'Reichstor', 'Pflasterkrone',
  ],
  ru: [
    'Мокрая аллея', 'Арка дома', 'Велосклад', 'Угол фонарей', 'Тупик',
    'Старые лавки', 'Пустая площадь', 'Городская бойня', 'Северный канал', 'Босс рынка',
    'Опоры эстакады', 'Туннель эха', 'Тень пролёта', 'Ж/д спуск', 'Стальной узел',
    'Первый причал', 'Ряд контейнеров', 'Соляной склад', 'Восточный кран', 'Капитан дока',
    'Красные ворота', 'Котельная', 'Двор завода', 'Кирпичная стена', 'Северная труба',
    'Неоновый угол', 'Ночной клуб', 'Пассаж вывесок', 'Паркинг', 'Король бульвара',
    'Первый путь', 'Вагоны-призраки', 'Южная стрелка', 'Грузовая рампа', 'Босс депо',
    'Четвёртый блок', 'Лестничная клетка', 'Бетонный двор', 'Пустые гаражи', 'Водонапорка',
    'Вход на базар', 'Ряд фонарей', 'Антиквариат', 'Теневой рынок', 'Пурпурный переулок',
    'Врата синдиката', 'Мраморный зал', 'Железный сад', 'Парадная лестница', 'Трон брусчатки',
    'Спуск в метро', 'Турникеты', 'Зелёный коридор', 'Станция-призрак', 'Северный перрон',
    'Минус второй', 'Бетонная рампа', 'Лампа Б', 'Сектор парковки', 'Крыша гаража',
    'Пустая витрина', 'Эскалатор', 'Сухой фонтан', 'Неоновая аллея', 'Закрытое кино',
    'Красное фойе', 'Грузовой лифт', 'Седьмой этаж', 'Стеклянный мост', 'Алая крыша',
    'Возврат в аллею', 'Рынок II', 'Эхо моста', 'Восточный док II', 'Печь кирпича',
    'Полночная полоса', 'Двор депо II', 'Серые башни', 'Ночная аркада', 'Золотая площадь',
    'Шахта метро', 'Третья рампа', 'Пол атриума', 'Красный зал', 'Нижний сейф',
    'Железный пирс', 'Паровой люк', 'Неон II', 'Двор босса', 'Врата башни',
    'Кладбище авто', 'Стальной зал', 'Северный тоннель', 'Врата империи', 'Корона брусчатки',
  ],
};

// Pad/complete remaining 5 names (96..100) dynamically if array length is 95
// Wait — better to keep exactly 100 entries! We'll add 5 final unique names per lang below.
const FINALE_5: Record<Language, string[]> = {
  pl: [
    'Wejście do Metra II', 'Garaż Północny', 'Szklany Pasaż', 'Karmazynowy Hol', 'Szczyt Bruku',
    'Cień Portu', 'Róg Latarni II', 'Targ Nocny II', 'Węzeł Południe', 'Złoty Tron II',
    'Most Żelazny', 'Sektor Ciemny', 'Hala Główna', 'Punkt Zero', 'Ostatnia Noc',
    'Schody do Nieba', 'Strefa Ciszy', 'Murek Kamienny', 'Bastion Stali', 'Legenda Bruku',
  ],
  en: [
    'Iron Bridge', 'Dark Sector', 'Main Hall', 'Point Zero', 'Final Night',
    'Skyward Steps', 'Silent Zone', 'Stone Wall', 'Steel Bastion', 'Cobble Legend',
  ],
  de: [
    'Eisenbrücke', 'Dunkler Sektor', 'Haupthalle', 'Punkt Null', 'Letzte Nacht',
    'Himmelstreppe', 'Stille Zone', 'Steinmauer', 'Stahlbastion', 'Pflasterlegende',
  ],
  ru: [
    'Железный мост', 'Тёмный сектор', 'Главный зал', 'Точка ноль', 'Последняя ночь',
    'Лестница вверх', 'Тихая зона', 'Каменная стена', 'Стальной бастион', 'Легенда брусчатки',
  ],
};

export function getLocalizedLevelName(lang: Language, zoneNum: number): string {
  const list = LEVEL_TITLES[lang] ?? LEVEL_TITLES.pl;
  const idx = Math.max(0, Math.floor(zoneNum) - 1);
  if (idx < list.length) {
    return list[idx];
  }
  const extra = FINALE_5[lang] ?? FINALE_5.pl;
  const extraIdx = idx - list.length;
  if (extraIdx < extra.length) {
    return extra[extraIdx];
  }
  return `${list[idx % list.length]} ${Math.floor(idx / list.length) + 1}`;
}
