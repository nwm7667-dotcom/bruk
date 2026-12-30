import * as THREE from 'three';
import { DistrictDef } from './worldConfig';

import { Language, TRANSLATIONS } from '../i18n';

export interface ZoneGateInstance {
  zoneNum: number;
  x: number;
  nextDistrict: DistrictDef;
  group: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  beaconMats: THREE.MeshStandardMaterial[];
  beaconLights: THREE.PointLight[];
  guideMats: THREE.MeshBasicMaterial[];
  openProgress: number; // 0 = closed, 1 = open
  isOpen: boolean;
  signCanvas: HTMLCanvasElement;
  signTex: THREE.CanvasTexture;
}

function drawDistrictSign(
  canvas: HTMLCanvasElement,
  zoneNum: number,
  district: DistrictDef,
  lang: Language
): void {
  const ctx = canvas.getContext('2d')!;
  const pack = TRANSLATIONS[lang];
  const locDist = pack.districts[district.id];

  // Dark weathered road sign metal plate
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#13171d');
  grad.addColorStop(1, '#0b0e13');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 256);

  // Subtle metallic grime grain
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.09)';
    ctx.fillRect(Math.random() * 1024, Math.random() * 256, 3 + Math.random() * 18, 2);
  }

  // Outer industrial border
  ctx.strokeStyle = district.accentSign;
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 988, 220);

  ctx.strokeStyle = 'rgba(226,232,240,0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 32, 960, 192);

  // Zone label
  ctx.fillStyle = district.accentSign;
  ctx.font = '700 32px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${pack.hud.zoneGateLabel(zoneNum)}  ·  ${locDist.subtitle.toUpperCase()}`, 512, 78);

  // Main district name with crisp right arrow
  ctx.fillStyle = '#e5e7eb';
  ctx.font = '800 66px system-ui, -apple-system, sans-serif';
  ctx.fillText(`${locDist.name.toUpperCase()}  →`, 512, 158);
}

function createDistrictSignTexture(
  zoneNum: number,
  district: DistrictDef,
  maxAnisotropy: number,
  lang: Language
): { canvas: HTMLCanvasElement; tex: THREE.CanvasTexture } {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  drawDistrictSign(c, zoneNum, district, lang);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return { canvas: c, tex };
}

export function updateZoneGateLanguage(gate: ZoneGateInstance, lang: Language): void {
  drawDistrictSign(gate.signCanvas, gate.zoneNum, gate.nextDistrict, lang);
  gate.signTex.needsUpdate = true;
}

function createHazardStripeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#d1d5db';
  ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = '#8f1d1d';
  for (let x = -64; x < 320; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 64);
    ctx.lineTo(x + 28, 0);
    ctx.lineTo(x + 60, 0);
    ctx.lineTo(x + 32, 64);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

let sharedHazardTex: THREE.CanvasTexture | null = null;
function getHazardTex(): THREE.CanvasTexture {
  if (!sharedHazardTex) {
    sharedHazardTex = createHazardStripeTexture();
  }
  return sharedHazardTex;
}

