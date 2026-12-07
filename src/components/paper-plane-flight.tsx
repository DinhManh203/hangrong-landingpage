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
const FLIGHT_DURATION_S = 5.0;
const HOLD_DURATION_S = 0.35;
const FADE_DURATION_S = 0.9;

// Horizontal paper plane sprite (Row 2, Col 4) from 1264x848 sprite sheet
const PLANE_SPRITE = {
  sheetWidth: 1264,
  sheetHeight: 848,
  minX: 948,
  minY: 548,
  width: 302,
  height: 124,
} as const;

// Enter from hidden left edge -> 2 spiral loops -> gradually curve downward diagonally
const SPIRAL_DIVE_PATH =
  "M -110 212 C 15 225 130 215 200 180 C 275 145 295 70 240 60 C 185 50 175 135 235 175 C 315 225 450 205 530 165 C 605 130 625 55 570 45 C 515 35 520 143 590 155 C 790 189 1040 315 1310 501";

interface DashSegment {
  el: SVGPathElement;
  start: number;
  lastAlpha: number;
}

export function PaperPlaneFlight() {
  const reducedMotion = useReducedMotion();
  const pathRef = useRef<SVGPathElement | null>(null);
  const trailGroupRef = useRef<SVGGElement | null>(null);
  const planeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const pathEl = pathRef.current;
    const groupEl = trailGroupRef.current;
    const planeEl = planeRef.current;
    if (!pathEl || !groupEl || !planeEl) return;

    const totalLen = pathEl.getTotalLength();
    if (!totalLen) return;

    // Pre-split path into independent arc-length dash segments so loop crossings
    // never reveal dashes before the plane's tail actually passes each segment.
    const svgNS = "http://www.w3.org/2000/svg";
    groupEl.replaceChildren();
    const dashes: DashSegment[] = [];

    for (let s = 0; s < totalLen; s += DASH_STEP) {
      const sEnd = Math.min(totalLen, s + DASH_LEN);
      if (sEnd - s < 2) break;
      const p0 = pathEl.getPointAtLength(s);
      const pMid = pathEl.getPointAtLength((s + sEnd) / 2);
      const p1 = pathEl.getPointAtLength(sEnd);

      const dashPath = document.createElementNS(svgNS, "path");
      dashPath.setAttribute(
        "d",
        `M${p0.x.toFixed(1)} ${p0.y.toFixed(1)} L${pMid.x.toFixed(1)} ${pMid.y.toFixed(1)} L${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`
      );
      dashPath.style.opacity = "0";
      groupEl.appendChild(dashPath);
      dashes.push({ el: dashPath, start: s, lastAlpha: 0 });
    }

    const setDashAlpha = (dash: DashSegment, alpha: number) => {
      const rounded = Math.round(alpha * 100) / 100;
      if (rounded !== dash.lastAlpha) {
        dash.lastAlpha = rounded;
        dash.el.style.opacity = String(rounded);
      }
    };

    const positionAt = (dist: number) => {
      const clamped = Math.max(0, Math.min(totalLen, dist));
      const pt = pathEl.getPointAtLength(clamped);
      const ahead = pathEl.getPointAtLength(Math.min(totalLen, clamped + 3));
      const behind = pathEl.getPointAtLength(Math.max(0, clamped - 3));
      const angle = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI;

      planeEl.style.left = `${(pt.x / VIEWBOX_WIDTH) * 100}%`;
      planeEl.style.top = `${(pt.y / VIEWBOX_HEIGHT) * 100}%`;
      planeEl.style.transform = `translate(-50%, -50%) rotate(${angle.toFixed(2)}deg)`;
    };

    if (reducedMotion) {
      const staticDist = totalLen * 0.68;
      positionAt(staticDist);
      for (const dash of dashes) {
        setDashAlpha(dash, dash.start <= staticDist - TAIL_GAP ? 1 : 0);
      }
      groupEl.style.opacity = "0.85";
      planeEl.style.opacity = "1";
      return () => groupEl.replaceChildren();
    }

    let rafId = 0;
    let startTime: number | null = null;

    const tick = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsedS = (now - startTime) / 1000;

      if (elapsedS <= FLIGHT_DURATION_S) {
        const t = elapsedS / FLIGHT_DURATION_S;
        // Glide evenly through the 2 loops, then accelerate smoothly on the downward arc
        const progress =
          t <= 0.72 ? t * 0.9 : 0.648 + ((t - 0.72) / 0.28) ** 1.35 * 0.352;
        const dist = Math.max(0, Math.min(1, progress)) * totalLen;
        const tailDist = Math.max(0, dist - TAIL_GAP);

        positionAt(dist);
        groupEl.style.opacity = "1";
        planeEl.style.opacity = "1";

        for (const dash of dashes) {
          const alpha = tailDist <= dash.start ? 0 : Math.min(1, (tailDist - dash.start) / 14);
          setDashAlpha(dash, alpha);
        }
      } else if (elapsedS <= FLIGHT_DURATION_S + HOLD_DURATION_S) {
        groupEl.style.opacity = "1";
        planeEl.style.opacity = "0";
        for (const dash of dashes) {
          setDashAlpha(dash, 1);
        }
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
      groupEl.replaceChildren();
    };
  }, [reducedMotion]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden pt-16 select-none sm:pt-20"
    >
      <div className="relative aspect-[2/1] w-full">
        <svg
          viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
          className="size-full overflow-visible"
          fill="none"
        >
          <path ref={pathRef} d={SPIRAL_DIVE_PATH} fill="none" stroke="none" />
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
          className="pointer-events-none absolute w-12 overflow-hidden will-change-transform drop-shadow-[0_4px_8px_rgba(0,0,0,0.22)] sm:w-16 lg:w-20"
        >
          <Image
            src="/stuff-images/paperplane/paper_plane.png"
            alt=""
            width={PLANE_SPRITE.sheetWidth}
            height={PLANE_SPRITE.sheetHeight}
            loading="eager"
            sizes="360px"
            className="pointer-events-none absolute max-w-none select-none"
            style={{
              width: `${(PLANE_SPRITE.sheetWidth / PLANE_SPRITE.width) * 100}%`,
              height: "auto",
              left: `${-(PLANE_SPRITE.minX / PLANE_SPRITE.width) * 100}%`,
              top: `${-(PLANE_SPRITE.minY / PLANE_SPRITE.height) * 100}%`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
