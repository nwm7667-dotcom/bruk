import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { Language, loadLanguage, TRANSLATIONS } from '../i18n';
import { brawlerAudio } from './brawlerAudio';
import {
  BannerInfo,
  CameraMode,
  DIFFICULTIES,
  Difficulty,
  GameState,
  HudSnapshot,
  WeaponKind,
} from './brawlerTypes';
import {
  createBarrelMesh,
  createCrateMesh,
  createFighterRig,
  createParkedCar,
  createProceduralTextures,
  createTrashBin,
  createWeaponMesh,
  FighterRig,
  ProceduralTextures,
  setRigWeapon,
} from './threeAssets';
import { getSkinById, getWeaponSkinById, SkinDef, WeaponSkinDef } from './skins';
import { pickRandomWeapon, WEAPONS } from './weapons';
import { CombatMoveDef, MoveId, resolveComboMove } from './combatMoves';
import { getLocalizedLevelName } from './levelNames';
import {
  BLOCK_WIDTH,
  CAM_MAX_Z,
  CAM_MIN_Z,
  DISTRICTS,
  DistrictDef,
  FIRST_ZONE_MIN_X,
  getDistrictForWorldX,
  getDistrictForZone,
  getLevelDef,
  getZoneBounds,
  LANE_BACK_Z,
  LANE_FRONT_Z,
  NORTH_BUILDING_Z,
  NORTH_CURB_Z,
  NORTH_WALK_Z,
  TOTAL_LEVELS,
  ROAD_CENTER_Z,
  ROAD_DEPTH,
  SOUTH_BUILDING_Z,
  SOUTH_CURB_Z,
  SOUTH_FENCE_Z,
  SOUTH_WALK_Z,
  TRANSITION_LENGTH,
  ZONE_WIDTH,
} from './worldConfig';
import {
  createAcUnit,
  createBalcony,
  createBareStreetTree,
  createBusShelter,
  createDumpster,
  createFireEscape,
  createFireHydrant,
  createJerseyBarrier,
  createMarketStall,
  createNewspaperBox,
  createOverheadWires,
  createPayphoneBooth,
  createShippingContainer,
  createStoreNeonBar,
  createStreetBench,
  createSubwayEntrance,
  createTrafficCone,
  createUtilityBox,
  createVerticalSign,
  createViaductOverpass,
  createWaterTower,
  createZoneGate,
  updateZoneGateLanguage,
  ZoneGateInstance,
} from './worldProps';