export function createZoneGate(
  zoneNum: number,
  x: number,
  nextDistrict: DistrictDef,
  maxAnisotropy: number,
  lang: Language = 'pl'
): ZoneGateInstance {
  const group = new THREE.Group();
  group.position.set(x, 0, 0);

  const steelMat = new THREE.MeshStandardMaterial({
    color: '#1b1f26',
    roughness: 0.56,
    metalness: 0.78,
  });
  const concreteMat = new THREE.MeshStandardMaterial({
    color: '#34383f',
    roughness: 0.9,
    metalness: 0.05,
  });
  const hazardMat = new THREE.MeshStandardMaterial({
    map: getHazardTex(),
    roughness: 0.62,
    metalness: 0.25,
  });

  // Grounded concrete bollards + tall steel gantry pillars framing the full avenue
  for (const pz of [-6.95, 7.95]) {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), concreteMat);
    plinth.position.set(0, 0.475, pz);
    plinth.castShadow = true;
    plinth.receiveShadow = true;

    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 6.4, 0.38), steelMat);
    pillar.position.set(0, 3.2 + 0.45, pz);
    pillar.castShadow = true;

    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.5, 0.24), steelMat);
    brace.position.set(0, 5.75, pz + (pz < 0 ? 0.65 : -0.65));
    brace.rotation.x = pz < 0 ? 0.62 : -0.62;

    group.add(plinth, pillar, brace);
  }

  // Overhead horizontal truss beam
  const spanZ = 15.2;
  const beamTop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, spanZ), steelMat);
  beamTop.position.set(0, 6.82, 0.5);
  beamTop.castShadow = true;
  const beamBot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, spanZ), steelMat);
  beamBot.position.set(0, 5.96, 0.5);
  beamBot.castShadow = true;
  group.add(beamTop, beamBot);

  for (let tz = -6.0; tz <= 7.0; tz += 1.6) {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.85, 0.14), steelMat);
    strut.position.set(0, 6.39, tz);
    strut.rotation.x = tz % 3.2 === 0 ? 0.55 : -0.55;
    group.add(strut);
  }

  // Overhead hanging illuminated district sign board
  const { canvas: signCanvas, tex: signTex } = createDistrictSignTexture(
    zoneNum,
    nextDistrict,
    maxAnisotropy,
    lang
  );
  const signFrontMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissive: new THREE.Color('#222733'),
    emissiveMap: signTex,
    emissiveIntensity: 0.72,
    roughness: 0.38,
    metalness: 0.25,
  });
  const signBox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.65, 6.6), [
    signFrontMat, // +x (facing back from next zone)
    signFrontMat, // -x (facing approaching player!)
    steelMat,
    steelMat,
    steelMat,
    steelMat,
  ]);
  signBox.position.set(0, 6.45, 0.5);
  signBox.castShadow = true;
  group.add(signBox);

  // Small downlight fixture bar illuminating the sign from above
  const signLight = new THREE.PointLight(nextDistrict.accentSign, 5.2, 11, 1.7);
  signLight.position.set(-1.1, 5.8, 0.5);
  group.add(signLight);

  // Two pivoting steel barrier arms that swing open smoothly when cleared
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.35, 1.05, -6.4);
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 6.4), hazardMat);
  leftArm.position.set(0, 0, 3.2);
  leftArm.castShadow = true;
  const leftHinge = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), steelMat);
  leftArmPivot.add(leftArm, leftHinge);
  group.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(-0.35, 1.05, 7.4);
  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 6.4), hazardMat);
  rightArm.position.set(0, 0, -3.2);
  rightArm.castShadow = true;
  const rightHinge = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), steelMat);
  rightArmPivot.add(rightArm, rightHinge);
  group.add(rightArmPivot);

  // Dual status beacon lamps (red = locked, green = open passage)
  const beaconMats: THREE.MeshStandardMaterial[] = [];
  const beaconLights: THREE.PointLight[] = [];
  for (const bz of [-6.95, 7.95]) {
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.26, 12), steelMat);
    housing.position.set(-0.35, 1.65, bz);
    const bMat = new THREE.MeshStandardMaterial({
      color: '#ef4444',
      emissive: '#dc2626',
      emissiveIntensity: 2.0,
      roughness: 0.2,
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), bMat);
    bulb.position.set(-0.35, 1.84, bz);
    const pLight = new THREE.PointLight('#dc2626', 6.5, 9.5, 1.6);
    pLight.position.set(-0.6, 2.0, bz);
    group.add(housing, bulb, pLight);
    beaconMats.push(bMat);
    beaconLights.push(pLight);
  }

  // Painted crosswalk zebra stripes leading naturally through the archway
  const stripeMat = new THREE.MeshStandardMaterial({
    color: '#8f969e',
    roughness: 0.82,
    metalness: 0.05,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  for (let sz = -5.6; sz <= 6.2; sz += 1.45) {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.65), stripeMat);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(1.2, 0.015, sz);
    stripe.receiveShadow = true;
    group.add(stripe);
  }

  // Subtle floor amber/green chevron guide lights illuminating the open crossing
  const guideMats: THREE.MeshBasicMaterial[] = [];
  for (let gx = -1.2; gx <= 10.8; gx += 3.0) {
    for (const gz of [-2.4, 3.0]) {
      const gMat = new THREE.MeshBasicMaterial({
        color: '#22c55e',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const marker = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.04, 0.14), gMat);
      marker.position.set(gx, 0.025, gz);
      group.add(marker);
      guideMats.push(gMat);
    }
  }

  return {
    zoneNum,
    x,
    nextDistrict,
    group,
    leftArmPivot,
    rightArmPivot,
    beaconMats,
    beaconLights,
    guideMats,
    openProgress: 0,
    isOpen: false,
    signCanvas,
    signTex,
  };
}

