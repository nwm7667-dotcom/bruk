import * as THREE from 'three';
import { WeaponKind } from './brawlerTypes';
import { WeaponSkinDef } from './skins';
import { WEAPONS } from './weapons';

export interface ProceduralTextures {
  asphaltMap: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
  asphaltRoughness: THREE.CanvasTexture;
  sidewalkMap: THREE.CanvasTexture;
  sidewalkBump: THREE.CanvasTexture;
  sidewalkRoughness: THREE.CanvasTexture;
  brickMap: THREE.CanvasTexture;
  brickBump: THREE.CanvasTexture;
  concreteMap: THREE.CanvasTexture;
  concreteBump: THREE.CanvasTexture;
  corrugatedMap: THREE.CanvasTexture;
  corrugatedBump: THREE.CanvasTexture;
  windowLitWarmMap: THREE.CanvasTexture;
  windowLitColdMap: THREE.CanvasTexture;
  windowDarkMap: THREE.CanvasTexture;
  skylineFacadeMap: THREE.CanvasTexture;
  crateMap: THREE.CanvasTexture;
  crateBump: THREE.CanvasTexture;
  fabricBump: THREE.CanvasTexture;
  leatherBump: THREE.CanvasTexture;
  denimBump: THREE.CanvasTexture;
  skinBump: THREE.CanvasTexture;
  shadowMap: THREE.CanvasTexture;
  coneMap: THREE.CanvasTexture;
  haloMap: THREE.CanvasTexture;
  mistMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function configureRepeat(
  tex: THREE.CanvasTexture,
  maxAnisotropy: number,
  isColor = false,
  rx = 1,
  ry = 1
): THREE.CanvasTexture {
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextures {
  // 1. High-Res Gritty Wet NYC / Liberty City Asphalt (1024x1024)
  const [ac, actx] = makeCanvas(1024, 1024);
  const [abc, abctx] = makeCanvas(1024, 1024);
  actx.fillStyle = '#181a1e';
  actx.fillRect(0, 0, 1024, 1024);
  abctx.fillStyle = '#808080';
  abctx.fillRect(0, 0, 1024, 1024);

  // Subtle weathered base mottling
  for (let i = 0; i < 42; i++) {
    const mx = Math.random() * 1024;
    const my = Math.random() * 1024;
    const mr = 55 + Math.random() * 110;
    const shade = 12 + Math.floor(Math.random() * 20);
    const mg = actx.createRadialGradient(mx, my, 10, mx, my, mr);
    mg.addColorStop(0, `rgba(${shade},${shade + 1},${shade + 2},0.34)`);
    mg.addColorStop(1, 'rgba(24,26,30,0)');
    actx.fillStyle = mg;
    actx.beginPath();
    actx.arc(mx, my, mr, 0, Math.PI * 2);
    actx.fill();
  }

  // Asphalt patch repairs (iconic NYC / Liberty City street seams)
  for (let p = 0; p < 3; p++) {
    const px = 80 + Math.random() * 720;
    const py = 60 + Math.random() * 760;
    const pw = 95 + Math.random() * 150;
    const ph = 70 + Math.random() * 120;
    actx.fillStyle = p % 2 === 0 ? 'rgba(13,14,17,0.52)' : 'rgba(32,34,37,0.34)';
    actx.fillRect(px, py, pw, ph);
    actx.strokeStyle = 'rgba(6,7,9,0.75)';
    actx.lineWidth = 4;
    actx.strokeRect(px, py, pw, ph);
    abctx.strokeStyle = '#383838';
    abctx.lineWidth = 5;
    abctx.strokeRect(px, py, pw, ph);
  }

  // Fine mineral aggregate stone speckle
  for (let i = 0; i < 42000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const v = 16 + Math.floor(Math.random() * 34);
    const sz = Math.random() > 0.72 ? 2 : 1;
    actx.fillStyle = `rgb(${v},${v + 1},${v + 2})`;
    actx.fillRect(x, y, sz, sz);
    const bv = 86 + Math.floor(Math.random() * 96);
    abctx.fillStyle = `rgb(${bv},${bv},${bv})`;
    abctx.fillRect(x, y, sz, sz);
  }

  // Dark tire polish & oil drip tracks
  for (const ty of [220, 410, 620, 810]) {
    const tg = actx.createLinearGradient(0, ty - 48, 0, ty + 48);
    tg.addColorStop(0, 'rgba(6,7,9,0)');
    tg.addColorStop(0.5, 'rgba(5,6,8,0.44)');
    tg.addColorStop(1, 'rgba(6,7,9,0)');
    actx.fillStyle = tg;
    actx.fillRect(0, ty - 48, 1024, 96);
  }

  // Curbside damp soot / gutter grime bands
  for (const gy of [0, 944]) {
    const gg = actx.createLinearGradient(0, gy, 0, gy + 80);
    gg.addColorStop(gy === 0 ? 0 : 1, 'rgba(7,8,9,0.7)');
    gg.addColorStop(gy === 0 ? 1 : 0, 'rgba(7,8,9,0)');
    actx.fillStyle = gg;
    actx.fillRect(0, gy, 1024, 80);
  }

  // Faint rainbow oil sheen spots
  for (let i = 0; i < 4; i++) {
    const ox = Math.random() * 1024;
    const oy = 180 + Math.random() * 660;
    const og = actx.createRadialGradient(ox, oy, 4, ox, oy, 36 + Math.random() * 28);
    og.addColorStop(0, 'rgba(62,84,96,0.16)');
    og.addColorStop(0.45, 'rgba(92,72,88,0.12)');
    og.addColorStop(0.8, 'rgba(68,86,68,0.09)');
    og.addColorStop(1, 'rgba(0,0,0,0)');
    actx.fillStyle = og;
    actx.beginPath();
    actx.arc(ox, oy, 64, 0, Math.PI * 2);
    actx.fill();
  }

  // Tar-sealed branching asphalt cracks
  actx.lineCap = 'round';
  abctx.lineCap = 'round';
  for (let c = 0; c < 11; c++) {
    let cx = Math.random() * 1024;
    let cy = Math.random() * 1024;
    actx.strokeStyle = 'rgba(4,5,7,0.88)';
    actx.lineWidth = 3.2 + Math.random() * 2.2;
    abctx.strokeStyle = '#1e1e1e';
    abctx.lineWidth = 4.2;
    actx.beginPath();
    abctx.beginPath();
    actx.moveTo(cx, cy);
    abctx.moveTo(cx, cy);
    for (let s = 0; s < 10; s++) {
      cx += (Math.random() - 0.5) * 92;
      cy += (Math.random() - 0.5) * 92;
      actx.lineTo(cx, cy);
      abctx.lineTo(cx, cy);
      if (s === 4 && Math.random() > 0.45) {
        const bx = cx + (Math.random() - 0.5) * 70;
        const by = cy + (Math.random() - 0.5) * 70;
        actx.moveTo(cx, cy);
        actx.lineTo(bx, by);
        actx.moveTo(cx, cy);
        abctx.moveTo(cx, cy);
        abctx.lineTo(bx, by);
        abctx.moveTo(cx, cy);
      }
    }
    actx.stroke();
    abctx.stroke();
  }

  // Worn faded amber/dirty-white lane markings
  actx.fillStyle = 'rgba(138, 120, 74, 0.28)';
  actx.fillRect(60, 502, 310, 20);
  actx.fillRect(610, 502, 310, 20);
  // Subtle paint chipping over lane line
  for (let i = 0; i < 480; i++) {
    actx.fillStyle = 'rgba(20,22,26,0.55)';
    actx.fillRect(Math.random() * 1024, 500 + Math.random() * 24, 4 + Math.random() * 8, 3);
  }

  const asphaltMap = configureRepeat(new THREE.CanvasTexture(ac), maxAnisotropy, true);
  const asphaltBump = configureRepeat(new THREE.CanvasTexture(abc), maxAnisotropy);

  // Wet Asphalt Roughness Map (512x512 — irregular realistic rain puddles!)
  const [rc, rctx] = makeCanvas(512, 512);
  rctx.fillStyle = '#a8a8a8';
  rctx.fillRect(0, 0, 512, 512);
  // Micro-damp grain variation
  for (let i = 0; i < 5500; i++) {
    const v = 128 + Math.floor(Math.random() * 78);
    rctx.fillStyle = `rgb(${v},${v},${v})`;
    rctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
  }
  // Irregular glossy wet puddle clusters
  for (let p = 0; p < 22; p++) {
    const px = Math.random() * 512;
    const py = Math.random() * 512;
    const rx = 26 + Math.random() * 68;
    const ry = 18 + Math.random() * 44;
    const g = rctx.createRadialGradient(px, py, 6, px, py, Math.max(rx, ry));
    g.addColorStop(0, '#101010');
    g.addColorStop(0.62, '#242424');
    g.addColorStop(0.86, 'rgba(72,72,72,0.55)');
    g.addColorStop(1, 'rgba(168,168,168,0)');
    rctx.save();
    rctx.translate(px, py);
    rctx.scale(1, ry / rx);
    rctx.fillStyle = g;
    rctx.beginPath();
    rctx.arc(0, 0, rx, 0, Math.PI * 2);
    rctx.fill();
    rctx.restore();
  }
  // Glossy damp tire tracks
  for (const ty of [110, 205, 310, 405]) {
    const tg = rctx.createLinearGradient(0, ty - 18, 0, ty + 18);
    tg.addColorStop(0, 'rgba(40,40,40,0)');
    tg.addColorStop(0.5, 'rgba(34,34,34,0.45)');
    tg.addColorStop(1, 'rgba(40,40,40,0)');
    rctx.fillStyle = tg;
    rctx.fillRect(0, ty - 18, 512, 36);
  }
  const asphaltRoughness = configureRepeat(new THREE.CanvasTexture(rc), maxAnisotropy);

  // 2. Damp Weathered Concrete Sidewalk Pavers (512x512 + Roughness)
  const [sc, sctx] = makeCanvas(512, 512);
  const [sbc, sbctx] = makeCanvas(512, 512);
  const [src, srctx] = makeCanvas(512, 512);
  sctx.fillStyle = '#404347';
  sctx.fillRect(0, 0, 512, 512);
  sbctx.fillStyle = '#929292';
  sbctx.fillRect(0, 0, 512, 512);
  srctx.fillStyle = '#bcbcbc';
  srctx.fillRect(0, 0, 512, 512);

  // Subtle slab-by-slab tone variation
  for (let sy = 0; sy < 4; sy++) {
    for (let sx = 0; sx < 4; sx++) {
      const tone = 56 + Math.floor(Math.random() * 20);
      sctx.fillStyle = `rgb(${tone},${tone + 2},${tone + 3})`;
      sctx.fillRect(sx * 128 + 3, sy * 128 + 3, 122, 122);
      const rTone = 140 + Math.floor(Math.random() * 58);
      srctx.fillStyle = `rgb(${rTone},${rTone},${rTone})`;
      srctx.fillRect(sx * 128 + 3, sy * 128 + 3, 122, 122);
    }
  }
  // Fine stone aggregate & gum/oil specks
  for (let i = 0; i < 14000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 38 + Math.floor(Math.random() * 44);
    sctx.fillStyle = `rgb(${v},${v + 1},${v + 2})`;
    sctx.fillRect(x, y, 2, 2);
    const bv = 104 + Math.floor(Math.random() * 76);
    sbctx.fillStyle = `rgb(${bv},${bv},${bv})`;
    sbctx.fillRect(x, y, 2, 2);
  }
  // Oil/dirt stains & damp patches
  for (let i = 0; i < 16; i++) {
    const px = Math.random() * 512;
    const py = Math.random() * 512;
    const pr = 18 + Math.random() * 52;
    const sg = sctx.createRadialGradient(px, py, 4, px, py, pr);
    sg.addColorStop(0, 'rgba(18,20,22,0.42)');
    sg.addColorStop(1, 'rgba(18,20,22,0)');
    sctx.fillStyle = sg;
    sctx.beginPath();
    sctx.arc(px, py, pr, 0, Math.PI * 2);
    sctx.fill();

    const rg = srctx.createRadialGradient(px, py, 4, px, py, pr);
    rg.addColorStop(0, '#363636');
    rg.addColorStop(1, 'rgba(188,188,188,0)');
    srctx.fillStyle = rg;
    srctx.beginPath();
    srctx.arc(px, py, pr, 0, Math.PI * 2);
    srctx.fill();
  }
  // Expansion joints & beveled slab cracks
  sctx.strokeStyle = '#181a1d';
  sctx.lineWidth = 5;
  sbctx.strokeStyle = '#202020';
  sbctx.lineWidth = 6;
  for (let g = 0; g <= 512; g += 128) {
    sctx.beginPath();
    sctx.moveTo(g, 0);
    sctx.lineTo(g, 512);
    sctx.moveTo(0, g);
    sctx.lineTo(512, g);
    sctx.stroke();

    sbctx.beginPath();
    sbctx.moveTo(g, 0);
    sbctx.lineTo(g, 512);
    sbctx.moveTo(0, g);
    sbctx.lineTo(512, g);
    sbctx.stroke();
  }
  // Fine slab cracks
  sctx.strokeStyle = 'rgba(12,13,15,0.65)';
  sctx.lineWidth = 1.8;
  sbctx.strokeStyle = '#3a3a3a';
  sbctx.lineWidth = 2.2;
  for (let c = 0; c < 6; c++) {
    let cx = Math.random() * 512;
    let cy = Math.random() * 512;
    sctx.beginPath();
    sbctx.beginPath();
    sctx.moveTo(cx, cy);
    sbctx.moveTo(cx, cy);
    for (let k = 0; k < 5; k++) {
      cx += (Math.random() - 0.5) * 44;
      cy += (Math.random() - 0.5) * 44;
      sctx.lineTo(cx, cy);
      sbctx.lineTo(cx, cy);
    }
    sctx.stroke();
    sbctx.stroke();
  }
  const sidewalkMap = configureRepeat(new THREE.CanvasTexture(sc), maxAnisotropy, true);
  const sidewalkBump = configureRepeat(new THREE.CanvasTexture(sbc), maxAnisotropy);
  const sidewalkRoughness = configureRepeat(new THREE.CanvasTexture(src), maxAnisotropy);

  // 3. Soot-Stained Grimy Liberty City Brick (512x512)
  const [bc, bctx] = makeCanvas(512, 512);
  const [bbc, bbctx] = makeCanvas(512, 512);
  bctx.fillStyle = '#1f1d1b';
  bctx.fillRect(0, 0, 512, 512);
  bbctx.fillStyle = '#282828';
  bbctx.fillRect(0, 0, 512, 512);

  const rows = 24;
  const cols = 10;
  const bh = 512 / rows;
  const bw = 512 / cols;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (bw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const shade = 0.54 + Math.random() * 0.48;
      const warmShift = (Math.random() - 0.5) * 16;
      const cr = Math.min(255, Math.max(0, Math.floor((88 + warmShift) * shade)));
      const cg = Math.min(255, Math.max(0, Math.floor(60 * shade)));
      const cb = Math.min(255, Math.max(0, Math.floor(54 * shade)));
      const bx = col * bw + offset + 2;
      const by = r * bh + 2;
      bctx.fillStyle = `rgb(${cr},${cg},${cb})`;
      bctx.fillRect(bx, by, bw - 4, bh - 4);
      // Slight chip/weather speckle inside each brick
      bctx.fillStyle = 'rgba(0,0,0,0.16)';
      bctx.fillRect(bx + Math.random() * (bw - 10), by + Math.random() * (bh - 8), 6, 3);
      const bv = Math.floor(155 + Math.random() * 82);
      bbctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bbctx.fillRect(bx, by, bw - 4, bh - 4);
    }
  }
  // Fine grit across mortar & brick faces
  for (let i = 0; i < 6500; i++) {
    const v = 24 + Math.floor(Math.random() * 48);
    bctx.fillStyle = `rgba(${v},${v - 2},${v - 4},0.16)`;
    bctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  // Salt efflorescence faint white mineral streaks
  for (let i = 0; i < 7; i++) {
    const ex = Math.random() * 512;
    const ey = Math.random() * 320;
    const eg = bctx.createLinearGradient(0, ey, 0, ey + 90);
    eg.addColorStop(0, 'rgba(182,178,168,0.12)');
    eg.addColorStop(1, 'rgba(182,178,168,0)');
    bctx.fillStyle = eg;
    bctx.fillRect(ex, ey, 14 + Math.random() * 26, 90);
  }
  // Heavy vertical damp rain & soot streaks from roof cornice
  for (let i = 0; i < 24; i++) {
    const gx = Math.random() * 512;
    const h = 180 + Math.random() * 310;
    const gr = bctx.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, 'rgba(7,8,9,0.62)');
    gr.addColorStop(1, 'rgba(7,8,9,0)');
    bctx.fillStyle = gr;
    bctx.fillRect(gx, 0, 10 + Math.random() * 28, h);
  }
  // Dark damp splash grime rising from street level
  const botGr = bctx.createLinearGradient(0, 390, 0, 512);
  botGr.addColorStop(0, 'rgba(10,11,10,0)');
  botGr.addColorStop(1, 'rgba(10,11,10,0.58)');
  bctx.fillStyle = botGr;
  bctx.fillRect(0, 390, 512, 122);

  const brickMap = configureRepeat(new THREE.CanvasTexture(bc), maxAnisotropy, true);
  const brickBump = configureRepeat(new THREE.CanvasTexture(bbc), maxAnisotropy);

  // 4. Raw Poured Brutalist Concrete (512x512 — viaducts, curbs, plinths, barriers)
  const [cnc, cnctx] = makeCanvas(512, 512);
  const [cnbc, cnbctx] = makeCanvas(512, 512);
  cnctx.fillStyle = '#484b4f';
  cnctx.fillRect(0, 0, 512, 512);
  cnbctx.fillStyle = '#808080';
  cnbctx.fillRect(0, 0, 512, 512);
  // Formwork panel seams
  cnctx.strokeStyle = 'rgba(20,22,24,0.42)';
  cnctx.lineWidth = 3;
  cnbctx.strokeStyle = '#3c3c3c';
  cnbctx.lineWidth = 4;
  for (let y = 0; y <= 512; y += 128) {
    cnctx.beginPath();
    cnctx.moveTo(0, y);
    cnctx.lineTo(512, y);
    cnctx.stroke();
    cnbctx.beginPath();
    cnbctx.moveTo(0, y);
    cnbctx.lineTo(512, y);
    cnbctx.stroke();
  }
  // Form-tie holes
  for (let y = 64; y < 512; y += 128) {
    for (let x = 64; x < 512; x += 128) {
      cnctx.fillStyle = 'rgba(18,19,20,0.68)';
      cnctx.beginPath();
      cnctx.arc(x, y, 5, 0, Math.PI * 2);
      cnctx.fill();
      cnbctx.fillStyle = '#222222';
      cnbctx.beginPath();
      cnbctx.arc(x, y, 5, 0, Math.PI * 2);
      cnbctx.fill();
    }
  }
  for (let i = 0; i < 12000; i++) {
    const v = 50 + Math.floor(Math.random() * 48);
    cnctx.fillStyle = `rgb(${v},${v + 1},${v})`;
    cnctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    const bv = 96 + Math.floor(Math.random() * 68);
    cnbctx.fillStyle = `rgb(${bv},${bv},${bv})`;
    cnbctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  for (let i = 0; i < 18; i++) {
    const wx = Math.random() * 512;
    const wg = cnctx.createLinearGradient(0, 0, 0, 260 + Math.random() * 200);
    wg.addColorStop(0, 'rgba(14,15,13,0.45)');
    wg.addColorStop(1, 'rgba(14,15,13,0)');
    cnctx.fillStyle = wg;
    cnctx.fillRect(wx, 0, 8 + Math.random() * 24, 460);
  }
  const concreteMap = configureRepeat(new THREE.CanvasTexture(cnc), maxAnisotropy, true);
  const concreteBump = configureRepeat(new THREE.CanvasTexture(cnbc), maxAnisotropy);

  // 5. Corrugated Roll-Down Steel Shutter & Container Metal (256x256)
  const [crc, crctx] = makeCanvas(256, 256);
  const [crbc, crbctx] = makeCanvas(256, 256);
  crctx.fillStyle = '#2b3036';
  crctx.fillRect(0, 0, 256, 256);
  crbctx.fillStyle = '#808080';
  crbctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) {
    const lg = crctx.createLinearGradient(0, y, 0, y + 16);
    lg.addColorStop(0, '#171a1e');
    lg.addColorStop(0.35, '#3b414a');
    lg.addColorStop(0.75, '#2b3037');
    lg.addColorStop(1, '#121518');
    crctx.fillStyle = lg;
    crctx.fillRect(0, y, 256, 16);

    const bg = crbctx.createLinearGradient(0, y, 0, y + 16);
    bg.addColorStop(0, '#222222');
    bg.addColorStop(0.45, '#e8e8e8');
    bg.addColorStop(1, '#262626');
    crbctx.fillStyle = bg;
    crbctx.fillRect(0, y, 256, 16);
  }
  // Rust & vertical street grime streaks
  for (let i = 0; i < 12; i++) {
    const rx = Math.random() * 256;
    const rg = crctx.createLinearGradient(0, 120, 0, 256);
    rg.addColorStop(0, 'rgba(92,52,28,0)');
    rg.addColorStop(1, 'rgba(84,48,26,0.32)');
    crctx.fillStyle = rg;
    crctx.fillRect(rx, 120, 10 + Math.random() * 18, 136);
  }
  const corrugatedMap = configureRepeat(new THREE.CanvasTexture(crc), maxAnisotropy, true);
  const corrugatedBump = configureRepeat(new THREE.CanvasTexture(crbc), maxAnisotropy);

  // 6. Realistic Apartment Window Interiors (warm lit, cold lit, dark reflective)
  const buildWindowTex = (mode: 'warm' | 'cold' | 'dark'): THREE.CanvasTexture => {
    const [wc, wctx] = makeCanvas(256, 256);
    if (mode === 'warm') {
      const bg = wctx.createLinearGradient(0, 0, 0, 256);
      bg.addColorStop(0, '#3a2b1c');
      bg.addColorStop(0.45, '#b88346');
      bg.addColorStop(1, '#6b4724');
      wctx.fillStyle = bg;
      wctx.fillRect(0, 0, 256, 256);
      // Warm bedside/ceiling lamp bloom inside apartment
      const lg = wctx.createRadialGradient(132, 138, 10, 132, 138, 118);
      lg.addColorStop(0, 'rgba(255,222,158,0.92)');
      lg.addColorStop(0.55, 'rgba(218,154,78,0.45)');
      lg.addColorStop(1, 'rgba(64,42,20,0)');
      wctx.fillStyle = lg;
      wctx.fillRect(0, 0, 256, 256);
    } else if (mode === 'cold') {
      const bg = wctx.createLinearGradient(0, 0, 0, 256);
      bg.addColorStop(0, '#1e2c3a');
      bg.addColorStop(0.5, '#6d94b3');
      bg.addColorStop(1, '#283c4e');
      wctx.fillStyle = bg;
      wctx.fillRect(0, 0, 256, 256);
      const lg = wctx.createRadialGradient(110, 128, 12, 110, 128, 110);
      lg.addColorStop(0, 'rgba(202,226,246,0.88)');
      lg.addColorStop(0.6, 'rgba(104,148,184,0.38)');
      lg.addColorStop(1, 'rgba(24,36,48,0)');
      wctx.fillStyle = lg;
      wctx.fillRect(0, 0, 256, 256);
    } else {
      const bg = wctx.createLinearGradient(0, 0, 0, 256);
      bg.addColorStop(0, '#141922');
      bg.addColorStop(0.55, '#0b0e14');
      bg.addColorStop(1, '#12151c');
      wctx.fillStyle = bg;
      wctx.fillRect(0, 0, 256, 256);
      // Subtle angled city sky reflection streak
      wctx.fillStyle = 'rgba(128,148,168,0.12)';
      wctx.beginPath();
      wctx.moveTo(20, 0);
      wctx.lineTo(120, 0);
      wctx.lineTo(40, 256);
      wctx.lineTo(-20, 256);
      wctx.closePath();
      wctx.fill();
    }
    // Venetian mini-blinds / upper curtain valance
    wctx.fillStyle = mode === 'dark' ? 'rgba(6,7,10,0.45)' : 'rgba(28,22,18,0.46)';
    for (let y = 8; y < (mode === 'dark' ? 76 : 112); y += 12) {
      wctx.fillRect(0, y, 256, 5);
    }
    // Side drapes
    wctx.fillStyle = mode === 'warm' ? 'rgba(42,26,16,0.52)' : 'rgba(16,22,28,0.5)';
    wctx.fillRect(0, 0, 32, 256);
    wctx.fillRect(224, 0, 32, 256);
    // Faint dirty window pane vignette
    const vg = wctx.createRadialGradient(128, 128, 56, 128, 128, 175);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(6,7,8,0.55)');
    wctx.fillStyle = vg;
    wctx.fillRect(0, 0, 256, 256);

    const tex = new THREE.CanvasTexture(wc);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(4, maxAnisotropy);
    return tex;
  };
  const windowLitWarmMap = buildWindowTex('warm');
  const windowLitColdMap = buildWindowTex('cold');
  const windowDarkMap = buildWindowTex('dark');

  // 7. Distant Liberty City Skyline High-Rise Window Grid (256x512)
  const [skwc, skwctx] = makeCanvas(256, 512);
  skwctx.fillStyle = '#07090d';
  skwctx.fillRect(0, 0, 256, 512);
  for (let row = 0; row < 28; row++) {
    for (let col = 0; col < 12; col++) {
      const rnd = Math.random();
      if (rnd > 0.72) {
        skwctx.fillStyle =
          rnd > 0.9 ? 'rgba(154,192,224,0.82)' : rnd > 0.8 ? 'rgba(224,180,108,0.85)' : 'rgba(168,128,74,0.68)';
        skwctx.fillRect(10 + col * 20, 12 + row * 17.5, 11, 8);
      }
    }
  }
  const skylineFacadeMap = configureRepeat(new THREE.CanvasTexture(skwc), maxAnisotropy, true);

  // 8. Damp Weathered Wooden Crate + Bump (512x512)
  const [cc, cctx] = makeCanvas(512, 512);
  const [cbc, cbctx] = makeCanvas(512, 512);
  cctx.fillStyle = '#4e3522';
  cctx.fillRect(0, 0, 512, 512);
  cbctx.fillStyle = '#707070';
  cbctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 84) {
    cctx.fillStyle = y % 168 === 0 ? '#422c1b' : '#583c26';
    cctx.fillRect(0, y, 512, 78);
    cctx.fillStyle = '#160d06';
    cctx.fillRect(0, y + 78, 512, 6);
    cbctx.fillStyle = '#b8b8b8';
    cbctx.fillRect(0, y, 512, 78);
    cbctx.fillStyle = '#202020';
    cbctx.fillRect(0, y + 78, 512, 6);
  }
  // Fine wood grain lines & knots
  for (let i = 0; i < 160; i++) {
    const gy = Math.random() * 512;
    cctx.fillStyle = 'rgba(20,12,6,0.18)';
    cctx.fillRect(0, gy, 512, 2);
  }
  cctx.strokeStyle = '#28180c';
  cctx.lineWidth = 42;
  cctx.strokeRect(21, 21, 470, 470);
  cctx.beginPath();
  cctx.moveTo(28, 28);
  cctx.lineTo(484, 484);
  cctx.stroke();

