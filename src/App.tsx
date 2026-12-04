import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { sfx } from './audio/sfx';
import { FireArtIcon, StatIcon } from './components/FireIcons';
import { FireSelectScreen } from './components/FireSelectScreen';
import { EffectBurstKind, FlameCanvas } from './components/FlameCanvas';
import { ItemIconSvg } from './components/ItemIcons';
import { LotPoolBar } from './components/LotPoolBar';
import {
  getPillImageUrl,
  InspectTooltip,
  SettleModal,
} from './components/Modals';
import { PillGradeModal } from './components/PillGradeModal';
import { QualityBadge } from './components/QualityBadge';
import { RecordDrawer } from './components/RecordDrawer';
import { StartScreen } from './components/StartScreen';
import { BaguaArraySvg, RollingNumber, SpiritStoneIcon } from './components/XianxiaDecor';
import { ITEM_LIST, ITEMS } from './data/consumables';
import { FIRES } from './data/fires';
import {
  getPillGrade,
  getPillName,
  getTierShortLabel,
  getVisualStage,
  PILL_PATHS,
} from './data/paths';
import {
  buildRecordFromState,
  computeCurrentValue,
  computeProbabilities,
  createNewFurnace,
  fireFurnace,
  getFurnaceScore,
  harvestPill,
  useItem,
} from './engine/alchemyEngine';
import { appendRecord, clearRecords, loadRecords } from './engine/recordStore';
import type { AlchemyRecord, FireId, FurnaceState, ItemId } from './types';

const FURNACE_DURATION_SEC = 60;
const PK_FIRE_SELECTION_SEC = 10;
const DEFAULT_FIRE_ID: FireId = 'fire_guling';

type ScreenMode = 'start' | 'select_fire' | 'playing';

interface FloatingCallout {
  id: number;
  text: string;
  subtext?: string;
  tone: 'surge' | 'upgrade' | 'guard' | 'explode' | 'item';
}

interface PkRound {
  startedAt: number;
  finish: (score: number) => void;
}

