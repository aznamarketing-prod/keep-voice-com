import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Gamepad2,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  X,
} from 'lucide-react';

interface WaitingMiniGameProps {
  onClose?: () => void;
  isProcessing: boolean;
}

interface LaneItem {
  id: number;
  x: number;
  lane: 0 | 1 | 2;
  kind: 'voice' | 'music';
  phase: number;
  hit?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

interface FloatingLabel {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

const BEST_SCORE_KEY = 'vocalpure_wave_catcher_best';
const LOGICAL_W = 560;
const LOGICAL_H = 186;
const LANE_Y: [number, number, number] = [38, 93, 148];
const PLAYER_X = 62;
const MAX_LIVES = 3;

export const WaitingMiniGame: React.FC<WaitingMiniGameProps> = ({
  onClose,
  isProcessing,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isNewBest, setIsNewBest] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(BEST_SCORE_KEY);
      return saved ? Math.max(0, Number(saved) || 0) : 0;
    } catch {
      return 0;
    }
  });

  const stateRef = useRef<{
    playerLane: 0 | 1 | 2;
    playerY: number;
    trailY: number[];
    items: LaneItem[];
    particles: Particle[];
    popups: FloatingLabel[];
    nextId: number;
    spawnTimerMs: number;
    score: number;
    combo: number;
    lives: number;
    best: number;
    invulnMs: number;
    shakeMs: number;
    flashColor: string | null;
    flashTimerMs: number;
    paused: boolean;
    gameOver: boolean;
  }>({
    playerLane: 1,
    playerY: LANE_Y[1]!,
    trailY: [LANE_Y[1]!, LANE_Y[1]!, LANE_Y[1]!],
    items: [],
    particles: [],
    popups: [],
    nextId: 1,
    spawnTimerMs: 280,
    score: 0,
    combo: 0,
    lives: MAX_LIVES,
    best: bestScore,
    invulnMs: 0,
    shakeMs: 0,
    flashColor: null,
    flashTimerMs: 0,
    paused: false,
    gameOver: false,
  });

  const touchStartYRef = useRef<number | null>(null);

  useEffect(() => {
    stateRef.current.paused = isPaused;
  }, [isPaused]);

  const moveLane = useCallback((delta: -1 | 1) => {
    if (stateRef.current.gameOver) return;
    const next = Math.max(0, Math.min(2, stateRef.current.playerLane + delta)) as 0 | 1 | 2;
    stateRef.current.playerLane = next;
  }, []);

  const setLaneDirect = useCallback((lane: 0 | 1 | 2) => {
    if (stateRef.current.gameOver) return;
    stateRef.current.playerLane = lane;
  }, []);

  const resetGame = useCallback(() => {
    const st = stateRef.current;
    st.playerLane = 1;
    st.playerY = LANE_Y[1]!;
    st.trailY = [LANE_Y[1]!, LANE_Y[1]!, LANE_Y[1]!];
    st.items = [];
    st.particles = [];
    st.popups = [];
    st.score = 0;
    st.combo = 0;
    st.lives = MAX_LIVES;
    st.invulnMs = 0;
    st.shakeMs = 0;
    st.spawnTimerMs = 260;
    st.flashColor = null;
    st.flashTimerMs = 0;
    st.gameOver = false;
    st.paused = false;
    setScore(0);
    setCombo(0);
    setLives(MAX_LIVES);
    setIsGameOver(false);
    setIsNewBest(false);
    setIsPaused(false);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        moveLane(-1);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        moveLane(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [moveLane]);

  // Ensure crisp Retina/phone DPI scaling once on mount without resizing per frame
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(LOGICAL_W * dpr);
    canvas.height = Math.round(LOGICAL_H * dpr);
  }, []);

  // Lightweight ~30fps canvas loop so video worker keeps full CPU priority
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let accum = 0;

    const spawnBurst = (x: number, y: number, color: string) => {
      const st = stateRef.current;
      for (let i = 0; i < 6; i++) {
        if (st.particles.length >= 24) st.particles.shift();
        const angle = (Math.PI * 2 * i) / 6 + Math.random() * 0.4;
        const speed = 35 + Math.random() * 55;
        st.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 260,
          maxLife: 260,
          color,
        });
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(80, now - lastTime);
      lastTime = now;
      accum += dt;

      if (accum >= 33) {
        const stepMs = accum;
        accum = 0;

        const st = stateRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');

        if (!st.paused && !st.gameOver) {
          // Smooth easing for player orb & echo trail
          const targetY = LANE_Y[st.playerLane]!;
          st.playerY += (targetY - st.playerY) * 0.38;
          st.trailY[2]! = st.trailY[1]!;
          st.trailY[1]! = st.trailY[0]!;
          st.trailY[0]! = st.playerY;

          const speedPxPerSec = 165 + Math.min(130, st.score * 0.42);
          st.spawnTimerMs -= stepMs;
          if (st.spawnTimerMs <= 0) {
            const lane = Math.floor(Math.random() * 3) as 0 | 1 | 2;
            const kind: 'voice' | 'music' = Math.random() < 0.56 ? 'voice' : 'music';
            st.items.push({
              id: st.nextId++,
              x: LOGICAL_W + 24,
              lane,
              kind,
              phase: Math.random() * Math.PI * 2,
            });
            st.spawnTimerMs = 520 + Math.random() * 420;
          }

          if (st.invulnMs > 0) st.invulnMs = Math.max(0, st.invulnMs - stepMs);
          if (st.shakeMs > 0) st.shakeMs = Math.max(0, st.shakeMs - stepMs);
          if (st.flashTimerMs > 0) {
            st.flashTimerMs = Math.max(0, st.flashTimerMs - stepMs);
            if (st.flashTimerMs === 0) st.flashColor = null;
          }

          let uiDirty = false;
          for (const item of st.items) {
            item.x -= (speedPxPerSec * stepMs) / 1000;
            const iy = LANE_Y[item.lane]!;

            if (
              !item.hit &&
              Math.abs(item.x - PLAYER_X) < 20 &&
              Math.abs(iy - st.playerY) < 22
            ) {
              if (item.kind === 'voice') {
                item.hit = true;
                uiDirty = true;
                st.combo += 1;
                const pts = 10 + Math.min(20, (st.combo - 1) * 2);
                st.score += pts;
                st.flashColor = '#38BDF8';
                st.flashTimerMs = 180;
                spawnBurst(PLAYER_X + 6, st.playerY, '#38BDF8');
                st.popups.push({
                  x: PLAYER_X + 14,
                  y: st.playerY - 12,
                  text: `+${pts}`,
                  color: '#7DD3FC',
                  life: 450,
                });
                if (st.score > st.best) {
                  st.best = st.score;
                  setBestScore(st.best);
                  setIsNewBest(true);
                  try {
                    localStorage.setItem(BEST_SCORE_KEY, String(st.best));
                  } catch {
                    // Ignore storage quota / privacy mode errors
                  }
                }
              } else if (st.invulnMs <= 0) {
                item.hit = true;
                uiDirty = true;
                st.combo = 0;
                st.lives = Math.max(0, st.lives - 1);
                st.invulnMs = 900;
                st.shakeMs = 240;
                st.flashColor = '#FB7185';
                st.flashTimerMs = 260;
                spawnBurst(PLAYER_X + 4, st.playerY, '#FB7185');
                st.popups.push({
                  x: PLAYER_X + 12,
                  y: st.playerY - 12,
                  text: '-1 ♥',
                  color: '#FDA4AF',
                  life: 550,
                });
                if (st.lives <= 0) {
                  st.gameOver = true;
                  setIsGameOver(true);
                }
              }
            }
          }

          st.items = st.items.filter((it) => !it.hit && it.x > -36);

          // Update particles & popups
          for (const p of st.particles) {
            p.x += (p.vx * stepMs) / 1000;
            p.y += (p.vy * stepMs) / 1000;
            p.life -= stepMs;
          }
          st.particles = st.particles.filter((p) => p.life > 0);

          for (const pop of st.popups) {
            pop.y -= (24 * stepMs) / 1000;
            pop.life -= stepMs;
          }
          st.popups = st.popups.filter((pop) => pop.life > 0);

          if (uiDirty) {
            setScore(st.score);
            setCombo(st.combo);
            setLives(st.lives);
          }
        }

        if (ctx && canvas) {
          const dpr = canvas.width / LOGICAL_W;
          ctx.save();
          ctx.scale(dpr, dpr);

          // Gentle screen shake on heart loss
          if (st.shakeMs > 0) {
            const amp = (st.shakeMs / 240) * 4;
            ctx.translate((Math.random() - 0.5) * amp * 2, (Math.random() - 0.5) * amp * 2);
          }

          // Rich twilight studio gradient background
          const bgGrad = ctx.createLinearGradient(0, 0, LOGICAL_W, LOGICAL_H);
          bgGrad.addColorStop(0, '#090D14');
          bgGrad.addColorStop(0.5, '#0F1826');
          bgGrad.addColorStop(1, '#090C12');
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

          // Subtle scrolling acoustic horizon wave
          const t = now * 0.003;
          ctx.beginPath();
          ctx.moveTo(0, LOGICAL_H / 2);
          for (let wx = 0; wx <= LOGICAL_W; wx += 14) {
            const wy =
              LOGICAL_H / 2 +
              Math.sin(wx * 0.025 - t * 1.4) * 14 +
              Math.cos(wx * 0.05 + t * 0.8) * 6;
            ctx.lineTo(wx, wy);
          }
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
          ctx.lineWidth = 2;
          ctx.stroke();

          // Soft lane rails with active lane highlight
          for (let l = 0; l < 3; l++) {
            const y = LANE_Y[l]!;
            const isActive = st.playerLane === l && !st.gameOver;
            if (isActive) {
              ctx.fillStyle = 'rgba(56, 189, 248, 0.06)';
              ctx.fillRect(14, y - 18, LOGICAL_W - 28, 36);
            }
            ctx.strokeStyle = isActive
              ? 'rgba(56, 189, 248, 0.34)'
              : 'rgba(255, 255, 255, 0.07)';
            ctx.lineWidth = isActive ? 1.5 : 1;
            ctx.beginPath();
            ctx.moveTo(16, y);
            ctx.lineTo(LOGICAL_W - 16, y);
            ctx.stroke();
          }

          // Background equalizer bars (clean & lightweight)
          ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
          for (let bx = 26; bx < LOGICAL_W - 20; bx += 22) {
            const bh = 8 + Math.abs(Math.sin(t + bx * 0.04)) * 22;
            ctx.fillRect(bx, LOGICAL_H / 2 - bh / 2, 3, bh);
          }

          // Collectibles & Music String Hazards
          for (const item of st.items) {
            const bob = Math.sin(t * 1.8 + item.phase) * 2.5;
            const iy = LANE_Y[item.lane]! + bob;

            if (item.kind === 'voice') {
              // Glowing sky-blue Voice Orb with mini waveform bars
              const glow = ctx.createRadialGradient(item.x, iy, 2, item.x, iy, 17);
              glow.addColorStop(0, 'rgba(125, 211, 252, 0.95)');
              glow.addColorStop(0.5, 'rgba(56, 189, 248, 0.45)');
              glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
              ctx.fillStyle = glow;
              ctx.beginPath();
              ctx.arc(item.x, iy, 17, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = '#0EA5E9';
              ctx.beginPath();
              ctx.arc(item.x, iy, 10, 0, Math.PI * 2);
              ctx.fill();

              ctx.strokeStyle = '#E0F2FE';
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.arc(item.x, iy, 10, 0, Math.PI * 2);
              ctx.stroke();

              // Crisp voice wave bars inside orb
              ctx.fillStyle = '#FFFFFF';
              ctx.fillRect(item.x - 4.5, iy - 3, 2, 6);
              ctx.fillRect(item.x - 1, iy - 5.5, 2, 11);
              ctx.fillRect(item.x + 2.5, iy - 3, 2, 6);
            } else {
              // Music String / Beamed Note Hazard (vibrating staff string + beamed note)
              // Trailing vibrating wave string
              ctx.strokeStyle = 'rgba(251, 113, 133, 0.45)';
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.moveTo(item.x + 10, iy);
              ctx.quadraticCurveTo(item.x + 19, iy - 5, item.x + 28, iy);
              ctx.stroke();

              // Soft danger aura
              const hGlow = ctx.createRadialGradient(item.x, iy, 2, item.x, iy, 19);
              hGlow.addColorStop(0, 'rgba(244, 63, 94, 0.36)');
              hGlow.addColorStop(0.7, 'rgba(245, 158, 11, 0.16)');
              hGlow.addColorStop(1, 'rgba(244, 63, 94, 0)');
              ctx.fillStyle = hGlow;
              ctx.beginPath();
              ctx.arc(item.x, iy, 19, 0, Math.PI * 2);
              ctx.fill();

              // Beamed eighth note (♫)
              ctx.fillStyle = '#FB7185';
              ctx.strokeStyle = '#FBBF24';
              ctx.lineWidth = 2;

              // Left & right noteheads
              ctx.beginPath();
              ctx.ellipse(item.x - 5, iy + 5, 4.5, 3.3, -0.35, 0, Math.PI * 2);
              ctx.fill();
              ctx.beginPath();
              ctx.ellipse(item.x + 5, iy + 3, 4.5, 3.3, -0.35, 0, Math.PI * 2);
              ctx.fill();

              // Stems & angled top beam
              ctx.beginPath();
              ctx.moveTo(item.x - 1.5, iy + 4);
              ctx.lineTo(item.x - 1.5, iy - 9);
              ctx.lineTo(item.x + 8.5, iy - 11);
              ctx.lineTo(item.x + 8.5, iy + 2);
              ctx.stroke();
            }
          }

          // Player echo motion trail
          for (let ti = 0; ti < st.trailY.length; ti++) {
            const alpha = 0.22 - ti * 0.06;
            ctx.fillStyle = `rgba(56, 189, 248, ${alpha})`;
            ctx.beginPath();
            ctx.arc(PLAYER_X - (ti + 1) * 10, st.trailY[ti]!, 8 - ti * 1.5, 0, Math.PI * 2);
            ctx.fill();
          }

          // Player Shield Orb (blinks gently while invulnerable after taking a hit)
          const invulnVisible = st.invulnMs <= 0 || Math.floor(st.invulnMs / 90) % 2 === 0;
          if (invulnVisible && !st.gameOver) {
            const pGlow = ctx.createRadialGradient(
              PLAYER_X,
              st.playerY,
              3,
              PLAYER_X,
              st.playerY,
              22
            );
            pGlow.addColorStop(0, 'rgba(224, 242, 254, 0.95)');
            pGlow.addColorStop(0.45, 'rgba(56, 189, 248, 0.55)');
            pGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
            ctx.fillStyle = pGlow;
            ctx.beginPath();
            ctx.arc(PLAYER_X, st.playerY, 22, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#F8FAFC';
            ctx.beginPath();
            ctx.arc(PLAYER_X, st.playerY, 11, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#38BDF8';
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.arc(PLAYER_X, st.playerY, 13.5, 0, Math.PI * 2);
            ctx.stroke();

            // Inner mic/wave icon bars
            ctx.fillStyle = '#0284C7';
            ctx.fillRect(PLAYER_X - 4, st.playerY - 3, 2, 6);
            ctx.fillRect(PLAYER_X - 1, st.playerY - 5, 2, 10);
            ctx.fillRect(PLAYER_X + 2, st.playerY - 3, 2, 6);
          }

          // Burst particles
          for (const p of st.particles) {
            const alpha = Math.max(0, p.life / p.maxLife);
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;

          // Floating score/heart labels
          ctx.font = '600 12px Inter, system-ui, sans-serif';
          for (const pop of st.popups) {
            ctx.globalAlpha = Math.max(0, pop.life / 550);
            ctx.fillStyle = pop.color;
            ctx.fillText(pop.text, pop.x, pop.y);
          }
          ctx.globalAlpha = 1;

          // Brief hit vignette flash
          if (st.flashTimerMs > 0 && st.flashColor) {
            ctx.strokeStyle = st.flashColor;
            ctx.globalAlpha = (st.flashTimerMs / 260) * 0.55;
            ctx.lineWidth = 5;
            ctx.strokeRect(2.5, 2.5, LOGICAL_W - 5, LOGICAL_H - 5);
            ctx.globalAlpha = 1;
          }

          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const mapPointerToLane = (clientY: number, rect: DOMRect): 0 | 1 | 2 => {
    const relY = ((clientY - rect.top) / Math.max(1, rect.height)) * LOGICAL_H;
    return relY < 66 ? 0 : relY > 120 ? 2 : 1;
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    touchStartYRef.current = e.clientY;
    const lane = mapPointerToLane(e.clientY, e.currentTarget.getBoundingClientRect());
    setLaneDirect(lane);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (touchStartYRef.current === null) return;
    const dy = e.clientY - touchStartYRef.current;
    if (Math.abs(dy) >= 22) {
      moveLane(dy < 0 ? -1 : 1);
      touchStartYRef.current = e.clientY;
    }
  };

  const handleCanvasPointerUp = () => {
    touchStartYRef.current = null;
  };

  return (
    <div
      className="rounded-lg border border-sky-500/25 bg-[#0E1116] p-4 space-y-3"
      aria-label="Wave Catcher waiting mini-game"
    >
      {/* Top HUD: Title, 3 Hearts, Score, High Score, Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Gamepad2 className="h-4 w-4 text-sky-400 shrink-0" aria-hidden="true" />
          <span className="text-xs font-semibold text-slate-100">
            Wave Catcher {isProcessing ? '· While video cleans' : ''}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono-tabular">
          {/* 3-Heart Lives Indicator */}
          <div
            className="inline-flex items-center gap-1"
            aria-label={`${lives} of ${MAX_LIVES} hearts remaining`}
          >
            {[0, 1, 2].map((idx) => {
              const active = idx < lives;
              return (
                <Heart
                  key={idx}
                  className={`h-3.5 w-3.5 transition-colors ${
                    active ? 'fill-rose-500 text-rose-400' : 'text-slate-600'
                  }`}
                  aria-hidden="true"
                />
              );
            })}
          </div>

          <span className="text-sky-300">Score: {score}</span>
          {combo >= 2 && !isGameOver && <span className="text-emerald-300">{combo}x</span>}
          <span className="inline-flex items-center gap-1 text-slate-300">
            <Trophy className="h-3 w-3 text-amber-400" aria-hidden="true" />
            {bestScore}
          </span>

          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            disabled={isGameOver}
            aria-label={isPaused ? 'Resume mini-game' : 'Pause mini-game'}
            className="rounded-md border border-white/10 bg-[#13161B] p-1.5 text-slate-300 hover:text-white disabled:opacity-40"
          >
            {isPaused ? (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={resetGame}
            aria-label="Restart mini-game"
            className="rounded-md border border-white/10 bg-[#13161B] p-1.5 text-slate-300 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Hide mini-game"
              className="rounded-md border border-white/10 bg-[#13161B] p-1.5 text-slate-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Playfield + Clean Game Over Overlay */}
      <div className="relative overflow-hidden rounded-md border border-white/[0.08]">
        <canvas
          ref={canvasRef}
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handleCanvasPointerMove}
          onPointerUp={handleCanvasPointerUp}
          onPointerCancel={handleCanvasPointerUp}
          className="block w-full aspect-[560/186] cursor-pointer touch-none select-none"
        />

        {isGameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-[#090D14]/88 backdrop-blur-xs p-4 text-center">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-slate-100">
                {isNewBest ? 'New High Score!' : 'Out of Hearts'}
              </p>
              <p className="text-xs text-slate-300 font-mono-tabular">
                Score: {score} · High Score: {bestScore}
              </p>
            </div>
            <button
              type="button"
              onClick={resetGame}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400 min-h-[40px]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Play Again
            </button>
          </div>
        )}
      </div>

      {/* Touch-friendly Mobile Controls & Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <span>Catch blue Voice orbs (+10) · Dodge music strings (-1 heart)</span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => moveLane(-1)}
            disabled={isGameOver}
            aria-label="Move wave orb up"
            className="inline-flex items-center gap-1 rounded-md border border-white/12 bg-[#13161B] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 disabled:opacity-40 min-h-[36px]"
          >
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            Up
          </button>
          <button
            type="button"
            onClick={() => moveLane(1)}
            disabled={isGameOver}
            aria-label="Move wave orb down"
            className="inline-flex items-center gap-1 rounded-md border border-white/12 bg-[#13161B] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10 disabled:opacity-40 min-h-[36px]"
          >
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            Down
          </button>
        </div>
      </div>
    </div>
  );
};