export function createMarketStall(awningColor: string): THREE.Group {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: '#453224', roughness: 0.92 });
  const tarpMat = new THREE.MeshStandardMaterial({ color: awningColor, roughness: 0.88, side: THREE.DoubleSide });
  const ironMat = new THREE.MeshStandardMaterial({ color: '#1b1e23', roughness: 0.6, metalness: 0.72 });

  // Wooden counter
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.86, 1.05), woodMat);
  counter.position.y = 0.43;
  counter.castShadow = true;
  counter.receiveShadow = true;
  g.add(counter);

  // Corner poles
  for (const px of [-1.48, 1.48]) {
    for (const pz of [-0.45, 0.45]) {
      const h = pz < 0 ? 2.55 : 2.15;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, h, 8), ironMat);
      pole.position.set(px, h / 2, pz);
      pole.castShadow = true;
      g.add(pole);
    }
  }

  // Slanted canvas roof
  const roof = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.08, 1.65), tarpMat);
  roof.position.set(0, 2.38, 0.04);
  roof.rotation.x = 0.24;
  roof.castShadow = true;
  g.add(roof);

  // Small stacked produce crates on top
  const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.34, 0.55), woodMat);
  c1.position.set(-0.7, 1.03, 0);
  const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.28, 0.5), woodMat);
  c2.position.set(0.6, 1.0, 0.05);
  g.add(c1, c2);

  // Dim hanging warm lantern
  const lanternMat = new THREE.MeshStandardMaterial({
    color: '#fed7aa',
    emissive: '#d97706',
    emissiveIntensity: 1.6,
  });
  const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.16), lanternMat);
  lantern.position.set(0, 2.02, 0.18);
  g.add(lantern);

  return g;
}

export function createShippingContainer(colorHex: string): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.62,
    metalness: 0.55,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: '#171c22',
    roughness: 0.52,
    metalness: 0.78,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.65, 2.45), bodyMat);
  body.position.y = 1.325;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Corrugated vertical ribs
  for (let rx = -2.8; rx <= 2.8; rx += 0.56) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.42, 2.52), bodyMat);
    rib.position.set(rx, 1.325, 0);
    g.add(rib);
  }

  // Heavy corner frames
  for (const cx of [-3.15, 3.15]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.68, 2.54), trimMat);
    frame.position.set(cx, 1.34, 0);
    g.add(frame);
  }

  return g;
}

export function createViaductOverpass(): THREE.Group {
  const g = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({
    color: '#2c3138',
    roughness: 0.92,
    metalness: 0.04,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: '#1d2229',
    roughness: 0.54,
    metalness: 0.76,
  });

  // Heavy concrete piers standing outside the fighting lane
  for (const pz of [-7.8, 9.2]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.7, 7.6, 1.8), concreteMat);
    pier.position.set(0, 3.8, pz);
    pier.castShadow = true;
    pier.receiveShadow = true;
    g.add(pier);
  }

  // Overhead concrete bridge deck & steel girder belly
  const deck = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.15, 23.0), concreteMat);
  deck.position.set(0, 8.1, 0.7);
  deck.castShadow = true;
  const girderL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.95, 22.8), steelMat);
  girderL.position.set(-2.55, 7.2, 0.7);
  const girderR = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.95, 22.8), steelMat);
  girderR.position.set(2.55, 7.2, 0.7);
  g.add(deck, girderL, girderR);

  // Subtle under-bridge cold industrial tube strip
  const stripMat = new THREE.MeshStandardMaterial({
    color: '#bfdbfe',
    emissive: '#3b82f6',
    emissiveIntensity: 1.8,
  });
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.1, 3.8), stripMat);
  strip.position.set(0, 7.48, 0.4);
  g.add(strip);

  return g;
}