  cbctx.strokeStyle = '#efefef';
  cbctx.lineWidth = 42;
  cbctx.strokeRect(21, 21, 470, 470);
  cbctx.beginPath();
  cbctx.moveTo(28, 28);
  cbctx.lineTo(484, 484);
  cbctx.stroke();

  // Corner nail heads & subtle cargo stencil
  cctx.fillStyle = '#171311';
  for (const [nx, ny] of [
    [22, 22], [490, 22], [22, 490], [490, 490], [256, 22], [256, 490],
  ] as [number, number][]) {
    cctx.beginPath();
    cctx.arc(nx, ny, 7, 0, Math.PI * 2);
    cctx.fill();
  }
  cctx.fillStyle = 'rgba(18,12,8,0.42)';
  cctx.font = '800 38px monospace';
  cctx.textAlign = 'center';
  cctx.fillText('LC-PORT', 256, 138);

  const crateMap = new THREE.CanvasTexture(cc);
  crateMap.colorSpace = THREE.SRGBColorSpace;
  crateMap.anisotropy = maxAnisotropy;

  const crateBump = new THREE.CanvasTexture(cbc);
  crateBump.anisotropy = maxAnisotropy;

  // 9. Grounded Contact Shadow
  const [shc, shctx] = makeCanvas(128, 128);
  const sg = shctx.createRadialGradient(64, 64, 6, 64, 64, 58);
  sg.addColorStop(0, 'rgba(0,0,0,0.82)');
  sg.addColorStop(0.55, 'rgba(0,0,0,0.38)');
  sg.addColorStop(1, 'rgba(0,0,0,0)');
  shctx.fillStyle = sg;
  shctx.fillRect(0, 0, 128, 128);
  const shadowMap = new THREE.CanvasTexture(shc);

