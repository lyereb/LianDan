import React, { useEffect, useRef } from 'react';
import { FIRES } from '../data/fires';
import type { FireId, OutcomeType } from '../types';

export type EffectBurstKind = OutcomeType | 'shield_save' | 'guard_enter' | 'evolve';

interface FlameCanvasProps {
  fireId: FireId;
  inGuard: boolean;
  burstKey: number;
  burstType: EffectBurstKind | null;
  itemFxKey: number;
  itemFxColor: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'streak' | 'spark' | 'smoke' | 'petal';
  angle?: number;
  spin?: number;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
  lineWidth: number;
}

interface LightBeam {
  life: number;
  maxLife: number;
  color: string;
  width: number;
}

/** 2D 国风动漫赛璐璐风格火焰舌 + 灵气拖尾粒子 + 爆发冲击波 */
export const FlameCanvas: React.FC<FlameCanvasProps> = ({
  fireId,
  inGuard,
  burstKey,
  burstType,
  itemFxKey,
  itemFxColor,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const wavesRef = useRef<Shockwave[]>([]);
  const beamsRef = useRef<LightBeam[]>([]);
  const fireRef = useRef(fireId);
  const guardRef = useRef(inGuard);
  const flareBoostRef = useRef(0);

  fireRef.current = fireId;
  guardRef.current = inGuard;

  // 使用道具灵光特效
  useEffect(() => {
    if (itemFxKey === 0) return;
    flareBoostRef.current = 0.65;
    const list = particlesRef.current;
    const waves = wavesRef.current;
    const cx = 190;
    const cy = 195;

    waves.push({
      x: cx,
      y: cy,
      radius: 18,
      maxRadius: 112,
      alpha: 0.95,
      color: itemFxColor,
      lineWidth: 4,
    });

    for (let i = 0; i < 24; i++) {
      const a = (Math.PI * 2 * i) / 24 + Math.random() * 0.2;
      const spd = 1.6 + Math.random() * 3.4;
      list.push({
        x: cx + (Math.random() - 0.5) * 20,
        y: cy + 40 - Math.random() * 50,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 1.5,
        size: 3.5 + Math.random() * 4,
        alpha: 1,
        life: 0,
        maxLife: 28 + Math.random() * 14,
        color: i % 2 === 0 ? itemFxColor : '#fff8dc',
        kind: 'petal',
        angle: Math.random() * Math.PI,
        spin: 0.14,
      });
    }
  }, [itemFxKey, itemFxColor]);

  // 加火爆发特效
  useEffect(() => {
    if (burstKey === 0 || !burstType) return;
    flareBoostRef.current = burstType === 'surge' || burstType === 'evolve' ? 1.2 : 0.75;
    const list = particlesRef.current;
    const waves = wavesRef.current;
    const beams = beamsRef.current;
    const cx = 190;
    const pillY = 104;
    const cauldronY = 200;

    if (burstType === 'surge' || burstType === 'evolve') {
      beams.push({ life: 0, maxLife: 34, color: '#ffd966', width: 126 });
      beams.push({ life: 0, maxLife: 24, color: '#fff8d6', width: 58 });
      waves.push({ x: cx, y: pillY, radius: 14, maxRadius: 170, alpha: 1, color: '#ffd43b', lineWidth: 5 });
      waves.push({ x: cx, y: cauldronY, radius: 24, maxRadius: 155, alpha: 0.85, color: '#ff922b', lineWidth: 3.5 });

      for (let i = 0; i < 64; i++) {
        const angle = (Math.PI * 2 * i) / 64 + Math.random() * 0.18;
        const speed = 1.8 + Math.random() * 5.2;
        list.push({
          x: cx + (Math.random() - 0.5) * 24,
          y: pillY + 18,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.6,
          size: 3.5 + Math.random() * 5.5,
          alpha: 1,
          life: 0,
          maxLife: 36 + Math.random() * 24,
          color: i % 3 === 0 ? '#fff6cc' : i % 3 === 1 ? '#ffd43b' : '#ff9f43',
          kind: 'petal',
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.25,
        });
      }
    } else if (burstType === 'upgrade') {
      beams.push({ life: 0, maxLife: 22, color: '#51cf96', width: 70 });
      waves.push({ x: cx, y: pillY + 10, radius: 18, maxRadius: 132, alpha: 0.9, color: '#4ad689', lineWidth: 3.5 });
      for (let i = 0; i < 34; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.2 + Math.random() * 3.4;
        list.push({
          x: cx + (Math.random() - 0.5) * 40,
          y: cauldronY - 25,
          vx: Math.cos(angle) * speed * 0.85,
          vy: -2.0 - Math.random() * 3.6,
          size: 3 + Math.random() * 4,
          alpha: 1,
          life: 0,
          maxLife: 30 + Math.random() * 18,
          color: i % 2 === 0 ? '#6ef2b4' : '#e6fffa',
          kind: 'streak',
        });
      }
    } else if (burstType === 'shield_save' || burstType === 'guard_enter') {
      beams.push({ life: 0, maxLife: 30, color: '#38e8bd', width: 102 });
      waves.push({ x: cx, y: cauldronY - 25, radius: 16, maxRadius: 172, alpha: 1, color: '#4ff5cb', lineWidth: 4.5 });
      waves.push({ x: cx, y: cauldronY - 25, radius: 10, maxRadius: 124, alpha: 0.9, color: '#ffd966', lineWidth: 3 });
      for (let i = 0; i < 40; i++) {
        const angle = (Math.PI * 2 * i) / 40;
        const speed = 2 + Math.random() * 3.5;
        list.push({
          x: cx,
          y: cauldronY - 25,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.8,
          size: 3.5 + Math.random() * 3.5,
          alpha: 1,
          life: 0,
          maxLife: 32 + Math.random() * 16,
          color: i % 2 === 0 ? '#5ef7cf' : '#ffe078',
          kind: 'petal',
          angle: Math.random() * Math.PI,
          spin: 0.16,
        });
      }
    } else if (burstType === 'explode') {
      waves.push({ x: cx, y: cauldronY - 15, radius: 14, maxRadius: 185, alpha: 1, color: '#ef4444', lineWidth: 6 });
      for (let i = 0; i < 72; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.4 + Math.random() * 5.2;
        list.push({
          x: cx + (Math.random() - 0.5) * 34,
          y: cauldronY - 20,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.8,
          size: 11 + Math.random() * 18,
          alpha: 0.94,
          life: 0,
          maxLife: 48 + Math.random() * 28,
          color: i % 4 === 0 ? '#dc2626' : i % 4 === 1 ? '#f97316' : '#261e1c',
          kind: 'smoke',
        });
      }
    }
  }, [burstKey, burstType]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const w = 380;
    const h = 360;
    const cx = 190;
    let time = 0;

    // 绘制单股 2D 动漫赛璐璐摇曳贝塞尔火舌
    const drawAnimeTongue = (
      baseX: number,
      baseY: number,
      width: number,
      height: number,
      sway: number,
      fillStyle: string | CanvasGradient,
      strokeColor?: string
    ) => {
      const tipX = baseX + sway;
      const tipY = baseY - height;

      ctx.beginPath();
      ctx.moveTo(baseX - width * 0.5, baseY);
      // 左侧 S 型动漫焰弧
      ctx.bezierCurveTo(
        baseX - width * 0.72,
        baseY - height * 0.36,
        baseX - width * 0.16 + sway * 0.55,
        baseY - height * 0.68,
        tipX,
        tipY
      );
      // 右侧 S 型动漫焰弧
      ctx.bezierCurveTo(
        baseX + width * 0.34 + sway * 0.55,
        baseY - height * 0.66,
        baseX + width * 0.74,
        baseY - height * 0.34,
        baseX + width * 0.5,
        baseY
      );
      ctx.quadraticCurveTo(baseX, baseY + width * 0.24, baseX - width * 0.5, baseY);
      ctx.closePath();

      ctx.fillStyle = fillStyle;
      ctx.fill();
      if (strokeColor) {
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    };

    const tick = () => {
      time += 0.085;
      flareBoostRef.current *= 0.92;
      const boost = 1 + flareBoostRef.current * 0.45;

      ctx.clearRect(0, 0, w, h);
      const fire = FIRES[fireRef.current];
      const guarded = guardRef.current;
      const list = particlesRef.current;
      const waves = wavesRef.current;
      const beams = beamsRef.current;

      // 1. 冲天光柱层
      for (let i = beams.length - 1; i >= 0; i--) {
        const b = beams[i];
        b.life++;
        if (b.life >= b.maxLife) {
          beams.splice(i, 1);
          continue;
        }
        const t = b.life / b.maxLife;
        const alpha = (1 - t) * 0.58;
        const curW = b.width * (0.7 + t * 0.55);
        const grad = ctx.createLinearGradient(cx - curW / 2, 0, cx + curW / 2, 0);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(0.5, b.color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = grad;
        ctx.fillRect(cx - curW / 2, 0, curW, h - 30);
        ctx.restore();
      }

      // 2. 炉底动漫炽烈辉晕
      const baseY = 324;
      const glow = ctx.createRadialGradient(cx, baseY - 12, 10, cx, baseY - 18, guarded ? 136 : 108);
      glow.addColorStop(0, guarded ? 'rgba(64, 245, 206, 0.72)' : fire.glowColor);
      glow.addColorStop(0.55, guarded ? 'rgba(255, 224, 112, 0.28)' : 'rgba(255, 168, 56, 0.16)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(35, 175, 310, 185);

      // 3. 2D 动漫三层赛璐璐摇曳火舌（外焰 → 亮中焰 → 纯白高热焰芯）
      const primary = guarded ? '#2dd4bf' : fire.primaryColor;
      const secondary = guarded ? '#fef08a' : fire.secondaryColor;
      const heightMult = (guarded ? 1.24 : 1.0) * boost;

      // 7 股错落外焰（含左右舔舐炉腹的飘逸侧焰）
      const outerSpecs = [
        { ox: -54, w: 34, h: 74, spd: 1.35, ph: 0.4, sway: -14 },
        { ox: 54, w: 34, h: 74, spd: 1.28, ph: 2.1, sway: 14 },
        { ox: -30, w: 46, h: 102, spd: 1.55, ph: 1.2, sway: -9 },
        { ox: 30, w: 46, h: 102, spd: 1.48, ph: 3.0, sway: 9 },
        { ox: 0, w: 66, h: 122, spd: 1.2, ph: 0.0, sway: 0 },
      ];

      ctx.save();
      ctx.shadowColor = primary;
      ctx.shadowBlur = guarded ? 20 : 14;
      for (const s of outerSpecs) {
        const dynH = (s.h + Math.sin(time * s.spd + s.ph) * 14) * heightMult;
        const dynSway = s.sway + Math.sin(time * (s.spd + 0.3) + s.ph) * 12;
        const gOuter = ctx.createLinearGradient(cx + s.ox, baseY, cx + s.ox, baseY - dynH);
        gOuter.addColorStop(0, primary);
        gOuter.addColorStop(0.65, primary);
        gOuter.addColorStop(1, secondary);
        drawAnimeTongue(cx + s.ox, baseY, s.w, dynH, dynSway, gOuter, 'rgba(255,255,255,0.28)');
      }
      ctx.restore();

      // 中层亮焰（动漫分色高光层）
      const midSpecs = [
        { ox: -22, w: 30, h: 66, spd: 1.7, ph: 1.8, sway: -6 },
        { ox: 22, w: 30, h: 66, spd: 1.65, ph: 3.4, sway: 6 },
        { ox: 0, w: 44, h: 86, spd: 1.45, ph: 0.7, sway: 0 },
      ];
      for (const s of midSpecs) {
        const dynH = (s.h + Math.cos(time * s.spd + s.ph) * 10) * heightMult;
        const dynSway = s.sway + Math.cos(time * (s.spd + 0.25) + s.ph) * 9;
        drawAnimeTongue(cx + s.ox, baseY + 2, s.w, dynH, dynSway, secondary);
      }

      // 最内层亮白热核
      const coreH = (48 + Math.sin(time * 2.1) * 7) * heightMult;
      const coreSway = Math.sin(time * 2.4) * 5;
      drawAnimeTongue(cx, baseY + 3, 24, coreH, coreSway, '#ffffff');

      // 4. 持续生成动漫细长火星拖尾（Streaks）与飘逸菱形灵气光斑
      if (Math.random() < (guarded ? 0.75 : 0.48)) {
        list.push({
          x: cx + (Math.random() - 0.5) * 120,
          y: baseY - 24 - Math.random() * 42,
          vx: (Math.random() - 0.5) * 1.1,
          vy: -(2.4 + Math.random() * 2.6),
          size: 2.2 + Math.random() * 2.4,
          alpha: 0.95,
          life: 0,
          maxLife: 34 + Math.random() * 20,
          color: Math.random() < 0.5 ? secondary : '#ffffff',
          kind: 'streak',
        });
      }

      // 5. 绘制粒子
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.life++;
        if (p.life >= p.maxLife) {
          list.splice(i, 1);
          continue;
        }
        p.x += p.vx;
        p.y += p.vy;
        if (p.kind === 'petal') {
          p.vy += 0.055;
          p.vx *= 0.985;
          p.angle = (p.angle ?? 0) + (p.spin ?? 0.12);
        } else if (p.kind === 'streak') {
          p.vx += Math.sin(time + p.life * 0.25) * 0.08;
        }

        const t = p.life / p.maxLife;
        const alpha = p.alpha * (1 - t);
        const radius =
          p.kind === 'smoke' ? p.size * (0.75 + t * 1.1) : Math.max(0.8, p.size * (1 - t * 0.65));

        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        if (p.kind !== 'smoke') {
          ctx.globalCompositeOperation = 'lighter';
        }
        ctx.fillStyle = p.color;
        ctx.strokeStyle = p.color;

        if (p.kind === 'streak') {
          // 动漫火星拉丝拖尾线
          ctx.lineWidth = radius;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 3.2, p.y - p.vy * 3.2);
          ctx.stroke();
        } else if (p.kind === 'petal') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle ?? 0);
          ctx.beginPath();
          ctx.moveTo(0, -radius * 1.5);
          ctx.lineTo(radius * 0.85, 0);
          ctx.lineTo(0, radius * 1.5);
          ctx.lineTo(-radius * 0.85, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 6. 扩散冲击波光环
      for (let i = waves.length - 1; i >= 0; i--) {
        const wave = waves[i];
        wave.radius += (wave.maxRadius - wave.radius) * 0.18 + 2.4;
        wave.alpha *= 0.88;
        if (wave.alpha < 0.03 || wave.radius >= wave.maxRadius) {
          waves.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = wave.alpha;
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = wave.color;
        ctx.lineWidth = Math.max(1, wave.lineWidth * wave.alpha);
        ctx.beginPath();
        ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={380}
      height={360}
      className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto h-full w-full max-w-[380px] object-contain"
    />
  );
};