export function createFireEscape(): THREE.Group {
  const g = new THREE.Group();
  const ironMat = new THREE.MeshStandardMaterial({
    color: '#17191d',
    roughness: 0.58,
    metalness: 0.78,
  });
  for (const floorY of [4.2, 7.1]) {
    const platform = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.1, 1.25), ironMat);
    platform.position.set(0, floorY, 0.62);
    const railF = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.06, 0.06), ironMat);
    railF.position.set(0, floorY + 0.85, 1.2);
    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.85, 0.06), ironMat);
    railL.position.set(-1.66, floorY + 0.42, 1.2);
    const railR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.85, 0.06), ironMat);
    railR.position.set(1.66, floorY + 0.42, 1.2);
    g.add(platform, railF, railL, railR);
  }
  const stairs = new THREE.Mesh(new THREE.BoxGeometry(0.62, 3.6, 0.12), ironMat);
  stairs.position.set(0, 5.65, 0.88);
  stairs.rotation.z = 0.62;
  g.add(stairs);
  return g;
}

export function createVerticalSign(
  text: string,
  accentHex: string,
  maxAnisotropy: number
): { group: THREE.Group; tex: THREE.CanvasTexture } {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0e1118';
  ctx.fillRect(0, 0, 128, 512);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 112, 496);
  ctx.fillStyle = accentHex;
  ctx.font = '800 54px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = text.split('');
  const step = 420 / Math.max(1, chars.length);
  chars.forEach((ch, i) => {
    ctx.fillText(ch, 64, 66 + i * step);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, maxAnisotropy);

  const g = new THREE.Group();
  const faceMat = new THREE.MeshStandardMaterial({
    map: tex,
    emissive: new THREE.Color(accentHex),
    emissiveMap: tex,
    emissiveIntensity: 0.75,
    roughness: 0.32,
  });
  const frameMat = new THREE.MeshStandardMaterial({ color: '#14171f', roughness: 0.5, metalness: 0.78 });
  const panel = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.85, 0.24), [
    frameMat,
    frameMat,
    frameMat,
    frameMat,
    faceMat,
    faceMat,
  ]);
  const mount = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.9), frameMat);
  mount.position.set(0, 0.85, -0.5);
  const mount2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.9), frameMat);
  mount2.position.set(0, -0.85, -0.5);
  g.add(panel, mount, mount2);

  return { group: g, tex };
}

export function createJerseyBarrier(): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: '#3b4048', roughness: 0.92, metalness: 0.04 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.42, 0.62), mat);
  base.position.y = 0.21;
  base.castShadow = true;
  base.receiveShadow = true;
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.5, 0.32), mat);
  top.position.y = 0.67;
  top.castShadow = true;
  const strip = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 0.1, 0.34),
    new THREE.MeshStandardMaterial({ color: '#b45309', emissive: '#78350f', emissiveIntensity: 0.35 })
  );
  strip.position.y = 0.78;
  g.add(base, top, strip);
  return g;
}

export function createDumpster(): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: '#212d29', roughness: 0.7, metalness: 0.42 });
  const lidMat = new THREE.MeshStandardMaterial({ color: '#14171a', roughness: 0.55, metalness: 0.25 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.15, 1.25), bodyMat);
  body.position.y = 0.68;
  body.castShadow = true;
  body.receiveShadow = true;
  const lid = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.12, 1.3), lidMat);
  lid.position.y = 1.31;
  lid.rotation.x = 0.08;
  g.add(body, lid);
  for (const wx of [-0.85, 0.85]) {
    for (const wz of [-0.48, 0.48]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 10), lidMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 0.11, wz);
      g.add(wheel);
    }
  }
  return g;
}