  // 10. Volumetric Streetlamp Cone Gradient
  const [conc, conctx] = makeCanvas(64, 256);
  const cg = conctx.createLinearGradient(0, 0, 0, 256);
  cg.addColorStop(0, 'rgba(232,175,92,0.52)');
  cg.addColorStop(0.32, 'rgba(218,158,76,0.2)');
  cg.addColorStop(0.75, 'rgba(180,130,64,0.06)');
  cg.addColorStop(1, 'rgba(180,130,64,0)');
  conctx.fillStyle = cg;
  conctx.fillRect(0, 0, 64, 256);
  const coneMap = new THREE.CanvasTexture(conc);
  coneMap.colorSpace = THREE.SRGBColorSpace;

  // 11. Streetlamp Bulb Halo
  const [hc, hctx] = makeCanvas(128, 128);
  const hg = hctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  hg.addColorStop(0, 'rgba(255,220,152,0.95)');
  hg.addColorStop(0.28, 'rgba(224,158,68,0.46)');
  hg.addColorStop(0.65, 'rgba(168,108,38,0.12)');
  hg.addColorStop(1, 'rgba(168,108,38,0)');
  hctx.fillStyle = hg;
  hctx.fillRect(0, 0, 128, 128);
  const haloMap = new THREE.CanvasTexture(hc);
  haloMap.colorSpace = THREE.SRGBColorSpace;