/** Liberty City / GTA IV style filmic grading: desaturated overcast tone, cool slate shadows, warm olive-amber highlights, subtle contrast, tiny edge CA, soft vignette & grain */
const GTA4GradingShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    varying vec2 vUv;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    void main() {
      vec2 centered = vUv - 0.5;
      float dist = length(centered);

      // Subtle lens edge chromatic dispersion
      vec2 ca = centered * dist * 0.0024;
      float r = texture2D(tDiffuse, vUv + ca).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, vUv - ca).b;
      vec3 col = vec3(r, g, b);

      // Slight desaturation for gritty overcast Liberty City realism
      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(luma), col, 0.83);

      // Split toning: cool slate-blue shadows + muted warm olive-amber highlights
      vec3 shadowTint = vec3(0.92, 0.96, 1.05);
      vec3 highlightTint = vec3(1.06, 1.02, 0.92);
      col *= mix(shadowTint, highlightTint, smoothstep(0.08, 0.72, luma));

      // Gentle filmic S-curve contrast lift (preserving dark shadow readability)
      col = max(col, vec3(0.0));
      col = mix(col, col * col * (3.0 - 2.0 * col), 0.24);

      // Soft cinematic corner vignette
      float vig = 1.0 - smoothstep(0.46, 0.92, dist);
      col *= mix(0.76, 1.0, vig);

      // Ultra-subtle film grain
      float grain = (hash(vUv * 640.0 + fract(uTime) * 37.0) - 0.5) * 0.018;
      col += grain;

      gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
    }
  `,
};

type EnemyKind = 'brawler' | 'clubber' | 'knifer' | 'bruiser' | 'boss';

interface Fighter {
  id: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  facing: 1 | -1;
  yaw: number;
  hp: number;
  maxHp: number;
  weapon: WeaponKind;
  weaponDurability: number;
  state: 'idle' | 'walk' | 'windup' | 'attack' | 'hurt' | 'knockdown' | 'dodge' | 'guard';
  stateTimer: number;
  stateDuration: number;
  comboStep: number;
  comboResetTimer: number;
  isHeavyAttack: boolean;
  activeMove?: CombatMoveDef;
  hitIds: Set<number>;
  invulnTimer: number;
  hitFlash: number;
  walkCycle: number;
  kind?: EnemyKind;
  name?: string;
  aiCooldown: number;
  aiSide: 1 | -1;
  scoreValue: number;
  rig: FighterRig;
  deadFade?: number;
}

interface StreetProp {
  id: number;
  kind: 'crate' | 'barrel';
  x: number;
  z: number;
  hp: number;
  hitFlash: number;
  dropKind: 'weapon' | 'food' | 'coin';
  weaponKind?: WeaponKind;
  mesh: THREE.Group;
}

interface GroundItem {
  id: number;
  kind: 'weapon' | 'food' | 'coin';
  x: number;
  y: number;
  z: number;
  vy: number;
  weaponKind?: WeaponKind;
  durability?: number;
  value: number;
  bobPhase: number;
  mesh: THREE.Group;
}

interface SlashArc3D {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
}

interface Particle3D {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  kind: 'spark' | 'dust' | 'splinter' | 'ring';
  vrotX: number;
  vrotZ: number;
}

export interface BrawlerCallbacks {
  onHudUpdate: (hud: HudSnapshot) => void;
  onCoinsEarned?: (amount: number, isBoss: boolean) => void;
  onGameOver: (stats: {
    score: number;
    zone: number;
    koCount: number;
    coinsEarned: number;
    maxCombo: number;
    difficulty: Difficulty;
  }) => void;
}

// Pre-allocated scratch helpers (zero GC in loop)
const _flashColor = new THREE.Color('#e5e5e5');
const _camLookCur = new THREE.Vector3(0, 1.35, -0.4);
const _tmpFogCol = new THREE.Color();
const _tmpHemiSky = new THREE.Color();
const _tmpHemiGround = new THREE.Color();
const _tmpKeyCol = new THREE.Color();
const _tmpLerpCol = new THREE.Color();
const _tmpBeaconOpen = new THREE.Color('#22c55e');
const _tmpBeaconOpenEm = new THREE.Color('#16a34a');
const _tmpBeaconClosed = new THREE.Color('#ef4444');
const _tmpBeaconClosedEm = new THREE.Color('#dc2626');

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function detectSoftwareGl(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export class BrukEngine {
  private container: HTMLElement;
  private callbacks: BrawlerCallbacks;
  private isSoftwareGl: boolean;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private hemiLight: THREE.HemisphereLight;
  private keyLight: THREE.DirectionalLight;
  private fog: THREE.FogExp2;
  private textures: ProceduralTextures;
  private envRT: THREE.WebGLRenderTarget;

  private worldGroup = new THREE.Group();
  private envGroup = new THREE.Group();
  private actorGroup = new THREE.Group();
  private fxGroup = new THREE.Group();

  // First-person viewmodel attached to camera
  private fpGroup = new THREE.Group();
  private fpArmGroup = new THREE.Group();
  private fpLeftArmGroup = new THREE.Group();
  private fpWeaponSlot = new THREE.Group();
  private fpCurrentWeapon: WeaponKind = 'fists';
  private fpSleeveMat: THREE.MeshPhysicalMaterial | null = null;
  private fpSkinMat: THREE.MeshPhysicalMaterial | null = null;
  private fpSwayX = 0;
  private fpSwayY = 0;
  private currentSkin: SkinDef = getSkinById('night_drifter');
  private currentWeaponSkin: WeaponSkinDef = getWeaponSkinById('factory');
  private coinsEarned = 0;

  // Smooth 360° camera state & user settings
  private fpYaw = 0;
  private fpYawTarget = 0;
  private fpPitch = -0.05;
  private fpPitchTarget = -0.05;

  private orbitYaw = 0; // 0 = looking north (-Z) from south sidewalk
  private orbitYawTarget = 0;
  private orbitPitch = 0.34;
  private orbitPitchTarget = 0.34;
  private orbitDist = 11.2;
  private orbitDistTarget = 11.2;
  private orbitYawVel = 0;
  private orbitPitchVel = 0;
  private fpYawVel = 0;
  private fpPitchVel = 0;
  private cam2pYaw = 0;
  private smoothWallT = 1.0;

  private camRoll = 0;
  private fovKick = 0;
  private currentFov = 52;
  private smoothFocusX = 0;
  private smoothFocusZ = 0;
  private enemyFocusPos = new THREE.Vector3(2.2, 1.25, 0);

  private cameraSensitivity = 1.0;
  private invertY = false;

  // Mouse & touch look tracking
  private lastMouseX: number | null = null;
  private lastMouseY: number | null = null;
  private lastMoveTs = 0;
  private isDraggingCam = false;
  private dragButton = -1;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragMoved = false;
  private camTouchId: number | null = null;
  private camTouchX = 0;
  private camTouchY = 0;

  // Post-processing bloom & GTA IV filmic grading (hardware GPU only)
  private composer: EffectComposer | null = null;
  private gradingPass: ShaderPass | null = null;

  // Rain drizzle particles & wet asphalt splash ripples
  private rainLines: THREE.LineSegments;
  private rainPositions: Float32Array;
  private rainCount = 920;
  private flickerLamps: Array<{
    light: THREE.PointLight;
    mat: THREE.MeshStandardMaterial;
    coneMat: THREE.MeshBasicMaterial;
    haloMat: THREE.SpriteMaterial;
    base: number;
    phase: number;
    segStart: number;
  }> = [];
  private envSegments: Array<{
    xStart: number;
    xEnd: number;
    group: THREE.Group;
    extraTextures: THREE.Texture[];
  }> = [];
  private zoneGates: ZoneGateInstance[] = [];
  private builtGatesUntilZone = 0;
  private mistSprites: Array<{ sprite: THREE.Sprite; baseX: number; speed: number; phase: number }> = [];
  private steamVents: Array<{ sprite: THREE.Sprite; baseY: number; phase: number; segStart: number }> = [];
  private rooftopBeacons: Array<{ mat: THREE.MeshBasicMaterial; phase: number; segStart: number }> = [];
  private ripples: Array<{ mesh: THREE.Mesh; life: number; maxLife: number }> = [];
  private rippleTimer = 0;
  private rippleGeo = new THREE.RingGeometry(0.06, 0.11, 16);

  // Shared particle geometries
  private sparkGeo = new THREE.BoxGeometry(0.14, 0.04, 0.04);
  private dustGeo = new THREE.SphereGeometry(0.14, 6, 5);
  private splinterGeo = new THREE.BoxGeometry(0.28, 0.07, 0.1);
  private ringGeo = new THREE.RingGeometry(0.32, 0.48, 22);

  private frameId = 0;
  private destroyed = false;
  private lastTs = 0;
  private time = 0;
  private hitStopTimer = 0;
  private hudEmitTimer = 0;

  private cameraMode: CameraMode = '3p';
  private camX = 0;
  private shakeMag = 0;
  private zoneLocked = true;
  private zoneMinX = FIRST_ZONE_MIN_X;
  private zoneMaxX = FIRST_ZONE_MIN_X + ZONE_WIDTH;
  private zone = 1;
  private waveSub = 1;
  private maxSubWaves = 2;
  private goPrompt = false;
  private banner: string | null = null;
  private bannerInfo: BannerInfo | null = null;
  private bannerTimer = 0;
  private builtEnvUntilX = -50;
  private language: Language = loadLanguage();

  private gameState: GameState = 'TITLE_MENU';
  private difficulty: Difficulty = 'normal';

  private score = 0;
  private koCount = 0;
  private combo = 0;
  private maxCombo = 0;
  private comboTimer = 0;
  private comboChain = '';
  private comboMoveId: MoveId | null = null;
  private comboMoveState: 'perfect_parry' | 'perfect_dodge' | 'block' | null = null;
  private comboMoveName: string | null = null;
  private comboMoveTimer = 0;
  private dodgeCounterWindow = 0;
  private riposteWindow = 0;
  private isGuarding = false;
  private parryWindow = 0;

  // Athletic movement & 2-charge dodge system
  private readonly dodgeMaxCharges = 2;
  private dodgeCharges = 2;
  private dodgeRechargeTimer = 0;
  private readonly dodgeRechargeTime = 1.25;
  private dodgeDirX = 1;
  private dodgeDirZ = 0;
  private dodgeIsRoll = false;
  private isSprinting = false;
  private lastFootstepSide = 0;
  private moveLeanRoll = 0;
  private attackConnectedThisSwing = false;
  private victory50Awarded = false;
  private victory100Awarded = false;
  private hitRecoilDir = 1;

  private nextId = 1;
  private player: Fighter;
  private enemies: Fighter[] = [];
  private corpses: Fighter[] = [];
  private props: StreetProp[] = [];
  private items: GroundItem[] = [];
  private slashes: SlashArc3D[] = [];
  private particles: Particle3D[] = [];

  // Input state
  private keys = new Set<string>();
  private touchMoveX = 0;
  private touchMoveZ = 0;
  private bufferedAttack: 'light' | 'heavy' | null = null;
  private bufferTimer = 0;

  constructor(container: HTMLElement, callbacks: BrawlerCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareGl();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.container.innerHTML = '';
    this.container.appendChild(this.renderer.domElement);

    // Bleak rain-soaked night fog atmosphere (cross-fades smoothly per district)
    this.scene = new THREE.Scene();
    const initDist = getDistrictForZone(1);
    this.scene.background = new THREE.Color(initDist.fogColor);
    this.fog = new THREE.FogExp2(initDist.fogColor, initDist.fogDensity);
    this.scene.fog = this.fog;

    // Studio IBL for brushed steel pipes, crowbars, cars, and wet asphalt
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    pmrem.dispose();

    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(52, w / Math.max(1, h), 0.1, 150);
    this.camera.position.set(0, 4.8, 11.6);
    this.camera.lookAt(0, 1.3, -0.4);
    this.scene.add(this.camera);

    this.renderer.setSize(w, h);

    if (!this.isSoftwareGl) {
      this.composer = new EffectComposer(this.renderer);
      this.composer.setSize(w, h);
      this.composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.24, 0.42, 0.72);
      this.composer.addPass(bloom);
      this.gradingPass = new ShaderPass(GTA4GradingShader);
      this.composer.addPass(this.gradingPass);
      this.composer.addPass(new OutputPass());
    }

    // Procedural PBR textures
    this.textures = createProceduralTextures(this.renderer.capabilities.getMaxAnisotropy());
    this.buildFirstPersonViewmodel();

    // Cold, grim overcast night lighting rig (tinted per district)
    this.hemiLight = new THREE.HemisphereLight(
      initDist.hemiSky,
      initDist.hemiGround,
      initDist.hemiIntensity
    );
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(initDist.keyColor, initDist.keyIntensity);
    this.keyLight.position.set(12, 18, 13);
    this.keyLight.castShadow = !this.isSoftwareGl;
    const shadowSize = this.isSoftwareGl ? 1024 : 2048;
    this.keyLight.shadow.mapSize.set(shadowSize, shadowSize);
    this.keyLight.shadow.camera.left = -24;
    this.keyLight.shadow.camera.right = 24;
    this.keyLight.shadow.camera.top = 16;
    this.keyLight.shadow.camera.bottom = -16;
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 56;
    this.keyLight.shadow.bias = -0.0004;
    this.keyLight.shadow.normalBias = 0.025;
    this.scene.add(this.keyLight);
    this.scene.add(this.keyLight.target);

    const rimLight = new THREE.DirectionalLight('#556e8f', 0.62);
    rimLight.position.set(-12, 9, -18);
    this.scene.add(rimLight);

    // Heavy bleak rain streaks covering the wider avenue
    this.rainPositions = new Float32Array(this.rainCount * 6);
    for (let i = 0; i < this.rainCount; i++) {
      const rx = (Math.random() - 0.5) * 48;
      const ry = Math.random() * 14;
      const rz = (Math.random() - 0.5) * 24;
      const idx = i * 6;
      this.rainPositions[idx] = rx;
      this.rainPositions[idx + 1] = ry;
      this.rainPositions[idx + 2] = rz;
      this.rainPositions[idx + 3] = rx - 0.1;
      this.rainPositions[idx + 4] = ry - 0.78;
      this.rainPositions[idx + 5] = rz;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(this.rainPositions, 3));
    const rainMat = new THREE.LineBasicMaterial({
      color: '#94a3b8',
      transparent: true,
      opacity: 0.34,
    });
    this.rainLines = new THREE.LineSegments(rainGeo, rainMat);
    this.scene.add(this.rainLines);

    // Low-lying drifting mist ribbons along the damp street
    for (let i = 0; i < 14; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.textures.mistMap,
        transparent: true,
        opacity: 0.2 + Math.random() * 0.14,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(mat);
      const bx = -22 + i * 5.6 + (Math.random() - 0.5) * 2.5;
      sp.position.set(bx, 0.95 + Math.random() * 0.9, -4.5 + Math.random() * 9.5);
      sp.scale.set(10.5 + Math.random() * 4.5, 3.0 + Math.random() * 1.2, 1);
      this.scene.add(sp);
      this.mistSprites.push({
        sprite: sp,
        baseX: bx,
        speed: 0.35 + Math.random() * 0.3,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.worldGroup.add(this.envGroup, this.actorGroup, this.fxGroup);
    this.scene.add(this.worldGroup);

    this.ensureEnvironmentBuilt(90, 2);

    this.player = this.createPlayer();
    this.actorGroup.add(this.player.rig.root);

    this.setupDemoScene();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.emitHud(true);
  }

  private buildFirstPersonViewmodel(): void {
    this.fpGroup.position.set(0, -0.34, -0.56);
    this.fpGroup.visible = false;

    const sleeveMat = new THREE.MeshPhysicalMaterial({
      color: this.currentSkin.jacketColor,
      bumpMap: this.textures.leatherBump,
      bumpScale: 0.015,
      roughness: 0.54,
      metalness: 0.08,
      clearcoat: 0.34,
      clearcoatRoughness: 0.45,
    });
    this.fpSleeveMat = sleeveMat;
    const ribMat = new THREE.MeshStandardMaterial({
      color: '#101216',
      bumpMap: this.textures.fabricBump,
      bumpScale: 0.014,
      roughness: 0.92,
    });
    const gloveMat = new THREE.MeshPhysicalMaterial({
      color: '#111115',
      bumpMap: this.textures.leatherBump,
      bumpScale: 0.01,
      roughness: 0.4,
      metalness: 0.2,
      clearcoat: 0.26,
      clearcoatRoughness: 0.4,
    });
    const skinMat = new THREE.MeshPhysicalMaterial({
      color: this.currentSkin.skinColor,
      bumpMap: this.textures.skinBump,
      bumpScale: 0.004,
      roughness: 0.58,
      clearcoat: 0.12,
      clearcoatRoughness: 0.72,
    });
    this.fpSkinMat = skinMat;
    const metalMat = new THREE.MeshStandardMaterial({
      color: '#9aa4b2',
      roughness: 0.24,
      metalness: 0.92,
    });

    const buildGlovedForearm = (side: 1 | -1) => {
      const grp = new THREE.Group();
      const sleeve = new THREE.Mesh(
        new THREE.CylinderGeometry(0.068, 0.092, 0.42, 14),
        sleeveMat
      );
      sleeve.rotation.x = Math.PI * 0.42;
      sleeve.position.set(side * 0.04, -0.08, 0.2);

      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.064, 0.06, 12), ribMat);
      cuff.rotation.x = Math.PI * 0.42;
      cuff.position.set(side * 0.026, -0.028, 0.015);

      const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.05, 0.046, 10), skinMat);
      wrist.rotation.x = Math.PI * 0.42;
      wrist.position.set(side * 0.022, -0.012, -0.024);

      if (side === -1) {
        const strap = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.01, 6, 14), gloveMat);
        strap.rotation.x = Math.PI * 0.02;
        strap.position.set(-0.022, -0.01, -0.022);
        const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.014, 12), metalMat);
        dial.rotation.x = Math.PI * 0.02;
        dial.position.set(-0.022, 0.036, -0.022);
        grp.add(strap, dial);
      }

      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.068, 0.095), gloveMat);
      palm.position.set(side * 0.018, 0.016, -0.085);

      const knuckle = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.032, 0.036), gloveMat);
      knuckle.position.set(side * 0.018, 0.04, -0.125);

      for (let i = 0; i < 4; i++) {
        const fx = side * 0.018 - 0.03 + i * 0.02;
        const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.009, 0.052, 6), skinMat);
        finger.rotation.x = Math.PI * 0.35;
        finger.position.set(fx, 0.028, -0.152);
        grp.add(finger);
      }

      const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.011, 0.055, 6), skinMat);
      thumb.rotation.z = side * 0.55;
      thumb.rotation.x = 0.5;
      thumb.position.set(side * -0.026, 0.026, -0.105);

      grp.add(sleeve, cuff, wrist, palm, knuckle, thumb);
      return grp;
    };

    this.fpArmGroup = buildGlovedForearm(1);
    this.fpArmGroup.position.set(0.32, 0.0, 0.0);

    this.fpWeaponSlot = new THREE.Group();
    this.fpWeaponSlot.position.set(0.01, 0.035, -0.11);
    this.fpWeaponSlot.rotation.set(-0.2, 0, -0.14);
    this.fpArmGroup.add(this.fpWeaponSlot);

    this.fpLeftArmGroup = buildGlovedForearm(-1);
    this.fpLeftArmGroup.position.set(-0.34, -0.05, 0.04);
    this.fpLeftArmGroup.rotation.set(0.12, 0.25, -0.18);

    this.fpGroup.add(this.fpArmGroup, this.fpLeftArmGroup);
    this.camera.add(this.fpGroup);
  }

  private syncFpWeapon(kind: WeaponKind, force = false): void {
    if (!force && this.fpCurrentWeapon === kind) return;
    while (this.fpWeaponSlot.children.length > 0) {
      this.fpWeaponSlot.remove(this.fpWeaponSlot.children[0]);
    }
    if (kind !== 'fists') {
      const m = createWeaponMesh(kind, this.currentWeaponSkin);
      m.scale.setScalar(0.68);
      this.fpWeaponSlot.add(m);
    }
    this.fpCurrentWeapon = kind;
  }

  private ensureEnvironmentBuilt(targetMaxX: number, targetMaxZone: number): void {
    while (this.builtEnvUntilX < targetMaxX) {
      const dist = getDistrictForWorldX(this.builtEnvUntilX + BLOCK_WIDTH * 0.5);
      this.buildStreetSegment(this.builtEnvUntilX, BLOCK_WIDTH, dist);
      this.builtEnvUntilX += BLOCK_WIDTH;
    }

    while (this.builtGatesUntilZone < targetMaxZone) {
      const zNum = this.builtGatesUntilZone + 1;
      const bounds = getZoneBounds(zNum);
      const nextDist = getDistrictForZone(zNum + 1);
      const gate = createZoneGate(
        zNum + 1,
        bounds.gateX,
        nextDist,
        this.renderer.capabilities.getMaxAnisotropy(),
        this.language
      );
      this.envGroup.add(gate.group);
      this.zoneGates.push(gate);
      this.builtGatesUntilZone = zNum;
    }

    this.cullEnvironmentBehind(this.camX - 88);
  }

  private cullEnvironmentBehind(minKeepX: number): void {
    while (this.envSegments.length > 0 && this.envSegments[0].xEnd < minKeepX) {
      const seg = this.envSegments.shift()!;
      this.envGroup.remove(seg.group);
      this.flickerLamps = this.flickerLamps.filter((fl) => fl.segStart !== seg.xStart);
      this.steamVents = this.steamVents.filter((sv) => sv.segStart !== seg.xStart);
      this.rooftopBeacons = this.rooftopBeacons.filter((rb) => rb.segStart !== seg.xStart);
      for (const tex of seg.extraTextures) {
        tex.dispose();
      }
      seg.group.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material.dispose();
          }
        }
      });
    }

    while (this.zoneGates.length > 0 && this.zoneGates[0].x < minKeepX) {
      const g = this.zoneGates.shift()!;
      this.envGroup.remove(g.group);
      g.signTex.dispose();
    }
  }

  private buildStreetSegment(xStart: number, w: number, district: DistrictDef): void {
    const segGroup = new THREE.Group();
    const extraTextures: THREE.Texture[] = [];
    const cx = xStart + w / 2;
    const blockIdx = Math.abs(Math.round(xStart / w));
    const variant = blockIdx % 3;

    // 1. Wider wet dark asphalt with slick clearcoat rain puddles
    const roadMat = new THREE.MeshPhysicalMaterial({
      map: this.textures.asphaltMap,
      bumpMap: this.textures.asphaltBump,
      bumpScale: 0.05,
      roughnessMap: this.textures.asphaltRoughness,
      roughness: 0.46,
      metalness: 0.28,
      clearcoat: 0.72,
      clearcoatRoughness: 0.28,
    });
    const road = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.08, ROAD_DEPTH), roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(cx, 0, ROAD_CENTER_Z);
    road.receiveShadow = true;
    segGroup.add(road);

    // Subtle dashed avenue center lane markings & manhole cover
    const laneLineMat = new THREE.MeshStandardMaterial({
      color: district.id === 'night_boulevard' ? '#9c8c5c' : '#6c727a',
      roughness: 0.85,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.16), laneLineMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(cx, 0.012, 0.25);
    segGroup.add(dash);

    if (variant === 0) {
      const manhole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.46, 0.02, 16),
        new THREE.MeshStandardMaterial({ color: '#1b1e24', roughness: 0.52, metalness: 0.78 })
      );
      manhole.position.set(cx - 1.8, 0.01, 2.2);
      segGroup.add(manhole);

      // Animated rising street steam plume from selected manholes
      if (blockIdx % 2 === 0) {
        const sMat = new THREE.SpriteMaterial({
          map: this.textures.haloMap,
          color: '#cbd5e1',
          transparent: true,
          opacity: 0.16,
          depthWrite: false,
        });
        const steam = new THREE.Sprite(sMat);
        steam.position.set(cx - 1.8, 0.85, 2.2);
        steam.scale.set(2.2, 2.0, 1);
        segGroup.add(steam);
        this.steamVents.push({
          sprite: steam,
          baseY: 0.35,
          phase: Math.random() * Math.PI * 2,
          segStart: xStart,
        });
      }
    }

    // Wet reflective puddles mirroring nearby lamps & neon
    if (variant === 1 || (variant === 2 && blockIdx % 2 === 0)) {
      const puddleMat = new THREE.MeshPhysicalMaterial({
        color: '#0d131a',
        roughness: 0.08,
        metalness: 0.82,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        transparent: true,
        opacity: 0.56,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -2,
      });
      const puddleW = 2.4 + (blockIdx % 3) * 0.65;
      const puddleD = 1.4 + (blockIdx % 2) * 0.45;
      const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 18), puddleMat);
      puddle.rotation.x = -Math.PI / 2;
      puddle.scale.set(puddleW, puddleD, 1);
      puddle.position.set(cx + (variant === 1 ? -1.4 : 1.1), 0.014, variant === 1 ? 3.3 : -2.6);
      segGroup.add(puddle);
    }

    // Storm drain grate along the wider curb
    if (variant === 0 || variant === 2) {
      const grate = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 0.025, 0.56),
        new THREE.MeshStandardMaterial({ color: '#111418', roughness: 0.5, metalness: 0.85 })
      );
      grate.position.set(cx + 1.8, 0.012, NORTH_CURB_Z + 0.42);
      segGroup.add(grate);
    }

    // 2. Wider damp concrete sidewalks with wet roughness map + textured poured concrete curbs
    const walkMat = new THREE.MeshPhysicalMaterial({
      map: this.textures.sidewalkMap,
      bumpMap: this.textures.sidewalkBump,
      bumpScale: 0.045,
      roughnessMap: this.textures.sidewalkRoughness,
      roughness: 0.68,
      metalness: 0.08,
      clearcoat: 0.28,
      clearcoatRoughness: 0.42,
    });
    const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.24, 3.8), walkMat);
    sidewalk.position.set(cx, 0.12, NORTH_WALK_Z);
    sidewalk.receiveShadow = true;
    segGroup.add(sidewalk);

    const concreteMat = new THREE.MeshStandardMaterial({
      map: this.textures.concreteMap,
      bumpMap: this.textures.concreteBump,
      bumpScale: 0.04,
      color: '#6b7075',
      roughness: 0.84,
      metalness: 0.06,
    });
    const curb = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.26, 0.24), concreteMat);
    curb.position.set(cx, 0.13, NORTH_CURB_Z);
    curb.receiveShadow = true;
    segGroup.add(curb);

    const southWalk = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.2, 4.8), walkMat);
    southWalk.position.set(cx, 0.1, SOUTH_WALK_Z);
    southWalk.receiveShadow = true;
    segGroup.add(southWalk);

    const southCurb = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.24, 0.24), concreteMat);
    southCurb.position.set(cx, 0.12, SOUTH_CURB_Z);
    segGroup.add(southCurb);

    // South-side alley fence & textured lit Liberty City buildings for full 360° camera rotation
    const fenceMat = new THREE.MeshStandardMaterial({ color: '#14171c', roughness: 0.52, metalness: 0.8 });
    const railTop = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.06, 0.06), fenceMat);
    railTop.position.set(cx, 1.55, SOUTH_FENCE_Z);
    const railBot = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.06, 0.06), fenceMat);
    railBot.position.set(cx, 0.45, SOUTH_FENCE_Z);
    segGroup.add(railTop, railBot);
    for (let px = -w / 2 + 0.9; px < w / 2; px += 2.2) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.6, 0.08), fenceMat);
      post.position.set(cx + px, 0.9, SOUTH_FENCE_Z);
      segGroup.add(post);
    }

    const sHeight = [9.2, 12.2, 8.6][variant];
    const sBuilding = new THREE.Mesh(
      new THREE.BoxGeometry(w - 0.3, sHeight, 4.2),
      new THREE.MeshStandardMaterial({
        map: this.textures.brickMap,
        bumpMap: this.textures.brickBump,
        bumpScale: 0.05,
        color: district.facadeTints[(variant + 1) % 3],
        roughness: 0.9,
      })
    );
    sBuilding.position.set(cx, sHeight / 2, SOUTH_BUILDING_Z);
    segGroup.add(sBuilding);

    const sWinPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(w - 0.8, sHeight - 1.8),
      new THREE.MeshStandardMaterial({
        map: this.textures.skylineFacadeMap,
        emissive: new THREE.Color('#c8a878'),
        emissiveMap: this.textures.skylineFacadeMap,
        emissiveIntensity: 0.42,
        transparent: true,
        opacity: 0.72,
        roughness: 0.25,
      })
    );
    sWinPanel.rotation.y = Math.PI;
    sWinPanel.position.set(cx, sHeight / 2 + 0.5, SOUTH_BUILDING_Z - 2.12);
    segGroup.add(sWinPanel);

    // Iron sidewalk bollards
    const bollardMat = new THREE.MeshStandardMaterial({ color: '#16191e', roughness: 0.45, metalness: 0.82 });
    for (const bx of [-3.6, 0.9]) {
      if (variant === 1 && bx > 0) continue;
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.82, 10), bollardMat);
      b.position.set(cx + bx, 0.65, NORTH_CURB_Z - 0.28);
      b.castShadow = true;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 6), bollardMat);
      cap.position.set(cx + bx, 1.07, NORTH_CURB_Z - 0.28);
      segGroup.add(b, cap);
    }

    // Curbside trash bins, dumpsters, barriers & parked cars tailored to district
    if (variant === 0) {
      if (district.hasFireEscapes || district.hasContainers) {
        const dumpster = createDumpster();
        dumpster.position.set(cx - 2.4, 0.24, NORTH_WALK_Z + 0.35);
        segGroup.add(dumpster);
      } else {
        const bin = createTrashBin();
        bin.position.set(cx - 2.5, 0.24, NORTH_CURB_Z - 0.65);
        segGroup.add(bin);
      }
    }
    if (variant === 1 && !district.hasContainers && !district.hasMarketStalls) {
      const carColors = ['#1b232c', '#2b1b1d', '#182421', '#25262b'];
      const car = createParkedCar(
        carColors[blockIdx % carColors.length],
        this.textures.shadowMap
      );
      car.position.set(cx + 0.5, 0, NORTH_CURB_Z + 1.05);
      // Warm headlights & crimson taillights for night depth
      const headMat = new THREE.MeshBasicMaterial({ color: '#fef3c7' });
      const tailMat = new THREE.MeshBasicMaterial({ color: '#dc2626' });
      for (const lz of [-0.62, 0.62]) {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.24), headMat);
        hl.position.set(2.08, 0.68, lz);
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.24), tailMat);
        tl.position.set(-2.08, 0.72, lz);
        car.add(hl, tl);
      }
      segGroup.add(car);
    }

    // Street furniture: bus shelters, wooden benches, utility boxes, fire hydrants, bare trees, newspaper kiosks, payphones & safety cones
    if (variant === 0 && !district.hasContainers) {
      const hydrant = createFireHydrant();
      hydrant.position.set(cx + 2.8, 0.24, NORTH_CURB_Z - 0.45);
      segGroup.add(hydrant);
      if (blockIdx % 2 === 1) {
        const newsBox = createNewspaperBox(blockIdx % 4 === 1 ? '#991b1b' : '#1e3a8a');
        newsBox.position.set(cx - 0.4, 0.24, NORTH_WALK_Z - 1.15);
        segGroup.add(newsBox);
      }
    }
    if (variant === 1 && !district.hasContainers && !district.hasMarketStalls && blockIdx % 2 === 0) {
      const tree = createBareStreetTree();
      tree.position.set(cx - 3.6, 0.24, NORTH_CURB_Z - 0.85);
      segGroup.add(tree);
    }
    if (variant === 2 && !district.hasContainers) {
      if (blockIdx % 2 === 0 && district.id !== 'subway_entrance') {
        const shelter = createBusShelter(district.accentSign);
        shelter.position.set(cx - 0.6, 0.24, NORTH_WALK_Z + 0.25);
        segGroup.add(shelter);
      } else {
        const bench = createStreetBench();
        bench.position.set(cx - 1.6, 0.24, NORTH_WALK_Z + 0.55);
        segGroup.add(bench);
        const util = createUtilityBox();
        util.position.set(cx + 2.4, 0.24, NORTH_WALK_Z - 0.55);
        segGroup.add(util);
        if (blockIdx % 4 === 1) {
          const phone = createPayphoneBooth();
          phone.position.set(cx + 0.8, 0.24, NORTH_WALK_Z - 1.0);
          segGroup.add(phone);
        }
      }
      if (blockIdx % 3 === 1) {
        const c1 = createTrafficCone();
        c1.position.set(cx + 1.2, 0, NORTH_CURB_Z + 0.55);
        const c2 = createTrafficCone();
        c2.position.set(cx + 1.85, 0, NORTH_CURB_Z + 0.8);
        segGroup.add(c1, c2);
      }
    }

    // Iconic underground metro entrance inside subway_entrance district
    if (district.id === 'subway_entrance' && variant === 2) {
      const metro = createSubwayEntrance(district.accentSign);
      metro.position.set(cx, 0.24, NORTH_WALK_Z + 0.05);
      segGroup.add(metro);
    }

    // District-specific curbside landmarks
    if (district.hasMarketStalls && (variant === 0 || variant === 1)) {
      const stall = createMarketStall(variant === 0 ? '#3f2e21' : '#26382b');
      stall.position.set(cx + (variant === 0 ? 1.5 : -0.8), 0.24, NORTH_WALK_Z + 0.2);
      segGroup.add(stall);
    }

    if (district.hasContainers) {
      if (variant === 0) {
        const cCol = blockIdx % 2 === 0 ? '#1e3a4c' : '#4a2420';
        const container = createShippingContainer(cCol);
        container.position.set(cx, 0.24, NORTH_WALK_Z - 0.2);
        segGroup.add(container);
      }
      if (variant === 1) {
        const container = createShippingContainer('#2a362e');
        container.position.set(cx, 0.24, SOUTH_WALK_Z + 0.6);
        segGroup.add(container);
      }
    }

    if (district.hasBridgeOverpass) {
      if (variant === 1) {
        const viaduct = createViaductOverpass();
        viaduct.position.set(cx, 0, 0);
        segGroup.add(viaduct);
      } else if (variant === 2) {
        const barrier = createJerseyBarrier();
        barrier.position.set(cx - 1.2, 0, NORTH_CURB_Z + 0.65);
        segGroup.add(barrier);
      }
    }

    // 3. Grim district-tinted facade building
    const bHeight = district.hasContainers
      ? [8.4, 9.2, 7.6][variant]
      : district.hasNeonSigns
        ? [12.5, 14.2, 11.4][variant]
        : [10.8, 12.8, 9.8][variant];
    const tint = district.facadeTints[variant];
    const facadeMat = new THREE.MeshStandardMaterial({
      map: this.textures.brickMap,
      bumpMap: this.textures.brickBump,
      bumpScale: 0.065,
      color: tint,
      roughness: district.hasNeonSigns ? 0.65 : 0.92,
      metalness: district.hasContainers ? 0.35 : district.hasNeonSigns ? 0.28 : 0.04,
    });
    const building = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, bHeight, 4.4), facadeMat);
    building.position.set(cx, bHeight / 2, NORTH_BUILDING_Z);
    building.receiveShadow = true;
    building.castShadow = true;
    segGroup.add(building);

    const frontWallZ = NORTH_BUILDING_Z + 2.2;

    if (district.hasFireEscapes && variant === 1) {
      const fe = createFireEscape();
      fe.position.set(cx, 0, frontWallZ + 0.05);
      segGroup.add(fe);
    }

    if (district.hasNeonSigns && variant === 0) {
      const labels = ['BAR', 'KINO', 'HOTEL', 'NOC', 'KLUB'];
      const signColors = ['#d97706', '#dc2626', '#38bdf8', '#f59e0b'];
      const { group: vSign, tex } = createVerticalSign(
        labels[blockIdx % labels.length],
        signColors[blockIdx % signColors.length],
        this.renderer.capabilities.getMaxAnisotropy()
      );
      vSign.position.set(cx + 2.9, 5.4, frontWallZ + 0.9);
      segGroup.add(vSign);
      extraTextures.push(tex);
    }

    // Rain drainpipe along building edge
    const drainpipe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.068, bHeight, 10),
      new THREE.MeshStandardMaterial({ color: '#1b1f24', roughness: 0.45, metalness: 0.8 })
    );
    drainpipe.position.set(cx - w / 2 + 0.26, bHeight / 2, frontWallZ + 0.08);
    segGroup.add(drainpipe);

    // Ground-floor raw poured concrete plinth & vertical stone pilasters framing the building
    const plinthBand = new THREE.Mesh(new THREE.BoxGeometry(w - 0.02, 0.72, 4.54), concreteMat);
    plinthBand.position.set(cx, 0.36, NORTH_BUILDING_Z);
    plinthBand.receiveShadow = true;
    segGroup.add(plinthBand);

    for (const px of [-w / 2 + 0.28, w / 2 - 0.28]) {
      const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.46, bHeight, 0.32), concreteMat);
      pilaster.position.set(cx + px, bHeight / 2, frontWallZ + 0.06);
      pilaster.receiveShadow = true;
      segGroup.add(pilaster);
    }

    // Iconic Liberty City wooden rooftop water tower & HVAC exhaust box on alternating buildings
    if (variant === 0 && blockIdx % 2 === 0 && !district.hasContainers) {
      const wt = createWaterTower();
      wt.position.set(cx - 1.6, bHeight, NORTH_BUILDING_Z - 0.4);
      segGroup.add(wt);
    } else if (variant === 2) {
      const hvac = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.15, 1.6), concreteMat);
      hvac.position.set(cx + 1.4, bHeight + 0.575, NORTH_BUILDING_Z - 0.2);
      hvac.castShadow = true;
      segGroup.add(hvac);
    }

    const cornice = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.04, 0.42, 0.74),
      new THREE.MeshStandardMaterial({
        map: this.textures.concreteMap,
        color: '#2c2f34',
        roughness: 0.88,
      })
    );
    cornice.position.set(cx, bHeight - 0.1, frontWallZ + 0.15);
    segGroup.add(cornice);

    // Realistic apartment windows with interior blinds/curtains/lamp depth + AC units + wrought-iron Juliet balconies
    const winLitWarmMat = new THREE.MeshStandardMaterial({
      map: this.textures.windowLitWarmMap,
      emissive: new THREE.Color('#c88b42'),
      emissiveMap: this.textures.windowLitWarmMap,
      emissiveIntensity: 0.92,
      roughness: 0.24,
      metalness: 0.22,
    });
    const winLitColdMat = new THREE.MeshStandardMaterial({
      map: this.textures.windowLitColdMap,
      emissive: new THREE.Color('#6f9ec2'),
      emissiveMap: this.textures.windowLitColdMap,
      emissiveIntensity: 0.82,
      roughness: 0.22,
      metalness: 0.24,
    });
    const winDarkMat = new THREE.MeshStandardMaterial({
      map: this.textures.windowDarkMap,
      roughness: 0.1,
      metalness: 0.82,
    });
    const frameMat = new THREE.MeshStandardMaterial({ color: '#131518', roughness: 0.72 });

    for (let r = 0; r < 2; r++) {
      for (let c = -1; c <= 1; c++) {
        const hash = Math.abs(Math.round(xStart)) + r * 3 + c + 7;
        const winMat =
          hash % 5 === 0 ? winLitWarmMat : hash % 9 === 0 ? winLitColdMat : winDarkMat;
        const wx = cx + c * 2.65;
        const wy = 4.7 + r * 2.85;
        const win = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.56, 0.14), winMat);
        win.position.set(wx, wy, frontWallZ + 0.03);
        const sill = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.16, 0.34), frameMat);
        sill.position.set(wx, wy - 0.8, frontWallZ + 0.14);
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.18, 0.28), concreteMat);
        lintel.position.set(wx, wy + 0.82, frontWallZ + 0.12);
        const mulV = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.56, 0.17), frameMat);
        mulV.position.set(wx, wy, frontWallZ + 0.04);
        const mulH = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.055, 0.17), frameMat);
        mulH.position.set(wx, wy + 0.16, frontWallZ + 0.04);
        segGroup.add(win, sill, lintel, mulV, mulH);

        // Occasional window AC unit or wrought-iron Juliet balcony
        if (hash % 7 === 0 && !district.hasContainers) {
          const ac = createAcUnit();
          ac.position.set(wx, wy - 0.56, frontWallZ + 0.05);
          segGroup.add(ac);
        } else if (r === 0 && c === 0 && variant === 2 && !district.hasContainers) {
          const bal = createBalcony();
          bal.position.set(wx, wy - 0.82, frontWallZ + 0.05);
          segGroup.add(bal);
        }
      }
    }

    // Ground floor storefront or corrugated steel roll-down shutter
    if (variant === 0) {
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(5.0, 0.18, 1.45),
        new THREE.MeshStandardMaterial({ color: district.awningColor, roughness: 0.92 })
      );
      awning.position.set(cx - 0.6, 2.75, frontWallZ + 0.65);
      awning.rotation.x = 0.28;
      awning.castShadow = true;
      segGroup.add(awning);

      const shopGlass = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.1, 0.12), winLitWarmMat);
      shopGlass.position.set(cx - 0.6, 1.45, frontWallZ + 0.03);
      segGroup.add(shopGlass);

      // Horizontal glowing neon accent strip above storefront awning
      if (district.hasNeonSigns || blockIdx % 2 === 0) {
        const neonBar = createStoreNeonBar(4.6, district.accentSign);
        neonBar.position.set(cx - 0.6, 3.15, frontWallZ + 0.16);
        segGroup.add(neonBar);
      }
    } else {
      const shutter = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 2.4, 0.16),
        new THREE.MeshStandardMaterial({
          map: this.textures.corrugatedMap,
          bumpMap: this.textures.corrugatedBump,
          bumpScale: 0.06,
          roughness: 0.58,
          metalness: 0.62,
        })
      );
      shutter.position.set(cx - 0.8, 1.4, frontWallZ + 0.04);
      shutter.receiveShadow = true;
      segGroup.add(shutter);
    }

    const door = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 2.4, 0.16),
      new THREE.MeshStandardMaterial({ color: '#1e1614', roughness: 0.84 })
    );
    door.position.set(cx + 2.8, 1.42, frontWallZ + 0.04);
    segGroup.add(door);

    // 4. Ornate iron streetlamp with stepped base, district-colored volumetric cone & soft halo
    if (variant !== 2) {
      const lampGroup = new THREE.Group();
      lampGroup.position.set(cx + 3.8, 0.24, NORTH_CURB_Z - 0.45);

      const ironMat = new THREE.MeshStandardMaterial({ color: '#14171c', roughness: 0.48, metalness: 0.84 });
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.58, 10), ironMat);
      plinth.position.y = 0.29;
      plinth.castShadow = true;
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.12, 10), ironMat);
      collar.position.y = 0.62;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.125, 5.4, 12), ironMat);
      pole.position.y = 2.7;
      pole.castShadow = true;

      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 1.45), ironMat);
      arm.position.set(0, 5.35, 0.65);
      lampGroup.add(plinth, collar);

      const isFlicker = variant === 1 && blockIdx % 2 === 1;
      const bulbMat = new THREE.MeshStandardMaterial({
        color: district.lampBulb,
        emissive: district.lampEmissive,
        emissiveIntensity: 2.2,
        roughness: 0.2,
      });
      const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.58), bulbMat);
      bulb.position.set(0, 5.25, 1.25);

      // Volumetric misty cone below lamp
      const coneMat = new THREE.MeshBasicMaterial({
        map: this.textures.coneMap,
        color: district.lampColor,
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const cone = new THREE.Mesh(new THREE.ConeGeometry(3.2, 5.3, 18, 1, true), coneMat);
      cone.position.set(0, 2.58, 1.25);

      const haloMat = new THREE.SpriteMaterial({
        map: this.textures.haloMap,
        color: district.lampColor,
        transparent: true,
        opacity: 0.68,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const halo = new THREE.Sprite(haloMat);
      halo.position.set(0, 5.18, 1.25);
      halo.scale.set(2.5, 2.5, 1);

      lampGroup.add(pole, arm, bulb, cone, halo);

      const pLight = new THREE.PointLight(district.lampColor, 10.5, 17.5, 1.55);
      pLight.position.set(0, 4.9, 1.35);
      lampGroup.add(pLight);
      if (isFlicker) {
        this.flickerLamps.push({
          light: pLight,
          mat: bulbMat,
          coneMat,
          haloMat,
          base: 10.5,
          phase: Math.random() * 20,
          segStart: xStart,
        });
      }
      segGroup.add(lampGroup);
    }

    // Sagging overhead power cables strung along the avenue
    if (blockIdx % 2 === 0) {
      const wires = createOverheadWires(w * 1.04, NORTH_CURB_Z - 0.2, 5.55, 0.58);
      wires.position.set(cx, 0, 0);
      segGroup.add(wires);
    }

    // Distant foggy Liberty City skyline towers with lit window grids
    const towerH = 16 + variant * 8;
    const tower = new THREE.Mesh(
      new THREE.BoxGeometry(8.4, towerH, 4.6),
      new THREE.MeshStandardMaterial({
        map: this.textures.skylineFacadeMap,
        emissive: new THREE.Color('#c8aa76'),
        emissiveMap: this.textures.skylineFacadeMap,
        emissiveIntensity: 0.48,
        color: '#222831',
        roughness: 0.65,
      })
    );
    tower.position.set(cx, towerH / 2, -31);
    segGroup.add(tower);

    // Rooftop radio mast with blinking red aviation warning beacon
    if (variant === 1 || variant === 2) {
      const mast = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.14, 5.2, 6),
        new THREE.MeshStandardMaterial({ color: '#14171d', roughness: 0.7 })
      );
      mast.position.set(cx + (variant === 1 ? -1.8 : 2.1), towerH + 2.6, -30.5);
      const bMat = new THREE.MeshBasicMaterial({ color: '#ef4444' });
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), bMat);
      beacon.position.set(mast.position.x, towerH + 5.25, -30.5);
      segGroup.add(mast, beacon);
      this.rooftopBeacons.push({
        mat: bMat,
        phase: Math.random() * Math.PI * 2,
        segStart: xStart,
      });
    }

    if (district.hasContainers && variant === 1) {
      const craneMat = new THREE.MeshStandardMaterial({ color: '#141920', roughness: 0.8 });
      const mast = new THREE.Mesh(new THREE.BoxGeometry(1.1, 22, 1.1), craneMat);
      mast.position.set(cx + 1.5, 11, -24);
      const jib = new THREE.Mesh(new THREE.BoxGeometry(15, 0.9, 0.9), craneMat);
      jib.position.set(cx - 2.5, 21.5, -24);
      jib.rotation.z = 0.08;
      segGroup.add(mast, jib);
    }

    this.envGroup.add(segGroup);
    this.envSegments.push({ xStart, xEnd: xStart + w, group: segGroup, extraTextures });
  }

  private createPlayer(): Fighter {
    const s = this.currentSkin;
    const rig = createFighterRig(
      {
        jacketColor: s.jacketColor,
        accentColor: s.accentColor,
        pantsColor: s.pantsColor,
        skinColor: s.skinColor,
        shoeColor: s.shoeColor,
        hairColor: s.hairColor,
        headwear: s.headwear,
        scale: 1,
        isPlayer: true,
      },
      this.textures.shadowMap,
      {
        fabricBump: this.textures.fabricBump,
        leatherBump: this.textures.leatherBump,
        denimBump: this.textures.denimBump,
        skinBump: this.textures.skinBump,
      }
    );
    return {
      id: 0,
      x: -3,
      y: 0,
      z: 0.6,
      vx: 0,
      vy: 0,
      vz: 0,
      facing: 1,
      yaw: 0,
      hp: 100,
      maxHp: 100,
      weapon: 'fists',
      weaponDurability: 0,
      state: 'idle',
      stateTimer: 0,
      stateDuration: 0,
      comboStep: 0,
      comboResetTimer: 0,
      isHeavyAttack: false,
      hitIds: new Set<number>(),
      invulnTimer: 0,
      hitFlash: 0,
      walkCycle: 0,
      aiCooldown: 0,
      aiSide: 1,
      scoreValue: 0,
      rig,
    };
  }

  private clearDynamicEntities(): void {
    for (const e of this.enemies) this.actorGroup.remove(e.rig.root);
    for (const c of this.corpses) this.actorGroup.remove(c.rig.root);
    for (const p of this.props) this.actorGroup.remove(p.mesh);
    for (const it of this.items) this.actorGroup.remove(it.mesh);
    for (const s of this.slashes) this.fxGroup.remove(s.mesh);
    for (const pt of this.particles) this.fxGroup.remove(pt.mesh);
    this.enemies = [];
    this.corpses = [];
    this.props = [];
    this.items = [];
    this.slashes = [];
    this.particles = [];
  }

  private setupDemoScene(): void {
    this.clearDynamicEntities();
    this.player.x = -2.2;
    this.player.y = 0;
    this.player.z = 0.7;
    this.player.facing = 1;
    this.player.yaw = 0;
    this.fpYaw = 0;
    this.fpYawTarget = 0;
    this.fpPitch = -0.04;
    this.fpPitchTarget = -0.04;
    this.orbitYaw = 0;
    this.orbitYawTarget = 0;
    this.orbitYawVel = 0;
    this.orbitPitchVel = 0;
    this.fpYawVel = 0;
    this.fpPitchVel = 0;
    this.cam2pYaw = 0;
    this.smoothWallT = 1.0;
    this.orbitPitch = 0.34;
    this.orbitPitchTarget = 0.34;
    this.orbitDist = 11.2;
    this.orbitDistTarget = 11.2;
    this.smoothFocusX = this.player.x;
    this.smoothFocusZ = this.player.z;
    this.camRoll = 0;
    this.fovKick = 0;
    this.player.weapon = 'crowbar';
    this.player.weaponDurability = WEAPONS.crowbar.maxDurability;
    this.player.state = 'idle';
    this.player.rig.root.visible = true;
    this.fpGroup.visible = false;
    setRigWeapon(this.player.rig, 'crowbar', this.currentWeaponSkin, true);
    this.syncFighterRig(this.player);

    this.camX = 0;
    this.camera.position.set(0, 4.9, 11.8);
    this.camera.lookAt(0, 1.35, -0.5);

    this.spawnProp('crate', 1.8, -1.8, 'weapon', 'pipe');
    this.spawnProp('barrel', 4.8, 2.0, 'food');
    this.spawnGroundItem('weapon', 0.3, 1.9, 'bat', WEAPONS.bat.maxDurability, 0);

    const rival = this.makeEnemy('clubber', 3.4, 0.5);
    rival.facing = -1;
    rival.yaw = Math.PI;
    this.syncFighterRig(rival);
  }

  public startLoop(): void {
    if (this.frameId) return;
    this.lastTs = performance.now();
    const tick = () => {
      if (this.destroyed) return;
      const now = performance.now();
      const dt = Math.min((now - this.lastTs) / 1000, 0.05);
      this.lastTs = now;

      this.update(dt);
      if (this.gradingPass) {
        this.gradingPass.uniforms.uTime.value = this.time;
      }
      if (this.composer) {
        this.composer.render();
      } else {
        this.renderer.render(this.scene, this.camera);
      }

      if (this.isSoftwareGl) this.afterDraw(tick);
      else this.frameId = requestAnimationFrame(tick);
    };
    this.frameId = requestAnimationFrame(tick);
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.destroyed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  public destroy(): void {
    this.destroyed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    this.unbindEvents();
    this.textures.dispose();
    this.envRT.dispose();
    this.sparkGeo.dispose();
    this.dustGeo.dispose();
    this.splinterGeo.dispose();
    this.ringGeo.dispose();
    this.rippleGeo.dispose();
    this.composer?.dispose();
    this.renderer.dispose();
  }

  public setState(state: GameState): void {
    this.gameState = state;
  }

  public setDifficulty(diff: Difficulty): void {
    this.difficulty = diff;
  }

  public setCameraMode(mode: CameraMode): void {
    this.cameraMode = mode;
    if (mode === '1p') {
      this.fpYaw = this.player.yaw;
      this.fpYawTarget = this.player.yaw;
      this.fpPitch = -0.04;
      this.fpPitchTarget = -0.04;
      this.lastMouseX = null;
      this.lastMouseY = null;
    } else if (document.pointerLockElement === this.renderer.domElement) {
      document.exitPointerLock?.();
    }
    this.updateCameraVisibility();
    this.emitHud(true);
  }

  public setCameraSensitivity(sens: number): void {
    this.cameraSensitivity = clamp(sens, 0.3, 2.5);
  }

  public setInvertY(invert: boolean): void {
    this.invertY = invert;
  }

  public setPlayerSkin(skin: SkinDef): void {
    this.currentSkin = skin;
    if (this.fpSleeveMat) this.fpSleeveMat.color.set(skin.jacketColor);
    if (this.fpSkinMat) this.fpSkinMat.color.set(skin.skinColor);

    if (!this.player) return;
    const oldRig = this.player.rig;
    const newRig = createFighterRig(
      {
        jacketColor: skin.jacketColor,
        accentColor: skin.accentColor,
        pantsColor: skin.pantsColor,
        skinColor: skin.skinColor,
        shoeColor: skin.shoeColor,
        hairColor: skin.hairColor,
        headwear: skin.headwear,
        scale: 1,
        isPlayer: true,
      },
      this.textures.shadowMap,
      {
        fabricBump: this.textures.fabricBump,
        leatherBump: this.textures.leatherBump,
        denimBump: this.textures.denimBump,
        skinBump: this.textures.skinBump,
      }
    );
    newRig.root.visible = oldRig.root.visible;
    setRigWeapon(newRig, this.player.weapon, this.currentWeaponSkin, true);
    this.actorGroup.remove(oldRig.root);
    this.actorGroup.add(newRig.root);
    this.player.rig = newRig;
    this.syncFighterRig(this.player);
  }

  public setPlayerWeaponSkin(skin: WeaponSkinDef): void {
    this.currentWeaponSkin = skin;
    if (this.player) {
      setRigWeapon(this.player.rig, this.player.weapon, skin, true);
      this.syncFpWeapon(this.player.weapon, true);
    }
  }

  private wrapAngle(a: number): number {
    let r = a;
    while (r > Math.PI) r -= Math.PI * 2;
    while (r < -Math.PI) r += Math.PI * 2;
    return r;
  }

  public resetCamera(): void {
    // Shortest-arc reset prevents wild multi-turn spinning back to 0
    this.orbitYawTarget -= this.wrapAngle(this.orbitYawTarget);
    this.orbitPitchTarget = 0.34;
    this.orbitDistTarget = 11.2;
    this.orbitYawVel = 0;
    this.orbitPitchVel = 0;
    const desiredFp = this.player.facing === 1 ? 0 : Math.PI;
    this.fpYawTarget += this.wrapAngle(desiredFp - this.fpYawTarget);
    this.fpPitchTarget = -0.04;
    this.fpYawVel = 0;
    this.fpPitchVel = 0;
  }

  public togglePointerLock(): void {
    try {
      if (document.pointerLockElement === this.renderer.domElement) {
        document.exitPointerLock?.();
      } else {
        this.renderer.domElement.requestPointerLock?.();
      }
    } catch {
      // ignore if blocked by iframe sandbox
    }
  }

  public cycleCameraMode(): CameraMode {
    const order: CameraMode[] = ['3p', '2p', '1p'];
    const idx = (order.indexOf(this.cameraMode) + 1) % order.length;
    this.setCameraMode(order[idx]);
    return order[idx];
  }

  private updateCameraVisibility(): void {
    const inFirst = this.cameraMode === '1p' && this.gameState === 'PLAYING';
    this.player.rig.root.visible = !inFirst;
    this.fpGroup.visible = inFirst;
    if (inFirst) {
      this.syncFpWeapon(this.player.weapon);
    }
  }

  public startNewGame(diff: Difficulty, startZone = 1): void {
    const safeZone = clamp(Math.floor(startZone), 1, TOTAL_LEVELS);
    this.difficulty = diff;
    this.score = 0;
    this.koCount = 0;
    this.coinsEarned = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.comboTimer = 0;
    this.comboChain = '';
    this.comboMoveId = null;
    this.comboMoveState = null;
    this.comboMoveName = null;
    this.comboMoveTimer = 0;
    this.dodgeCounterWindow = 0;
    this.riposteWindow = 0;
    this.isGuarding = false;
    this.parryWindow = 0;
    this.dodgeCharges = this.dodgeMaxCharges;
    this.dodgeRechargeTimer = 0;
    this.isSprinting = false;
    this.lastFootstepSide = 0;
    this.moveLeanRoll = 0;
    this.attackConnectedThisSwing = false;
    this.victory50Awarded = false;
    this.victory100Awarded = false;
    this.hitStopTimer = 0;
    this.shakeMag = 0;
    this.zone = safeZone;
    this.waveSub = 1;
    this.goPrompt = false;
    this.clearDynamicEntities();

    const bStart = getZoneBounds(safeZone);
    this.player.x = bStart.minX + 9.8;
    this.player.y = 0;
    this.player.z = 0.8;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.vz = 0;
    this.player.facing = 1;
    this.player.yaw = 0;
    this.fpYaw = 0;
    this.fpYawTarget = 0;
    this.fpPitch = -0.04;
    this.fpPitchTarget = -0.04;
    this.orbitYaw = 0;
    this.orbitYawTarget = 0;
    this.orbitYawVel = 0;
    this.orbitPitchVel = 0;
    this.fpYawVel = 0;
    this.fpPitchVel = 0;
    this.cam2pYaw = 0;
    this.smoothWallT = 1.0;
    this.orbitPitch = 0.34;
    this.orbitPitchTarget = 0.34;
    this.orbitDist = 11.2;
    this.orbitDistTarget = 11.2;
    this.smoothFocusX = this.player.x;
    this.smoothFocusZ = this.player.z;
    this.camRoll = 0;
    this.fovKick = 0;
    this.player.hp = 100;
    this.player.maxHp = 100;
    this.player.weapon = 'fists';
    this.player.weaponDurability = 0;
    this.player.state = 'idle';
    this.player.invulnTimer = 0;
    this.player.hitFlash = 0;
    setRigWeapon(this.player.rig, 'fists');
    this.syncFpWeapon('fists');

    this.camX = this.player.x + 2.5;
    this.resetEnvironmentForNewGame(safeZone);
    this.zoneLocked = true;
    this.gameState = 'PLAYING';
    this.updateCameraVisibility();
    this.beginZone(safeZone, false);
    this.emitHud(true);
  }

  private resetEnvironmentForNewGame(startZone = 1): void {
    // Clear all segments and gates cleanly so runs start cleanly at any level 1..50
    for (const seg of this.envSegments) {
      this.envGroup.remove(seg.group);
      for (const tex of seg.extraTextures) tex.dispose();
      seg.group.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material.dispose();
        }
      });
    }
    this.envSegments = [];
    this.flickerLamps = [];
    this.steamVents = [];
    this.rooftopBeacons = [];
    for (const g of this.zoneGates) {
      this.envGroup.remove(g.group);
      g.signTex.dispose();
    }
    this.zoneGates = [];

    const bStart = getZoneBounds(startZone);
    this.builtEnvUntilX = bStart.minX - 36;
    this.builtGatesUntilZone = Math.max(0, startZone - 1);

    const dStart = getDistrictForZone(startZone);
    (this.scene.background as THREE.Color).set(dStart.fogColor);
    this.fog.color.set(dStart.fogColor);
    this.fog.density = dStart.fogDensity;
    this.hemiLight.color.set(dStart.hemiSky);
    this.hemiLight.groundColor.set(dStart.hemiGround);
    this.hemiLight.intensity = dStart.hemiIntensity;
    this.keyLight.color.set(dStart.keyColor);
    this.keyLight.intensity = dStart.keyIntensity;

    this.zoneMinX = bStart.minX;
    this.zoneMaxX = bStart.maxX;
    this.ensureEnvironmentBuilt(bStart.nextZoneMinX + ZONE_WIDTH + 30, startZone + 1);
  }

  public setLanguage(lang: Language): void {
    if (this.language === lang) return;
    this.language = lang;
    for (const gate of this.zoneGates) {
      updateZoneGateLanguage(gate, lang);
    }
    this.emitHud(true);
  }

  public returnToTitle(): void {
    this.gameState = 'TITLE_MENU';
    this.banner = null;
    this.bannerInfo = null;
    this.goPrompt = false;
    this.camX = 0;
    this.zone = 1;
    this.resetEnvironmentForNewGame();
    this.setupDemoScene();
    this.emitHud(true);
  }

  private beginZone(zoneNum: number, isArrival = false): void {
    const lvl = getLevelDef(zoneNum);
    this.zone = zoneNum;
    this.waveSub = 1;
    this.maxSubWaves = lvl.subWaves;
    this.zoneLocked = true;
    this.goPrompt = false;

    const bounds = getZoneBounds(zoneNum);
    this.zoneMinX = bounds.minX;
    this.zoneMaxX = bounds.maxX;
    this.ensureEnvironmentBuilt(bounds.nextZoneMinX + ZONE_WIDTH + 36, zoneNum + 1);

    // Subtle breather heal when naturally walking into a new level
    if (isArrival && this.player.hp > 0 && this.player.hp < this.player.maxHp) {
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + 20);
    }

    const district = getDistrictForZone(zoneNum);
    const pack = TRANSLATIONS[this.language];
    this.bannerInfo = { type: 'zone', zone: zoneNum, districtId: district.id };
    this.banner = pack.hud.zoneBanner(zoneNum, getLocalizedLevelName(this.language, zoneNum));
    this.bannerTimer = 2.8;

    const count = 2 + (zoneNum % 2) + (lvl.isBossLevel ? 1 : 0);
    for (let i = 0; i < count; i++) {
      const px = this.zoneMinX + 4 + Math.random() * (ZONE_WIDTH - 8);
      const pz = i % 2 === 0 ? LANE_BACK_Z + 0.9 : LANE_FRONT_Z - 0.7;
      const dropKind = i === 0 ? 'weapon' : Math.random() < 0.65 ? 'food' : 'coin';
      this.spawnProp(
        i % 2 === 0 ? 'crate' : 'barrel',
        px,
        pz,
        dropKind,
        dropKind === 'weapon' ? pickRandomWeapon() : undefined
      );
    }

    if (zoneNum === 1 || !isArrival) {
      this.spawnGroundItem('weapon', this.player.x + 2.8, 1.9, zoneNum >= 20 ? 'crowbar' : 'bat', WEAPONS[zoneNum >= 20 ? 'crowbar' : 'bat'].maxDurability, 0);
    }

    this.spawnSubWave();
  }

  private spawnSubWave(): void {
    const lvl = getLevelDef(this.zone);
    const isFinalSub = this.waveSub === this.maxSubWaves;
    const count = 3 + Math.min(4, Math.floor(this.zone / 2)) + Math.min(2, lvl.enemyCountBonus);

    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const sx =
        side === 1 ? this.zoneMaxX + 1.8 + i * 1.1 : this.zoneMinX - 1.8 - i * 1.1;
      const sz = LANE_BACK_Z + 0.9 + Math.random() * (LANE_FRONT_Z - LANE_BACK_Z - 1.6);

      let kind: EnemyKind = 'brawler';
      const r = Math.random();
      const bruiserChance = this.zone >= 20 ? 0.34 : this.zone >= 2 ? 0.24 : 0;
      if (bruiserChance > 0 && r < bruiserChance) kind = 'bruiser';
      else if (r < bruiserChance + 0.26) kind = 'knifer';
      else if (r < bruiserChance + 0.56) kind = 'clubber';

      this.makeEnemy(kind, sx, sz);
    }

    if (lvl.isBossLevel && isFinalSub) {
      this.makeEnemy('boss', this.zoneMaxX + 3.2, 0.2);
      const bossIndex = this.getBossIndex(this.zone);
      const pack = TRANSLATIONS[this.language];
      this.bannerInfo = { type: 'boss', bossIndex };
      this.banner = pack.hud.bossBanner(pack.bossNames[bossIndex]);
      this.bannerTimer = 2.8;
    }
  }

  private getBossIndex(zoneNum: number): number {
    return getLevelDef(zoneNum).bossIndex % 10;
  }

  private getBossName(zoneNum: number): string {
    return TRANSLATIONS[this.language].bossNames[this.getBossIndex(zoneNum)];
  }

  private makeEnemy(kind: EnemyKind, x: number, z: number): Fighter {
    const diff = DIFFICULTIES[this.difficulty];
    // Smooth logarithmic-friendly HP scaling across 50 levels so late levels feel tough without dragging forever
    const zScale = 1 + Math.min(3.4, (this.zone - 1) * 0.085);
    const lvl = getLevelDef(this.zone);
    const isMega = kind === 'boss' && Boolean(lvl.isMegaBoss);

    const presets: Record<
      EnemyKind,
      {
        name: string;
        hp: number;
        weapon: WeaponKind;
        score: number;
        scale: number;
        jacket: string;
        accent: string;
        pants: string;
        headwear?: 'beanie' | 'cap' | 'none';
      }
    > = {
      brawler: {
        name: 'Łobuz',
        hp: 60,
        weapon: 'fists',
        score: 120,
        scale: 0.96,
        jacket: this.zone >= 25 ? '#262b38' : '#33363b',
        accent: this.zone >= 25 ? '#7c2d12' : '#592323',
        pants: '#131518',
        headwear: 'none',
      },
      clubber: {
        name: 'Pałkarz',
        hp: 82,
        weapon: Math.random() < 0.5 ? 'bat' : 'pipe',
        score: 190,
        scale: 1.0,
        jacket: this.zone >= 25 ? '#2d1c24' : '#382524',
        accent: this.zone >= 25 ? '#9f1239' : '#693022',
        pants: '#151920',
        headwear: 'cap',
      },
      knifer: {
        name: 'Nożownik',
        hp: 66,
        weapon: 'knife',
        score: 210,
        scale: 0.95,
        jacket: '#212026',
        accent: this.zone >= 25 ? '#7e22ce' : '#521a1a',
        pants: '#0f1115',
        headwear: 'beanie',
      },
      bruiser: {
        name: 'Kark',
        hp: 134,
        weapon: Math.random() < 0.55 ? 'hammer' : 'crowbar',
        score: 300,
        scale: 1.2,
        jacket: '#292e33',
        accent: this.zone >= 25 ? '#b45309' : '#543c26',
        pants: '#121316',
        headwear: 'none',
      },
      boss: {
        name: this.getBossName(this.zone),
        hp: isMega ? 460 + this.zone * 36 : 340 + this.zone * 30,
        weapon: isMega ? 'hammer' : this.zone >= 6 ? 'crowbar' : 'hammer',
        score: isMega ? 1600 : 950,
        scale: isMega ? 1.42 : 1.32,
        jacket: isMega ? '#1c1917' : '#361717',
        accent: isMega ? '#d97706' : '#785d2d',
        pants: '#0d0e10',
        headwear: isMega ? 'none' : 'beanie',
      },
    };

    const p = presets[kind];
    const maxHp = Math.round(p.hp * (kind === 'boss' ? 1 : zScale) * diff.enemyHpMult);
    const skinPalette = ['#c4a28b', '#b89279', '#cfb09a', '#a8836c', '#c9a890'];
    const skinTone = skinPalette[(this.nextId + Math.floor(Math.random() * skinPalette.length)) % skinPalette.length];
    const rig = createFighterRig(
      {
        jacketColor: p.jacket,
        accentColor: p.accent,
        pantsColor: p.pants,
        skinColor: skinTone,
        shoeColor: '#121214',
        hairColor: '#1b1817',
        headwear: p.headwear,
        scale: p.scale,
        isPlayer: false,
      },
      this.textures.shadowMap,
      {
        fabricBump: this.textures.fabricBump,
        leatherBump: this.textures.leatherBump,
        denimBump: this.textures.denimBump,
        skinBump: this.textures.skinBump,
      }
    );
    setRigWeapon(rig, p.weapon);
    this.actorGroup.add(rig.root);

    const fighter: Fighter = {
      id: this.nextId++,
      x,
      y: 0,
      z,
      vx: 0,
      vy: 0,
      vz: 0,
      facing: x > this.player.x ? -1 : 1,
      yaw: x > this.player.x ? Math.PI : 0,
      hp: maxHp,
      maxHp,
      weapon: p.weapon,
      weaponDurability: WEAPONS[p.weapon].maxDurability,
      state: 'walk',
      stateTimer: 0,
      stateDuration: 0,
      comboStep: 0,
      comboResetTimer: 0,
      isHeavyAttack: false,
      hitIds: new Set<number>(),
      invulnTimer: 0,
      hitFlash: 0,
      walkCycle: Math.random() * 10,
      kind,
      name: p.name,
      aiCooldown: 0.6 + Math.random() * 0.7,
      aiSide: Math.random() < 0.5 ? 1 : -1,
      scoreValue: Math.round(p.score * diff.scoreMult),
      rig,
    };

    this.enemies.push(fighter);
    return fighter;
  }

  private spawnProp(
    kind: 'crate' | 'barrel',
    x: number,
    z: number,
    dropKind: 'weapon' | 'food' | 'coin',
    weaponKind?: WeaponKind
  ): void {
    const mesh =
      kind === 'crate'
        ? createCrateMesh(this.textures.crateMap, this.textures.crateBump)
        : createBarrelMesh();
    mesh.position.set(x, 0, z);
    this.actorGroup.add(mesh);
    this.props.push({
      id: this.nextId++,
      kind,
      x,
      z,
      hp: 26,
      hitFlash: 0,
      dropKind,
      weaponKind,
      mesh,
    });
  }

  private spawnGroundItem(
    kind: 'weapon' | 'food' | 'coin',
    x: number,
    z: number,
    weaponKind: WeaponKind | undefined,
    durability: number,
    value: number,
    vy = 0
  ): void {
    const g = new THREE.Group();
    // Subtle realistic sheen indicator on damp asphalt
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.38, 0.48, 22),
      new THREE.MeshBasicMaterial({
        color: kind === 'weapon' ? '#e7d5a8' : kind === 'food' ? '#6ee7b7' : '#fbbf24',
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    g.add(ring);

    const visual = new THREE.Group();
    visual.position.y = 0.24;
    if (kind === 'weapon' && weaponKind) {
      const wm = createWeaponMesh(weaponKind);
      wm.rotation.z = Math.PI * 0.46;
      wm.position.x = -0.35;
      visual.add(wm);
    } else if (kind === 'food') {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, 0.28, 0.38),
        new THREE.MeshStandardMaterial({ color: '#1e6b4c', roughness: 0.55 })
      );
      const crossA = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.06, 0.4),
        new THREE.MeshBasicMaterial({ color: '#f1f5f9' })
      );
      const crossB = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.2, 0.4),
        new THREE.MeshBasicMaterial({ color: '#f1f5f9' })
      );
      visual.add(box, crossA, crossB);
    } else {
      const coin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.2, 0.06, 16),
        new THREE.MeshStandardMaterial({ color: '#d4a33b', roughness: 0.28, metalness: 0.88 })
      );
      coin.rotation.x = Math.PI / 2;
      visual.add(coin);
    }
    visual.name = 'itemVisual';
    g.add(visual);
    g.position.set(x, 0, z);
    this.actorGroup.add(g);

    this.items.push({
      id: this.nextId++,
      kind,
      x,
      y: vy > 0 ? 0.5 : 0,
      z,
      vy,
      weaponKind,
      durability,
      value,
      bobPhase: Math.random() * 6,
      mesh: g,
    });
  }

  private spawnSlashArc(
    x: number,
    y: number,
    z: number,
    yaw: number,
    kind: WeaponKind,
    heavy: boolean,
    pitch = 0
  ): void {
    const w = WEAPONS[kind];
    const outerR = Math.max(0.88, w.range / 52) * (heavy ? 1.24 : 0.94);
    const geo = new THREE.RingGeometry(
      outerR * (heavy ? 0.66 : 0.74),
      outerR,
      20,
      1,
      -Math.PI * (heavy ? 0.52 : 0.4),
      Math.PI * (heavy ? 1.04 : 0.8)
    );
    const mat = new THREE.MeshBasicMaterial({
      color: heavy ? '#fde68a' : w.smearColor,
      transparent: true,
      opacity: heavy ? 0.66 : 0.5,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x + Math.cos(yaw) * 0.46, y + 1.24, z - Math.sin(yaw) * 0.46);
    mesh.rotation.x = -Math.PI * 0.44 + pitch * 0.65;
    mesh.rotation.y = pitch * 0.35;
    mesh.rotation.z = yaw;
    this.fxGroup.add(mesh);
    this.slashes.push({ mesh, life: heavy ? 0.17 : 0.12, maxLife: heavy ? 0.17 : 0.12 });
  }

  private spawnSparks(x: number, y: number, z: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? '#fef3c7' : color });
      const mesh = new THREE.Mesh(this.sparkGeo, mat);
      mesh.position.set(x, y, z);
      const a = Math.random() * Math.PI * 2;
      const sp = 2.8 + Math.random() * 5.5;
      mesh.rotation.z = a;
      this.fxGroup.add(mesh);
      this.particles.push({
        mesh,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp * 0.6 + 1.2,
        vz: (Math.random() - 0.5) * 2.2,
        life: 0.22 + Math.random() * 0.12,
        maxLife: 0.34,
        kind: 'spark',
        vrotX: 0,
        vrotZ: 0,
      });
    }
  }

  private spawnSplinters(x: number, y: number, z: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? '#784821' : '#945b2c',
        roughness: 0.92,
      });
      const mesh = new THREE.Mesh(this.splinterGeo, mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      this.fxGroup.add(mesh);
      const a = Math.random() * Math.PI * 2;
      this.particles.push({
        mesh,
        vx: Math.cos(a) * (2.2 + Math.random() * 3.2),
        vy: 2.2 + Math.random() * 4.2,
        vz: Math.sin(a) * 2.2,
        life: 0.68,
        maxLife: 0.68,
        kind: 'splinter',
        vrotX: (Math.random() - 0.5) * 10,
        vrotZ: (Math.random() - 0.5) * 12,
      });
    }
  }

  private spawnDust(x: number, z: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: '#9ca3af', transparent: true, opacity: 0.52 });
      const mesh = new THREE.Mesh(this.dustGeo, mat);
      mesh.position.set(x + (Math.random() - 0.5) * 0.6, 0.18, z + (Math.random() - 0.5) * 0.4);
      this.fxGroup.add(mesh);
      this.particles.push({
        mesh,
        vx: (Math.random() - 0.5) * 2.0,
        vy: 0.5 + Math.random() * 1.0,
        vz: (Math.random() - 0.5) * 1.2,
        life: 0.34,
        maxLife: 0.34,
        kind: 'dust',
        vrotX: 0,
        vrotZ: 0,
      });
    }
  }

  private spawnShockwave(x: number, z: number, color: string): void {
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(this.ringGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.04, z);
    this.fxGroup.add(mesh);
    this.particles.push({
      mesh,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0.3,
      maxLife: 0.3,
      kind: 'ring',
      vrotX: 0,
      vrotZ: 0,
    });
  }

  // ==================== INPUT ====================

  private onResize = (): void => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    if (this.composer) {
      this.composer.setSize(w, h);
    }
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    this.keys.add(e.code);

    if (e.code === 'Digit1') {
      this.setCameraMode('1p');
      brawlerAudio.playClick();
      return;
    }
    if (e.code === 'Digit2') {
      this.setCameraMode('2p');
      brawlerAudio.playClick();
      return;
    }
    if (e.code === 'Digit3') {
      this.setCameraMode('3p');
      brawlerAudio.playClick();
      return;
    }
    if (e.code === 'KeyV') {
      this.cycleCameraMode();
      brawlerAudio.playClick();
      return;
    }
    if (e.code === 'KeyR') {
      this.resetCamera();
      brawlerAudio.playClick();
      return;
    }
    if (e.code === 'KeyL' && this.gameState === 'PLAYING') {
      this.togglePointerLock();
      return;
    }

    if (this.gameState !== 'PLAYING') return;
    brawlerAudio.unlock();

    if (e.code === 'KeyJ' || e.code === 'KeyZ') this.triggerAttack('light');
    else if (e.code === 'KeyK' || e.code === 'KeyX') this.triggerAttack('heavy');
    else if (e.code === 'Space') this.triggerDodge();
    else if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !e.repeat) {
      // Shift initiates a brisk dodge roll if not already running fast, and holding Shift sprints!
      if (Math.hypot(this.player.vx, this.player.vz) < 2.2) {
        this.triggerDodge();
      }
    }
    else if (e.code === 'KeyF' || e.code === 'KeyC') this.setGuard(true);
    else if (e.code === 'KeyE') this.triggerPickup();
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
    if (e.code === 'KeyF' || e.code === 'KeyC') {
      if (!this.keys.has('KeyF') && !this.keys.has('KeyC')) {
        this.setGuard(false);
      }
    }
  };

  private applyCameraDelta(dx: number, dy: number, addInertia = true): void {
    // Clamp sudden spikes when entering/leaving viewport
    const cx = clamp(dx, -95, 95);
    const cy = clamp(dy, -95, 95);
    const sens = 0.0052 * this.cameraSensitivity;
    const ySign = this.invertY ? -1 : 1;

    if (this.cameraMode === '1p') {
      const dyaw = -cx * sens;
      const dpitch = -cy * sens * ySign;
      this.fpYawTarget += dyaw;
      this.fpPitchTarget = clamp(this.fpPitchTarget + dpitch, -0.78, 0.78);
      if (addInertia) {
        this.fpYawVel = clamp(dyaw * 24, -4.5, 4.5);
        this.fpPitchVel = clamp(dpitch * 18, -2.5, 2.5);
      }
      this.fpSwayX = clamp(this.fpSwayX + cx * 0.0014 * this.cameraSensitivity, -0.075, 0.075);
      this.fpSwayY = clamp(this.fpSwayY + cy * 0.0012 * this.cameraSensitivity, -0.055, 0.055);
    } else {
      const dyaw = -cx * sens;
      const dpitch = cy * sens * ySign;
      this.orbitYawTarget += dyaw;
      this.orbitPitchTarget = clamp(this.orbitPitchTarget + dpitch, 0.08, 1.18);
      if (addInertia) {
        this.orbitYawVel = clamp(dyaw * 28, -5.5, 5.5);
        this.orbitPitchVel = clamp(dpitch * 20, -2.6, 2.6);
      }
    }
    this.lastMoveTs = performance.now();
  }

  private onMouseLeave = (): void => {
    this.lastMouseX = null;
    this.lastMouseY = null;
  };

  private onMouseMove = (e: MouseEvent): void => {
    if (this.gameState !== 'PLAYING' && !this.isDraggingCam) {
      this.lastMouseX = null;
      this.lastMouseY = null;
      return;
    }

    const locked = document.pointerLockElement === this.renderer.domElement;
    if (locked) {
      this.applyCameraDelta(e.movementX, e.movementY, false);
      return;
    }

    let dx = 0;
    let dy = 0;
    if (this.lastMouseX !== null && this.lastMouseY !== null) {
      dx = e.clientX - this.lastMouseX;
      dy = e.clientY - this.lastMouseY;
    }
    this.lastMouseX = e.clientX;
    this.lastMouseY = e.clientY;

    if (this.isDraggingCam) {
      if (!this.dragMoved && Math.hypot(e.clientX - this.dragStartX, e.clientY - this.dragStartY) > 4) {
        this.dragMoved = true;
      }
      if (this.dragMoved || this.dragButton === 1) {
        this.applyCameraDelta(dx, dy, true);
      }
      return;
    }

    // Smooth free-look in 1st person or while holding Alt in 3P/2P
    if (this.gameState === 'PLAYING' && (this.cameraMode === '1p' || e.altKey)) {
      this.applyCameraDelta(dx, dy, false);
    }
  };

  private onMouseDown = (e: MouseEvent): void => {
    brawlerAudio.unlock();
    this.isDraggingCam = true;
    this.dragButton = e.button;
    this.dragStartX = e.clientX;
    this.dragStartY = e.clientY;
    this.dragMoved = false;
    this.lastMouseX = e.clientX;
    this.lastMouseY = e.clientY;
    this.orbitYawVel = 0;
    this.orbitPitchVel = 0;
    if (e.button === 1) e.preventDefault();
  };

  private onMouseUp = (e: MouseEvent): void => {
    const wasDrag = this.dragMoved;
    const btn = this.dragButton;
    this.isDraggingCam = false;
    this.dragButton = -1;
    this.dragMoved = false;

    // Drop stale flick inertia if pointer sat still before releasing
    if (performance.now() - this.lastMoveTs > 65) {
      this.orbitYawVel = 0;
      this.orbitPitchVel = 0;
      this.fpYawVel = 0;
      this.fpPitchVel = 0;
    }

    if (this.gameState !== 'PLAYING') return;
    if (e.target !== this.renderer.domElement && document.pointerLockElement !== this.renderer.domElement) {
      return;
    }
    // Quick click without dragging triggers melee attack
    if (!wasDrag) {
      if (btn === 0) this.triggerAttack('light');
      else if (btn === 2) this.triggerAttack('heavy');
    }
  };

  private onWheel = (e: WheelEvent): void => {
    if (this.cameraMode === '1p') return;
    e.preventDefault();
    this.orbitDistTarget = clamp(this.orbitDistTarget + e.deltaY * 0.006, 4.2, 19.0);
  };

  private onTouchStart = (e: TouchEvent): void => {
    if (e.target !== this.renderer.domElement) return;
    if (this.camTouchId !== null) return;
    const t = e.changedTouches[0];
    if (!t) return;
    this.camTouchId = t.identifier;
    this.camTouchX = t.clientX;
    this.camTouchY = t.clientY;
  };

  private onTouchMove = (e: TouchEvent): void => {
    if (this.camTouchId === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === this.camTouchId) {
        const dx = t.clientX - this.camTouchX;
        const dy = t.clientY - this.camTouchY;
        this.camTouchX = t.clientX;
        this.camTouchY = t.clientY;
        this.applyCameraDelta(dx * 1.35, dy * 1.35);
        break;
      }
    }
  };

  private onTouchEnd = (e: TouchEvent): void => {
    if (this.camTouchId === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === this.camTouchId) {
        this.camTouchId = null;
        break;
      }
    }
  };

  private onContextMenu = (e: MouseEvent): void => {
    if (this.gameState === 'PLAYING') e.preventDefault();
  };

  private onBlur = (): void => {
    this.keys.clear();
    this.isGuarding = false;
    this.parryWindow = 0;
    this.lastMouseX = null;
    this.lastMouseY = null;
    this.isDraggingCam = false;
    this.camTouchId = null;
  };

  private onContextLost = (e: Event): void => {
    e.preventDefault();
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
  };

  private onContextRestored = (): void => {
    this.startLoop();
  };

  private bindEvents(): void {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown, { passive: false });
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('mouseup', this.onMouseUp);
    document.addEventListener('mouseleave', this.onMouseLeave);
    this.renderer.domElement.addEventListener('mousedown', this.onMouseDown);
    this.renderer.domElement.addEventListener('wheel', this.onWheel, { passive: false });
    this.renderer.domElement.addEventListener('touchstart', this.onTouchStart, { passive: true });
    window.addEventListener('touchmove', this.onTouchMove, { passive: true });
    window.addEventListener('touchend', this.onTouchEnd, { passive: true });
    this.renderer.domElement.addEventListener('contextmenu', this.onContextMenu);
    this.renderer.domElement.addEventListener('webglcontextlost', this.onContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.onContextRestored);
  }

  private unbindEvents(): void {
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mouseup', this.onMouseUp);
    document.removeEventListener('mouseleave', this.onMouseLeave);
    this.renderer.domElement.removeEventListener('mousedown', this.onMouseDown);
    this.renderer.domElement.removeEventListener('wheel', this.onWheel);
    this.renderer.domElement.removeEventListener('touchstart', this.onTouchStart);
    window.removeEventListener('touchmove', this.onTouchMove);
    window.removeEventListener('touchend', this.onTouchEnd);
    this.renderer.domElement.removeEventListener('contextmenu', this.onContextMenu);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.onContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.onContextRestored);
  }

  public setTouchMove(x: number, y: number): void {
    const m = Math.hypot(x, y);
    if (m > 1) {
      this.touchMoveX = x / m;
      this.touchMoveZ = y / m;
    } else {
      this.touchMoveX = x;
      this.touchMoveZ = y;
    }
  }

  public setGuard(active: boolean): void {
    if (this.gameState !== 'PLAYING') {
      this.isGuarding = false;
      return;
    }
    const p = this.player;
    if (active) {
      if (!this.isGuarding) {
        this.parryWindow = 0.28; // generous crisp perfect parry window on raise
      }
      this.isGuarding = true;
      if (p.state === 'idle' || p.state === 'walk') {
        p.state = 'guard';
      }
    } else {
      this.isGuarding = false;
      if (p.state === 'guard') {
        p.state = 'idle';
      }
    }
  }

  public triggerAttack(type: 'light' | 'heavy'): void {
    if (this.gameState !== 'PLAYING') return;
    const p = this.player;
    if (p.state === 'knockdown' || p.state === 'hurt') return;
    if (p.state === 'attack') {
      const prog = p.stateTimer / Math.max(0.01, p.stateDuration);
      // Fluid combo-cancel once a strike connects or past 64% recovery!
      if (prog < 0.64 && !(this.attackConnectedThisSwing && prog >= 0.46)) {
        this.bufferedAttack = type;
        this.bufferTimer = 0.34;
        return;
      }
    }

    const input = type === 'light' ? 'L' : 'H';
    const isSprintStrike = this.isSprinting && p.state === 'walk';
    const { move, nextChain } = resolveComboMove(
      this.comboChain,
      input,
      p.state === 'dodge' || isSprintStrike ? 1 : this.dodgeCounterWindow,
      this.riposteWindow
    );

    // Clear one-shot counter windows on use
    this.dodgeCounterWindow = 0;
    this.riposteWindow = 0;
    this.isGuarding = false;
    this.parryWindow = 0;
    this.bufferedAttack = null;
    this.attackConnectedThisSwing = false;

    // Generous soft-lock target assist in 3P/2P so combos snap naturally toward threats
    if (this.cameraMode !== '1p') {
      const target = this.findNearestEnemy();
      if (target) {
        const d = Math.hypot(target.x - p.x, target.z - p.z);
        if (d <= 4.8) {
          p.yaw = Math.atan2(-(target.z - p.z), target.x - p.x);
          if (Math.abs(target.x - p.x) > 0.1) {
            p.facing = target.x >= p.x ? 1 : -1;
          }
        }
      }
    }

    const w = WEAPONS[p.weapon];
    const isHeavy = type === 'heavy' || Boolean(move.isFinisher);
    p.state = 'attack';
    p.isHeavyAttack = isHeavy;
    p.activeMove = move;
    p.stateTimer = 0;
    p.hitIds.clear();

    const baseDur = type === 'heavy' ? w.heavySwingTime : w.swingTime;
    p.stateDuration = baseDur * move.durationMult;
    p.comboStep = nextChain.length;
    p.comboResetTimer = 1.05;
    this.comboChain = nextChain;
    this.comboMoveId = move.id;
    this.comboMoveState = null;
    this.comboMoveName = TRANSLATIONS[this.language].moves[move.id];
    this.comboMoveTimer = move.isFinisher ? 1.45 : 1.05;

    const lungeBoost = isSprintStrike ? 1.38 : 1.0;
    p.vx = Math.cos(p.yaw) * move.lungeSpeed * lungeBoost;
    p.vz = -Math.sin(p.yaw) * move.lungeSpeed * lungeBoost;

    brawlerAudio.playSwing(Boolean(move.isFinisher) || type === 'heavy');
    if (move.fovKick >= 2.8) {
      this.fovKick = Math.max(this.fovKick, move.fovKick * 0.52);
    }
    if (this.cameraMode !== '1p') {
      this.spawnSlashArc(
        p.x,
        p.y,
        p.z,
        p.yaw,
        p.weapon,
        Boolean(move.isFinisher) || type === 'heavy',
        move.slashPitch ?? 0
      );
    }
  }

  public triggerDodge(): void {
    if (this.gameState !== 'PLAYING') return;
    const p = this.player;
    if (p.state === 'knockdown') return;
    // Allow snappy dodge-canceling out of guard or mid/late attack frames, and rapid double-step if charges remain!
    if (p.state === 'dodge' && p.stateTimer < 0.14) return;
    if (this.dodgeCharges <= 0) return;

    this.dodgeCharges -= 1;
    if (this.dodgeRechargeTimer <= 0) {
      this.dodgeRechargeTimer = this.dodgeRechargeTime;
    }

    const { ix, iz } = this.getMoveVector();
    let dx = ix;
    let dz = iz;
    if (Math.hypot(dx, dz) < 0.1) {
      dx = Math.cos(p.yaw);
      dz = -Math.sin(p.yaw);
    }
    const len = Math.hypot(dx, dz) || 1;
    dx /= len;
    dz /= len;

    this.isGuarding = false;
    this.parryWindow = 0;
    this.bufferedAttack = null;
    this.dodgeDirX = dx;
    this.dodgeDirZ = dz;

    // Decide between athletic forward duck-roll (forward/back) and sharp boxer slip-step (lateral relative to camera)
    const forwardDot = dx * Math.cos(p.yaw) + dz * -Math.sin(p.yaw);
    this.dodgeIsRoll = Math.abs(forwardDot) > 0.45 || this.cameraMode !== '1p';

    if (this.cameraMode !== '1p') {
      p.yaw = Math.atan2(-dz, dx);
    }
    p.facing = dx >= 0 ? 1 : -1;
    p.state = 'dodge';
    p.stateTimer = 0;
    p.stateDuration = 0.27;
    p.vx = dx * 12.2;
    p.vz = dz * 9.2;
    p.invulnTimer = 0.4;
    this.dodgeCounterWindow = 0.72;

    // Detect Perfect Dodge: evading right as an enemy nearby is winding up or swinging!
    let nearDanger = false;
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (e.state !== 'windup' && e.state !== 'attack') continue;
      if (Math.hypot(e.x - p.x, e.z - p.z) <= 3.6) {
        nearDanger = true;
        break;
      }
    }

    if (nearDanger) {
      this.riposteWindow = 1.35;
      this.dodgeCounterWindow = 1.15;
      this.combo += 1;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      this.comboTimer = 3.2;
      this.score += 150;
      this.hitStopTimer = 0.06;
      this.comboMoveId = null;
      this.comboMoveState = 'perfect_dodge';
      this.comboMoveName = TRANSLATIONS[this.language].hud.perfectDodge;
      this.comboMoveTimer = 1.3;
      this.fovKick = Math.max(this.fovKick, 6.8);
      this.spawnSparks(p.x, 1.1, p.z, '#67e8f9', 14);
      this.spawnShockwave(p.x, p.z, '#67e8f9');
      brawlerAudio.playPerfectDodge();
    } else {
      this.fovKick = Math.max(this.fovKick, 4.4);
      brawlerAudio.playDodge();
    }

    this.spawnDust(p.x - dx * 0.35, p.z - dz * 0.35, 7);
  }

  public triggerPickup(): void {
    if (this.gameState !== 'PLAYING') return;
    const near = this.findNearbyWeapon(2.1);
    if (!near || !near.weaponKind) return;

    if (this.player.weapon !== 'fists' && this.player.weaponDurability > 0) {
      this.spawnGroundItem(
        'weapon',
        this.player.x - Math.cos(this.player.yaw) * 0.7,
        this.player.z + Math.sin(this.player.yaw) * 0.7,
        this.player.weapon,
        this.player.weaponDurability,
        0,
        3.2
      );
    }

    this.player.weapon = near.weaponKind;
    this.player.weaponDurability = near.durability ?? WEAPONS[near.weaponKind].maxDurability;
    setRigWeapon(this.player.rig, this.player.weapon, this.currentWeaponSkin, true);
    this.syncFpWeapon(this.player.weapon, true);

    this.actorGroup.remove(near.mesh);
    this.items = this.items.filter((it) => it.id !== near.id);
    brawlerAudio.playPickup('weapon');
    this.emitHud(true);
  }

  private findNearbyWeapon(maxDist: number): GroundItem | null {
    let best: GroundItem | null = null;
    let bestD = maxDist;
    for (const it of this.items) {
      if (it.kind !== 'weapon') continue;
      const d = Math.hypot(it.x - this.player.x, (it.z - this.player.z) * 1.25);
      if (d < bestD) {
        bestD = d;
        best = it;
      }
    }
    return best;
  }

  private findNearestEnemy(): Fighter | null {
    let best: Fighter | null = null;
    let bestD = Infinity;
    for (const e of this.enemies) {
      const d = Math.hypot(e.x - this.player.x, e.z - this.player.z);
      if (d < bestD) {
        bestD = d;
        best = e;
      }
    }
    return best;
  }

  private getMoveVector(): { ix: number; iz: number } {
    let fwd = 0;
    let strafe = 0;
    if (this.keys.has('KeyW')) fwd += 1;
    if (this.keys.has('KeyS')) fwd -= 1;
    if (this.keys.has('KeyD')) strafe += 1;
    if (this.keys.has('KeyA')) strafe -= 1;
    if (Math.hypot(this.touchMoveX, this.touchMoveZ) > 0.1) {
      fwd = -this.touchMoveZ;
      strafe = this.touchMoveX;
    }

    if (fwd === 0 && strafe === 0) {
      return { ix: 0, iz: 0 };
    }

    let fx: number;
    let fz: number;
    if (this.cameraMode === '1p') {
      fx = Math.cos(this.fpYaw);
      fz = -Math.sin(this.fpYaw);
    } else {
      // Camera-relative forward vector matching active 3P or 2P viewing angle
      const activeYaw = this.cameraMode === '2p' ? this.cam2pYaw : this.orbitYaw;
      fx = -Math.sin(activeYaw);
      fz = -Math.cos(activeYaw);
    }
    const rx = -fz;
    const rz = fx;
    let ix = fx * fwd + rx * strafe;
    let iz = fz * fwd + rz * strafe;
    const len = Math.hypot(ix, iz);
    if (len > 1) {
      ix /= len;
      iz /= len;
    }
    return { ix, iz };
  }

  // ==================== UPDATE ====================

  private update(dt: number): void {
    this.time += dt;
    this.updateRain(dt);

    if (this.gameState === 'PAUSED' || this.gameState === 'GAME_OVER') return;

    if (this.gameState === 'TITLE_MENU') {
      this.player.walkCycle = this.time * 2.0;
      this.syncFighterRig(this.player);
      for (const e of this.enemies) {
        e.walkCycle = this.time * 1.7;
        this.syncFighterRig(e);
      }
      for (const it of this.items) {
        it.bobPhase += dt * 3;
        const vis = it.mesh.getObjectByName('itemVisual');
        if (vis) {
          vis.position.y = 0.28 + Math.sin(it.bobPhase) * 0.08;
          vis.rotation.y += dt * 1.2;
        }
      }
      const driftAngle = Math.sin(this.time * 0.16) * 0.34;
      const dist = 9.4 + Math.sin(this.time * 0.11) * 0.65;
      this.camera.position.set(
        Math.sin(driftAngle) * dist,
        3.5 + Math.sin(this.time * 0.24) * 0.18,
        Math.cos(driftAngle) * dist
      );
      this.camera.lookAt(0.25, 1.32, 0.1);
      return;
    }

    if (this.hitStopTimer > 0) {
      this.hitStopTimer -= dt;
      this.updateCamera(dt);
      return;
    }

    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) {
        this.banner = null;
        this.bannerInfo = null;
      }
    }
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }
    if (this.bufferTimer > 0) {
      this.bufferTimer -= dt;
      if (this.bufferTimer <= 0) this.bufferedAttack = null;
    }

    this.updatePlayer(dt);
    this.updateEnemies(dt);
    this.updateCorpses(dt);
    this.updateItems(dt);
    this.updateEffects(dt);
    this.updateZones(dt);
    this.updateAtmosphere(dt);
    this.updateCamera(dt);

    this.hudEmitTimer -= dt;
    if (this.hudEmitTimer <= 0) {
      this.hudEmitTimer = 0.06;
      this.emitHud(false);
    }
  }

  private updateRain(dt: number): void {
    const pos = this.rainPositions;
    const base = this.camX;
    for (let i = 0; i < this.rainCount; i++) {
      const idx = i * 6;
      pos[idx] -= 2.2 * dt;
      pos[idx + 3] -= 2.2 * dt;
      pos[idx + 1] -= 18 * dt;
      pos[idx + 4] -= 18 * dt;
      if (pos[idx + 1] < 0) {
        const rx = base + (Math.random() - 0.5) * 48;
        const ry = 11 + Math.random() * 4;
        const rz = (Math.random() - 0.5) * 24;
        pos[idx] = rx;
        pos[idx + 1] = ry;
        pos[idx + 2] = rz;
        pos[idx + 3] = rx - 0.1;
        pos[idx + 4] = ry - 0.78;
        pos[idx + 5] = rz;
      }
    }
    (this.rainLines.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;

    // Subtle failing sodium streetlamp flicker (bulb + cone + halo together)
    for (let i = 0; i < this.flickerLamps.length; i++) {
      const fl = this.flickerLamps[i];
      const wave =
        Math.sin(this.time * 7.5 + fl.phase) * Math.sin(this.time * 23.1 + fl.phase * 1.7);
      const dim = wave > 0.72 ? 0.25 : wave > 0.45 ? 0.72 : 1.0;
      fl.light.intensity = fl.base * dim;
      fl.mat.emissiveIntensity = 2.2 * dim;
      fl.coneMat.opacity = 0.34 * dim;
      fl.haloMat.opacity = 0.72 * dim;
    }

    // Drifting low-lying mist ribbons
    for (let i = 0; i < this.mistSprites.length; i++) {
      const m = this.mistSprites[i];
      const offset = ((this.time * m.speed + m.phase) % 24) - 12;
      m.sprite.position.x = base + offset * 1.2 + Math.sin(m.phase) * 3;
    }

    // Rising animated manhole steam plumes
    for (let i = 0; i < this.steamVents.length; i++) {
      const sv = this.steamVents[i];
      const cycle = ((this.time * 0.42 + sv.phase) % 1 + 1) % 1;
      sv.sprite.position.y = sv.baseY + cycle * 2.15;
      const sc = 1.15 + cycle * 1.85;
      sv.sprite.scale.set(sc, sc * 0.95, 1);
      sv.sprite.material.opacity = Math.sin(cycle * Math.PI) * 0.2;
    }

    // Blinking distant rooftop aviation warning beacons
    for (let i = 0; i < this.rooftopBeacons.length; i++) {
      const rb = this.rooftopBeacons[i];
      const on = Math.sin(this.time * 2.6 + rb.phase) > 0.35;
      rb.mat.color.setHex(on ? 0xef4444 : 0x3b0f12);
    }

    // Wet asphalt rain splash ripples
    this.rippleTimer -= dt;
    if (this.rippleTimer <= 0 && this.ripples.length < 18) {
      this.rippleTimer = 0.06;
      const mat = new THREE.MeshBasicMaterial({
        color: '#94a3b8',
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(this.rippleGeo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(
        base + (Math.random() - 0.5) * 28,
        0.018,
        (Math.random() - 0.5) * 11.2
      );
      this.fxGroup.add(mesh);
      this.ripples.push({ mesh, life: 0.42, maxLife: 0.42 });
    }
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.fxGroup.remove(r.mesh);
        (r.mesh.material as THREE.Material).dispose();
        this.ripples.splice(i, 1);
      } else {
        const t = 1 - r.life / r.maxLife;
        r.mesh.scale.setScalar(1 + t * 2.2);
        (r.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.34;
      }
    }
  }

  private updatePlayer(dt: number): void {
    const p = this.player;
    p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    p.hitFlash = Math.max(0, p.hitFlash - dt);
    p.comboResetTimer = Math.max(0, p.comboResetTimer - dt);
    this.dodgeCounterWindow = Math.max(0, this.dodgeCounterWindow - dt);
    this.riposteWindow = Math.max(0, this.riposteWindow - dt);
    this.parryWindow = Math.max(0, this.parryWindow - dt);

    // Recharge athletic dodge stamina charges smoothly
    if (this.dodgeCharges < this.dodgeMaxCharges) {
      this.dodgeRechargeTimer -= dt;
      if (this.dodgeRechargeTimer <= 0) {
        this.dodgeCharges += 1;
        this.dodgeRechargeTimer =
          this.dodgeCharges < this.dodgeMaxCharges ? this.dodgeRechargeTime : 0;
      }
    }

    if (this.comboMoveTimer > 0) {
      this.comboMoveTimer -= dt;
      if (this.comboMoveTimer <= 0) {
        this.comboMoveId = null;
        this.comboMoveState = null;
        this.comboMoveName = null;
      }
    }
    if (p.comboResetTimer <= 0 && p.state !== 'attack') {
      this.comboChain = '';
    }
    p.stateTimer += dt;

    // Smooth keyboard 360° camera rotation (Arrow keys, Q left, [ / ] left/right) across all modes
    const keyTurnSpeed = 2.65 * this.cameraSensitivity;
    const keyPitchSpeed = 1.55 * this.cameraSensitivity * (this.invertY ? -1 : 1);
    const turnL = this.keys.has('ArrowLeft') || this.keys.has('KeyQ') || this.keys.has('BracketLeft');
    const turnR = this.keys.has('ArrowRight') || this.keys.has('BracketRight');
    const pitchU = this.keys.has('ArrowUp');
    const pitchD = this.keys.has('ArrowDown');
    if (this.cameraMode === '1p') {
      if (turnL) this.fpYawTarget += keyTurnSpeed * dt;
      if (turnR) this.fpYawTarget -= keyTurnSpeed * dt;
      if (pitchU) this.fpPitchTarget = clamp(this.fpPitchTarget + keyPitchSpeed * dt, -0.78, 0.78);
      if (pitchD) this.fpPitchTarget = clamp(this.fpPitchTarget - keyPitchSpeed * dt, -0.78, 0.78);
      p.yaw = this.fpYaw;
    } else {
      if (turnL) this.orbitYawTarget += keyTurnSpeed * dt;
      if (turnR) this.orbitYawTarget -= keyTurnSpeed * dt;
      if (pitchU) this.orbitPitchTarget = clamp(this.orbitPitchTarget + keyPitchSpeed * dt, 0.08, 1.18);
      if (pitchD) this.orbitPitchTarget = clamp(this.orbitPitchTarget - keyPitchSpeed * dt, 0.08, 1.18);
    }

    if (p.state === 'attack') {
      p.vx *= Math.pow(0.035, dt);
      p.vz *= Math.pow(0.035, dt);
      this.isSprinting = false;
      this.moveLeanRoll = THREE.MathUtils.damp(this.moveLeanRoll, 0, 12, dt);
      const prog = p.stateTimer / p.stateDuration;
      if (prog >= 0.14 && prog <= 0.78) this.checkPlayerHits();
      if (p.stateTimer >= p.stateDuration) {
        p.state = this.isGuarding ? 'guard' : 'idle';
        if (this.bufferedAttack) {
          const next = this.bufferedAttack;
          this.bufferedAttack = null;
          this.triggerAttack(next);
        }
      }
    } else if (p.state === 'dodge') {
      // Smooth athletic deceleration burst
      p.vx *= Math.pow(0.14, dt);
      p.vz *= Math.pow(0.14, dt);
      this.isSprinting = false;
      if (p.stateTimer >= p.stateDuration) {
        p.state = this.isGuarding ? 'guard' : 'idle';
        this.spawnDust(p.x, p.z, 3);
      }
    } else if (p.state === 'hurt') {
      p.vx *= Math.pow(0.05, dt);
      p.vz *= Math.pow(0.05, dt);
      this.isSprinting = false;
      this.moveLeanRoll = THREE.MathUtils.damp(this.moveLeanRoll, 0, 12, dt);
      if (p.stateTimer >= p.stateDuration) p.state = this.isGuarding ? 'guard' : 'idle';
    } else if (this.isGuarding) {
      // Responsive shuffling defensive stance while holding block
      const { ix, iz } = this.getMoveVector();
      p.vx = THREE.MathUtils.damp(p.vx, ix * 2.5, 16, dt);
      p.vz = THREE.MathUtils.damp(p.vz, iz * 2.1, 16, dt);
      this.isSprinting = false;
      this.moveLeanRoll = THREE.MathUtils.damp(this.moveLeanRoll, 0, 10, dt);
      p.state = 'guard';
      p.walkCycle += dt * (Math.hypot(ix, iz) > 0.08 ? 6.5 : 2.0);
    } else {
      const { ix, iz } = this.getMoveVector();
      const inputMag = Math.hypot(ix, iz);
      const holdingShift = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
      this.isSprinting = inputMag > 0.15 && holdingShift;
      const targetSpeedX = this.isSprinting ? 8.3 : 6.6;
      const targetSpeedZ = this.isSprinting ? 6.4 : 5.3;

      // Crisp acceleration / natural deceleration curve (zero robotic snapping)
      const accel = inputMag > 0.08 ? 15.5 : 13.5;
      p.vx = THREE.MathUtils.damp(p.vx, ix * targetSpeedX, accel, dt);
      p.vz = THREE.MathUtils.damp(p.vz, iz * targetSpeedZ, accel, dt);
      const speed = Math.hypot(p.vx, p.vz);

      if (inputMag > 0.08) {
        if (this.cameraMode !== '1p') {
          const desiredYaw = Math.atan2(-iz, ix);
          let diff = desiredYaw - p.yaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          p.yaw += diff * Math.min(1, dt * 15.5);
          this.moveLeanRoll = THREE.MathUtils.damp(this.moveLeanRoll, clamp(diff * 0.25, -0.22, 0.22), 10, dt);
          if (Math.abs(ix) > 0.1) p.facing = ix > 0 ? 1 : -1;
        }
        p.state = 'walk';
        p.walkCycle += dt * clamp(speed * 1.85, 4.5, 16.5);

        // Footstep sound & subtle wet puddle splash right when each boot plants
        const stepPhase = Math.sin(p.walkCycle);
        const side = stepPhase >= 0 ? 1 : -1;
        if (this.lastFootstepSide !== 0 && side !== this.lastFootstepSide && speed > 1.8) {
          brawlerAudio.playFootstep(this.isSprinting);
          if (Math.random() < (this.isSprinting ? 0.65 : 0.35)) {
            this.spawnDust(p.x, p.z, this.isSprinting ? 3 : 2);
          }
        }
        this.lastFootstepSide = side;
      } else {
        p.state = speed > 0.85 ? 'walk' : 'idle';
        p.walkCycle += dt * (speed > 0.85 ? speed * 1.4 : 2.2);
        this.moveLeanRoll = THREE.MathUtils.damp(this.moveLeanRoll, 0, 10, dt);
        this.lastFootstepSide = 0;
      }
    }

    p.x += p.vx * dt;
    p.z = clamp(p.z + p.vz * dt, LANE_BACK_Z, LANE_FRONT_Z);
    const bounds = getZoneBounds(this.zone);
    const rightLimit = this.zoneLocked ? this.zoneMaxX - 1.1 : bounds.nextZoneMinX + 4.5;
    p.x = clamp(p.x, this.zoneMinX + 0.8, rightLimit);

    this.syncFighterRig(p);
    this.updateFirstPersonArm(dt);
  }

  private updateFirstPersonArm(dt: number): void {
    if (!this.fpGroup.visible) return;
    const p = this.player;
    const walking = p.state === 'walk';
    const bobY = walking ? Math.abs(Math.sin(p.walkCycle)) * 0.036 : Math.sin(this.time * 2.0) * 0.008;
    const bobX = walking ? Math.cos(p.walkCycle) * 0.02 : Math.cos(this.time * 1.1) * 0.003;

    // Smooth inertial lag recovery on mouse look
    this.fpSwayX = THREE.MathUtils.damp(this.fpSwayX, 0, 10, dt);
    this.fpSwayY = THREE.MathUtils.damp(this.fpSwayY, 0, 10, dt);

    if (p.state === 'guard') {
      // Tight two-arm boxing guard raised defensively in front of eyes
      this.fpArmGroup.position.set(0.18 + this.fpSwayX * 0.5, 0.13 + bobY * 0.4 + this.fpSwayY * 0.5, -0.02);
      this.fpArmGroup.rotation.set(0.28, 0.42, 0.52);
      this.fpLeftArmGroup.position.set(-0.18 + this.fpSwayX * 0.5, 0.12 + bobY * 0.4 + this.fpSwayY * 0.5, -0.01);
      this.fpLeftArmGroup.rotation.set(0.26, -0.42, -0.58);
    } else if (p.state === 'attack') {
      const prog = clamp(p.stateTimer / Math.max(0.01, p.stateDuration), 0, 1);
      const swing = Math.sin(prog * Math.PI);
      const moveId = p.activeMove?.id ?? 'cross_right';

      if (moveId === 'jab_left' || moveId === 'hook_left') {
        const isHook = moveId === 'hook_left';
        this.fpLeftArmGroup.position.set(
          -0.34 + swing * (isHook ? 0.34 : 0.2),
          bobY + swing * (isHook ? 0.08 : 0.06),
          0.04 - swing * (isHook ? 0.26 : 0.34)
        );
        this.fpLeftArmGroup.rotation.set(
          0.12 - swing * (isHook ? 0.72 : 0.52),
          0.25 - swing * (isHook ? 0.85 : 0.18),
          -0.18 + swing * 0.35
        );
        // Right weapon hand pulls back slightly ready for follow-up
        this.fpArmGroup.position.set(0.36 + swing * 0.04, bobY - swing * 0.03, swing * 0.08);
        this.fpArmGroup.rotation.set(0.08, -0.14, 0.05);
      } else if (moveId === 'uppercut_launch') {
        this.fpArmGroup.position.set(0.32 - swing * 0.2, -0.14 + swing * 0.34, -swing * 0.22);
        this.fpArmGroup.rotation.set(0.65 - swing * 1.45, 0.18, -0.25);
        this.fpLeftArmGroup.position.set(-0.34, -0.05 + bobY, 0.06 + swing * 0.1);
        this.fpLeftArmGroup.rotation.set(0.2, 0.25, -0.2);
      } else if (moveId === 'brutal_slam' || moveId === 'double_crush') {
        const drop = prog < 0.35 ? -prog * 1.1 : (prog - 0.35) * 2.2;
        this.fpArmGroup.position.set(0.28 - swing * 0.18, 0.18 - drop * 0.22, -swing * 0.26);
        this.fpArmGroup.rotation.set(0.55 - drop * 1.1, 0.15, 0.12);
        this.fpLeftArmGroup.position.set(-0.28 + swing * 0.16, 0.14 - drop * 0.18, -swing * 0.2);
        this.fpLeftArmGroup.rotation.set(0.5 - drop * 1.0, -0.22, -0.14);
      } else if (moveId === 'sweep_heavy' || moveId === 'finisher_combo') {
        this.fpArmGroup.rotation.x = -swing * 0.6;
        this.fpArmGroup.rotation.y = (0.5 - prog) * 1.95;
        this.fpArmGroup.position.set(0.38 - prog * 0.72, bobY + swing * 0.06, -swing * 0.26);
        this.fpLeftArmGroup.position.set(-0.38, -0.05 + bobY - swing * 0.04, 0.04 + swing * 0.14);
        this.fpLeftArmGroup.rotation.set(0.18, 0.28, -0.25);
      } else {
        this.fpArmGroup.rotation.x = -swing * 1.12;
        this.fpArmGroup.rotation.y = (0.5 - prog) * 1.48;
        this.fpArmGroup.position.set(0.32 - swing * 0.3, bobY + swing * 0.075, -swing * 0.26);
        this.fpLeftArmGroup.position.set(-0.36 - swing * 0.06, -0.05 + bobY * 0.7 - swing * 0.04, 0.04 + swing * 0.12);
        this.fpLeftArmGroup.rotation.set(0.18 - swing * 0.2, 0.25, -0.18 - swing * 0.18);
      }
    } else if (p.state === 'hurt') {
      this.fpArmGroup.rotation.x = 0.28;
      this.fpArmGroup.rotation.y = -0.15;
      this.fpArmGroup.position.set(0.4, -0.08, 0.12);
      this.fpLeftArmGroup.position.set(-0.3, -0.02, 0.1);
      this.fpLeftArmGroup.rotation.set(0.42, 0.4, -0.25);
    } else {
      this.fpArmGroup.rotation.x = this.fpSwayY * 0.8;
      this.fpArmGroup.rotation.y = -this.fpSwayX * 0.9;
      this.fpArmGroup.position.set(0.32 + bobX + this.fpSwayX, bobY + this.fpSwayY, 0);
      this.fpLeftArmGroup.position.set(-0.34 + bobX * 0.75 + this.fpSwayX * 0.85, -0.05 + bobY * 0.8 + this.fpSwayY * 0.8, 0.04);
      this.fpLeftArmGroup.rotation.set(0.12 + this.fpSwayY * 0.6, 0.25 - this.fpSwayX * 0.7, -0.18);
    }
  }

  private checkPlayerHits(): void {
    const p = this.player;
    const w = WEAPONS[p.weapon];
    const move = p.activeMove;
    const isHeavy = p.isHeavyAttack || Boolean(move?.isFinisher);
    const reach = (w.range / 36) * (move?.rangeMult ?? (isHeavy ? 1.15 : 1));
    const fx = Math.cos(p.yaw);
    const fz = -Math.sin(p.yaw);
    const dmgBase = w.damage * (move?.dmgMult ?? (isHeavy ? 1.45 : 1));
    const knock = (w.knockback / 52) * (move?.knockMult ?? (isHeavy ? 1.4 : 1));
    let connected = false;

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (p.hitIds.has(e.id)) continue;
      // Allow crisp mid-air juggles on launched enemies!
      if (e.state === 'knockdown' && e.y <= 0.25) continue;

      const vx = e.x - p.x;
      const vz = e.z - p.z;
      const forwardDot = vx * fx + vz * fz;
      const sideDist = Math.abs(-vx * fz + vz * fx);
      const maxSide = this.cameraMode === '1p' ? 1.65 : (w.zRange / 22) * (move?.cleaveAll ? 1.48 : 1.15);

      if (forwardDot >= -0.5 && forwardDot <= reach + 0.18 && sideDist <= maxSide) {
        p.hitIds.add(e.id);
        connected = true;
        this.attackConnectedThisSwing = true;

        const isJuggle = e.state === 'knockdown' && e.y > 0.25;
        const comboMult = 1 + Math.min(this.combo, 30) * 0.035;
        const surgeBonus = this.combo > 0 && (this.combo + 1) % 5 === 0 ? 1.25 : 1.0;
        const dmg = Math.round(dmgBase * comboMult * surgeBonus * (isJuggle ? 1.15 : 1));
        e.hp -= dmg;
        e.hitFlash = 0.16;
        const len = Math.hypot(vx, vz);
        const dirX = len > 0.01 ? vx / len : fx;
        const dirZ = len > 0.01 ? vz / len : fz;
        e.vx = dirX * knock * (e.kind === 'boss' ? 0.45 : e.kind === 'bruiser' ? 0.68 : 1);
        e.vz = dirZ * knock * 0.36;
        this.hitRecoilDir = move?.usesLeftArm ? -1 : 1;

        this.combo += 1;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        this.comboTimer = 3.2;
        const styleBonus = move?.isFinisher ? 90 : isJuggle ? 65 : 12;
        this.score += dmg * 4 + this.combo * styleBonus;

        const isMilestone = this.combo % 5 === 0;
        brawlerAudio.playHit(w.hitSound, isHeavy || isMilestone);
        if (move?.isFinisher || isMilestone) {
          brawlerAudio.playFinisher();
        }
        this.spawnSparks(
          e.x,
          Math.max(1.25, e.y + 1.15),
          e.z,
          isMilestone ? '#fbbf24' : move?.isFinisher ? '#fde68a' : isJuggle ? '#7dd3fc' : w.smearColor,
          move?.isFinisher || isMilestone ? 15 : isHeavy ? 10 : 7
        );
        this.shakeMag = Math.min(0.8, this.shakeMag + (move?.shake ?? (isHeavy ? 0.24 : 0.11)));
        if (move && move.fovKick > 0) this.fovKick = Math.max(this.fovKick, move.fovKick);
        this.hitStopTimer = (move?.hitStop ?? (isHeavy ? 0.048 : 0.024)) * (isMilestone ? 1.25 : 1);

        if ((p.weapon === 'hammer' && isHeavy) || move?.shockwave || isMilestone) {
          this.spawnShockwave(e.x, e.z, isMilestone ? '#fbbf24' : '#e7d5a8');
        }

        const shouldLaunch = Boolean(move?.launchEnemy) || isHeavy;
        if (e.hp <= 0) {
          this.koEnemy(i, dirX >= 0 ? 1 : -1);
        } else if (isJuggle && e.kind !== 'boss') {
          // Keep launched foe airborne smoothly during combo juggles
          e.vy = Math.max(3.8, e.vy * 0.4 + 3.4);
          e.stateTimer = 0.05;
        } else if (shouldLaunch && e.kind !== 'boss') {
          e.state = 'knockdown';
          e.stateTimer = 0;
          e.stateDuration = move?.id === 'uppercut_launch' ? 0.96 : 0.78;
          e.vy = move?.id === 'uppercut_launch' ? 6.8 : 5.3;
        } else if (e.kind !== 'boss' || isHeavy || move?.breaksGuard) {
          e.state = 'hurt';
          e.stateTimer = 0;
          e.stateDuration = e.kind === 'bruiser' ? 0.3 : 0.42;
        }

        if (!w.cleaveAll && !move?.cleaveAll && !isHeavy && p.hitIds.size >= 2) break;
      }
    }

    // Destructible crates / barrels
    for (let i = this.props.length - 1; i >= 0; i--) {
      const pr = this.props[i];
      if (p.hitIds.has(pr.id)) continue;
      const vx = pr.x - p.x;
      const vz = pr.z - p.z;
      const forwardDot = vx * fx + vz * fz;
      const sideDist = Math.abs(-vx * fz + vz * fx);
      if (forwardDot >= -0.4 && forwardDot <= reach && sideDist <= 1.4) {
        p.hitIds.add(pr.id);
        pr.hp -= w.breaksCratesFast || move?.isFinisher ? 34 : 18;
        pr.hitFlash = 0.12;
        brawlerAudio.playHit('wood', false);
        this.spawnSplinters(pr.x, 0.75, pr.z, move?.isFinisher ? 9 : 5);
        this.shakeMag = Math.min(0.45, this.shakeMag + 0.08);
        if (pr.hp <= 0) this.breakProp(i);
      }
    }

    if (connected && w.maxDurability > 0) {
      p.weaponDurability -= 1;
      if (p.weaponDurability <= 0) {
        p.weapon = 'fists';
        p.weaponDurability = 0;
        setRigWeapon(p.rig, 'fists');
        this.syncFpWeapon('fists');
        brawlerAudio.playWeaponBreak();
      }
    }
  }

  private breakProp(idx: number): void {
    const pr = this.props[idx];
    this.actorGroup.remove(pr.mesh);
    this.props.splice(idx, 1);
    brawlerAudio.playCrateBreak();
    this.spawnSplinters(pr.x, 0.8, pr.z, 12);
    this.score += 75;

    if (pr.dropKind === 'weapon' && pr.weaponKind) {
      this.spawnGroundItem('weapon', pr.x, pr.z, pr.weaponKind, WEAPONS[pr.weaponKind].maxDurability, 0, 4.0);
    } else if (pr.dropKind === 'food') {
      this.spawnGroundItem('food', pr.x, pr.z, undefined, 0, 34, 3.8);
    } else {
      this.spawnGroundItem('coin', pr.x, pr.z, undefined, 0, 250, 3.8);
    }
  }

  private koEnemy(idx: number, dir: 1 | -1): void {
    const e = this.enemies[idx];
    const isBoss = e.kind === 'boss';
    this.enemies.splice(idx, 1);

    this.koCount += 1;
    this.score += e.scoreValue;
    const coinReward = isBoss
      ? 120
      : e.kind === 'bruiser'
        ? 35
        : e.kind === 'clubber' || e.kind === 'knifer'
          ? 25
          : 20;
    this.coinsEarned += coinReward;
    this.callbacks.onCoinsEarned?.(coinReward, isBoss);
    brawlerAudio.playKO(isBoss);
    brawlerAudio.playPickup('coin');
    this.hitStopTimer = isBoss ? 0.12 : 0.055;
    this.shakeMag = Math.min(0.85, this.shakeMag + (isBoss ? 0.44 : 0.2));
    this.spawnSparks(e.x, 1.35, e.z, '#e7d2b5', isBoss ? 16 : 9);

    if (e.weapon !== 'fists') {
      this.spawnGroundItem(
        'weapon',
        e.x,
        e.z,
        e.weapon,
        Math.max(6, Math.round(WEAPONS[e.weapon].maxDurability * 0.78)),
        0,
        4.4
      );
    } else if (Math.random() < 0.16) {
      this.spawnGroundItem('coin', e.x, e.z, undefined, 0, 150, 3.8);
    }

    e.state = 'knockdown';
    e.vx = dir * 6.5;
    e.vy = 5.1;
    e.deadFade = 1.0;
    e.rig.telegraphRing.visible = false;
    e.rig.hpBarGroup.visible = false;
    this.corpses.push(e);
  }

  private updateEnemies(dt: number): void {
    const diff = DIFFICULTIES[this.difficulty];
    const p = this.player;

    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      e.hitFlash = Math.max(0, e.hitFlash - dt);
      e.stateTimer += dt;
      e.aiCooldown -= dt;

      if (e.y > 0 || e.vy !== 0) {
        e.y += e.vy * dt;
        e.vy -= 19 * dt;
        if (e.y <= 0) {
          e.y = 0;
          if (Math.abs(e.vy) > 2.4) {
            e.vy = -e.vy * 0.34;
            this.spawnDust(e.x, e.z, 4);
          } else {
            e.vy = 0;
          }
        }
      }

      if (e.state === 'knockdown') {
        e.vx *= Math.pow(0.18, dt);
        e.vz *= Math.pow(0.18, dt);
        e.x = clamp(e.x + e.vx * dt, this.zoneMinX + 0.7, this.zoneMaxX - 0.7);
        e.z = clamp(e.z + e.vz * dt, LANE_BACK_Z, LANE_FRONT_Z);
        if (e.stateTimer >= e.stateDuration && e.y === 0) {
          e.state = 'idle';
          e.aiCooldown = 0.55;
        }
        this.syncFighterRig(e);
        continue;
      }

      if (e.state === 'hurt') {
        e.vx *= Math.pow(0.06, dt);
        e.vz *= Math.pow(0.06, dt);
        e.x = clamp(e.x + e.vx * dt, this.zoneMinX + 0.7, this.zoneMaxX - 0.7);
        e.z = clamp(e.z + e.vz * dt, LANE_BACK_Z, LANE_FRONT_Z);
        if (e.stateTimer >= e.stateDuration) e.state = 'idle';
        this.syncFighterRig(e);
        continue;
      }

      const toPlayerYaw = Math.atan2(-(p.z - e.z), p.x - e.x);

      if (e.state === 'windup') {
        if (e.stateTimer >= e.stateDuration) {
          e.state = 'attack';
          e.stateTimer = 0;
          e.hitIds.clear();
          const w = WEAPONS[e.weapon];
          e.stateDuration = e.kind === 'boss' ? 0.34 : w.swingTime * 1.2;
          e.vx = Math.cos(e.yaw) * (e.kind === 'knifer' ? 4.4 : 1.5);
          e.vz = -Math.sin(e.yaw) * 1.2;
          brawlerAudio.playSwing(e.kind === 'bruiser' || e.kind === 'boss');
          this.spawnSlashArc(e.x, e.y, e.z, e.yaw, e.weapon, e.kind === 'bruiser' || e.kind === 'boss');
        }
        this.syncFighterRig(e);
        continue;
      }

      if (e.state === 'attack') {
        e.vx *= Math.pow(0.05, dt);
        e.vz *= Math.pow(0.05, dt);
        e.x += e.vx * dt;
        e.z = clamp(e.z + e.vz * dt, LANE_BACK_Z, LANE_FRONT_Z);
        const prog = e.stateTimer / e.stateDuration;
        if (prog >= 0.2 && prog <= 0.7 && !e.hitIds.has(p.id)) {
          const w = WEAPONS[e.weapon];
          const d = Math.hypot(p.x - e.x, p.z - e.z);
          if (d <= w.range / 40 + 0.25) {
            e.hitIds.add(p.id);
            const raw = e.kind === 'boss' ? 18 : e.kind === 'bruiser' ? 16 : e.kind === 'knifer' ? 12 : 10;
            this.damagePlayer(Math.round(raw * diff.enemyDamageMult), p.x >= e.x ? 1 : -1, e);
          }
        }
        if (e.stateTimer >= e.stateDuration) {
          e.state = 'idle';
          e.aiCooldown = (e.kind === 'knifer' ? 0.85 : e.kind === 'boss' ? 0.95 : 1.15) / diff.enemyAggrMult;
        }
        this.syncFighterRig(e);
        continue;
      }

      const w = WEAPONS[e.weapon];
      const desiredRange = Math.max(1.25, w.range / 48);
      const dx = p.x + e.aiSide * desiredRange - e.x;
      const dz = p.z - e.z;
      const baseSpd =
        (e.kind === 'knifer' ? 3.8 : e.kind === 'boss' ? 3.2 : e.kind === 'bruiser' ? 2.5 : 3.1) *
        diff.enemySpeedMult;

      e.facing = p.x >= e.x ? 1 : -1;
      e.yaw = toPlayerYaw;

      if (Math.hypot(dx, dz) > 0.45) {
        const d = Math.hypot(dx, dz) || 1;
        e.vx = (dx / d) * baseSpd;
        e.vz = (dz / d) * baseSpd * 0.78;
        e.state = 'walk';
        e.walkCycle += dt * 9;
      } else {
        e.vx = 0;
        e.vz = 0;
        e.state = 'idle';
        e.walkCycle += dt * 2;
      }

      for (const other of this.enemies) {
        if (other.id === e.id) continue;
        const od = Math.hypot(e.x - other.x, e.z - other.z);
        if (od < 1.15 && od > 0.01) {
          e.vx += ((e.x - other.x) / od) * 1.4;
          e.vz += ((e.z - other.z) / od) * 1.0;
        }
      }

      e.x += e.vx * dt;
      e.z = clamp(e.z + e.vz * dt, LANE_BACK_Z, LANE_FRONT_Z);

      if (e.x < this.zoneMinX + 0.6 && e.vx <= 0) e.x = Math.min(this.zoneMinX + 0.6, e.x + 5 * dt);
      if (e.x > this.zoneMaxX - 0.6 && e.vx >= 0) e.x = Math.max(this.zoneMaxX - 0.6, e.x - 5 * dt);

      if (
        e.aiCooldown <= 0 &&
        Math.hypot(p.x - e.x, p.z - e.z) <= w.range / 42 + 0.45 &&
        e.x > this.zoneMinX &&
        e.x < this.zoneMaxX
      ) {
        e.state = 'windup';
        e.stateTimer = 0;
        e.stateDuration = e.kind === 'bruiser' ? 0.52 : e.kind === 'boss' ? 0.44 : 0.4;
      }

      this.syncFighterRig(e);
    }
  }

  private damagePlayer(dmg: number, dir: 1 | -1, attacker?: Fighter): void {
    const p = this.player;
    if (p.invulnTimer > 0 || this.gameState !== 'PLAYING') return;

    // Perfect Parry: negates 100% damage, staggers attacker wide open & unlocks Riposte!
    if (this.parryWindow > 0) {
      this.parryWindow = 0;
      this.riposteWindow = 1.45;
      this.comboMoveId = null;
      this.comboMoveState = 'perfect_parry';
      this.comboMoveName = TRANSLATIONS[this.language].hud.perfectParry;
      this.comboMoveTimer = 1.4;
      this.combo += 1;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      this.comboTimer = 3.2;
      this.score += 180;
      this.hitStopTimer = 0.082;
      this.shakeMag = Math.min(0.6, this.shakeMag + 0.22);
      this.fovKick = Math.max(this.fovKick, 4.4);
      brawlerAudio.playParry();
      this.spawnSparks(p.x + Math.cos(p.yaw) * 0.5, 1.4, p.z - Math.sin(p.yaw) * 0.5, '#7dd3fc', 14);
      this.spawnShockwave(p.x, p.z, '#93c5fd');
      if (attacker && attacker.kind !== 'boss') {
        attacker.state = 'hurt';
        attacker.stateTimer = 0;
        attacker.stateDuration = 1.35;
        attacker.vx = -dir * 4.4;
        attacker.hitFlash = 0.2;
      } else if (attacker) {
        attacker.state = 'hurt';
        attacker.stateTimer = 0;
        attacker.stateDuration = 0.65;
        attacker.vx = -dir * 2.5;
        attacker.hitFlash = 0.2;
      }
      return;
    }

    // Standard Block: cuts damage by 75% and keeps combo alive
    if (this.isGuarding && p.state === 'guard') {
      const chip = Math.max(1, Math.round(dmg * 0.25));
      p.hp = Math.max(1, p.hp - chip);
      p.vx = dir * 2.0;
      this.shakeMag = Math.min(0.45, this.shakeMag + 0.12);
      this.comboMoveId = null;
      this.comboMoveState = 'block';
      this.comboMoveName = TRANSLATIONS[this.language].hud.block;
      this.comboMoveTimer = 0.7;
      brawlerAudio.playBlock();
      this.spawnSparks(p.x + Math.cos(p.yaw) * 0.4, 1.35, p.z - Math.sin(p.yaw) * 0.4, '#e2e8f0', 6);
      return;
    }

    p.hp = Math.max(0, p.hp - dmg);
    p.hitFlash = 0.16;
    p.invulnTimer = 0.5;
    p.state = 'hurt';
    p.stateTimer = 0;
    p.stateDuration = 0.24;
    p.vx = dir * 3.5;
    this.combo = 0;
    this.comboChain = '';
    this.comboMoveId = null;
    this.comboMoveState = null;
    this.comboMoveName = null;
    this.riposteWindow = 0;

    brawlerAudio.playPlayerHit();
    this.spawnSparks(p.x, 1.35, p.z, '#f87171', 7);
    this.shakeMag = Math.min(0.7, this.shakeMag + 0.28);

    if (p.hp <= 0) {
      this.gameState = 'GAME_OVER';
      brawlerAudio.playKO(true);
      this.updateCameraVisibility();
      this.emitHud(true);
      this.callbacks.onGameOver({
        score: this.score,
        zone: this.zone,
        koCount: this.koCount,
        coinsEarned: this.coinsEarned,
        maxCombo: this.maxCombo,
        difficulty: this.difficulty,
      });
    }
  }

  private syncFighterRig(f: Fighter): void {
    const rig = f.rig;
    rig.root.position.set(f.x, 0, f.z);
    rig.body.position.y = f.y;
    rig.body.rotation.y = f.yaw;

    const sScale = Math.max(0.5, 1 - f.y * 0.12);
    rig.shadow.scale.set(sScale, sScale, 1);

    for (let i = 0; i < rig.materials.length; i++) {
      rig.materials[i].color.copy(f.hitFlash > 0 ? _flashColor : rig.baseColors[i]);
    }

    rig.telegraphRing.visible = f.state === 'windup';
    if (rig.telegraphRing.visible) {
      const pulse = 1 + Math.sin(this.time * 24) * 0.1;
      rig.telegraphRing.scale.setScalar(pulse);
    }

    rig.body.rotation.z = 0;
    rig.body.rotation.x = 0;
    rig.upperBody.rotation.set(0, 0, 0);
    rig.upperBody.scale.set(1, 1, 1);
    rig.headGroup.rotation.set(0, 0, 0);
    rig.leftShin.rotation.z = 0;
    rig.rightShin.rotation.z = 0;
    rig.leftForearm.rotation.z = 0;
    rig.rightForearm.rotation.z = 0;
    if (f.state === 'knockdown') {
      rig.body.rotation.z = Math.PI * 0.46;
      rig.body.position.y = Math.max(0.28, f.y);
      rig.leftLeg.rotation.z = 0.28;
      rig.rightLeg.rotation.z = -0.18;
      rig.leftShin.rotation.z = -0.45;
      rig.rightShin.rotation.z = -0.25;
      rig.leftArm.rotation.z = -0.35;
      rig.rightArm.rotation.z = 0.4;
      rig.leftForearm.rotation.z = 0.5;
      rig.rightForearm.rotation.z = 0.35;
      rig.headGroup.rotation.z = -0.24;
    } else if (f.state === 'dodge') {
      // Realistic athletic combat roll or sharp boxer slip-step (no floating helicopter spin!)
      const dp = clamp(f.stateTimer / Math.max(0.01, f.stateDuration), 0, 1);
      const duck = Math.sin(dp * Math.PI);
      if (f.id === 0 && this.dodgeIsRoll) {
        rig.body.rotation.z = -dp * Math.PI * 1.85;
        rig.body.position.y = Math.max(0.08, 0.22 + duck * 0.24);
        rig.upperBody.rotation.z = -0.35;
        rig.leftLeg.rotation.z = 0.65;
        rig.rightLeg.rotation.z = 0.55;
        rig.leftShin.rotation.z = -1.15;
        rig.rightShin.rotation.z = -1.1;
        rig.leftArm.rotation.z = 0.85;
        rig.rightArm.rotation.z = 0.85;
        rig.leftForearm.rotation.z = 1.25;
        rig.rightForearm.rotation.z = 1.25;
      } else {
        rig.body.position.y = -duck * 0.14;
        rig.upperBody.rotation.z = -0.45 * duck;
        rig.upperBody.rotation.x = 0.22 * duck;
        rig.leftLeg.rotation.z = 0.42;
        rig.rightLeg.rotation.z = -0.42;
        rig.leftShin.rotation.z = -0.58;
        rig.rightShin.rotation.z = -0.52;
        rig.leftArm.rotation.z = 0.65;
        rig.rightArm.rotation.z = 0.65;
        rig.leftForearm.rotation.z = 1.2;
        rig.rightForearm.rotation.z = 1.2;
      }
    } else if (f.state === 'hurt') {
      const twist = f.id === 0 ? 1 : this.hitRecoilDir;
      rig.body.rotation.z = 0.18;
      rig.upperBody.rotation.z = 0.26;
      rig.upperBody.rotation.y = -0.28 * twist;
      rig.headGroup.rotation.z = 0.28;
      rig.headGroup.rotation.y = -0.22 * twist;
      rig.rightArm.rotation.z = -0.36;
      rig.leftArm.rotation.z = -0.48;
      rig.leftForearm.rotation.z = 0.58;
      rig.rightForearm.rotation.z = 0.44;
      rig.leftShin.rotation.z = -0.22;
      rig.rightShin.rotation.z = -0.22;
    } else if (f.state === 'windup') {
      rig.upperBody.rotation.z = 0.12;
      rig.upperBody.rotation.y = -0.36;
      rig.headGroup.rotation.y = 0.28;
      rig.rightArm.rotation.z = 1.65;
      rig.rightForearm.rotation.z = 0.72;
      rig.leftArm.rotation.z = 0.42;
      rig.leftForearm.rotation.z = 0.95;
      rig.leftLeg.rotation.z = 0.2;
      rig.rightLeg.rotation.z = -0.2;
      rig.leftShin.rotation.z = -0.24;
      rig.rightShin.rotation.z = -0.16;
    } else if (f.state === 'guard') {
      // Compact athletic boxing shell with both forearms tucked tight
      rig.upperBody.rotation.z = -0.14;
      rig.upperBody.rotation.y = 0.24;
      rig.headGroup.rotation.z = 0.1;
      rig.headGroup.rotation.y = -0.18;
      rig.leftArm.rotation.z = 0.92;
      rig.rightArm.rotation.z = 0.86;
      rig.leftForearm.rotation.z = 1.48;
      rig.rightForearm.rotation.z = 1.42;
      rig.leftLeg.rotation.z = 0.18;
      rig.rightLeg.rotation.z = -0.18;
      rig.leftShin.rotation.z = -0.22;
      rig.rightShin.rotation.z = -0.18;
    } else if (f.state === 'attack') {
      const prog = f.stateTimer / Math.max(0.01, f.stateDuration);
      const ease = Math.sin(prog * Math.PI * 0.5);
      const moveId = f.activeMove?.id ?? 'cross_right';

      if (moveId === 'jab_left' || moveId === 'hook_left') {
        const isHook = moveId === 'hook_left';
        rig.upperBody.rotation.z = -0.14;
        rig.upperBody.rotation.y = isHook ? 0.35 - ease * 0.92 : 0.22 - ease * 0.56;
        rig.headGroup.rotation.y = -rig.upperBody.rotation.y * 0.65;
        rig.leftArm.rotation.z = isHook ? 1.45 - ease * 2.0 : 0.95 - ease * 1.15;
        rig.leftForearm.rotation.z = isHook ? 0.9 - ease * 0.35 : 0.72 - ease * 0.68;
        rig.rightArm.rotation.z = 0.38;
        rig.rightForearm.rotation.z = 1.05;
      } else if (moveId === 'uppercut_launch') {
        rig.upperBody.rotation.z = 0.16 - ease * 0.42;
        rig.upperBody.rotation.y = -0.35 + ease * 0.78;
        rig.body.position.y = Math.sin(prog * Math.PI) * 0.22;
        rig.rightArm.rotation.z = -0.6 + ease * 2.35;
        rig.rightForearm.rotation.z = 0.95 - ease * 0.35;
        rig.leftArm.rotation.z = -0.25;
        rig.leftForearm.rotation.z = 1.15;
      } else if (moveId === 'brutal_slam' || moveId === 'double_crush') {
        const wind = prog < 0.32 ? prog / 0.32 : 1;
        const slam = prog >= 0.32 ? (prog - 0.32) / 0.68 : 0;
        rig.upperBody.rotation.z = 0.24 * wind - 0.62 * slam;
        rig.upperBody.rotation.y = -0.18 + slam * 0.45;
        rig.rightArm.rotation.z = 1.9 * wind - 2.65 * slam;
        rig.leftArm.rotation.z = 1.75 * wind - 2.4 * slam;
        rig.rightForearm.rotation.z = 0.55 - slam * 0.35;
        rig.leftForearm.rotation.z = 0.6 - slam * 0.35;
      } else if (moveId === 'sweep_heavy' || moveId === 'finisher_combo' || moveId === 'parry_riposte') {
        rig.upperBody.rotation.z = -0.16 - ease * 0.12;
        rig.upperBody.rotation.y = -0.85 + ease * 1.92;
        rig.headGroup.rotation.y = -rig.upperBody.rotation.y * 0.4;
        rig.rightArm.rotation.z = 1.55 - ease * 2.25;
        rig.rightForearm.rotation.z = 0.42 - ease * 0.32;
        rig.leftArm.rotation.z = -0.45 - ease * 0.2;
        rig.leftForearm.rotation.z = 1.05;
      } else {
        rig.upperBody.rotation.z = -0.18 - ease * 0.08;
        rig.upperBody.rotation.y = -0.25 + ease * 0.72;
        rig.headGroup.rotation.y = 0.15 - ease * 0.25;
        rig.rightArm.rotation.z = 1.65 - ease * 2.15;
        rig.rightForearm.rotation.z = Math.max(0.08, 0.72 - ease * 0.66);
        rig.leftArm.rotation.z = -0.28 - ease * 0.22;
        rig.leftForearm.rotation.z = 1.12;
      }
      rig.leftLeg.rotation.z = 0.3;
      rig.rightLeg.rotation.z = -0.26;
      rig.leftShin.rotation.z = -0.22;
      rig.rightShin.rotation.z = -0.14;
    } else if (f.state === 'walk') {
      const speedRatio = clamp(Math.hypot(f.vx, f.vz) / 6.6, 0.35, 1.38);
      const swing = Math.sin(f.walkCycle) * 0.56 * speedRatio;
      const isSprint = f.id === 0 && this.isSprinting && speedRatio > 1.05;
      rig.leftLeg.rotation.z = swing;
      rig.rightLeg.rotation.z = -swing;
      rig.leftShin.rotation.z = -Math.max(0.06, -Math.sin(f.walkCycle + 0.38) * 0.78 * speedRatio);
      rig.rightShin.rotation.z = -Math.max(0.06, Math.sin(f.walkCycle + 0.38) * 0.78 * speedRatio);
      // Natural forward lean, subtle banking roll into turns & counter-rotation waist twist
      rig.upperBody.rotation.z = isSprint ? -0.22 : -0.1 * speedRatio;
      rig.upperBody.rotation.y = -swing * 0.25;
      rig.body.rotation.x = f.id === 0 ? this.moveLeanRoll : 0;
      rig.headGroup.rotation.y = swing * 0.14;
      rig.headGroup.rotation.z = isSprint ? 0.15 : 0.08;
      rig.leftArm.rotation.z = -swing * (isSprint ? 0.78 : 0.55);
      rig.rightArm.rotation.z = swing * (isSprint ? 0.52 : 0.36) + (f.weapon !== 'fists' ? -0.1 : 0.14);
      rig.leftForearm.rotation.z = (isSprint ? 1.1 : 0.55) + Math.max(0, -swing) * 0.42;
      rig.rightForearm.rotation.z = f.weapon !== 'fists' ? 0.62 : (isSprint ? 1.05 : 0.65) + Math.max(0, swing) * 0.38;
      rig.body.position.y = Math.abs(Math.cos(f.walkCycle)) * 0.058 * speedRatio;
    } else {
      // Subtle athletic boxing stance + rhythmic breathing chest swell
      const breath = Math.sin(f.walkCycle * 1.15);
      rig.leftLeg.rotation.z = 0.13;
      rig.rightLeg.rotation.z = -0.13;
      rig.leftShin.rotation.z = -0.16;
      rig.rightShin.rotation.z = -0.14;
      rig.upperBody.rotation.z = -0.045 + breath * 0.015;
      rig.upperBody.rotation.y = 0.14;
      rig.upperBody.scale.set(1 + breath * 0.018, 1 + breath * 0.008, 1 + breath * 0.014);
      rig.headGroup.rotation.y = -0.12;
      rig.headGroup.rotation.z = 0.03 - breath * 0.012;
      rig.leftArm.rotation.z = 0.3 + breath * 0.04;
      rig.rightArm.rotation.z = (f.weapon !== 'fists' ? 0.1 : 0.24) - breath * 0.03;
      rig.leftForearm.rotation.z = 1.08 + breath * 0.04;
      rig.rightForearm.rotation.z = (f.weapon !== 'fists' ? 0.62 : 1.04) - breath * 0.03;
    }

    if (f.id !== 0 && f.kind !== 'boss' && f.hp < f.maxHp && f.hp > 0) {
      rig.hpBarGroup.visible = true;
      const ratio = clamp(f.hp / f.maxHp, 0, 1);
      rig.hpBarFill.scale.x = Math.max(0.01, ratio);
      rig.hpBarFill.position.x = -(1 - ratio) * 0.38;
      rig.hpBarGroup.lookAt(this.camera.position);
    } else {
      rig.hpBarGroup.visible = false;
    }
  }

  private updateCorpses(dt: number): void {
    for (let i = this.corpses.length - 1; i >= 0; i--) {
      const c = this.corpses[i];
      c.x += c.vx * dt;
      c.vx *= Math.pow(0.15, dt);
      if (c.y > 0 || c.vy !== 0) {
        c.y += c.vy * dt;
        c.vy -= 19 * dt;
        if (c.y <= 0) {
          c.y = 0;
          if (Math.abs(c.vy) > 2.2) {
            c.vy = -c.vy * 0.35;
            this.spawnDust(c.x, c.z, 4);
          } else {
            c.vy = 0;
          }
        }
      }
      c.deadFade = (c.deadFade ?? 1) - dt;
      this.syncFighterRig(c);
      if ((c.deadFade ?? 0) <= 0) {
        this.actorGroup.remove(c.rig.root);
        this.corpses.splice(i, 1);
      }
    }
  }

  private updateItems(dt: number): void {
    const p = this.player;
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.bobPhase += dt * 3.2;
      if (it.y > 0 || it.vy !== 0) {
        it.y += it.vy * dt;
        it.vy -= 16 * dt;
        if (it.y <= 0) {
          it.y = 0;
          it.vy = 0;
        }
      }
      it.mesh.position.set(it.x, it.y, it.z);
      const vis = it.mesh.getObjectByName('itemVisual');
      if (vis) {
        vis.position.y = 0.25 + Math.sin(it.bobPhase) * 0.06;
        vis.rotation.y += dt * 1.1;
      }

      if (it.kind !== 'weapon') {
        const d = Math.hypot(it.x - p.x, it.z - p.z);
        if (d < 1.15) {
          if (it.kind === 'food') {
            p.hp = Math.min(p.maxHp, p.hp + it.value);
            brawlerAudio.playPickup('food');
          } else {
            this.score += it.value;
            this.coinsEarned += 25;
            this.callbacks.onCoinsEarned?.(25, false);
            brawlerAudio.playPickup('coin');
          }
          this.actorGroup.remove(it.mesh);
          this.items.splice(i, 1);
        }
      }
    }
  }

  private updateEffects(dt: number): void {
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      const s = this.slashes[i];
      s.life -= dt;
      const mat = s.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, (s.life / s.maxLife) * 0.52);
      s.mesh.scale.addScalar(dt * 1.4);
      if (s.life <= 0) {
        this.fxGroup.remove(s.mesh);
        s.mesh.geometry.dispose();
        mat.dispose();
        this.slashes.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.fxGroup.remove(pt.mesh);
        (pt.mesh.material as THREE.Material).dispose();
        this.particles.splice(i, 1);
        continue;
      }
      pt.mesh.position.x += pt.vx * dt;
      pt.mesh.position.y += pt.vy * dt;
      pt.mesh.position.z += pt.vz * dt;
      if (pt.kind === 'splinter') {
        pt.vy -= 16 * dt;
        pt.mesh.rotation.x += pt.vrotX * dt;
        pt.mesh.rotation.z += pt.vrotZ * dt;
      } else if (pt.kind === 'ring') {
        pt.mesh.scale.addScalar(dt * 6.0);
        (pt.mesh.material as THREE.MeshBasicMaterial).opacity = (pt.life / pt.maxLife) * 0.65;
      } else if (pt.kind === 'dust') {
        pt.mesh.scale.addScalar(dt * 1.4);
        (pt.mesh.material as THREE.MeshBasicMaterial).opacity = (pt.life / pt.maxLife) * 0.5;
      }
    }

    for (const pr of this.props) {
      pr.hitFlash = Math.max(0, pr.hitFlash - dt);
      pr.mesh.scale.setScalar(pr.hitFlash > 0 ? 1.06 : 1);
    }
  }

  private updateZones(dt: number): void {
    const curBounds = getZoneBounds(this.zone);

    if (this.zoneLocked) {
      if (this.enemies.length === 0) {
        if (this.waveSub < this.maxSubWaves) {
          this.waveSub += 1;
          this.spawnSubWave();
        } else {
          this.zoneLocked = false;
          this.goPrompt = true;
          brawlerAudio.playZoneClear();
          brawlerAudio.playGateOpen();
          // Celebrate clearing Level 50 (+500) and Grand Finale Level 100 (+1000)
          if (this.zone === 50 && !this.victory50Awarded) {
            this.victory50Awarded = true;
            this.coinsEarned += 500;
            this.callbacks.onCoinsEarned?.(500, true);
            this.bannerInfo = { type: 'victory50' };
            this.banner = TRANSLATIONS[this.language].hud.victory50Banner;
            this.bannerTimer = 5.0;
            this.spawnShockwave(this.player.x, this.player.z, '#fbbf24');
          } else if (this.zone === TOTAL_LEVELS && !this.victory100Awarded) {
            this.victory100Awarded = true;
            this.coinsEarned += 1000;
            this.callbacks.onCoinsEarned?.(1000, true);
            this.bannerInfo = { type: 'victory100' };
            this.banner = TRANSLATIONS[this.language].hud.victory100Banner;
            this.bannerTimer = 6.0;
            this.spawnShockwave(this.player.x, this.player.z, '#fbbf24');
          }
          // Open the physical gate ahead so the player walks naturally into the next level
          const gate = this.zoneGates.find((g) => g.x === curBounds.gateX);
          if (gate) gate.isOpen = true;
        }
      }
    } else if (this.player.x >= curBounds.nextZoneMinX + 0.6) {
      this.beginZone(this.zone + 1, true);
    }

    // Smoothly animate all physical district transition gate arms, beacons & floor guide markers
    for (let i = 0; i < this.zoneGates.length; i++) {
      const g = this.zoneGates[i];
      const target = g.isOpen ? 1 : 0;
      g.openProgress = THREE.MathUtils.damp(g.openProgress, target, 4.2, dt);

      // Swing barrier arms upward like industrial road gates
      g.leftArmPivot.rotation.x = -g.openProgress * (Math.PI * 0.48);
      g.rightArmPivot.rotation.x = g.openProgress * (Math.PI * 0.48);

      const beaconCol = g.isOpen ? _tmpBeaconOpen : _tmpBeaconClosed;
      const beaconEm = g.isOpen ? _tmpBeaconOpenEm : _tmpBeaconClosedEm;
      for (const m of g.beaconMats) {
        m.color.lerp(beaconCol, Math.min(1, dt * 8));
        m.emissive.lerp(beaconEm, Math.min(1, dt * 8));
      }
      for (const l of g.beaconLights) {
        l.color.lerp(beaconCol, Math.min(1, dt * 8));
      }

      const guidePulse = g.isOpen ? 0.36 + Math.sin(this.time * 4.5) * 0.16 : 0;
      for (let j = 0; j < g.guideMats.length; j++) {
        const wave = g.isOpen ? Math.max(0.18, guidePulse + Math.sin(this.time * 5.0 - j * 0.55) * 0.22) : 0;
        g.guideMats[j].opacity = THREE.MathUtils.damp(g.guideMats[j].opacity, wave, 6, dt);
      }
    }
  }

  private updateAtmosphere(dt: number): void {
    // Smoothly blend fog, sky & key lighting as player walks across district borders
    const bounds = getZoneBounds(this.zone);
    const curDist = getDistrictForZone(this.zone);
    const nextDist = getDistrictForZone(this.zone + 1);
    const blend = clamp(
      (this.player.x - (bounds.gateX - 4)) / (TRANSITION_LENGTH + 4),
      0,
      1
    );

    _tmpFogCol.set(curDist.fogColor).lerp(_tmpLerpCol.set(nextDist.fogColor), blend);
    _tmpHemiSky.set(curDist.hemiSky).lerp(_tmpLerpCol.set(nextDist.hemiSky), blend);
    _tmpHemiGround.set(curDist.hemiGround).lerp(_tmpLerpCol.set(nextDist.hemiGround), blend);
    _tmpKeyCol.set(curDist.keyColor).lerp(_tmpLerpCol.set(nextDist.keyColor), blend);

    const k = Math.min(1, dt * 3.5);
    this.fog.color.lerp(_tmpFogCol, k);
    (this.scene.background as THREE.Color).lerp(_tmpFogCol, k);
    this.fog.density = THREE.MathUtils.damp(
      this.fog.density,
      THREE.MathUtils.lerp(curDist.fogDensity, nextDist.fogDensity, blend),
      3.5,
      dt
    );
    this.hemiLight.color.lerp(_tmpHemiSky, k);
    this.hemiLight.groundColor.lerp(_tmpHemiGround, k);
    this.hemiLight.intensity = THREE.MathUtils.damp(
      this.hemiLight.intensity,
      THREE.MathUtils.lerp(curDist.hemiIntensity, nextDist.hemiIntensity, blend),
      3.5,
      dt
    );
    this.keyLight.color.lerp(_tmpKeyCol, k);
    this.keyLight.intensity = THREE.MathUtils.damp(
      this.keyLight.intensity,
      THREE.MathUtils.lerp(curDist.keyIntensity, nextDist.keyIntensity, blend),
      3.5,
      dt
    );
  }

  private computeWallPullT(fx: number, fz: number, outZ: number): number {
    const dz = outZ - fz;
    let t = 1;
    if (dz < -0.001 && outZ < CAM_MIN_Z) {
      t = Math.min(t, (CAM_MIN_Z - fz) / dz);
    } else if (dz > 0.001 && outZ > CAM_MAX_Z) {
      t = Math.min(t, (CAM_MAX_Z - fz) / dz);
    }
    return clamp(t, 0.28, 1);
  }

  private updateCamera(dt: number): void {
    const p = this.player;
    let sx = 0;
    let sy = 0;
    if (this.shakeMag > 0.01) {
      sx = (Math.random() - 0.5) * this.shakeMag;
      sy = (Math.random() - 0.5) * this.shakeMag;
      this.shakeMag *= Math.pow(0.002, dt);
    } else {
      this.shakeMag = 0;
    }

    // Apply silky release inertia after mouse/touch flicks
    if (!this.isDraggingCam && this.camTouchId === null) {
      if (Math.abs(this.orbitYawVel) > 0.01) {
        this.orbitYawTarget += this.orbitYawVel * dt;
        this.orbitYawVel *= Math.pow(0.004, dt);
      } else {
        this.orbitYawVel = 0;
      }
      if (Math.abs(this.orbitPitchVel) > 0.01) {
        this.orbitPitchTarget = clamp(this.orbitPitchTarget + this.orbitPitchVel * dt, 0.08, 1.18);
        this.orbitPitchVel *= Math.pow(0.004, dt);
      } else {
        this.orbitPitchVel = 0;
      }
      if (Math.abs(this.fpYawVel) > 0.01) {
        this.fpYawTarget += this.fpYawVel * dt;
        this.fpYawVel *= Math.pow(0.002, dt);
      } else {
        this.fpYawVel = 0;
      }
      if (Math.abs(this.fpPitchVel) > 0.01) {
        this.fpPitchTarget = clamp(this.fpPitchTarget + this.fpPitchVel * dt, -0.78, 0.78);
        this.fpPitchVel *= Math.pow(0.002, dt);
      } else {
        this.fpPitchVel = 0;
      }
    }

    // Crisp, velvety angular & zoom damping for jitter-free 360° spherical rotation
    this.fpYaw = THREE.MathUtils.damp(this.fpYaw, this.fpYawTarget, 24, dt);
    this.fpPitch = THREE.MathUtils.damp(this.fpPitch, this.fpPitchTarget, 24, dt);
    this.orbitYaw = THREE.MathUtils.damp(this.orbitYaw, this.orbitYawTarget, 16, dt);
    this.orbitPitch = THREE.MathUtils.damp(this.orbitPitch, this.orbitPitchTarget, 16, dt);
    this.orbitDist = THREE.MathUtils.damp(this.orbitDist, this.orbitDistTarget, 12, dt);

    // Smooth dynamic FOV kick (dodge / sprint / heavy hit punch)
    this.fovKick = THREE.MathUtils.damp(this.fovKick, 0, 7.5, dt);
    const baseFov = this.cameraMode === '1p' ? 70 : this.cameraMode === '2p' ? 48 : 52;
    const sprintFov = this.isSprinting && p.state === 'walk' ? 3.8 : 0;
    const desiredFov = baseFov + this.fovKick + sprintFov;
    if (Math.abs(this.currentFov - desiredFov) > 0.02) {
      this.currentFov = THREE.MathUtils.damp(this.currentFov, desiredFov, 11, dt);
      this.camera.fov = this.currentFov;
      this.camera.updateProjectionMatrix();
    }

    if (this.cameraMode === '1p') {
      const walking = p.state === 'walk';
      const bobScale = this.isSprinting ? 1.45 : 1.0;
      const bobY = walking ? Math.abs(Math.sin(p.walkCycle)) * 0.044 * bobScale : Math.sin(this.time * 1.9) * 0.008;
      const bobSide = walking ? Math.cos(p.walkCycle) * 0.024 * bobScale : 0;
      const dodgeDip =
        p.state === 'dodge' ? Math.sin(clamp(p.stateTimer / Math.max(0.01, p.stateDuration), 0, 1) * Math.PI) * 0.42 : 0;
      const rightX = -Math.sin(this.fpYaw);
      const rightZ = -Math.cos(this.fpYaw);

      const eyeX = p.x + rightX * bobSide + sx * 0.35;
      const eyeY = p.y + 1.66 + bobY - dodgeDip + sy * 0.35;
      const eyeZ = p.z + rightZ * bobSide;
      const cosP = Math.cos(this.fpPitch);
      this.camera.position.set(eyeX, eyeY, eyeZ);
      this.camera.lookAt(
        eyeX + Math.cos(this.fpYaw) * cosP * 8,
        eyeY + Math.sin(this.fpPitch) * 8,
        eyeZ - Math.sin(this.fpYaw) * cosP * 8
      );

      // Subtle strafe bank roll, dodge bank & hurt/attack micro tilt
      const strafeVel = p.vx * rightX + p.vz * rightZ;
      const dodgeStrafe = p.state === 'dodge' ? (this.dodgeDirX * rightX + this.dodgeDirZ * rightZ) : 0;
      const attackTilt = p.state === 'attack' ? -0.032 * Math.sin((p.stateTimer / Math.max(0.01, p.stateDuration)) * Math.PI) : 0;
      const hurtTilt = p.state === 'hurt' ? 0.055 : 0;
      const targetRoll = clamp(-strafeVel * 0.007, -0.05, 0.05) - dodgeStrafe * 0.09 + attackTilt + hurtTilt;
      this.camRoll = THREE.MathUtils.damp(this.camRoll, targetRoll, 12, dt);
      this.camera.rotation.z += this.camRoll;

      this.camX = p.x;
      this.keyLight.position.set(p.x + 10, 16, 11);
      this.keyLight.target.position.set(p.x, 0, 0);
      return;
    }

    this.camRoll = THREE.MathUtils.damp(this.camRoll, 0, 10, dt);

    if (this.cameraMode === '2p') {
      // Shortest-arc enemy-midpoint framing from rival's shoulder with true spherical 360° orbit
      const foe = this.findNearestEnemy();
      if (foe) {
        this.enemyFocusPos.x = THREE.MathUtils.damp(this.enemyFocusPos.x, foe.x, 5.5, dt);
        this.enemyFocusPos.z = THREE.MathUtils.damp(this.enemyFocusPos.z, foe.z, 5.5, dt);
      } else {
        this.enemyFocusPos.x = THREE.MathUtils.damp(this.enemyFocusPos.x, p.x + Math.cos(p.yaw) * 3.0, 4.0, dt);
        this.enemyFocusPos.z = THREE.MathUtils.damp(this.enemyFocusPos.z, p.z - Math.sin(p.yaw) * 3.0, 4.0, dt);
      }
      const baseAngle = Math.atan2(this.enemyFocusPos.x - p.x, this.enemyFocusPos.z - p.z) + 0.36;
      const targetAng = baseAngle + this.orbitYaw;
      this.cam2pYaw += this.wrapAngle(targetAng - this.cam2pYaw) * (1 - Math.exp(-10 * dt));

      const dist = clamp(this.orbitDist * 0.56, 3.8, 9.2);
      const pitch = this.orbitPitch * 0.85;
      const cosP = Math.cos(pitch);
      const focusX = THREE.MathUtils.lerp(p.x, this.enemyFocusPos.x, 0.22);
      const focusZ = THREE.MathUtils.lerp(p.z, this.enemyFocusPos.z, 0.22);
      this.smoothFocusX = THREE.MathUtils.damp(this.smoothFocusX, focusX, 9.5, dt);
      this.smoothFocusZ = THREE.MathUtils.damp(this.smoothFocusZ, focusZ, 9.5, dt);
      const lookY = p.y + 1.32;

      const rawX = p.x + Math.sin(this.cam2pYaw) * cosP * dist;
      const rawY = Math.max(1.25, Math.sin(pitch) * dist + 1.2);
      const rawZ = p.z + Math.cos(this.cam2pYaw) * cosP * dist;
      const desiredT = this.computeWallPullT(this.smoothFocusX, this.smoothFocusZ, rawZ);
      this.smoothWallT = THREE.MathUtils.damp(this.smoothWallT, desiredT, desiredT < this.smoothWallT ? 18 : 7.5, dt);

      const finalX = this.smoothFocusX + (rawX - this.smoothFocusX) * this.smoothWallT + sx * 0.55;
      const finalZ = this.smoothFocusZ + (rawZ - this.smoothFocusZ) * this.smoothWallT;
      const finalY = Math.max(0.9, this.smoothWallT < 0.99 ? Math.max(rawY, lookY + 0.55 + (1 - this.smoothWallT) * 0.85) : rawY) + sy * 0.55;

      this.camera.position.set(finalX, finalY, finalZ);
      _camLookCur.set(this.smoothFocusX, lookY, this.smoothFocusZ);
      this.camera.lookAt(_camLookCur);
      this.camX = p.x;
      this.keyLight.position.set(p.x + 10, 16, 11);
      this.keyLight.target.position.set(p.x, 0, 0);
      return;
    }

    // 3rd-person true spherical 360° orbit — zero chord-cutting & pivots cleanly on the player when rotated
    const desiredCamX = this.zoneLocked
      ? clamp(p.x * 0.65 + (this.zoneMinX + ZONE_WIDTH / 2) * 0.35, this.zoneMinX + 4.2, this.zoneMaxX - 4.2)
      : Math.max(this.camX, p.x + 0.8);
    this.camX = THREE.MathUtils.damp(this.camX, desiredCamX, 6.5, dt);

    const closeBlend = clamp((10.0 - this.orbitDist) / 4.5, 0, 1);
    const rotBlend = clamp(Math.abs(Math.sin(this.orbitYaw * 0.5)) * 1.9, 0, 1);
    const pivotWeight = Math.max(closeBlend * 0.85, rotBlend);

    const baseFocusX = this.gameState === 'PLAYING'
      ? THREE.MathUtils.lerp(THREE.MathUtils.lerp(this.camX, p.x, 0.72), p.x, pivotWeight)
      : this.camX;
    const baseFocusZ = this.gameState === 'PLAYING'
      ? THREE.MathUtils.lerp(p.z * 0.58, p.z, pivotWeight)
      : 0;

    // Gentle velocity look-ahead keeps incoming threats clearly framed
    const lookAheadX = this.gameState === 'PLAYING' ? clamp(p.vx * 0.14, -0.85, 0.85) * (1 - rotBlend * 0.45) : 0;
    const lookAheadZ = this.gameState === 'PLAYING' ? clamp(p.vz * 0.1, -0.45, 0.45) * (1 - rotBlend * 0.45) : 0;
    this.smoothFocusX = THREE.MathUtils.damp(this.smoothFocusX, baseFocusX + lookAheadX, 9.5, dt);
    this.smoothFocusZ = THREE.MathUtils.damp(this.smoothFocusZ, baseFocusZ + lookAheadZ, 9.5, dt);
    const lookY = 1.28 + Math.max(closeBlend, rotBlend * 0.55) * 0.18;

    const cosP = Math.cos(this.orbitPitch);
    const rawX = this.smoothFocusX + Math.sin(this.orbitYaw) * cosP * this.orbitDist;
    const rawY = Math.max(1.1, Math.sin(this.orbitPitch) * this.orbitDist + 0.92 + closeBlend * 0.15);
    const rawZ = this.smoothFocusZ + Math.cos(this.orbitYaw) * cosP * this.orbitDist;

    // Smooth wall pull-in glides instead of popping when rotating past curbs/walls
    const desiredT = this.computeWallPullT(this.smoothFocusX, this.smoothFocusZ, rawZ);
    this.smoothWallT = THREE.MathUtils.damp(this.smoothWallT, desiredT, desiredT < this.smoothWallT ? 18 : 7.5, dt);

    const finalX = this.smoothFocusX + (rawX - this.smoothFocusX) * this.smoothWallT + sx;
    const finalZ = this.smoothFocusZ + (rawZ - this.smoothFocusZ) * this.smoothWallT;
    const finalY =
      Math.max(
        0.9,
        this.smoothWallT < 0.99
          ? Math.max(rawY, lookY + 0.55 + (1 - this.smoothWallT) * 0.9)
          : rawY
      ) + sy;

    this.camera.position.set(finalX, finalY, finalZ);
    _camLookCur.set(this.smoothFocusX + sx * 0.35, lookY, this.smoothFocusZ - 0.1);
    this.camera.lookAt(_camLookCur);

    this.keyLight.position.set(this.camX + 10, 16, 11);
    this.keyLight.target.position.set(this.camX, 0, 0);
  }

  private emitHud(force: boolean): void {
    if (!force && this.gameState === 'TITLE_MENU') return;
    const boss = this.enemies.find((e) => e.kind === 'boss') || null;
    const near = this.findNearbyWeapon(2.1);
    const w = WEAPONS[this.player.weapon];
    const bounds = getZoneBounds(this.zone);
    const curDist = getDistrictForZone(this.zone);
    const nextDist = getDistrictForZone(this.zone + 1);
    const distToGate = this.goPrompt
      ? Math.max(0, Math.round(bounds.nextZoneMinX - this.player.x))
      : null;
    const pack = TRANSLATIONS[this.language];
    const bossIndex = this.getBossIndex(this.zone);

    this.callbacks.onHudUpdate({
      hp: Math.round(this.player.hp),
      maxHp: this.player.maxHp,
      score: this.score,
      zone: this.zone,
      totalLevels: TOTAL_LEVELS,
      zoneId: curDist.id,
      zoneName: getLocalizedLevelName(this.language, this.zone),
      enemiesRemaining: this.enemies.length,
      koCount: this.koCount,
      coinsEarned: this.coinsEarned,
      combo: this.combo,
      maxCombo: this.maxCombo,
      weaponKind: this.player.weapon,
      weaponName: pack.weapons[this.player.weapon],
      weaponDurability: this.player.weaponDurability,
      weaponMaxDurability: w.maxDurability,
      nearbyWeaponKind: near?.weaponKind ?? null,
      nearbyWeaponName: near && near.weaponKind ? pack.weapons[near.weaponKind] : null,
      dodgeReadyRatio: this.dodgeCharges > 0 ? 1 : clamp(1 - this.dodgeRechargeTimer / this.dodgeRechargeTime, 0, 1),
      dodgeCharges: this.dodgeCharges,
      dodgeMaxCharges: this.dodgeMaxCharges,
      dodgeRechargeRatio:
        this.dodgeCharges < this.dodgeMaxCharges
          ? clamp(1 - this.dodgeRechargeTimer / this.dodgeRechargeTime, 0, 1)
          : 1,
      isSprinting: this.isSprinting && this.player.state === 'walk',
      cameraMode: this.cameraMode,
      goPrompt: this.goPrompt,
      nextZoneId: this.goPrompt ? nextDist.id : null,
      nextZoneName: this.goPrompt ? getLocalizedLevelName(this.language, this.zone + 1) : null,
      distanceToGate: distToGate,
      comboMoveId: this.comboMoveId,
      comboMoveState: this.comboMoveState,
      comboMoveName: this.comboMoveName,
      comboChain: this.comboChain,
      isGuarding: this.isGuarding,
      riposteReady: this.riposteWindow > 0,
      boss: boss
        ? {
            name: pack.bossNames[bossIndex],
            bossIndex,
            hp: Math.max(0, Math.round(boss.hp)),
            maxHp: boss.maxHp,
          }
        : null,
      banner: this.banner,
      bannerInfo: this.bannerInfo,
    });
  }
}