export function createStreetBench(): THREE.Group {
  const g = new THREE.Group();
  const ironMat = new THREE.MeshStandardMaterial({ color: '#15181d', roughness: 0.55, metalness: 0.8 });
  const woodMat = new THREE.MeshStandardMaterial({ color: '#453123', roughness: 0.88, metalness: 0.05 });

  // Cast-iron side legs
  for (const lx of [-0.82, 0.82]) {
    const legF = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.08), ironMat);
    legF.position.set(lx, 0.23, 0.2);
    const legB = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.86, 0.08), ironMat);
    legB.position.set(lx, 0.43, -0.2);
    legB.rotation.x = -0.14;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.48), ironMat);
    arm.position.set(lx, 0.62, 0.0);
    g.add(legF, legB, arm);
  }
  // Wooden seat slats
  for (let i = 0; i < 3; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.05, 0.14), woodMat);
    slat.position.set(0, 0.44, -0.14 + i * 0.16);
    slat.castShadow = true;
    slat.receiveShadow = true;
    g.add(slat);
  }
  // Wooden backrest slats
  for (let i = 0; i < 2; i++) {
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 0.05), woodMat);
    back.position.set(0, 0.66 + i * 0.17, -0.22 - i * 0.025);
    back.rotation.x = -0.14;
    back.castShadow = true;
    g.add(back);
  }
  return g;
}

export function createBusShelter(accentHex: string): THREE.Group {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: '#1b1f26', roughness: 0.42, metalness: 0.84 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#93c5fd',
    transparent: true,
    opacity: 0.22,
    roughness: 0.12,
    metalness: 0.65,
  });

  // Back glass panel & steel frame posts
  for (const px of [-2.0, 0, 2.0]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.55, 0.11), steelMat);
    post.position.set(px, 1.275, -0.58);
    post.castShadow = true;
    g.add(post);
  }
  const backGlass = new THREE.Mesh(new THREE.BoxGeometry(3.9, 2.05, 0.05), glassMat);
  backGlass.position.set(0, 1.35, -0.58);
  const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.05, 1.15), glassMat);
  sideGlass.position.set(-2.0, 1.35, 0.0);
  g.add(backGlass, sideGlass);

  // Cantilevered dark roof with faint interior light strip
  const roof = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.12, 1.65), steelMat);
  roof.position.set(0, 2.58, 0.06);
  roof.castShadow = true;
  const lightStrip = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.06, 0.16),
    new THREE.MeshStandardMaterial({
      color: '#e0f2fe',
      emissive: accentHex,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    })
  );
  lightStrip.position.set(0, 2.5, 0.06);
  g.add(roof, lightStrip);

  // Illuminated ad / route poster box on right side
  const posterBox = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.85, 1.18), steelMat);
  posterBox.position.set(2.0, 1.25, 0.0);
  const posterGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 1.58, 0.96),
    new THREE.MeshStandardMaterial({
      color: '#fef3c7',
      emissive: accentHex,
      emissiveIntensity: 0.95,
      roughness: 0.35,
    })
  );
  posterGlow.position.set(2.0, 1.25, 0.0);
  g.add(posterBox, posterGlow);

  // Interior slim bench
  const seat = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.08, 0.36),
    new THREE.MeshStandardMaterial({ color: '#3b2f24', roughness: 0.85 })
  );
  seat.position.set(-0.35, 0.52, -0.32);
  g.add(seat);

  return g;
}