  // 12. Low-lying Drifting Alley Mist Sprite
  const [mc, mctx] = makeCanvas(256, 128);
  const mg = mctx.createRadialGradient(128, 64, 12, 128, 64, 118);
  mg.addColorStop(0, 'rgba(148,163,184,0.26)');
  mg.addColorStop(0.55, 'rgba(100,116,139,0.1)');
  mg.addColorStop(1, 'rgba(71,85,105,0)');
  mctx.fillStyle = mg;
  mctx.fillRect(0, 0, 256, 128);
  const mistMap = new THREE.CanvasTexture(mc);
  mistMap.colorSpace = THREE.SRGBColorSpace;

  // 13. Subtle Woven Cloth / Jacket Fabric Bump Map
  const [fc, fctx] = makeCanvas(128, 128);
  fctx.fillStyle = '#808080';
  fctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 2) {
    fctx.fillStyle = y % 4 === 0 ? '#969696' : '#6c6c6c';
    fctx.fillRect(0, y, 128, 1);
  }
  for (let x = 0; x < 128; x += 2) {
    fctx.fillStyle = x % 4 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)';
    fctx.fillRect(x, 0, 1, 128);
  }
  const fabricBump = configureRepeat(new THREE.CanvasTexture(fc), maxAnisotropy, false, 3, 3);

  // 14. Pebbled Rain-Damp Leather Bump Map (for jackets & boots)
  const [lc, lctx] = makeCanvas(128, 128);
  lctx.fillStyle = '#7e7e7e';
  lctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 2400; i++) {
    const lx = Math.random() * 128;
    const ly = Math.random() * 128;
    const r = 0.8 + Math.random() * 1.4;
    const v = 96 + Math.floor(Math.random() * 68);
    lctx.fillStyle = `rgb(${v},${v},${v})`;
    lctx.beginPath();
    lctx.arc(lx, ly, r, 0, Math.PI * 2);
    lctx.fill();
  }
  lctx.strokeStyle = 'rgba(30,30,30,0.45)';
  lctx.lineWidth = 1.2;
  lctx.setLineDash([3, 3]);
  lctx.strokeRect(4, 4, 120, 120);
  const leatherBump = configureRepeat(new THREE.CanvasTexture(lc), maxAnisotropy, false, 2, 2);

  // 15. Diagonal Twill Denim Bump Map
  const [dc, dctx] = makeCanvas(128, 128);
  dctx.fillStyle = '#7c7c7c';
  dctx.fillRect(0, 0, 128, 128);
  dctx.strokeStyle = 'rgba(175,175,175,0.28)';
  dctx.lineWidth = 1;
  for (let i = -128; i < 256; i += 3) {
    dctx.beginPath();
    dctx.moveTo(i, 0);
    dctx.lineTo(i + 128, 128);
    dctx.stroke();
  }
  for (let i = 0; i < 1200; i++) {
    const v = 95 + Math.floor(Math.random() * 55);
    dctx.fillStyle = `rgba(${v},${v},${v},0.22)`;
    dctx.fillRect(Math.random() * 128, Math.random() * 128, 2, 1);
  }
  const denimBump = configureRepeat(new THREE.CanvasTexture(dc), maxAnisotropy, false, 3, 3);

  // 16. Subtle Organic Human Skin Pore Bump Map
  const [skc, skctx] = makeCanvas(128, 128);
  skctx.fillStyle = '#808080';
  skctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 3600; i++) {
    const v = 108 + Math.floor(Math.random() * 44);
    skctx.fillStyle = `rgb(${v},${v},${v})`;
    skctx.fillRect(Math.random() * 128, Math.random() * 128, 1.5, 1.5);
  }
  const skinBump = configureRepeat(new THREE.CanvasTexture(skc), maxAnisotropy, false, 2, 2);

  return {
    asphaltMap,
    asphaltBump,
    asphaltRoughness,
    sidewalkMap,
    sidewalkBump,
    sidewalkRoughness,
    brickMap,
    brickBump,
    concreteMap,
    concreteBump,
    corrugatedMap,
    corrugatedBump,
    windowLitWarmMap,
    windowLitColdMap,
    windowDarkMap,
    skylineFacadeMap,
    crateMap,
    crateBump,
    fabricBump,
    leatherBump,
    denimBump,
    skinBump,
    shadowMap,
    coneMap,
    haloMap,
    mistMap,
    dispose: () => {
      asphaltMap.dispose();
      asphaltBump.dispose();
      asphaltRoughness.dispose();
      sidewalkMap.dispose();
      sidewalkBump.dispose();
      sidewalkRoughness.dispose();
      brickMap.dispose();
      brickBump.dispose();
      concreteMap.dispose();
      concreteBump.dispose();
      corrugatedMap.dispose();
      corrugatedBump.dispose();
      windowLitWarmMap.dispose();
      windowLitColdMap.dispose();
      windowDarkMap.dispose();
      skylineFacadeMap.dispose();
      crateMap.dispose();
      crateBump.dispose();
      fabricBump.dispose();
      leatherBump.dispose();
      denimBump.dispose();
      skinBump.dispose();
      shadowMap.dispose();
      coneMap.dispose();
      haloMap.dispose();
      mistMap.dispose();
    },
  };
}

export function createWeaponMesh(kind: WeaponKind, skin?: WeaponSkinDef): THREE.Group {
  const g = new THREE.Group();
  if (kind === 'fists') return g;

  const def = WEAPONS[kind];
  const custom = skin && skin.id !== 'factory' ? skin : null;
  const matHandle = new THREE.MeshStandardMaterial({
    color: custom ? custom.handleColor : def.handleColor,
    roughness: custom ? 0.72 : 0.82,
    metalness: custom ? 0.14 : kind === 'crowbar' ? 0.55 : 0.08,
  });
  const matMetal = custom
    ? new THREE.MeshPhysicalMaterial({
        color: custom.bladeColor,
        roughness: custom.roughness,
        metalness: custom.metalness,
        clearcoat: custom.clearcoat ?? 0.3,
        clearcoatRoughness: Math.max(0.06, custom.roughness * 0.55),
        emissive: custom.emissive ? new THREE.Color(custom.emissive) : new THREE.Color('#000000'),
        emissiveIntensity: custom.emissiveIntensity ?? 0,
      })
    : new THREE.MeshStandardMaterial({
        color: def.bladeColor,
        roughness: kind === 'bat' ? 0.68 : 0.28,
        metalness: kind === 'bat' ? 0.02 : 0.86,
      });

  if (kind === 'bat') {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.34, 12), matHandle);
    grip.position.y = 0.14;
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.038, 12), matHandle);
    knob.position.y = -0.04;
    const taper = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.028, 0.68, 14), matMetal);
    taper.position.y = 0.62;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 8), matMetal);
    tip.scale.y = 0.55;
    tip.position.y = 0.96;
    [grip, knob, taper, tip].forEach((m) => {
      m.castShadow = true;
      g.add(m);
    });
  } else if (kind === 'pipe') {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.3, 12), matHandle);
    grip.position.y = 0.12;
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.05, 14), matMetal);
    pipe.position.y = 0.5;
    const coupler = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.048, 0.1, 14),
      new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.38, metalness: 0.82 })
    );
    coupler.position.y = 0.94;
    const elbow = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.16, 12), matMetal);
    elbow.rotation.z = Math.PI / 2;
    elbow.position.set(0.07, 1.0, 0);
    [grip, pipe, coupler, elbow].forEach((m) => {
      m.castShadow = true;
      g.add(m);
    });
  } else if (kind === 'crowbar') {
    // Classic hexagonal red-painted steel crowbar with curved hook & flat chisel tail
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.88, 6), matHandle);
    shaft.position.y = 0.38;
    const hook = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.024, 6, 14, Math.PI * 0.92),
      matMetal
    );
    hook.position.set(0.1, 0.82, 0);
    hook.rotation.z = Math.PI * 0.06;
    const chiselTip = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.14, 0.02), matMetal);
    chiselTip.position.set(-0.02, -0.09, 0);
    chiselTip.rotation.z = 0.32;
    [shaft, hook, chiselTip].forEach((m) => {
      m.castShadow = true;
      g.add(m);
    });
  } else if (kind === 'knife') {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.2, 10), matHandle);
    grip.position.y = 0.07;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.024, 0.045), matMetal);
    guard.position.y = 0.18;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.32, 0.055), matMetal);
    blade.position.y = 0.34;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 4), matMetal);
    tip.scale.set(0.32, 1, 1.15);
    tip.position.y = 0.56;
    [grip, guard, blade, tip].forEach((m) => {
      m.castShadow = true;
      g.add(m);
    });
  } else if (kind === 'hammer') {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, 1.16, 10), matHandle);
    handle.position.y = 0.52;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.4), matMetal);
    head.position.y = 1.04;
    const faceA = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.06, 8), matMetal);
    faceA.rotation.x = Math.PI / 2;
    faceA.position.set(0, 1.04, 0.22);
    const faceB = faceA.clone();
    faceB.position.z = -0.22;
    [handle, head, faceA, faceB].forEach((m) => {
      m.castShadow = true;
      g.add(m);
    });
  }

  return g;
}

