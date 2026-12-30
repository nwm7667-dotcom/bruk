import { useCallback, useEffect, useRef, useState } from 'react';
import { BrawlerGameOver } from './components/BrawlerGameOver';
import { BrawlerHud } from './components/BrawlerHud';
import { BrawlerPause } from './components/BrawlerPause';
import { BrawlerSkinsModal } from './components/BrawlerSkinsModal';
import { BrawlerTitle } from './components/BrawlerTitle';
import { BrawlerTouch } from './components/BrawlerTouch';
import { brawlerAudio } from './game/brawlerAudio';
import { BrukEngine } from './game/brawlerEngine';
import {
  CameraMode,
  Difficulty,
  GameRecords,
  GameState,
  HudSnapshot,
  RunSummary,
} from './game/brawlerTypes';
import {
  CrateDrop,
  getSkinById,
  getWeaponSkinById,
  loadInventory,
  PlayerInventory,
  saveInventory,
} from './game/skins';
import { useI18n } from './I18nContext';

const RECORDS_KEY = 'bruk_3d_records_v1';
const SETTINGS_KEY = 'bruk_3d_settings_v1';

interface CameraSettings {
  cameraSensitivity: number;
  invertY: boolean;
}

function loadSettings(): CameraSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { cameraSensitivity: 1.0, invertY: false };
    const p = JSON.parse(raw) as Partial<CameraSettings>;
    const sens =
      typeof p.cameraSensitivity === 'number' && Number.isFinite(p.cameraSensitivity)
        ? Math.max(0.3, Math.min(2.5, p.cameraSensitivity))
        : 1.0;
    return {
      cameraSensitivity: sens,
      invertY: Boolean(p.invertY),
    };
  } catch {
    return { cameraSensitivity: 1.0, invertY: false };
  }
}

function saveSettings(s: CameraSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    // ignore storage errors
  }
}

function loadRecords(): GameRecords {
  try {
    const raw = localStorage.getItem(RECORDS_KEY);
    if (!raw) return { bestScore: 0, bestZone: 0, bestCombo: 0 };
    const p = JSON.parse(raw) as Partial<GameRecords>;
    return {
      bestScore: typeof p.bestScore === 'number' ? p.bestScore : 0,
      bestZone: typeof p.bestZone === 'number' ? p.bestZone : 0,
      bestCombo: typeof p.bestCombo === 'number' ? p.bestCombo : 0,
    };
  } catch {
    return { bestScore: 0, bestZone: 0, bestCombo: 0 };
  }
}

function saveRecords(r: GameRecords): void {
  try {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(r));
  } catch {
    // ignore storage errors
  }
}

const INITIAL_HUD: HudSnapshot = {
  hp: 100,
  maxHp: 100,
  score: 0,
  zone: 1,
  totalLevels: 100,
  zoneId: 'east_alley',
  zoneName: 'Mokra Aleja',
  enemiesRemaining: 0,
  koCount: 0,
  coinsEarned: 0,
  combo: 0,
  maxCombo: 0,
  weaponKind: 'fists',
  weaponName: 'Gołe pięści',
  weaponDurability: 0,
  weaponMaxDurability: 0,
  nearbyWeaponKind: null,
  nearbyWeaponName: null,
  dodgeReadyRatio: 1,
  dodgeCharges: 2,
  dodgeMaxCharges: 2,
  dodgeRechargeRatio: 1,
  isSprinting: false,
  cameraMode: '3p',
  goPrompt: false,
  nextZoneId: null,
  nextZoneName: null,
  distanceToGate: null,
  comboMoveId: null,
  comboMoveState: null,
  comboMoveName: null,
  comboChain: '',
  isGuarding: false,
  riposteReady: false,
  boss: null,
  banner: null,
  bannerInfo: null,
};