export function createSubwayEntrance(accentHex: string): THREE.Group {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: '#142423', roughness: 0.48, metalness: 0.78 });
  const tileMat = new THREE.MeshStandardMaterial({ color: '#1f3634', roughness: 0.72, metalness: 0.15 });
  const darkVoid = new THREE.MeshStandardMaterial({ color: '#040909', roughness: 0.95 });

  // Stairwell parapet walls
  for (const px of [-2.15, 2.15]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.15, 2.2), tileMat);
    wall.position.set(px, 0.575, 0);
    wall.castShadow = true;
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 2.25), steelMat);
    rail.position.set(px, 1.18, 0);
    g.add(wall, rail);
  }
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.15, 0.24), tileMat);
  backWall.position.set(0, 0.575, -1.0);
  const voidPit = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.08, 2.0), darkVoid);
  voidPit.position.set(0, 0.04, 0.0);
  g.add(backWall, voidPit);

  // Overhead canopy arches & glowing M sign bar
  for (const px of [-2.05, 2.05]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.95, 0.14), steelMat);
    post.position.set(px, 1.475, -0.85);
    g.add(post);
  }
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.14, 1.8), steelMat);
  canopy.position.set(0, 2.95, -0.2);
  canopy.rotation.x = 0.08;
  g.add(canopy);

  const glowBar = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.36, 0.18),
    new THREE.MeshStandardMaterial({
      color: '#ccfbf1',
      emissive: accentHex,
      emissiveIntensity: 1.9,
      roughness: 0.2,
    })
  );
  glowBar.position.set(0, 3.16, 0.62);
  g.add(glowBar);

  return g;
}

export function createUtilityBox(): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: '#373c42', roughness: 0.66, metalness: 0.52 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.18, 0.56), new THREE.MeshStandardMaterial({ color: '#24272c', roughness: 0.9 }));
  base.position.y = 0.09;
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.18, 0.46), mat);
  body.position.y = 0.77;
  body.castShadow = true;
  body.receiveShadow = true;
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 0.52), mat);
  cap.position.y = 1.38;
  const warn = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.18, 0.02),
    new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.5 })
  );
  warn.position.set(0.18, 0.98, 0.24);
  g.add(base, body, cap, warn);
  return g;
}

export function createTrafficCone(): THREE.Group {
  const g = new THREE.Group();
  const orange = new THREE.MeshStandardMaterial({ color: '#c2410c', roughness: 0.65 });
  const white = new THREE.MeshStandardMaterial({
    color: '#e5e7eb',
    emissive: '#9ca3af',
    emissiveIntensity: 0.2,
    roughness: 0.35,
  });
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.36), new THREE.MeshStandardMaterial({ color: '#171717', roughness: 0.85 }));
  base.position.y = 0.025;
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.52, 10), orange);
  cone.position.y = 0.3;
  cone.castShadow = true;
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.09, 0.09, 10), white);
  stripe.position.y = 0.32;
  g.add(base, cone, stripe);
  return g;
}

export function createOverheadWires(spanWidth: number, zPos: number, heightY: number, sag = 0.55): THREE.Group {
  const g = new THREE.Group();
  const wireMat = new THREE.LineBasicMaterial({ color: '#12151b', transparent: true, opacity: 0.72 });
  for (let w = 0; w < 2; w++) {
    const pts: THREE.Vector3[] = [];
    const segs = 10;
    const dz = w === 0 ? -0.35 : 0.35;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const x = -spanWidth / 2 + t * spanWidth;
      const y = heightY - Math.sin(t * Math.PI) * (sag + w * 0.22);
      pts.push(new THREE.Vector3(x, y, zPos + dz));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    g.add(new THREE.Line(geo, wireMat));
  }
  return g;
}

export function createStoreNeonBar(width: number, accentHex: string): THREE.Mesh {
  const mat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    emissive: accentHex,
    emissiveIntensity: 1.85,
    roughness: 0.2,
  });
  return new THREE.Mesh(new THREE.BoxGeometry(width, 0.14, 0.12), mat);
}

/** Iconic weathered crimson NYC / Liberty City fire hydrant */
export function createFireHydrant(): THREE.Group {
  const g = new THREE.Group();
  const redMat = new THREE.MeshStandardMaterial({
    color: '#7f1d1d',
    roughness: 0.46,
    metalness: 0.42,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: '#272a30',
    roughness: 0.55,
    metalness: 0.78,
  });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.14, 10), ironMat);
  base.position.y = 0.07;
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.52, 12), redMat);
  barrel.position.y = 0.36;
  barrel.castShadow = true;
  barrel.receiveShadow = true;
  const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.05, 12), ironMat);
  flange.position.y = 0.62;
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), redMat);
  cap.position.y = 0.64;
  const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.07, 5), ironMat);
  nut.position.y = 0.77;
  // Side & front hose nozzles
  const frontNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.062, 0.11, 8), ironMat);
  frontNozzle.rotation.x = Math.PI / 2;
  frontNozzle.position.set(0, 0.44, 0.12);
  const sideNozzleL = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 0.1, 8), ironMat);
  sideNozzleL.rotation.z = Math.PI / 2;
  sideNozzleL.position.set(-0.13, 0.46, 0);
  const sideNozzleR = sideNozzleL.clone();
  sideNozzleR.position.x = 0.13;
  g.add(base, barrel, flange, cap, nut, frontNozzle, sideNozzleL, sideNozzleR);
  return g;
}