export interface FighterRig {
  root: THREE.Group;
  body: THREE.Group;
  upperBody: THREE.Group;
  headGroup: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftShin: THREE.Group;
  rightShin: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftForearm: THREE.Group;
  rightForearm: THREE.Group;
  weaponAnchor: THREE.Group;
  shadow: THREE.Mesh;
  telegraphRing: THREE.Mesh;
  hpBarGroup: THREE.Group;
  hpBarFill: THREE.Mesh;
  materials: THREE.MeshStandardMaterial[];
  baseColors: THREE.Color[];
  currentWeapon: WeaponKind;
}

export interface FighterAppearance {
  jacketColor: string;
  accentColor: string;
  pantsColor: string;
  skinColor: string;
  shoeColor: string;
  hairColor: string;
  headwear?: 'beanie' | 'cap' | 'none';
  scale: number;
  isPlayer: boolean;
}

export interface FighterTextures {
  fabricBump?: THREE.CanvasTexture;
  leatherBump?: THREE.CanvasTexture;
  denimBump?: THREE.CanvasTexture;
  skinBump?: THREE.CanvasTexture;
}

export function createFighterRig(
  app: FighterAppearance,
  shadowMap: THREE.CanvasTexture,
  textures?: FighterTextures | THREE.CanvasTexture
): FighterRig {
  const tex: FighterTextures =
    textures && 'isTexture' in textures ? { fabricBump: textures } : textures || {};
  const fabricBump = tex.fabricBump;
  const leatherBump = tex.leatherBump || fabricBump;
  const denimBump = tex.denimBump || fabricBump;
  const skinBump = tex.skinBump;

  const root = new THREE.Group();
  root.scale.setScalar(app.scale);

  // Soft contact shadow grounded on wet asphalt
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.32, 0.84),
    new THREE.MeshBasicMaterial({
      map: shadowMap,
      transparent: true,
      depthWrite: false,
      opacity: 0.84,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  root.add(shadow);

  // Subtle muted telegraph indicator for enemy heavy wind-ups
  const telegraphRing = new THREE.Mesh(
    new THREE.RingGeometry(0.56, 0.68, 28),
    new THREE.MeshBasicMaterial({
      color: '#b91c1c',
      transparent: true,
      opacity: 0.68,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  telegraphRing.rotation.x = -Math.PI / 2;
  telegraphRing.position.y = 0.024;
  telegraphRing.visible = false;
  root.add(telegraphRing);

  const materials: THREE.MeshStandardMaterial[] = [];
  const baseColors: THREE.Color[] = [];
  const track = <T extends THREE.MeshStandardMaterial>(mat: T): T => {
    materials.push(mat);
    baseColors.push(mat.color.clone());
    return mat;
  };

  // Rain-damp leather/waxed-cotton sheen on outerwear so sodium streetlamps catch shoulders & creases
  const jacketMat = track(
    new THREE.MeshPhysicalMaterial({
      color: app.jacketColor,
      bumpMap: app.isPlayer ? leatherBump : fabricBump,
      bumpScale: app.isPlayer ? 0.018 : 0.015,
      roughness: app.isPlayer ? 0.56 : 0.78,
      metalness: app.isPlayer ? 0.08 : 0.04,
      clearcoat: app.isPlayer ? 0.38 : 0.14,
      clearcoatRoughness: app.isPlayer ? 0.42 : 0.68,
    })
  );
  const accentMat = track(
    new THREE.MeshStandardMaterial({
      color: app.accentColor,
      bumpMap: fabricBump,
      bumpScale: 0.014,
      roughness: 0.84,
      metalness: 0.04,
    })
  );
  const pantsMat = track(
    new THREE.MeshStandardMaterial({
      color: app.pantsColor,
      bumpMap: denimBump,
      bumpScale: 0.016,
      roughness: 0.9,
      metalness: 0.02,
    })
  );
  const skinMat = track(
    new THREE.MeshPhysicalMaterial({
      color: app.skinColor,
      bumpMap: skinBump,
      bumpScale: 0.004,
      roughness: 0.58,
      metalness: 0.0,
      clearcoat: 0.12,
      clearcoatRoughness: 0.75,
    })
  );
  const shoeMat = track(
    new THREE.MeshPhysicalMaterial({
      color: app.shoeColor,
      bumpMap: leatherBump,
      bumpScale: 0.009,
      roughness: 0.38,
      metalness: 0.14,
      clearcoat: 0.36,
      clearcoatRoughness: 0.32,
    })
  );
  const hairMat = track(
    new THREE.MeshStandardMaterial({ color: app.hairColor, roughness: 0.92, metalness: 0.0 })
  );
  const ribMat = new THREE.MeshStandardMaterial({
    color: '#101216',
    bumpMap: fabricBump,
    bumpScale: 0.016,
    roughness: 0.92,
  });
  const leatherDarkMat = new THREE.MeshPhysicalMaterial({
    color: '#111115',
    bumpMap: leatherBump,
    bumpScale: 0.01,
    roughness: 0.4,
    metalness: 0.2,
    clearcoat: 0.28,
    clearcoatRoughness: 0.4,
  });
  const soleMat = new THREE.MeshStandardMaterial({ color: '#09090b', roughness: 0.95 });
  const metalTrimMat = new THREE.MeshStandardMaterial({
    color: '#9aa4b2',
    roughness: 0.24,
    metalness: 0.92,
  });

  const body = new THREE.Group();
  root.add(body);

  // Two-segment articulated leg: thigh -> knee crease -> sculpted calf -> cuff -> detailed street boot
  const makeLeg = (offsetZ: number) => {
    const leg = new THREE.Group();
    leg.position.set(0, 0.9, offsetZ);

    const thighPts = [
      new THREE.Vector2(0.0, -0.44),
      new THREE.Vector2(0.088, -0.42),
      new THREE.Vector2(0.104, -0.22),
      new THREE.Vector2(0.122, -0.04),
      new THREE.Vector2(0.114, 0.03),
      new THREE.Vector2(0.0, 0.04),
    ];
    const thigh = new THREE.Mesh(new THREE.LatheGeometry(thighPts, 14), pantsMat);
    thigh.scale.set(1.04, 1, 0.96);
    thigh.castShadow = true;
    thigh.receiveShadow = true;

    // Subtle knee cap crease & side cargo seam
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), pantsMat);
    knee.scale.set(1.06, 0.92, 0.96);
    knee.position.set(0.012, -0.43, 0);

    const shin = new THREE.Group();
    shin.position.y = -0.43;

    const calfPts = [
      new THREE.Vector2(0.0, -0.37),
      new THREE.Vector2(0.068, -0.35),
      new THREE.Vector2(0.082, -0.2),
      new THREE.Vector2(0.094, -0.09),
      new THREE.Vector2(0.086, 0.01),
      new THREE.Vector2(0.0, 0.02),
    ];
    const calf = new THREE.Mesh(new THREE.LatheGeometry(calfPts, 14), pantsMat);
    calf.scale.set(1.02, 1, 0.95);
    calf.castShadow = true;
    calf.receiveShadow = true;

    // Folded denim cuff sitting flush above boot collar
    const ankleCuff = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.019, 8, 16), pantsMat);
    ankleCuff.rotation.x = Math.PI / 2;
    ankleCuff.position.y = -0.335;

    // High-top street / combat boot
    const bootCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.069, 0.076, 0.09, 12), shoeMat);
    bootCollar.position.set(0.0, -0.375, 0);
    bootCollar.castShadow = true;

    const heelCounter = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.082, 0.095, 12), shoeMat);
    heelCounter.scale.set(1.12, 1, 0.96);
    heelCounter.position.set(-0.012, -0.41, 0);
    heelCounter.castShadow = true;

    const vamp = new THREE.Mesh(new THREE.SphereGeometry(0.076, 12, 10), shoeMat);
    vamp.scale.set(1.56, 0.68, 0.96);
    vamp.position.set(0.108, -0.422, 0);
    vamp.castShadow = true;

    // Lace tongue strip & eyelets
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.028, 0.056), leatherDarkMat);
    tongue.rotation.z = -0.42;
    tongue.position.set(0.072, -0.372, 0);
    const laceRowA = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.009, 0.062), metalTrimMat);
    laceRowA.position.set(0.062, -0.352, 0);
    const laceRowB = laceRowA.clone();
    laceRowB.position.set(0.095, -0.378, 0);

    // Welt seam + treaded lug sole
    const welt = new THREE.Mesh(new THREE.BoxGeometry(0.305, 0.014, 0.158), leatherDarkMat);
    welt.position.set(0.055, -0.442, 0);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.315, 0.032, 0.162), soleMat);
    sole.position.set(0.058, -0.46, 0);
    const heelLug = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.018, 0.158), soleMat);
    heelLug.position.set(-0.042, -0.474, 0);

    shin.add(calf, ankleCuff, bootCollar, heelCounter, vamp, tongue, laceRowA, laceRowB, welt, sole, heelLug);
    leg.add(thigh, knee, shin);
    return { leg, shin };
  };

  const leftL = makeLeg(-0.135);
  const rightL = makeLeg(0.135);
  body.add(leftL.leg, rightL.leg);

  // Pelvis / hips + belt + belt loops + buckle + back pocket seam hints
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.226, 0.214, 0.2, 18), pantsMat);
  pelvis.scale.set(0.75, 1, 1.12);
  pelvis.position.y = 0.875;
  pelvis.castShadow = true;
  pelvis.receiveShadow = true;
  body.add(pelvis);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.232, 0.228, 0.068, 18), leatherDarkMat);
  belt.scale.set(0.77, 1, 1.135);
  belt.position.y = 0.94;
  const buckleFrame = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.062, 0.084), metalTrimMat);
  buckleFrame.position.set(0.184, 0.94, 0);
  const bucklePin = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.014, 0.042), leatherDarkMat);
  bucklePin.position.set(0.188, 0.94, 0);
  body.add(belt, buckleFrame, bucklePin);

  for (const ang of [-2.4, -0.75, 0.75, 2.4]) {
    const loop = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.082, 0.028), pantsMat);
    loop.position.set(Math.cos(ang) * 0.175, 0.94, Math.sin(ang) * 0.258);
    loop.rotation.y = -ang;
    body.add(loop);
  }

  // Independent upper-body pivot at waist for natural breathing, torso counter-twist & punch follow-through
  const upperBody = new THREE.Group();
  upperBody.position.y = 0.94;
  body.add(upperBody);

  // Ribbed knit jacket hem cuff resting cleanly over the belt
  const hemRib = new THREE.Mesh(new THREE.CylinderGeometry(0.224, 0.23, 0.065, 18), ribMat);
  hemRib.scale.set(0.76, 1, 1.14);
  hemRib.position.y = 0.03;
  upperBody.add(hemRib);

  // Athletic tapered torso (LatheGeometry with natural chest fullness, lats & shoulder slope)
  const torsoPts = [
    new THREE.Vector2(0.0, 0.02),
    new THREE.Vector2(0.218, 0.05),
    new THREE.Vector2(0.212, 0.16),
    new THREE.Vector2(0.244, 0.31),
    new THREE.Vector2(0.286, 0.47),
    new THREE.Vector2(0.278, 0.57),
    new THREE.Vector2(0.21, 0.635),
    new THREE.Vector2(0.125, 0.66),
    new THREE.Vector2(0.0, 0.665),
  ];
  const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 20), jacketMat);
  torso.scale.set(0.73, 1.0, 1.14);
  torso.position.y = 0.02;
  torso.castShadow = true;
  torso.receiveShadow = true;
  upperBody.add(torso);

  // Sculpted pectoral contour plates for subtle realistic chest mass
  for (const sz of [-0.115, 0.115]) {
    const pec = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), jacketMat);
    pec.scale.set(0.62, 0.72, 1.08);
    pec.position.set(0.145, 0.46, sz);
    upperBody.add(pec);
  }

  // Inner hoodie front strip, metallic zipper track, slider pull & drawstrings
  const placket = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.58, 0.122), accentMat);
  placket.position.set(0.162, 0.34, 0);
  const zipLine = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.57, 0.014), metalTrimMat);
  zipLine.position.set(0.172, 0.34, 0);
  const zipPull = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.036, 0.022), metalTrimMat);
  zipPull.position.set(0.222, 0.54, 0);
  upperBody.add(placket, zipLine, zipPull);

  for (const sz of [-0.052, 0.052]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.19, 6), ribMat);
    cord.position.set(0.205, 0.51, sz);
    cord.rotation.z = -0.14;
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.007, 0.024, 6), metalTrimMat);
    tip.position.set(0.218, 0.415, sz);
    upperBody.add(cord, tip);
  }

  // Angled chest welt pockets + jacket lapels
  for (const sz of [-0.15, 0.15]) {
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.085, 0.095), ribMat);
    pocket.position.set(0.19, 0.43, sz);
    pocket.rotation.y = sz < 0 ? 0.38 : -0.38;
    const pocketZip = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.012, 0.082), metalTrimMat);
    pocketZip.position.set(0.195, 0.462, sz);
    pocketZip.rotation.y = sz < 0 ? 0.38 : -0.38;
    upperBody.add(pocket, pocketZip);
  }

  // Turned collar + dropped hoodie fold on upper back
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.045, 10, 18), jacketMat);
  collar.rotation.x = Math.PI / 2 + 0.16;
  collar.position.set(-0.008, 0.64, 0);
  collar.castShadow = true;
  upperBody.add(collar);

  const innerCollar = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.03, 8, 16), accentMat);
  innerCollar.rotation.x = Math.PI / 2 + 0.12;
  innerCollar.position.set(-0.005, 0.662, 0);
  upperBody.add(innerCollar);

  const hoodBack = new THREE.Mesh(new THREE.SphereGeometry(0.148, 14, 10), accentMat);
  hoodBack.scale.set(0.68, 0.56, 1.22);
  hoodBack.position.set(-0.152, 0.585, 0);
  hoodBack.castShadow = true;
  upperBody.add(hoodBack);

  // Muscular shoulder caps (deltoids) + stitched seam epaulettes
  for (const sz of [-0.28, 0.28]) {
    const delt = new THREE.Mesh(new THREE.SphereGeometry(0.118, 14, 12), jacketMat);
    delt.scale.set(0.96, 1.06, 0.92);
    delt.position.set(0, 0.54, sz);
    delt.castShadow = true;
    upperBody.add(delt);
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.018, 0.11), leatherDarkMat);
    seam.position.set(0, 0.642, sz * 0.78);
    seam.rotation.x = sz < 0 ? 0.22 : -0.22;
    upperBody.add(seam);
  }

  // Anatomical neck with subtle sternocleidomastoid muscle cords
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.088, 0.16, 14), skinMat);
  neck.position.set(0.012, 0.7, 0);
  upperBody.add(neck);
  for (const sz of [-0.044, 0.044]) {
    const tendon = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.14, 8), skinMat);
    tendon.position.set(0.048, 0.695, sz);
    tendon.rotation.z = 0.22;
    tendon.rotation.x = sz < 0 ? 0.24 : -0.24;
    upperBody.add(tendon);
  }

  // Sculpted realistic human head
  const headGroup = new THREE.Group();
  headGroup.position.set(0.018, 0.87, 0);
  upperBody.add(headGroup);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.156, 20, 16), skinMat);
  cranium.scale.set(1.07, 1.15, 0.88);
  cranium.castShadow = true;
  headGroup.add(cranium);

  // Sculpted cheekbones
  for (const sz of [-0.082, 0.082]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), skinMat);
    cheek.scale.set(0.95, 0.65, 0.72);
    cheek.position.set(0.105, -0.012, sz);
    headGroup.add(cheek);
  }

  // Tapered jawline + rounded chin
  const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.116, 0.072, 0.125, 14), skinMat);
  jaw.scale.set(1.04, 1, 0.84);
  jaw.position.set(0.032, -0.095, 0);
  jaw.castShadow = true;
  headGroup.add(jaw);

  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), skinMat);
  chin.scale.set(1.05, 0.72, 0.86);
  chin.position.set(0.082, -0.142, 0);
  headGroup.add(chin);

  // Subtle 5-o'clock shadow / rugged beard stubble (heavier on street thugs)
  const stubbleMat = new THREE.MeshStandardMaterial({
    color: app.hairColor,
    roughness: 0.96,
    transparent: true,
    opacity: app.isPlayer ? 0.2 : 0.42,
  });
  const stubble = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.074, 0.082, 14), stubbleMat);
  stubble.scale.set(1.06, 1, 0.86);
  stubble.position.set(0.038, -0.106, 0);
  headGroup.add(stubble);

  // Sculpted nose (bridge + tip + nostril wings)
  const noseBridge = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.024, 0.072, 8), skinMat);
  noseBridge.rotation.z = 0.22;
  noseBridge.position.set(0.162, 0.008, 0);
  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), skinMat);
  noseTip.scale.set(1.15, 0.82, 0.96);
  noseTip.position.set(0.18, -0.026, 0);
  headGroup.add(noseBridge, noseTip);
  for (const sz of [-0.016, 0.016]) {
    const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.013, 6, 6), skinMat);
    nostril.position.set(0.168, -0.032, sz);
    headGroup.add(nostril);
  }

  // Contoured lips (distinct upper/lower lip shading)
  const upperLip = new THREE.Mesh(
    new THREE.SphereGeometry(0.034, 10, 6),
    new THREE.MeshStandardMaterial({ color: '#6b4540', roughness: 0.72 })
  );
  upperLip.scale.set(0.55, 0.26, 1.05);
  upperLip.position.set(0.148, -0.078, 0);
  const lowerLip = new THREE.Mesh(
    new THREE.SphereGeometry(0.032, 10, 6),
    new THREE.MeshStandardMaterial({ color: '#7d524c', roughness: 0.62 })
  );
  lowerLip.scale.set(0.58, 0.3, 0.96);
  lowerLip.position.set(0.146, -0.09, 0);
  headGroup.add(upperLip, lowerLip);

  // Detailed ears (outer helix + inner shade)
  const earInnerMat = new THREE.MeshStandardMaterial({ color: '#8a6958', roughness: 0.88 });
  for (const sz of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), skinMat);
    ear.scale.set(0.52, 1.18, 0.62);
    ear.position.set(-0.012, -0.008, sz * 0.138);
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), earInnerMat);
    inner.scale.set(0.4, 0.85, 0.5);
    inner.position.set(-0.008, -0.008, sz * 0.148);
    headGroup.add(ear, inner);
  }

  // Rounded brow ridge + multi-layer living eyes (sclera + iris + pupil + specular catchlight)
  const browGeo = new THREE.SphereGeometry(0.036, 10, 6);
  const browBone = new THREE.Mesh(browGeo, skinMat);
  browBone.scale.set(0.85, 0.42, 2.35);
  browBone.position.set(0.146, 0.048, 0);
  headGroup.add(browBone);

  const scleraMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.25 });
  const irisMat = new THREE.MeshStandardMaterial({
    color: app.isPlayer ? '#3b4f61' : '#3a2d24',
    roughness: 0.2,
  });
  const pupilMat = new THREE.MeshBasicMaterial({ color: '#050608' });
  const glintMat = new THREE.MeshBasicMaterial({ color: '#e2e8f0' });
  const eyelidMat = new THREE.MeshStandardMaterial({ color: '#5b3f36', roughness: 0.8 });

  for (const sz of [-0.052, 0.052]) {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), scleraMat);
    sclera.scale.set(0.62, 0.72, 1.0);
    sclera.position.set(0.148, 0.02, sz);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 8), irisMat);
    iris.scale.set(0.55, 0.9, 0.9);
    iris.position.set(0.157, 0.02, sz);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.007, 6, 6), pupilMat);
    pupil.position.set(0.162, 0.02, sz);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.0032, 6, 6), glintMat);
    glint.position.set(0.166, 0.025, sz + (sz < 0 ? 0.004 : -0.004));

    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.008, 0.046), eyelidMat);
    lid.position.set(0.154, 0.032, sz);
    lid.rotation.x = sz < 0 ? -0.08 : 0.08;

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.013, 0.058), hairMat);
    brow.position.set(0.161, 0.054, sz);
    brow.rotation.x = sz < 0 ? -0.15 : 0.15;

    headGroup.add(sclera, iris, pupil, glint, lid, brow);
  }

  // Fitted headwear / layered hair
  if (app.headwear === 'beanie') {
    const beanie = new THREE.Mesh(
      new THREE.SphereGeometry(0.167, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.59),
      accentMat
    );
    beanie.scale.set(1.07, 1.07, 0.9);
    beanie.position.set(-0.008, 0.038, 0);
    beanie.castShadow = true;
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.156, 0.031, 10, 20), accentMat);
    cuff.rotation.x = Math.PI / 2 + 0.05;
    cuff.scale.set(1.07, 0.9, 1);
    cuff.position.set(-0.008, 0.058, 0);
    const patch = new THREE.Mesh(
      new THREE.BoxGeometry(0.016, 0.034, 0.044),
      new THREE.MeshStandardMaterial({ color: '#111216', roughness: 0.88 })
    );
    patch.position.set(0.158, 0.068, 0.085);
    patch.rotation.y = -0.5;
    // Slight hair peeking at nape & temples
    const nape = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 8), hairMat);
    nape.scale.set(0.65, 0.58, 0.82);
    nape.position.set(-0.08, -0.025, 0);
    headGroup.add(beanie, cuff, patch, nape);
  } else if (app.headwear === 'cap') {
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.166, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
      accentMat
    );
    dome.scale.set(1.07, 1.0, 0.9);
    dome.position.y = 0.04;
    dome.castShadow = true;
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.168, 0.018, 16, 1, false, -0.92, 1.84),
      accentMat
    );
    brim.rotation.y = Math.PI / 2;
    brim.rotation.z = 0.1;
    brim.position.set(0.125, 0.046, 0);
    const crownBtn = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), ribMat);
    crownBtn.position.set(0, 0.205, 0);
    headGroup.add(dome, brim, crownBtn);
  } else {
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.165, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
      hairMat
    );
    hair.scale.set(1.08, 1.08, 0.91);
    hair.position.set(-0.018, 0.036, 0);
    hair.castShadow = true;
    const fringe = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 8), hairMat);
    fringe.scale.set(0.88, 0.44, 1.15);
    fringe.position.set(0.068, 0.125, 0);
    fringe.rotation.z = -0.22;
    headGroup.add(hair, fringe);
  }

  // Two-segment articulated arm with tapered sleeves, field watch & sculpted gloved hands
  const makeArm = (offsetZ: number, isWeaponHand: boolean) => {
    const arm = new THREE.Group();
    arm.position.set(0, 0.53, offsetZ);

    const upperArmPts = [
      new THREE.Vector2(0.0, -0.3),
      new THREE.Vector2(0.068, -0.28),
      new THREE.Vector2(0.08, -0.14),
      new THREE.Vector2(0.086, -0.02),
      new THREE.Vector2(0.0, 0.02),
    ];
    const upperArm = new THREE.Mesh(new THREE.LatheGeometry(upperArmPts, 12), jacketMat);
    upperArm.castShadow = true;

    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.067, 10, 8), jacketMat);
    elbow.position.y = -0.3;

    const forearm = new THREE.Group();
    forearm.position.y = -0.3;

    const forePts = [
      new THREE.Vector2(0.0, -0.27),
      new THREE.Vector2(0.052, -0.255),
      new THREE.Vector2(0.064, -0.12),
      new THREE.Vector2(0.068, 0.0),
      new THREE.Vector2(0.0, 0.015),
    ];
    const foreMesh = new THREE.Mesh(new THREE.LatheGeometry(forePts, 12), jacketMat);
    foreMesh.castShadow = true;

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.052, 0.055, 12), ribMat);
    cuff.position.y = -0.258;

    const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.044, 0.042, 10), skinMat);
    wrist.position.y = -0.292;

    // Subtle field wristwatch on player's left wrist
    if (app.isPlayer && !isWeaponHand) {
      const watchStrap = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.009, 6, 14), leatherDarkMat);
      watchStrap.rotation.x = Math.PI / 2;
      watchStrap.position.y = -0.29;
      const watchFace = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.012, 12), metalTrimMat);
      watchFace.rotation.z = Math.PI / 2;
      watchFace.position.set(0.042, -0.29, 0);
      forearm.add(watchStrap, watchFace);
    }

    // Articulated fingerless-glove hand (palm + knuckle guard + 4 curled fingers + thumb)
    const gloveMat = app.isPlayer ? leatherDarkMat : skinMat;
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.074, 0.058), gloveMat);
    palm.position.set(0.006, -0.328, 0);
    palm.castShadow = true;

    const knuckleBar = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.036, 0.064), leatherDarkMat);
    knuckleBar.position.set(0.036, -0.34, 0);

    // 4 sculpted curled finger pads
    const fingerMat = skinMat;
    for (let fi = 0; fi < 4; fi++) {
      const fz = -0.021 + fi * 0.014;
      const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0075, 0.038, 6), fingerMat);
      finger.position.set(0.026, -0.365, fz);
      finger.rotation.z = -0.45;
      forearm.add(finger);
    }

    const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.01, 0.046, 6), skinMat);
    thumb.position.set(0.038, -0.322, offsetZ < 0 ? 0.034 : -0.034);
    thumb.rotation.z = -0.58;

    forearm.add(foreMesh, cuff, wrist, palm, knuckleBar, thumb);

    let weaponAnchor: THREE.Group | null = null;
    if (isWeaponHand) {
      weaponAnchor = new THREE.Group();
      weaponAnchor.position.set(0.03, -0.345, 0.0);
      weaponAnchor.rotation.z = -Math.PI * 0.45;
      forearm.add(weaponAnchor);
    }

    arm.add(upperArm, elbow, forearm);
    return { arm, forearm, weaponAnchor };
  };

  const leftA = makeArm(-0.315, false);
  const rightA = makeArm(0.315, true);
  upperBody.add(leftA.arm, rightA.arm);

  // Floating subtle enemy HP bar
  const hpBarGroup = new THREE.Group();
  hpBarGroup.position.set(0, 2.28, 0);
  const hpBg = new THREE.Mesh(
    new THREE.PlaneGeometry(0.82, 0.085),
    new THREE.MeshBasicMaterial({ color: '#09090b', side: THREE.DoubleSide })
  );
  const hpBarFill = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.05),
    new THREE.MeshBasicMaterial({ color: '#b91c1c', side: THREE.DoubleSide })
  );
  hpBarFill.position.z = 0.006;
  hpBarGroup.add(hpBg, hpBarFill);
  hpBarGroup.visible = false;
  root.add(hpBarGroup);

  return {
    root,
    body,
    upperBody,
    headGroup,
    leftLeg: leftL.leg,
    rightLeg: rightL.leg,
    leftShin: leftL.shin,
    rightShin: rightL.shin,
    leftArm: leftA.arm,
    rightArm: rightA.arm,
    leftForearm: leftA.forearm,
    rightForearm: rightA.forearm,
    weaponAnchor: rightA.weaponAnchor!,
    shadow,
    telegraphRing,
    hpBarGroup,
    hpBarFill,
    materials,
    baseColors,
    currentWeapon: 'fists',
  };
}

