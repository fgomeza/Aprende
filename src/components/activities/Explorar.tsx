'use client';

import { useEffect, useRef, useState } from 'react';
import type { Change, MatterTopic, StateId } from '@/content/types';
import { calm } from '@/lib/speech';
import { Line } from '../ui/Line';

const MIN = -20;
const MAX = 120;
const STEP = 20;
const N = 36;
const ORDER: StateId[] = ['solido', 'liquido', 'gas'];
const COLOR: Record<StateId, string> = { solido: '#2b6cb0', liquido: '#2f9bd8', gas: '#8a7bd1' };

type P = { x: number; y: number; vx: number; vy: number };

/** Water: solid below 0 °C, liquid from 0, gas from 100. No sublimation here. */
export function stateOf(t: number): StateId {
  return t < 0 ? 'solido' : t < 100 ? 'liquido' : 'gas';
}

function home(i: number, s: StateId): [number, number] {
  if (s === 'solido') return [150 + (i % 9) * 23, 190 + Math.floor(i / 9) * 23];
  if (s === 'liquido') return [26 + (i % 18) * 25, 225 + Math.floor(i / 18) * 28];
  return [30 + (i % 9) * 52, 35 + Math.floor(i / 9) * 70];
}

// La materia only: water particles that respond to temperature, from -20 to 120 °C.
export function Explorar({ topic }: { topic: MatterTopic }) {
  const [temp, setTemp] = useState(MIN);
  // The change that led to the current state, named when the state changes.
  const [change, setChange] = useState<Change | null>(null);
  const state = stateOf(temp);
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef({ state, ps: [] as P[] });

  function set(t: number) {
    const next = Math.max(MIN, Math.min(MAX, t));
    const old = stateOf(temp);
    const now = stateOf(next);
    if (old !== now) {
      // A fast slider drag can skip liquid: name the step that led to the current state.
      const a = ORDER.indexOf(old);
      const b = ORDER.indexOf(now);
      const from = ORDER[b > a ? b - 1 : b + 1];
      setChange(topic.changes.find((x) => x.from === from && x.to === now) ?? null);
    }
    setTemp(next);
  }

  // Particles and the animation loop. Reduced motion: particles sit still and redraw on change.
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    const L = live.current;
    if (!L.ps.length) {
      for (let i = 0; i < N; i++) L.ps.push({ x: 0, y: 0, vx: Math.random() - 0.5, vy: Math.random() - 0.5 });
      L.ps.forEach((p, i) => ([p.x, p.y] = home(i, L.state)));
    }
    const draw = () => {
      ctx.clearRect(0, 0, 480, 280);
      ctx.fillStyle = COLOR[L.state];
      for (const p of L.ps) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 10, 0, 7);
        ctx.fill();
      }
    };
    if (calm()) {
      draw();
      return;
    }
    let raf = 0;
    const tick = (now: number) => {
      L.ps.forEach((p, i) => {
        const h = home(i, L.state);
        if (L.state === 'solido') {
          p.x += (h[0] + Math.sin(now / 60 + i * 2) * 2 - p.x) * 0.15;
          p.y += (h[1] + Math.cos(now / 70 + i * 3) * 2 - p.y) * 0.15;
        } else if (L.state === 'liquido') {
          // Slide past each other: each particle drifts along the bottom of the container.
          const tx = 240 + Math.sin(now / 2200 + i * 1.7) * 220;
          p.x += (tx - p.x) * 0.05;
          p.y += (h[1] + Math.sin(now / 400 + i) * 8 - p.y) * 0.08;
        } else {
          const sp = Math.hypot(p.vx, p.vy) || 1;
          p.x += (p.vx / sp) * 3.5;
          p.y += (p.vy / sp) * 3.5;
          if (p.x < 10 || p.x > 470) {
            p.vx = Math.abs(p.vx) * (p.x < 10 ? 1 : -1);
            p.x = p.x < 10 ? 10 : 470;
          }
          if (p.y < 10 || p.y > 270) {
            p.vy = Math.abs(p.vy) * (p.y < 10 ? 1 : -1);
            p.y = p.y < 10 ? 10 : 270;
          }
        }
      });
      draw();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Tell the loop about the new state; with reduced motion, jump the particles and redraw.
  useEffect(() => {
    const L = live.current;
    L.state = state;
    if (calm()) {
      L.ps.forEach((p, i) => ([p.x, p.y] = home(i, state)));
      const ctx = canvas.current?.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, 480, 280);
        ctx.fillStyle = COLOR[state];
        for (const p of L.ps) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 10, 0, 7);
          ctx.fill();
        }
      }
    }
  }, [state]);

  const s = topic.states[state];
  return (
    <>
      <Line as="h1" text="Calienta y enfría el agua" focus />
      <canvas ref={canvas} width={480} height={280} aria-hidden="true" />
      <div className="card info" aria-live="polite">
        <strong>
          {s.emoji} {s.name}
        </strong>
        <Line text={s.rule} />
        {change && <Line text={`¡${change.name}! ${topic.heat[change.heat][1]}.`} className={change.heat} />}
        {state === 'gas' && <Line text={topic.steamNote} className="small" />}
      </div>
      <p className="thermo">{temp} °C</p>
      <input
        type="range"
        min={MIN}
        max={MAX}
        step={STEP}
        value={temp}
        aria-label="Temperatura"
        aria-valuetext={`${temp} grados`}
        onChange={(e) => set(Number(e.target.value))}
      />
      <div className="row">
        <button type="button" className="big cold" disabled={temp === MIN} onClick={() => set(temp - STEP)}>
          ❄️ Enfriar
        </button>
        <button type="button" className="big warm" disabled={temp === MAX} onClick={() => set(temp + STEP)}>
          🔥 Calentar
        </button>
      </div>
    </>
  );
}