/** Rusted window-mounted air conditioner unit with dark vent louvers & support brackets */
export function createAcUnit(): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: '#4f524c',
    roughness: 0.78,
    metalness: 0.34,
  });
  const ventMat = new THREE.MeshStandardMaterial({
    color: '#121518',
    roughness: 0.85,
    metalness: 0.55,
  });
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.48), bodyMat);
  box.position.z = 0.24;
  box.castShadow = true;
  const vent = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.3, 0.04), ventMat);
  vent.position.set(0, 0.0, 0.47);
  // Horizontal louver bars
  for (let ly = -0.1; ly <= 0.1; ly += 0.065) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.018, 0.06), bodyMat);
    bar.position.set(0, ly, 0.48);
    g.add(bar);
  }
  // Support angle brackets underneath
  for (const bx of [-0.24, 0.24]) {
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.26, 0.04), ventMat);
    br.rotation.x = 0.65;
    br.position.set(bx, -0.28, 0.14);
    g.add(br);
  }
  g.add(box, vent);
  return g;
}

/** Wrought-iron Juliet balcony mounted beneath apartment windows */
export function createBalcony(): THREE.Group {
  const g = new THREE.Group();
  const ironMat = new THREE.MeshStandardMaterial({
    color: '#14171c',
    roughness: 0.56,
    metalness: 0.82,
  });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.07, 0.58), ironMat);
  deck.position.set(0, 0, 0.29);
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.055, 0.055), ironMat);
  topRail.position.set(0, 0.68, 0.56);
  const sideRailL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.58), ironMat);
  sideRailL.position.set(-0.76, 0.68, 0.29);
  const sideRailR = sideRailL.clone();
  sideRailR.position.x = 0.76;
  g.add(deck, topRail, sideRailL, sideRailR);
  for (let px = -0.72; px <= 0.74; px += 0.18) {
    const spindle = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.68, 0.032), ironMat);
    spindle.position.set(px, 0.34, 0.56);
    g.add(spindle);
  }
  return g;
}

/** Iconic wooden rooftop water tower on steel stilt legs (Liberty City / Brooklyn skyline) */
export function createWaterTower(): THREE.Group {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({
    color: '#46372b',
    roughness: 0.94,
    metalness: 0.04,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: '#232629',
    roughness: 0.78,
    metalness: 0.36,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: '#191d22',
    roughness: 0.56,
    metalness: 0.82,
  });
  // 4 steel support stilts + cross braces
  for (const sx of [-0.95, 0.95]) {
    for (const sz of [-0.95, 0.95]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.2, 6), steelMat);
      leg.position.set(sx, 1.6, sz);
      leg.castShadow = true;
      g.add(leg);
    }
  }
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.18, 2.5), steelMat);
  deck.position.y = 3.2;
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.24, 2.8, 14), woodMat);
  barrel.position.y = 4.65;
  barrel.castShadow = true;
  // Iron tension hoops around barrel
  for (const hy of [3.75, 4.4, 5.05, 5.65]) {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.032, 6, 16), steelMat);
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = hy;
    g.add(hoop);
  }
  const cone = new THREE.Mesh(new THREE.ConeGeometry(1.38, 1.35, 14), roofMat);
  cone.position.y = 6.72;
  cone.castShadow = true;
  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.55, 6), steelMat);
  finial.position.y = 7.6;
  g.add(deck, barrel, cone, finial);
  return g;
}

