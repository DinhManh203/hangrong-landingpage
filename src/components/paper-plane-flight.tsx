"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import Image from "next/image";

const VIEWBOX_WIDTH = 1200;
const VIEWBOX_HEIGHT = 600;
const DASH_LEN = 10;
const GAP_LEN = 9;
const DASH_STEP = DASH_LEN + GAP_LEN;
const TAIL_GAP = 32;
const FLIGHT_DURATION_S = 4.4;
const HOLD_DURATION_S = 0.25;
const FADE_DURATION_S = 0.7;
const PATH_SAMPLES = 240;

// Horizontal paper plane sprite (Row 2, Col 4) from 1264x848 sprite sheet
const PLANE_SPRITE = {
  sheetWidth: 1264,
  sheetHeight: 848,
  minX: 948,
  minY: 548,
  width: 302,
  height: 124,
} as const;

// Cubic Bezier segments: hidden left edge -> 2 spiral loops -> gradual downward arc
const SPIRAL_SEGMENTS: readonly [number, number, number, number, number, number, number, number][] = [
  [-110, 212, 15, 225, 130, 215, 200, 180],
  [200, 180, 275, 145, 295, 70, 240, 60],
  [240, 60, 185, 50, 175, 135, 235, 175],
  [235, 175, 315, 225, 450, 205, 530, 165],
  [530, 165, 605, 130, 625, 55, 570, 45],
  [570, 45, 515, 35, 520, 143, 590, 155],
  [590, 155, 790, 189, 1040, 315, 1310, 501],
];

interface PrecomputedTrail {
  totalLen: number;
  sampleX: Float32Array;
  sampleY: Float32Array;
  sampleAngle: Float32Array;
  dashes: { d: string; start: number }[];
}

function buildPrecomputedTrail(): PrecomputedTrail {
  const stepsPerSeg = 140;
  const count = SPIRAL_SEGMENTS.length * stepsPerSeg;
  const rawX = new Float32Array(count + 1);
  const rawY = new Float32Array(count + 1);
  const rawAng = new Float32Array(count + 1);
  const rawDist = new Float32Array(count + 1);

  let idx = 0;
  for (let segIdx = 0; segIdx < SPIRAL_SEGMENTS.length; segIdx++) {
    const [x0, y0, x1, y1, x2, y2, x3, y3] = SPIRAL_SEGMENTS[segIdx];
    const startStep = segIdx === 0 ? 0 : 1;
    for (let s = startStep; s <= stepsPerSeg; s++) {
      const t = s / stepsPerSeg;
      const mt = 1 - t;
      const mt2 = mt * mt;
      const t2 = t * t;

      const x = mt2 * mt * x0 + 3 * mt2 * t * x1 + 3 * mt * t2 * x2 + t2 * t * x3;
      const y = mt2 * mt * y0 + 3 * mt2 * t * y1 + 3 * mt * t2 * y2 + t2 * t * y3;
      const dx = 3 * mt2 * (x1 - x0) + 6 * mt * t * (x2 - x1) + 3 * t2 * (x3 - x2);
      const dy = 3 * mt2 * (y1 - y0) + 6 * mt * t * (y2 - y1) + 3 * t2 * (y3 - y2);

      rawX[idx] = x;
      rawY[idx] = y;
      rawAng[idx] = (Math.atan2(dy, dx) * 180) / Math.PI;
      if (idx > 0) {
        rawDist[idx] = rawDist[idx - 1] + Math.hypot(x - rawX[idx - 1], y - rawY[idx - 1]);
      }
      idx++;
    }
  }

  const maxIdx = idx - 1;
  const totalLen = rawDist[maxIdx];

  const pointAtDist = (dist: number) => {
    const target = Math.max(0, Math.min(totalLen, dist));
    let lo = 0;
    let hi = maxIdx;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (rawDist[mid] <= target) lo = mid;
      else hi = mid;
    }
    const span = rawDist[hi] - rawDist[lo];
    const f = span > 0 ? (target - rawDist[lo]) / span : 0;
    let da = rawAng[hi] - rawAng[lo];
    if (da > 180) da -= 360;
    if (da < -180) da += 360;
    return {
      x: rawX[lo] + (rawX[hi] - rawX[lo]) * f,
      y: rawY[lo] + (rawY[hi] - rawY[lo]) * f,
      angle: rawAng[lo] + da * f,
    };
  };

  const sampleX = new Float32Array(PATH_SAMPLES + 1);
  const sampleY = new Float32Array(PATH_SAMPLES + 1);
  const sampleAngle = new Float32Array(PATH_SAMPLES + 1);
  for (let i = 0; i <= PATH_SAMPLES; i++) {
    const p = pointAtDist((i / PATH_SAMPLES) * totalLen);
    sampleX[i] = p.x / VIEWBOX_WIDTH;
    sampleY[i] = p.y / VIEWBOX_HEIGHT;
    sampleAngle[i] = p.angle;
  }

  const dashes: { d: string; start: number }[] = [];
  for (let s = 0; s < totalLen; s += DASH_STEP) {
    const sEnd = Math.min(totalLen, s + DASH_LEN);
    if (sEnd - s < 2) break;
    const p0 = pointAtDist(s);
    const pMid = pointAtDist((s + sEnd) / 2);
    const p1 = pointAtDist(sEnd);
    dashes.push({
      start: s,
      d: `M${p0.x.toFixed(1)} ${p0.y.toFixed(1)} L${pMid.x.toFixed(1)} ${pMid.y.toFixed(1)} L${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`,
    });
  }

  return { totalLen, sampleX, sampleY, sampleAngle, dashes };
}