export default function App() {
  const { lang } = useI18n();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<BrukEngine | null>(null);

  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const [startZone, setStartZone] = useState<number>(1);
  const [cameraMode, setCameraMode] = useState<CameraMode>('3p');
  const [cameraSettings, setCameraSettings] = useState<CameraSettings>(() => loadSettings());
  const [muted, setMuted] = useState<boolean>(() => brawlerAudio.isMuted());
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [records, setRecords] = useState<GameRecords>(() => loadRecords());
  const [inventory, setInventory] = useState<PlayerInventory>(() => loadInventory());
  const [skinsModalOpen, setSkinsModalOpen] = useState(false);
  const [coinPopup, setCoinPopup] = useState<{ amount: number; key: number } | null>(null);
  const [runSummary, setRunSummary] = useState<RunSummary | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new BrukEngine(container, {
      onHudUpdate: (snapshot) => {
        setHud(snapshot);
        setCameraMode(snapshot.cameraMode);
      },
      onCoinsEarned: (amount) => {
        setInventory((prev) => {
          const next = { ...prev, coins: prev.coins + amount };
          saveInventory(next);
          return next;
        });
        setCoinPopup({ amount, key: Date.now() + Math.random() });
      },
      onGameOver: (stats) => {
        const cur = loadRecords();
        const isNewBestScore = stats.score > cur.bestScore;
        const isNewBestZone = stats.zone > cur.bestZone;
        if (isNewBestScore || isNewBestZone || stats.maxCombo > cur.bestCombo) {
          const updated: GameRecords = {
            bestScore: Math.max(cur.bestScore, stats.score),
            bestZone: Math.max(cur.bestZone, stats.zone),
            bestCombo: Math.max(cur.bestCombo, stats.maxCombo),
          };
          saveRecords(updated);
          setRecords(updated);
        }
        setRunSummary({ ...stats, isNewBestScore, isNewBestZone });
        setGameState('GAME_OVER');
      },
    });

    const initialSettings = loadSettings();
    engine.setCameraSensitivity(initialSettings.cameraSensitivity);
    engine.setInvertY(initialSettings.invertY);
    const initialInv = loadInventory();
    engine.setPlayerSkin(getSkinById(initialInv.equippedSkinId));
    engine.setPlayerWeaponSkin(getWeaponSkinById(initialInv.equippedWeaponSkinId));
    engineRef.current = engine;
    engine.startLoop();

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setLanguage(lang);
  }, [lang]);

  const handleTogglePause = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    brawlerAudio.playClick();
    setGameState((prev) => {
      if (prev === 'PLAYING') {
        engine.setState('PAUSED');
        return 'PAUSED';
      }
      if (prev === 'PAUSED') {
        engine.setState('PLAYING');
        return 'PLAYING';
      }
      return prev;
    });
  }, []);

  useEffect(() => {
    if (!coinPopup) return;
    const id = window.setTimeout(() => setCoinPopup(null), 1300);
    return () => window.clearTimeout(id);
  }, [coinPopup]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape' && skinsModalOpen) {
        e.preventDefault();
        setSkinsModalOpen(false);
        return;
      }
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (gameState === 'PLAYING' || gameState === 'PAUSED') {
          e.preventDefault();
          handleTogglePause();
        }
      }
      if (e.code === 'KeyM') {
        brawlerAudio.unlock();
        setMuted(brawlerAudio.toggleMute());
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [gameState, skinsModalOpen, handleTogglePause]);

  const handleSelectDifficulty = (d: Difficulty) => {
    brawlerAudio.unlock();
    brawlerAudio.playClick();
    setDifficulty(d);
    engineRef.current?.setDifficulty(d);
  };

  const handleSelectStartZone = (zone: number) => {
    brawlerAudio.unlock();
    brawlerAudio.playClick();
    setStartZone(zone);
  };

  const handleStart = () => {
    brawlerAudio.unlock();
    brawlerAudio.playClick();
    setRunSummary(null);
    setGameState('PLAYING');
    engineRef.current?.startNewGame(difficulty, startZone);
  };

  const handleReturnToMenu = () => {
    brawlerAudio.unlock();
    brawlerAudio.playClick();
    setRunSummary(null);
    setGameState('TITLE_MENU');
    engineRef.current?.returnToTitle();
  };

  const handleToggleMute = () => {
    brawlerAudio.unlock();
    setMuted(brawlerAudio.toggleMute());
  };

  const handleChangeCameraMode = useCallback((mode: CameraMode) => {
    brawlerAudio.unlock();
    brawlerAudio.playClick();
    setCameraMode(mode);
    engineRef.current?.setCameraMode(mode);
  }, []);

  const handleChangeCameraSensitivity = useCallback((sens: number) => {
    const clamped = Math.max(0.3, Math.min(2.5, Math.round(sens * 10) / 10));
    setCameraSettings((prev) => {
      const next = { ...prev, cameraSensitivity: clamped };
      saveSettings(next);
      return next;
    });
    engineRef.current?.setCameraSensitivity(clamped);
  }, []);

  const handleToggleInvertY = useCallback(() => {
    brawlerAudio.unlock();
    brawlerAudio.playClick();
    setCameraSettings((prev) => {
      const next = { ...prev, invertY: !prev.invertY };
      saveSettings(next);
      engineRef.current?.setInvertY(next.invertY);
      return next;
    });
  }, []);

  const handleResetCamera = useCallback(() => {
    brawlerAudio.unlock();
    brawlerAudio.playClick();
    engineRef.current?.resetCamera();
  }, []);

  const handleOpenSkins = useCallback(() => {
    brawlerAudio.unlock();
    brawlerAudio.playClick();
    setSkinsModalOpen(true);
  }, []);

  const handleSpendCoins = useCallback((amount: number) => {
    setInventory((prev) => {
      const next = { ...prev, coins: Math.max(0, prev.coins - amount) };
      saveInventory(next);
      return next;
    });
  }, []);

  const handleUnlockDrop = useCallback((drop: CrateDrop, refundCoins: number) => {
    setInventory((prev) => {
      if (drop.kind === 'character') {
        const unlockedSkinIds = prev.unlockedSkinIds.includes(drop.item.id)
          ? prev.unlockedSkinIds
          : [...prev.unlockedSkinIds, drop.item.id];
        const next = { ...prev, coins: prev.coins + refundCoins, unlockedSkinIds };
        saveInventory(next);
        return next;
      }
      const unlockedWeaponSkinIds = prev.unlockedWeaponSkinIds.includes(drop.item.id)
        ? prev.unlockedWeaponSkinIds
        : [...prev.unlockedWeaponSkinIds, drop.item.id];
      const next = { ...prev, coins: prev.coins + refundCoins, unlockedWeaponSkinIds };
      saveInventory(next);
      return next;
    });
  }, []);

  const handleEquipSkin = useCallback((skinId: string) => {
    brawlerAudio.unlock();
    brawlerAudio.playClick();
    setInventory((prev) => {
      if (!prev.unlockedSkinIds.includes(skinId)) return prev;
      const next = { ...prev, equippedSkinId: skinId };
      saveInventory(next);
      return next;
    });
    engineRef.current?.setPlayerSkin(getSkinById(skinId));
  }, []);

  const handleEquipWeaponSkin = useCallback((skinId: string) => {
    brawlerAudio.unlock();
    brawlerAudio.playClick();
    setInventory((prev) => {
      if (!prev.unlockedWeaponSkinIds.includes(skinId)) return prev;
      const next = { ...prev, equippedWeaponSkinId: skinId };
      saveInventory(next);
      return next;
    });
    engineRef.current?.setPlayerWeaponSkin(getWeaponSkinById(skinId));
  }, []);

  const handleTouchMove = useCallback((x: number, y: number) => {
    engineRef.current?.setTouchMove(x, y);
  }, []);

  const handleLightAttack = useCallback(() => {
    brawlerAudio.unlock();
    engineRef.current?.triggerAttack('light');
  }, []);

  const handleHeavyAttack = useCallback(() => {
    brawlerAudio.unlock();
    engineRef.current?.triggerAttack('heavy');
  }, []);

  const handleDodge = useCallback(() => {
    brawlerAudio.unlock();
    engineRef.current?.triggerDodge();
  }, []);

  const handleGuardStart = useCallback(() => {
    brawlerAudio.unlock();
    engineRef.current?.setGuard(true);
  }, []);

  const handleGuardEnd = useCallback(() => {
    engineRef.current?.setGuard(false);
  }, []);

  const handlePickup = useCallback(() => {
    brawlerAudio.unlock();
    engineRef.current?.triggerPickup();
  }, []);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0a0c10]">
      {/* Dedicated isolated WebGL mount container */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />
      {/* Subtle atmospheric vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(5,7,11,0.68)_100%)]"
      />

      {gameState === 'TITLE_MENU' ? (
        <BrawlerTitle
          difficulty={difficulty}
          startZone={startZone}
          cameraMode={cameraMode}
          records={records}
          coins={inventory.coins}
          muted={muted}
          onSelectDifficulty={handleSelectDifficulty}
          onSelectStartZone={handleSelectStartZone}
          onChangeCameraMode={handleChangeCameraMode}
          onOpenSkins={handleOpenSkins}
          onStart={handleStart}
          onToggleMute={handleToggleMute}
        />
      ) : null}

      {gameState !== 'TITLE_MENU' ? (
        <BrawlerHud
          hud={hud}
          coins={inventory.coins}
          coinPopup={coinPopup}
          cameraMode={cameraMode}
          cameraSensitivity={cameraSettings.cameraSensitivity}
          invertY={cameraSettings.invertY}
          muted={muted}
          onChangeCameraMode={handleChangeCameraMode}
          onChangeCameraSensitivity={handleChangeCameraSensitivity}
          onToggleInvertY={handleToggleInvertY}
          onResetCamera={handleResetCamera}
          onPause={handleTogglePause}
          onToggleMute={handleToggleMute}
        />
      ) : null}

      {gameState === 'PLAYING' ? (
        <BrawlerTouch
          canPickup={Boolean(hud.nearbyWeaponName)}
          onMove={handleTouchMove}
          onLightAttack={handleLightAttack}
          onHeavyAttack={handleHeavyAttack}
          onDodge={handleDodge}
          onGuardStart={handleGuardStart}
          onGuardEnd={handleGuardEnd}
          onPickup={handlePickup}
        />
      ) : null}

      {gameState === 'PAUSED' ? (
        <BrawlerPause
          muted={muted}
          coins={inventory.coins}
          cameraSensitivity={cameraSettings.cameraSensitivity}
          invertY={cameraSettings.invertY}
          onChangeCameraSensitivity={handleChangeCameraSensitivity}
          onToggleInvertY={handleToggleInvertY}
          onResetCamera={handleResetCamera}
          onOpenSkins={handleOpenSkins}
          onResume={handleTogglePause}
          onRestart={handleStart}
          onMenu={handleReturnToMenu}
          onToggleMute={handleToggleMute}
        />
      ) : null}

      {gameState === 'GAME_OVER' && runSummary ? (
        <BrawlerGameOver
          summary={runSummary}
          coins={inventory.coins}
          onOpenSkins={handleOpenSkins}
          onPlayAgain={handleStart}
          onMenu={handleReturnToMenu}
        />
      ) : null}

      {skinsModalOpen ? (
        <BrawlerSkinsModal
          coins={inventory.coins}
          unlockedSkinIds={inventory.unlockedSkinIds}
          equippedSkinId={inventory.equippedSkinId}
          unlockedWeaponSkinIds={inventory.unlockedWeaponSkinIds}
          equippedWeaponSkinId={inventory.equippedWeaponSkinId}
          onSpendCoins={handleSpendCoins}
          onUnlockDrop={handleUnlockDrop}
          onEquipSkin={handleEquipSkin}
          onEquipWeaponSkin={handleEquipWeaponSkin}
          onClose={() => setSkinsModalOpen(false)}
        />
      ) : null}
    </div>
  );
}