/** Sidewalk iron grate with gritty bare autumn/winter street tree */
export function createBareStreetTree(): THREE.Group {
  const g = new THREE.Group();
  const grateMat = new THREE.MeshStandardMaterial({ color: '#1a1c20', roughness: 0.72, metalness: 0.7 });
  const soilMat = new THREE.MeshStandardMaterial({ color: '#1c1814', roughness: 0.98 });
  const barkMat = new THREE.MeshStandardMaterial({ color: '#2b2420', roughness: 0.95 });

  const grate = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.04, 1.45), grateMat);
  grate.position.y = 0.02;
  const soil = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.05, 0.82), soilMat);
  soil.position.y = 0.025;
  g.add(grate, soil);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.19, 2.9, 8), barkMat);
  trunk.position.y = 1.45;
  trunk.rotation.z = 0.04;
  trunk.castShadow = true;
  g.add(trunk);

  const branches: Array<[number, number, number, number, number, number]> = [
    [0.12, 2.5, 0.0, 0.25, 0.0, -0.58],
    [-0.1, 2.65, 0.08, -0.35, 0.4, 0.52],
    [0.05, 2.85, -0.1, -0.5, -0.2, 0.22],
    [0.0, 2.95, 0.12, 0.48, 0.15, -0.28],
    [-0.06, 3.1, -0.05, 0.12, 0.0, 0.18],
  ];
  branches.forEach(([x, y, z, rx, ry, rz], idx) => {
    const len = 1.45 + (idx % 2) * 0.45;
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.072, len, 6), barkMat);
    b.position.set(x, y + 0.55, z);
    b.rotation.set(rx, ry, rz);
    b.castShadow = true;
    g.add(b);
  });
  return g;
}

/** Weathered coin-operated street newspaper vending box */
export function createNewspaperBox(accentHex = '#991b1b'): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    roughness: 0.58,
    metalness: 0.42,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#cbd5e1',
    transparent: true,
    opacity: 0.48,
    roughness: 0.25,
    metalness: 0.4,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#14171c', roughness: 0.72, metalness: 0.5 });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.12, 0.42), darkMat);
  plinth.position.y = 0.06;
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.88, 0.4), bodyMat);
  body.position.y = 0.56;
  body.castShadow = true;
  const window = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.04), glassMat);
  window.position.set(0, 0.7, 0.2);
  const paper = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.28, 0.02),
    new THREE.MeshStandardMaterial({ color: '#d6d3d1', roughness: 0.92 })
  );
  paper.position.set(0, 0.7, 0.185);
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.05), darkMat);
  handle.position.set(0, 0.48, 0.22);
  g.add(plinth, body, window, paper, handle);
  return g;
}

/** Gritty corner Liberty City payphone booth kiosk */
export function createPayphoneBooth(): THREE.Group {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: '#262b33', roughness: 0.44, metalness: 0.78 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#93c5fd',
    transparent: true,
    opacity: 0.22,
    roughness: 0.14,
    metalness: 0.65,
  });
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.82), steelMat);
  base.position.y = 0.06;
  for (const px of [-0.42, 0.42]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.05, 0.72), glassMat);
    side.position.set(px, 1.1, 0);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.15, 0.08), steelMat);
    post.position.set(px, 1.12, 0.36);
    g.add(side, post);
  }
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.88, 2.1, 0.08), steelMat);
  back.position.set(0, 1.1, -0.34);
  const phoneBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.56, 0.22),
    new THREE.MeshStandardMaterial({ color: '#3b424c', roughness: 0.48, metalness: 0.75 })
  );
  phoneBox.position.set(0, 1.32, -0.22);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.2, 0.86), steelMat);
  roof.position.y = 2.18;
  roof.castShadow = true;
  const headerGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.82, 0.12, 0.88),
    new THREE.MeshStandardMaterial({
      color: '#fde68a',
      emissive: '#d97706',
      emissiveIntensity: 1.5,
      roughness: 0.28,
    })
  );
  headerGlow.position.y = 2.18;
  g.add(base, back, phoneBox, roof, headerGlow);
  return g;
}