export default function App({ pkRound }: { pkRound?: PkRound }) {
  const [screen, setScreen] = useState<ScreenMode>(pkRound ? 'select_fire' : 'start');
  const [lastFireId, setLastFireId] = useState<FireId>(DEFAULT_FIRE_ID);
  const [selectedFireId, setSelectedFireId] = useState<FireId>(DEFAULT_FIRE_ID);
  const [state, setState] = useState<FurnaceState>(() => createNewFurnace(DEFAULT_FIRE_ID));
  const [timeLeft, setTimeLeft] = useState<number>(FURNACE_DURATION_SEC);
  const [deadline, setDeadline] = useState<number | null>(
    pkRound ? pkRound.startedAt + FURNACE_DURATION_SEC * 1000 : null,
  );
  const [records, setRecords] = useState<AlchemyRecord[]>(() => loadRecords());
  const [recordsOpen, setRecordsOpen] = useState(false);
  const [gradesOpen, setGradesOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [bgmBlocked, setBgmBlocked] = useState(false);

  // 爽感演出状态
  const [cauldronAnim, setCauldronAnim] = useState<'none' | 'charge' | 'great' | 'boom'>('none');
  const [screenShake, setScreenShake] = useState(false);
  const [screenFlash, setScreenFlash] = useState<{ key: number; color: string } | null>(null);
  const [pillAscendKey, setPillAscendKey] = useState(0);
  const [burst, setBurst] = useState<{ key: number; type: EffectBurstKind | null }>({
    key: 0,
    type: null,
  });
  const [itemFx, setItemFx] = useState<{ key: number; color: string }>({
    key: 0,
    color: '#ffd43b',
  });
  const [callout, setCallout] = useState<FloatingCallout | null>(null);
  const [tooltip, setTooltip] = useState<{ title: string; subtitle?: string; desc: string } | null>(
    null
  );
  const recordedIdsRef = useRef<Set<string>>(new Set());

  const probs = useMemo(() => computeProbabilities(state), [state]);
  const currentValue = useMemo(() => computeCurrentValue(state), [state]);
  const pathCfg = PILL_PATHS[state.pathId];
  const fireCfg = FIRES[state.fireId];
  const pillName = getPillName(state.pathId, state.tier);
  const pillGrade = getPillGrade(state.tier, state.phase === 'settled_ruined');
  const inGuard = state.guardCharges > 0;

  const isSettled = state.phase !== 'playing';
  const isRunningFurnace = screen === 'playing' && !isSettled;
  const isCounting = isRunningFurnace || (Boolean(pkRound) && screen === 'select_fire');
  const selectionTimeLeft = pkRound
    ? Math.max(0, timeLeft - (FURNACE_DURATION_SEC - PK_FIRE_SELECTION_SEC))
    : undefined;

  // 进入首页即尝试自动播放 BGM，兼容微信 & 手机浏览器首次交互自动解锁
  useEffect(() => {
    const offStatus = sfx.onBgmStatus(({ blocked }) => {
      setBgmBlocked(blocked);
    });

    const attemptStart = () => {
      if (sfx.muted) return;
      void sfx.tryPlayBgm().then((ok) => {
        if (ok) removeUnlockListeners();
      });
    };

    const removeUnlockListeners = () => {
      window.removeEventListener('pointerdown', attemptStart, true);
      window.removeEventListener('touchstart', attemptStart, true);
      window.removeEventListener('click', attemptStart, true);
      window.removeEventListener('keydown', attemptStart, true);
      document.removeEventListener('WeixinJSBridgeReady', attemptStart);
    };

    attemptStart();
    document.addEventListener('WeixinJSBridgeReady', attemptStart, false);
    window.addEventListener('pointerdown', attemptStart, true);
    window.addEventListener('touchstart', attemptStart, true);
    window.addEventListener('click', attemptStart, true);
    window.addEventListener('keydown', attemptStart, true);

    return () => {
      offStatus();
      removeUnlockListeners();
      sfx.stopBgm();
    };
  }, []);

  // 联动仙气护体态到 BGM 动态加速加燃
  useEffect(() => {
    sfx.setTranceMode(screen === 'playing' && inGuard);
  }, [screen, inGuard]);

  // 从截止时间计算剩余时间，页面挂起或计时回调延迟时也不会延长一局。
  useEffect(() => {
    if (!isCounting || deadline === null) return;

    let timer: number | undefined;
    let previousSeconds = FURNACE_DURATION_SEC;
    const tick = () => {
      const remainingMs = deadline - performance.now();
      const seconds = Math.max(0, Math.ceil(remainingMs / 1000));
      setTimeLeft(seconds);
      if (seconds > 0 && seconds <= 10 && seconds !== previousSeconds) {
        sfx.playCountdownTick(seconds <= 5);
      }
      previousSeconds = seconds;
      if (seconds > 0) {
        timer = window.setTimeout(tick, remainingMs - (seconds - 1) * 1000);
      }
    };

    tick();
    return () => window.clearTimeout(timer);
  }, [deadline, isCounting]);

  useEffect(() => {
    if (isRunningFurnace && timeLeft === 0) {
      sfx.playHarvest();
      setState((prev) => harvestPill(prev, '时间已到 · 自动出炉', true));
    }
  }, [isRunningFurnace, timeLeft]);

  // 结算后自动追加丹录流水
  useEffect(() => {
    if (
      (state.phase === 'settled_success' || state.phase === 'settled_ruined') &&
      !recordedIdsRef.current.has(state.furnaceId)
    ) {
      recordedIdsRef.current.add(state.furnaceId);
      const rec = buildRecordFromState(state);
      setRecords(appendRecord(rec));
    }
  }, [state]);

  const toggleMute = () => {
    if (!muted && bgmBlocked) {
      sfx.startBgm();
      return;
    }
    const next = !muted;
    setMuted(next);
    sfx.muted = next;
    if (!next) {
      sfx.startBgm();
    }
  };

  const triggerCauldronAnim = (mode: 'charge' | 'great' | 'boom', shakeScreen = false) => {
    setCauldronAnim('none');
    requestAnimationFrame(() => {
      setCauldronAnim(mode);
      window.setTimeout(
        () => setCauldronAnim('none'),
        mode === 'boom' ? 620 : mode === 'great' ? 580 : 440
      );
    });
    if (shakeScreen) {
      setScreenShake(false);
      requestAnimationFrame(() => {
        setScreenShake(true);
        window.setTimeout(() => setScreenShake(false), 360);
      });
    }
  };

  const triggerFlash = (color: string) => {
    setScreenFlash({ key: Date.now() + Math.random(), color });
  };

  const showCallout = (text: string, tone: FloatingCallout['tone'], subtext?: string) => {
    setCallout({
      id: Date.now() + Math.random(),
      text,
      subtext,
      tone,
    });
  };

  // 点击首页「立即炼丹」 -> 进入 5 选 1 择异火页面
  const handleGoSelectFire = useCallback(() => {
    sfx.startBgm();
    sfx.playUseCard();
    setSelectedFireId(lastFireId);
    setScreen('select_fire');
  }, [lastFireId]);

  // 选定异火后正式开炉
  const handleStartWithFire = useCallback((fireId: FireId) => {
    sfx.playStartFurnace();
    setLastFireId(fireId);
    setState(createNewFurnace(fireId));
    if (!pkRound) {
      setDeadline(performance.now() + FURNACE_DURATION_SEC * 1000);
      setTimeLeft(FURNACE_DURATION_SEC);
    }
    setBurst({ key: 0, type: null });
    setCallout(null);
    setScreen('playing');
  }, [pkRound]);

  useEffect(() => {
    if (screen === 'select_fire' && selectionTimeLeft === 0) {
      handleStartWithFire(selectedFireId);
    }
  }, [handleStartWithFire, screen, selectedFireId, selectionTimeLeft]);

  const canAct = () => isRunningFurnace && deadline !== null && performance.now() < deadline;

  const handleUseItem = (itemId: ItemId) => {
    if (!canAct()) return;
    if (state.itemsUsed[itemId]) return;

    const cfg = ITEMS[itemId];
    const prevGuarded = state.guardCharges > 0;
    const next = useItem(state, itemId);
    setState(next);

    setItemFx((prev) => ({ key: prev.key + 1, color: cfg.color }));

    if (!prevGuarded && next.guardCharges > 0) {
      sfx.playTrance();
      setBurst((b) => ({ key: b.key + 1, type: 'guard_enter' }));
      triggerFlash('rgba(64, 245, 200, 0.36)');
      showCallout('仙气护体！', 'guard', `连保 ${fireCfg.guardFires} 火绝不炸炉`);
    } else {
      sfx.playUseCard();
      const extraHint = fireCfg.doubleItemPower ? `${cfg.shortDesc}（青莲翻倍!）` : cfg.shortDesc;
      showCallout(cfg.name, 'item', extraHint);
    }
  };

  const handleFire = () => {
    if (!canAct()) return;
    const next = fireFurnace(state);
    setState(next);
    const draw = next.lastDraw;
    if (!draw) return;

    if (draw.effectiveOutcome === 'explode') {
      sfx.playRuin();
      setBurst((b) => ({ key: b.key + 1, type: 'explode' }));
      triggerCauldronAnim('boom', true);
      triggerFlash('rgba(230, 48, 38, 0.5)');
      showCallout(draw.title, 'explode', draw.subtext);
      return;
    }

    if (draw.shieldSaved || draw.guardSaved) {
      sfx.playShieldSave();
      setBurst((b) => ({ key: b.key + 1, type: 'shield_save' }));
      triggerCauldronAnim('charge', false);
      triggerFlash('rgba(139, 92, 246, 0.35)');
      showCallout(draw.title, 'guard', draw.subtext);
      if (draw.enteredGuard) {
        window.setTimeout(() => {
          sfx.playTrance();
          setBurst((b) => ({ key: b.key + 1, type: 'guard_enter' }));
          triggerFlash('rgba(64, 245, 200, 0.34)');
        }, 180);
      }
      return;
    }

    if (draw.outcome === 'surge') {
      sfx.playGreat();
      setBurst((b) => ({ key: b.key + 1, type: draw.evolvedGrade ? 'evolve' : 'surge' }));
      triggerCauldronAnim('great', true);
      triggerFlash('rgba(255, 214, 72, 0.42)');
      setPillAscendKey((k) => k + 1);
      showCallout(draw.title, 'surge', draw.subtext);
    } else {
      sfx.playSuccess();
      setBurst((b) => ({ key: b.key + 1, type: draw.evolvedGrade ? 'evolve' : 'upgrade' }));
      triggerCauldronAnim(draw.evolvedGrade ? 'great' : 'charge', draw.evolvedGrade);
      if (draw.evolvedGrade) {
        triggerFlash('rgba(110, 242, 180, 0.36)');
        setPillAscendKey((k) => k + 1);
      }
      showCallout(draw.title, 'upgrade', draw.subtext);
    }

    if (draw.enteredGuard) {
      window.setTimeout(() => {
        sfx.playTrance();
        setBurst((b) => ({ key: b.key + 1, type: 'guard_enter' }));
        triggerFlash('rgba(64, 245, 200, 0.34)');
      }, 180);
    }
  };

  const handleHarvest = () => {
    if (!canAct()) return;
    sfx.playHarvest();
    setState((s) => harvestPill(s));
  };

  const handleClearRecords = () => {
    setRecords(clearRecords());
  };

  const isLast10 = isRunningFurnace && timeLeft <= 10 && timeLeft > 0;
  const isLast5 = isRunningFurnace && timeLeft <= 5 && timeLeft > 0;

  return (
    <div className="flex h-full w-full items-center justify-center bg-[#23140b] sm:p-2.5">
      <div
        className={`relative flex h-full w-full flex-col overflow-hidden bg-[#2b180e] shadow-[0_0_70px_rgba(0,0,0,0.88)] sm:max-h-[900px] sm:max-w-[430px] sm:rounded-[26px] sm:border-[3px] sm:border-[#f0c66e] ${
          screen === 'playing' && inGuard ? 'animate-trance-aura' : ''
        } ${screenShake ? 'animate-screen-shake' : ''}`}
      >
        {/* 多层药柜仙府炼丹房背景 */}
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('./assets/bg_mhxy_alchemy_room.jpg')` }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#2c1509]/52 via-transparent via-40% to-[#241007]/78" />

        {screen === 'start' && (
          <StartScreen
            muted={muted}
            bgmBlocked={bgmBlocked}
            onStart={handleGoSelectFire}
            onToggleMute={toggleMute}
            onOpenGrades={() => setGradesOpen(true)}
          />
        )}

        {screen === 'select_fire' && (
          <FireSelectScreen
            selected={selectedFireId}
            onSelect={setSelectedFireId}
            onBack={pkRound ? undefined : () => setScreen('start')}
            onConfirm={handleStartWithFire}
            timeLeft={selectionTimeLeft}
          />
        )}

        {screen === 'playing' && (
          <>
            {/* 全屏瞬时闪光反馈层 */}
            {screenFlash && (
              <div
                key={screenFlash.key}
                className="animate-flash-fade pointer-events-none absolute inset-0 z-25"
                style={{
                  background: `radial-gradient(circle at 50% 48%, ${screenFlash.color}, transparent 75%)`,
                }}
              />
            )}

            {/* 最后 5 秒：全屏透传闪烁警戒 + 超大倒计时数字（不影响点击！） */}
            {isLast5 && (
              <div className="animate-urgent-edge pointer-events-none absolute inset-0 z-35 flex items-center justify-center">
                <div
                  key={`big-cd-${timeLeft}`}
                  className="animate-big-countdown -mt-20 text-[138px] font-black leading-none text-[#ff4d3d]"
                  style={{
                    WebkitTextStroke: '4px #fff7cc',
                    textShadow:
                      '0 0 36px rgba(255, 42, 32, 0.95), 0 8px 18px rgba(48, 4, 2, 0.9)',
                  }}
                >
                  {timeLeft}
                </div>
              </div>
            )}

            {/* 1. 极简超清顶部栏：丹名完整显示不截断 + 取消重开按钮 + 右侧双行堆叠图标与倒计时 */}
            <header className="safe-top relative z-20 flex items-center justify-between gap-2 px-3 pb-1.5">
              {/* 左：圆头像 + 完整展示丹名（不截断） + 下行品质圆珠 & 灵石 */}
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <button
                  onClick={() => setGradesOpen(true)}
                  title="查看丹药品级"
                  className="mh-avatar-ring relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full p-1 active:scale-95"
                >
                  <img
                    src={getPillImageUrl(state.pathId, state.tier)}
                    alt={pillName}
                    className="h-full w-full object-contain drop-shadow"
                  />
                  <span
                    className="q-text-stroke absolute -bottom-1 -right-1 rounded-full border border-[#ffe48a] px-1.5 py-[1px] text-[10px] font-black leading-none text-white"
                    style={{ backgroundColor: pillGrade.badgeBg }}
                  >
                    {getTierShortLabel(state.tier)}
                  </span>
                </button>

                <div className="min-w-0 flex-1">
                  {/* 第一行：丹药完整名称（充足空间绝不截断！） */}
                  <h1 className="q-text-stroke whitespace-nowrap text-[18px] font-black leading-tight text-white">
                    {pillName}
                  </h1>
                  {/* 第二行：品质大级圆珠 + 灵石估价 */}
                  <div className="mt-1 flex items-center gap-1.5">
                    <QualityBadge tier={state.tier} size="sm" />
                    <div className="q-top-pill inline-flex items-center gap-1 rounded-full px-2 py-0.5">
                      <SpiritStoneIcon className="h-3.5 w-3.5 shrink-0" />
                      <RollingNumber
                        value={currentValue}
                        className="text-[13px] font-black leading-none text-[#fde047]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 右侧紧凑双行：上排 3 枚简约图标（已移除重开按钮），下排醒目 60 秒倒计时 */}
              <div className="flex shrink-0 flex-col items-end gap-1">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={toggleMute}
                    title={muted ? '开启音乐' : '关闭音乐'}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-black/32 text-[#ffe9b5] backdrop-blur-[2px] active:scale-92"
                  >
                    {muted ? (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                        <line x1="22" y1="9" x2="16" y2="15" />
                        <line x1="16" y1="9" x2="22" y2="15" />
                      </svg>
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                      </svg>
                    )}
                  </button>

                  <button
                    onClick={() => setGradesOpen(true)}
                    title="丹药品级一览"
                    aria-label="丹药品级一览"
                    className="relative flex h-7 w-7 items-center justify-center rounded-full bg-black/32 text-[#ffe9b5] backdrop-blur-[2px] active:scale-92"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 16 L6.5 7.5 L12 11.5 L17.5 7.5 L20 16 Z" />
                      <path d="M5 19 H19" />
                    </svg>
                  </button>

                  {!pkRound && (
                    <button
                      onClick={() => setScreen('start')}
                      title="返回首页"
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-black/32 text-[#ffe9b5] backdrop-blur-[2px] active:scale-92"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 10.5 12 3l9 7.5" />
                        <path d="M5 10v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V10" />
                      </svg>
                    </button>
                  )}
                </div>

                {/* 醒目 60 秒倒计时胶囊 */}
                <div
                  className={`flex items-center gap-1 rounded-full border-2 px-2 py-0.5 shadow-md transition-all ${
                    isLast10
                      ? 'animate-pulse border-[#fde047] bg-[#b91c1c] shadow-[0_0_14px_rgba(239,68,68,0.85)]'
                      : 'q-top-pill border-[#facc15]/70'
                  }`}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="9" />
                    <polyline points="12 7 12 12 15 14" />
                  </svg>
                  <span
                    className={`text-[14px] font-black leading-none tabular-nums ${
                      isLast10 ? 'text-white' : 'q-timer-orange'
                    }`}
                  >
                    00:{String(timeLeft).padStart(2, '0')}
                  </span>
                </div>
              </div>
            </header>

            {/* 2. 极简 3 格概率板 + 集星条 */}
            <section className="relative z-10">
              <LotPoolBar
                round={state.round}
                probs={probs}
                stars={state.stars}
                starsNeeded={fireCfg.starsNeeded}
                guardCharges={state.guardCharges}
                guardTotalPerTrigger={fireCfg.guardFires}
                shieldCharges={state.shieldCharges}
                roundLuckBuff={state.roundLuckBuff}
              />
            </section>

            {/* 3. 极致干净的中央主舞台（移除所有两侧丹器槽，超大丹炉+大丹药 C位呈现！） */}
            <main className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-end px-2 pb-1">
              {isLast10 && (
                <div className="pointer-events-none absolute top-1 z-30 rounded-full border-2 border-[#fde047] bg-[#dc2626]/95 px-3.5 py-0.5 shadow-[0_0_16px_rgba(239,68,68,0.85)]">
                  <span className="q-text-stroke text-[14px] font-black tracking-wide text-white">
                    剩 {timeLeft} 秒出炉！
                  </span>
                </div>
              )}

              <FlameCanvas
                fireId={state.fireId}
                inGuard={inGuard}
                burstKey={burst.key}
                burstType={burst.type}
                itemFxKey={itemFx.key}
                itemFxColor={itemFx.color}
              />

              {/* 超清爆发飘字 */}
              {callout && (
                <div
                  key={callout.id}
                  className="animate-callout pointer-events-none absolute left-1/2 top-[18%] z-30 flex flex-col items-center whitespace-nowrap"
                >
                  <div
                    className={`text-[28px] font-black leading-none tracking-wide ${
                      callout.tone === 'surge'
                        ? 'text-[#ffe44d] [text-shadow:-2px_-2px_0_#7c2d12,2px_-2px_0_#7c2d12,-2px_2px_0_#7c2d12,2px_2px_0_#7c2d12,0_0_20px_rgba(255,190,32,0.95)]'
                        : callout.tone === 'guard'
                          ? 'text-[#5ef7e4] [text-shadow:-2px_-2px_0_#0f4c46,2px_-2px_0_#0f4c46,-2px_2px_0_#0f4c46,2px_2px_0_#0f4c46,0_0_18px_rgba(40,232,198,0.9)]'
                          : callout.tone === 'upgrade'
                            ? 'text-[#6ee7b7] [text-shadow:-2px_-2px_0_#064e3b,2px_-2px_0_#064e3b,-2px_2px_0_#064e3b,2px_2px_0_#064e3b]'
                            : callout.tone === 'explode'
                              ? 'text-[#f87171] [text-shadow:-2px_-2px_0_#7f1d1d,2px_-2px_0_#7f1d1d,-2px_2px_0_#7f1d1d,2px_2px_0_#7f1d1d]'
                              : 'text-[#e0f2fe] [text-shadow:-2px_-2px_0_#0c4a6e,2px_-2px_0_#0c4a6e,-2px_2px_0_#0c4a6e,2px_2px_0_#0c4a6e]'
                    }`}
                  >
                    {callout.text}
                  </div>
                  {callout.subtext && (
                    <div className="mt-1 rounded-full border border-[#fde047] bg-black/75 px-3 py-0.5 text-[12px] font-extrabold text-[#fef08a]">
                      {callout.subtext}
                    </div>
                  )}
                </div>
              )}

              {/* 底部透视八卦阵 */}
              <div
                className="pointer-events-none absolute bottom-2 z-0 h-[clamp(140px,22dvh,205px)] w-[clamp(195px,31dvh,275px)]"
                style={{ transform: 'perspective(380px) rotateX(64deg)' }}
              >
                <BaguaArraySvg color={fireCfg.primaryColor} inTrance={inGuard} />
              </div>

              {/* 护炉罩可视化灵盾光圈 */}
              {state.shieldCharges > 0 && (
                <div
                  className="pointer-events-none absolute bottom-[clamp(22px,4dvh,38px)] z-15 h-[clamp(170px,27dvh,238px)] w-[clamp(170px,27dvh,238px)] rounded-full border-[3px] border-[#c4b5fd]/85 bg-[#8b5cf6]/12 shadow-[0_0_28px_rgba(139,92,246,0.55),inset_0_0_24px_rgba(196,181,253,0.45)] animate-pulse"
                />
              )}

              {/* 超大演化 Q 版丹药 */}
              <div
                key={`pill-${pillAscendKey}-${state.pathId}-${getVisualStage(state.tier)}`}
                className={`relative z-20 -mb-[clamp(28px,5dvh,48px)] flex flex-col items-center ${
                  pillAscendKey > 0 ? 'animate-pill-ascend' : ''
                }`}
              >
                <div
                  className="pointer-events-none absolute inset-1 rounded-full blur-2xl opacity-75"
                  style={{
                    background:
                      pillGrade.id === 'divine'
                        ? 'radial-gradient(circle, rgba(255,220,90,0.95), rgba(168,85,247,0.5), transparent 72%)'
                        : inGuard
                          ? 'radial-gradient(circle, rgba(72,245,204,0.9), rgba(255,214,88,0.5), transparent 72%)'
                          : `radial-gradient(circle, ${pathCfg.accentColor}99, transparent 72%)`,
                  }}
                />
                <img
                  src={getPillImageUrl(state.pathId, state.tier)}
                  alt={pillName}
                  className={`animate-float-slow relative h-[clamp(104px,16.5dvh,148px)] w-[clamp(104px,16.5dvh,148px)] object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.62)] ${
                    state.phase === 'settled_ruined' ? 'grayscale brightness-50 opacity-55' : ''
                  }`}
                />
              </div>

              {/* 超大 Q 版八卦青铜丹炉 */}
              <img
                src="./assets/cauldron_q.png?v=2"
                alt="Q版八卦青铜丹炉"
                className={`relative z-10 h-[clamp(160px,26.5dvh,230px)] w-[clamp(160px,26.5dvh,230px)] object-contain drop-shadow-[0_14px_22px_rgba(0,0,0,0.72)] ${
                  cauldronAnim === 'boom'
                    ? 'animate-boom-shake brightness-50 contrast-125'
                    : cauldronAnim === 'great'
                      ? 'animate-cauldron-great'
                      : cauldronAnim === 'charge'
                        ? 'animate-cauldron-charge'
                        : ''
                }`}
              />

              {/* 炉底当前异火胶囊（专属异火图形 ICON + 极简名称，点击查看异火详情） */}
              <button
                onClick={() =>
                  setTooltip({
                    title: fireCfg.name,
                    subtitle: fireCfg.tag,
                    desc: fireCfg.detail,
                  })
                }
                className="q-top-pill relative z-20 -mt-5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 active:scale-95"
              >
                <FireArtIcon id={state.fireId} className="h-5 w-5 shrink-0" />
                <span className="text-[13px] font-black leading-none text-[#fef08a]">
                  {fireCfg.name}
                </span>
                <span className="text-[11px] font-black text-white/70">›</span>
              </button>
            </main>

            {/* 4. 固定 3 格图形化一次性道具栏（极简明确数值标签，绝不截断！） */}
            <section className="relative z-10 mx-3 mb-2 grid grid-cols-3 gap-2">
              {ITEM_LIST.map((item) => {
                const used = state.itemsUsed[item.id];
                const disabled = state.phase !== 'playing' || used;
                const descLabel = fireCfg.doubleItemPower
                  ? item.id === 'item_shield'
                    ? '免炸 ×2'
                    : item.id === 'item_luck'
                      ? '成功 +50%'
                      : '直接护体'
                  : item.shortDesc;

                return (
                  <button
                    key={item.id}
                    onClick={() => handleUseItem(item.id)}
                    disabled={disabled}
                    className={`q-item-card relative flex items-center gap-1.5 overflow-hidden px-1.5 py-1.5 text-left ${
                      used ? 'opacity-65 grayscale-[70%]' : ''
                    }`}
                  >
                    <ItemIconSvg id={item.id} className="h-8 w-8 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-black leading-none text-[#1f2937]">
                        {item.name}
                      </div>
                      <div
                        className="mt-1 inline-block rounded px-1 py-[1px] text-[10px] font-black leading-none whitespace-nowrap"
                        style={{
                          backgroundColor: item.bgLight,
                          color: item.color,
                        }}
                      >
                        {descLabel}
                      </div>
                    </div>

                    {used && (
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/22">
                        <span className="-rotate-12 rounded border-2 border-[#dc2626] bg-[#fff5f5]/95 px-2 py-0.5 text-[11px] font-black leading-none text-[#dc2626] shadow-sm">
                          已使用
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </section>

            {/* 5. 底部超清 Q 版双大按钮（已取消最底部深色横条，加大加强灵石与概率 ICON+数字） */}
            <section className="safe-bottom relative z-10 mx-3 pb-2.5 grid grid-cols-12 gap-2.5">
              <button
                onClick={handleHarvest}
                disabled={state.phase !== 'playing'}
                className="q-btn-mint col-span-5 flex flex-col items-center justify-center rounded-2xl py-2.5 disabled:opacity-45"
              >
                <span className="text-[21px] font-black leading-none tracking-wider">收丹</span>
                <span className="mt-1.5 inline-flex items-center gap-1 text-[18px] font-black leading-none text-[#063624] drop-shadow-[0_1px_0_rgba(255,255,255,0.55)]">
                  <SpiritStoneIcon className="h-5 w-5 shrink-0 drop-shadow-xs" />
                  <span className="tabular-nums">{currentValue.toLocaleString()}</span>
                </span>
              </button>

              <button
                onClick={handleFire}
                disabled={state.phase !== 'playing'}
                className={`col-span-7 flex flex-col items-center justify-center rounded-2xl py-2.5 disabled:opacity-45 ${
                  inGuard ? 'q-btn-trance' : 'q-btn-yellow'
                }`}
              >
                <span className="text-[21px] font-black leading-none tracking-wider">
                  {inGuard ? '免炸续火' : '引火萃丹'}
                </span>
                <span className="mt-1.5 inline-flex items-center gap-3 text-[18px] font-black leading-none drop-shadow-[0_1px_0_rgba(255,255,255,0.45)]">
                  {inGuard ? (
                    <span className="inline-flex items-center gap-1 text-[#064e3b]">
                      <StatIcon type="guard" className="h-5 w-5 shrink-0" />
                      <span>剩 {state.guardCharges} 火免炸</span>
                    </span>
                  ) : (
                    <>
                      <span className="inline-flex items-center gap-1 text-[#14532d]">
                        <StatIcon type="upgrade" className="h-5 w-5 shrink-0" />
                        <span className="tabular-nums">
                          {100 - Math.round(probs.explode * 100)}%
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#b91c1c]">
                        <StatIcon type="boom" className="h-5 w-5 shrink-0" />
                        <span className="tabular-nums">{Math.round(probs.explode * 100)}%</span>
                      </span>
                    </>
                  )}
                </span>
              </button>
            </section>

            {isSettled && (
              <SettleModal
                state={state}
                score={getFurnaceScore(state)}
                onPkFinish={pkRound?.finish}
                onBack={() => setScreen('start')}
                onOpenRecords={() => setRecordsOpen(true)}
              />
            )}

            {tooltip && !(pkRound && isSettled) && (
              <InspectTooltip
                title={tooltip.title}
                subtitle={tooltip.subtitle}
                desc={tooltip.desc}
                onClose={() => setTooltip(null)}
              />
            )}
          </>
        )}

        <RecordDrawer
          open={recordsOpen}
          records={records}
          onClose={() => setRecordsOpen(false)}
          onClear={handleClearRecords}
        />

        <PillGradeModal
          open={gradesOpen && !(pkRound && isSettled)}
          currentTier={screen === 'playing' ? state.tier : undefined}
          onClose={() => setGradesOpen(false)}
        />
      </div>
    </div>
  );
}