const TRAIL = buildPrecomputedTrail();

interface DashSegment {
  el: SVGPathElement;
  start: number;
  lastAlpha: number;
}

export function PaperPlaneFlight() {
  const reducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const trailGroupRef = useRef<SVGGElement | null>(null);
  const planeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const stageEl = stageRef.current;
    const groupEl = trailGroupRef.current;
    const planeEl = planeRef.current;
    if (!stageEl || !groupEl || !planeEl) return;

    const svgNS = "http://www.w3.org/2000/svg";
    groupEl.replaceChildren();
    const dashes: DashSegment[] = TRAIL.dashes.map((item) => {
      const el = document.createElementNS(svgNS, "path");
      el.setAttribute("d", item.d);
      el.style.opacity = "0";
      groupEl.appendChild(el);
      return { el, start: item.start, lastAlpha: 0 };
    });

    const setDashAlpha = (dash: DashSegment, alpha: number) => {
      const rounded = Math.round(alpha * 100) / 100;
      if (rounded !== dash.lastAlpha) {
        dash.lastAlpha = rounded;
        dash.el.style.opacity = String(rounded);
      }
    };

    let stageW = 0;
    let stageH = 0;

    const positionAt = (progress01: number) => {
      if (stageW <= 0 || stageH <= 0) return;
      const fIdx = Math.max(0, Math.min(1, progress01)) * PATH_SAMPLES;
      const i0 = Math.floor(fIdx);
      const i1 = Math.min(PATH_SAMPLES, i0 + 1);
      const frac = fIdx - i0;

      const nx = TRAIL.sampleX[i0] + (TRAIL.sampleX[i1] - TRAIL.sampleX[i0]) * frac;
      const ny = TRAIL.sampleY[i0] + (TRAIL.sampleY[i1] - TRAIL.sampleY[i0]) * frac;
      let deltaAngle = TRAIL.sampleAngle[i1] - TRAIL.sampleAngle[i0];
      if (deltaAngle > 180) deltaAngle -= 360;
      if (deltaAngle < -180) deltaAngle += 360;
      const angle = TRAIL.sampleAngle[i0] + deltaAngle * frac;

      planeEl.style.transform = `translate3d(${(nx * stageW).toFixed(1)}px, ${(ny * stageH).toFixed(1)}px, 0) translate(-50%, -50%) rotate(${angle.toFixed(2)}deg)`;
    };

    let currentProgress = reducedMotion ? 0.68 : 0;

    // Defer initial dimension read to ResizeObserver callback to avoid mount-time forced reflow
    const ro = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect;
      if (!box) return;
      stageW = box.width;
      stageH = box.height;
      positionAt(currentProgress);
    });
    ro.observe(stageEl);

    if (reducedMotion) {
      const cutoff = TRAIL.totalLen * currentProgress - TAIL_GAP;
      for (const dash of dashes) {
        setDashAlpha(dash, dash.start <= cutoff ? 1 : 0);
      }
      groupEl.style.opacity = "0.85";
      planeEl.style.opacity = "1";
      return () => {
        ro.disconnect();
        groupEl.replaceChildren();
      };
    }

    let rafId = 0;
    let startTime: number | null = null;
    let settledDashIdx = 0;

    const tick = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsedS = (now - startTime) / 1000;

      if (elapsedS <= FLIGHT_DURATION_S) {
        const t = elapsedS / FLIGHT_DURATION_S;
        // Glide evenly through the 2 loops, then accelerate smoothly on the downward arc
        const progress =
          t <= 0.72 ? t * 0.9 : 0.648 + ((t - 0.72) / 0.28) ** 1.35 * 0.352;
        currentProgress = Math.max(0, Math.min(1, progress));
        const tailDist = Math.max(0, currentProgress * TRAIL.totalLen - TAIL_GAP);

        positionAt(currentProgress);
        groupEl.style.opacity = "1";
        planeEl.style.opacity = "1";

        for (let i = settledDashIdx; i < dashes.length; i++) {
          const dash = dashes[i];
          if (dash.start >= tailDist) break;
          const alpha = Math.min(1, (tailDist - dash.start) / 14);
          setDashAlpha(dash, alpha);
          if (dash.lastAlpha === 1 && i === settledDashIdx) {
            settledDashIdx++;
          }
        }
      } else if (elapsedS <= FLIGHT_DURATION_S + HOLD_DURATION_S) {
        groupEl.style.opacity = "1";
        planeEl.style.opacity = "0";
        for (let i = settledDashIdx; i < dashes.length; i++) {
          setDashAlpha(dashes[i], 1);
        }
        settledDashIdx = dashes.length;
      } else if (elapsedS <= FLIGHT_DURATION_S + HOLD_DURATION_S + FADE_DURATION_S) {
        const fadeT = (elapsedS - FLIGHT_DURATION_S - HOLD_DURATION_S) / FADE_DURATION_S;
        groupEl.style.opacity = String(Math.max(0, 1 - fadeT));
        planeEl.style.opacity = "0";
      } else {
        groupEl.style.opacity = "0";
        planeEl.style.opacity = "0";
        for (const dash of dashes) {
          setDashAlpha(dash, 0);
        }
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      groupEl.replaceChildren();
    };
  }, [reducedMotion]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden pt-16 select-none sm:pt-20"
    >
      <div ref={stageRef} className="relative aspect-[2/1] w-full">
        <svg
          viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
          className="size-full overflow-visible"
          fill="none"
        >
          <g
            ref={trailGroupRef}
            stroke="rgba(255, 255, 255, 0.85)"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
            style={{ opacity: 0 }}
          />
        </svg>

        <div
          ref={planeRef}
          style={{
            opacity: 0,
            aspectRatio: `${PLANE_SPRITE.width} / ${PLANE_SPRITE.height}`,
          }}
          className="pointer-events-none absolute top-0 left-0 w-12 overflow-hidden will-change-transform sm:w-16 lg:w-20"
        >
          <Image
            src="/stuff-images/paperplane/paper_plane.png"
            alt=""
            width={PLANE_SPRITE.sheetWidth}
            height={PLANE_SPRITE.sheetHeight}
            sizes="360px"
            decoding="async"
            className="pointer-events-none absolute max-w-none select-none"
            style={{
              width: `${(PLANE_SPRITE.sheetWidth / PLANE_SPRITE.width) * 100}%`,
              height: `${(PLANE_SPRITE.sheetHeight / PLANE_SPRITE.height) * 100}%`,
              left: `${-(PLANE_SPRITE.minX / PLANE_SPRITE.width) * 100}%`,
              top: `${-(PLANE_SPRITE.minY / PLANE_SPRITE.height) * 100}%`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