export function setRigWeapon(
  rig: FighterRig,
  kind: WeaponKind,
  skin?: WeaponSkinDef,
  force = false
): void {
  if (!force && rig.currentWeapon === kind) return;
  while (rig.weaponAnchor.children.length > 0) {
    rig.weaponAnchor.remove(rig.weaponAnchor.children[0]);
  }
  if (kind !== 'fists') {
    rig.weaponAnchor.add(createWeaponMesh(kind, skin));
  }
  rig.currentWeapon = kind;
}

export function createCrateMesh(
  crateMap: THREE.CanvasTexture,
  crateBump?: THREE.CanvasTexture
): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.96, 0.92, 0.96),
    new THREE.MeshStandardMaterial({
      map: crateMap,
      bumpMap: crateBump,
      bumpScale: 0.04,
      roughness: 0.86,
      metalness: 0.02,
    })
  );
  body.position.y = 0.46;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Subtle rusted corner iron strips
  const ironMat = new THREE.MeshStandardMaterial({ color: '#272422', roughness: 0.55, metalness: 0.72 });
  for (const sx of [-0.47, 0.47]) {
    for (const sz of [-0.47, 0.47]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.94, 0.055), ironMat);
      strip.position.set(sx, 0.46, sz);
      g.add(strip);
    }
  }
  return g;
}

export function createBarrelMesh(): THREE.Group {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: '#222830', roughness: 0.42, metalness: 0.74 });
  const bandMat = new THREE.MeshStandardMaterial({ color: '#5c291b', roughness: 0.58, metalness: 0.35 });
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 1.05, 20), steelMat);
  cyl.position.y = 0.525;
  cyl.castShadow = true;
  cyl.receiveShadow = true;
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.04, 18), steelMat);
  lid.position.y = 1.035;
  g.add(cyl, lid);
  [0.14, 0.52, 0.88, 1.04].forEach((y) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.384, 0.024, 8, 22), bandMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    g.add(ring);
  });
  return g;
}

export function createParkedCar(colorHex: string, shadowMap?: THREE.CanvasTexture): THREE.Group {
  const g = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    roughness: 0.22,
    metalness: 0.74,
    clearcoat: 0.95,
    clearcoatRoughness: 0.12,
  });
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#070c14',
    roughness: 0.05,
    metalness: 0.88,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#101215', roughness: 0.7, metalness: 0.22 });
  const tireMat = new THREE.MeshStandardMaterial({ color: '#0e0f12', roughness: 0.95 });
  const rimMat = new THREE.MeshStandardMaterial({ color: '#8f98a6', roughness: 0.24, metalness: 0.92 });
  const brakeMat = new THREE.MeshStandardMaterial({ color: '#3b3e45', roughness: 0.45, metalness: 0.8 });
  const interiorMat = new THREE.MeshStandardMaterial({ color: '#0b0c0f', roughness: 0.92 });

  if (shadowMap) {
    const carShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(4.8, 2.45),
      new THREE.MeshBasicMaterial({
        map: shadowMap,
        transparent: true,
        depthWrite: false,
        opacity: 0.9,
      })
    );
    carShadow.rotation.x = -Math.PI / 2;
    carShadow.position.y = 0.012;
    g.add(carShadow);
  }

  // Smooth extruded sedan body silhouette with rounded bumpers, hood, greenhouse & trunk
  const shape = new THREE.Shape();
  shape.moveTo(-2.06, 0.28);
  shape.quadraticCurveTo(-2.12, 0.56, -1.96, 0.78); // rear bumper -> trunk
  shape.lineTo(-1.38, 0.86); // trunk deck
  shape.lineTo(-0.88, 1.38); // rear window slope
  shape.quadraticCurveTo(-0.18, 1.48, 0.48, 1.38); // curved roof
  shape.lineTo(1.06, 0.88); // raked windshield
  shape.lineTo(1.94, 0.74); // long hood slope
  shape.quadraticCurveTo(2.14, 0.62, 2.08, 0.28); // front nose & bumper
  shape.lineTo(1.62, 0.26);
  // Front wheel arch cutout
  shape.absarc(1.26, 0.31, 0.37, 0, Math.PI, false);
  shape.lineTo(-0.9, 0.26);
  // Rear wheel arch cutout
  shape.absarc(-1.26, 0.31, 0.37, 0, Math.PI, false);
  shape.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 1.56,
    bevelEnabled: true,
    bevelThickness: 0.075,
    bevelSize: 0.055,
    bevelSegments: 3,
    curveSegments: 10,
  });
  bodyGeo.translate(0, 0, -0.78);

  const carBody = new THREE.Mesh(bodyGeo, paint);
  carBody.castShadow = true;
  carBody.receiveShadow = true;
  g.add(carBody);

  // Dark inner chassis floor & wheel-well liners
  const underbody = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.14, 1.46), interiorMat);
  underbody.position.set(0, 0.28, 0);
  g.add(underbody);

  // Recessed side window glazing framed by B-pillars
  const sideWinShape = new THREE.Shape();
  sideWinShape.moveTo(-1.24, 0.9);
  sideWinShape.lineTo(-0.82, 1.32);
  sideWinShape.quadraticCurveTo(-0.18, 1.4, 0.42, 1.32);
  sideWinShape.lineTo(0.92, 0.9);
  sideWinShape.closePath();
  const sideWinGeo = new THREE.ExtrudeGeometry(sideWinShape, { depth: 1.72, bevelEnabled: false });
  sideWinGeo.translate(0, 0, -0.86);
  const sideWindows = new THREE.Mesh(sideWinGeo, glass);
  g.add(sideWindows);

  // B-pillars & door seam lines
  for (const sz of [-0.865, 0.865]) {
    const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.02), trimMat);
    bPillar.position.set(-0.16, 1.12, sz);
    const doorSeam = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.56, 0.015), trimMat);
    doorSeam.position.set(-0.16, 0.62, sz > 0 ? sz - 0.02 : sz + 0.02);
    g.add(bPillar, doorSeam);

    // Door handles
    for (const hx of [-0.72, 0.22]) {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.032, 0.035), trimMat);
      handle.position.set(hx, 0.78, sz > 0 ? sz - 0.01 : sz + 0.01);
      g.add(handle);
    }

    // Side mirrors
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.09, 0.16), paint);
    mirror.position.set(0.68, 0.92, sz > 0 ? sz + 0.06 : sz - 0.06);
    g.add(mirror);
  }

  // Sloped front windshield wipers
  const wiperGeo = new THREE.BoxGeometry(0.03, 0.02, 0.55);
  for (const wz of [-0.28, 0.25]) {
    const w = new THREE.Mesh(wiperGeo, trimMat);
    w.position.set(1.03, 0.91, wz);
    w.rotation.y = 0.12;
    g.add(w);
  }

  // Subtle dark interior headrests visible through glass
  for (const hz of [-0.36, 0.36]) {
    const hr = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 0.18), interiorMat);
    hr.position.set(0.08, 1.16, hz);
    g.add(hr);
  }

  // Front radiator grille with horizontal chrome slats + bumpers + license plates
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.9), trimMat);
  grille.position.set(2.1, 0.54, 0);
  g.add(grille);
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.16, metalness: 0.96 });
  for (const gy of [0.5, 0.54, 0.58]) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.015, 0.84), chromeMat);
    slat.position.set(2.106, gy, 0);
    g.add(slat);
  }
  // Chrome side body molding strip + amber/red side marker lights
  const markerMat = new THREE.MeshStandardMaterial({
    color: '#f59e0b',
    emissive: '#d97706',
    emissiveIntensity: 1.4,
    roughness: 0.25,
  });
  const rearMarkerMat = new THREE.MeshStandardMaterial({
    color: '#dc2626',
    emissive: '#b91c1c',
    emissiveIntensity: 1.4,
    roughness: 0.25,
  });
  for (const sz of [-0.855, 0.855]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.028, 0.025), chromeMat);
    strip.position.set(-0.08, 0.56, sz);
    const markerF = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.045, 0.022), markerMat);
    markerF.position.set(1.72, 0.56, sz);
    const markerR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.045, 0.022), rearMarkerMat);
    markerR.position.set(-1.74, 0.58, sz);
    g.add(strip, markerF, markerR);
  }

  for (const [lx, rot] of [
    [2.13, 0],
    [-2.11, 0],
  ] as [number, number][]) {
    const plate = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.12, 0.44),
      new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.55 })
    );
    plate.position.set(lx, 0.38, 0);
    plate.rotation.y = rot;
    g.add(plate);
  }

  // Exhaust pipe under rear bumper
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.22, 10), rimMat);
  exhaust.rotation.z = Math.PI / 2;
  exhaust.position.set(-2.06, 0.22, 0.48);
  g.add(exhaust);

  // Small roof antenna
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.01, 0.28, 6), trimMat);
  antenna.rotation.z = 0.28;
  antenna.position.set(-0.7, 1.56, 0);
  g.add(antenna);

  // Realistic wheels: tire + brake disc + 5-spoke alloy rim
  const wheelPositions: [number, number][] = [
    [-1.26, 0.8],
    [1.26, 0.8],
    [-1.26, -0.8],
    [1.26, -0.8],
  ];
  for (const [wx, wz] of wheelPositions) {
    const wGroup = new THREE.Group();
    wGroup.position.set(wx, 0.31, wz);

    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.22, 22), tireMat);
    tire.rotation.x = Math.PI / 2;
    tire.castShadow = true;

    const wellInner = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.225, 16), brakeMat);
    wellInner.rotation.x = Math.PI / 2;

    const rimLip = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 8, 18), rimMat);
    rimLip.position.z = wz > 0 ? 0.11 : -0.11;

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.25, 12), rimMat);
    hub.rotation.x = Math.PI / 2;

    wGroup.add(tire, wellInner, rimLip, hub);

    for (let s = 0; s < 5; s++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.34, 0.024), rimMat);
      spoke.rotation.z = (s * Math.PI) / 5;
      spoke.position.z = wz > 0 ? 0.108 : -0.108;
      wGroup.add(spoke);
    }

    g.add(wGroup);
  }

  // Wrap-around glowing taillights & dual front headlights
  const tailMat = new THREE.MeshStandardMaterial({
    color: '#ef4444',
    emissive: '#dc2626',
    emissiveIntensity: 1.85,
    roughness: 0.18,
  });
  const headMat = new THREE.MeshStandardMaterial({
    color: '#fef3c7',
    emissive: '#e0a958',
    emissiveIntensity: 1.35,
    roughness: 0.16,
  });
  for (const sz of [-0.6, 0.6]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.34), headMat);
    hl.position.set(2.07, 0.56, sz);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.13, 0.38), tailMat);
    tl.position.set(-2.05, 0.6, sz);
    g.add(hl, tl);
  }

  // Subtle red wet asphalt reflection pool behind taillights
  const tailPool = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 2.0),
    new THREE.MeshBasicMaterial({
      color: '#991b1b',
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    })
  );
  tailPool.rotation.x = -Math.PI / 2;
  tailPool.position.set(-2.75, 0.015, 0);
  g.add(tailPool);

  // Subtle warm headlight wash pool over wet street ahead
  const headPool = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 2.15),
    new THREE.MeshBasicMaterial({
      color: '#d9a45c',
      transparent: true,
      opacity: 0.11,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  headPool.rotation.x = -Math.PI / 2;
  headPool.position.set(3.55, 0.016, 0);
  g.add(headPool);

  return g;
}

export function createTrashBin(): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: '#1f2626', roughness: 0.52, metalness: 0.64 });
  const rimMat = new THREE.MeshStandardMaterial({ color: '#121518', roughness: 0.42, metalness: 0.72 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.24, 0.8, 16), bodyMat);
  body.position.y = 0.4;
  body.castShadow = true;
  body.receiveShadow = true;
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.08, 16), rimMat);
  lid.position.y = 0.82;
  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.022, 6, 16), rimMat);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.02;
  const topRing = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.022, 6, 16), rimMat);
  topRing.rotation.x = Math.PI / 2;
  topRing.position.y = 0.74;
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.05), rimMat);
  handle.position.y = 0.88;
  g.add(body, lid, baseRing, topRing, handle);
  return g;
}
