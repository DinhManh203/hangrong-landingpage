"use client";

import { useRef } from "react";
import {
  MotionConfig,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import Image from "next/image";
import { cn } from "@/lib/utils";

const SHEET_WIDTH = 1536;
const SHEET_HEIGHT = 1024;

interface BushPlacement {
  id: string;
  src: string;
  minX: number;
  minY: number;
  width: number;
  height: number;
  side: "left" | "right";
  delay: number;
  phase: number;
  freqScale: number;
  wrapperClass: string;
  boxClass: string;
}

const BUSHES: readonly BushPlacement[] = [
  {
    id: "left-back",
    src: "/stuff-images/bushes/bushes-4.png",
    minX: 559,
    minY: 369,
    width: 458,
    height: 346,
    side: "left",
    delay: 0.08,
    phase: 0.4,
    freqScale: 0.94,
    wrapperClass: "-bottom-3 -left-5 sm:-bottom-5 sm:-left-8 md:-bottom-6 md:-left-10",
    boxClass: "w-36 sm:w-52 md:w-64 lg:w-72 xl:w-80 brightness-90",
  },
  {
    id: "left-front",
    src: "/stuff-images/bushes/bushes-2.png",
    minX: 58,
    minY: 742,
    width: 681,
    height: 257,
    side: "left",
    delay: 0.2,
    phase: 1.9,
    freqScale: 1.03,
    wrapperClass:
      "-bottom-3 left-10 sm:-bottom-5 sm:left-20 md:-bottom-6 md:left-24 lg:left-28 xl:left-32",
    boxClass: "w-48 sm:w-72 md:w-84 lg:w-[390px] xl:w-[440px]",
  },
  {
    id: "right-back",
    src: "/stuff-images/bushes/bushes-3.png",
    minX: 795,
    minY: 17,
    width: 666,
    height: 329,
    side: "right",
    delay: 0.12,
    phase: 3.3,
    freqScale: 0.97,
    wrapperClass: "-bottom-3 -right-5 sm:-bottom-4 sm:-right-8 md:-bottom-6 md:-right-10",
    boxClass: "w-44 sm:w-64 md:w-80 lg:w-96 xl:w-[420px] brightness-90",
  },
  {
    id: "right-front",
    src: "/stuff-images/bushes/bushes-1.png",
    minX: 805,
    minY: 750,
    width: 683,
    height: 252,
    side: "right",
    delay: 0.24,
    phase: 4.8,
    freqScale: 1.06,
    wrapperClass:
      "-bottom-3 right-10 sm:-bottom-4 sm:right-24 md:-bottom-5 md:right-28 lg:right-32 xl:right-36",
    boxClass: "w-48 sm:w-72 md:w-84 lg:w-[390px] xl:w-[440px]",
  },
];

function BushItem({ bush }: { bush: BushPlacement }) {
  const reducedMotion = useReducedMotion();
  const fromLeft = bush.side === "left";

  const rotate = useMotionValue(0);
  const skewX = useMotionValue(0);
  const x = useMotionValue(0);

  const hoveredRef = useRef(false);
  const envelopeRef = useRef(0);
  const windTimeRef = useRef(0);
  const windBiasRef = useRef(0);
  const lastClientXRef = useRef<number | null>(null);

  useAnimationFrame((_timestamp, delta) => {
    if (reducedMotion) return;

    const dt = Math.min(delta, 50) / 1000;
    const prevEnv = envelopeRef.current;

    if (hoveredRef.current) {
      envelopeRef.current = Math.min(1, prevEnv + dt / 0.55);
    } else if (prevEnv > 0) {
      envelopeRef.current = Math.max(0, prevEnv - dt / 0.95);
    }

    const e = envelopeRef.current;
    if (e === 0) {
      if (prevEnv !== 0) {
        rotate.set(0);
        skewX.set(0);
        x.set(0);
      }
      return;
    }

    // Smoothstep attack/release avoids any sudden start or cutoff
    const ease = e * e * (3 - 2 * e);
    windTimeRef.current += dt * bush.freqScale;
    windBiasRef.current += (0 - windBiasRef.current) * Math.min(1, dt * 1.8);

    const t = windTimeRef.current;
    const primary = Math.sin(t * 1.9 + bush.phase);
    const secondary = Math.sin(t * 3.1 + bush.phase * 1.4 + 0.9);
    const flutter = Math.sin(t * 6.7 + bush.phase * 2.2) * 0.22;
    const wave = primary * 0.65 + secondary * 0.35 + flutter + windBiasRef.current;

    // Anchor at bottom center so only upper/outer foliage sways cleanly
    rotate.set(ease * wave * 1.45);
    skewX.set(ease * wave * -1.25);
    x.set(ease * (primary * 1.6 + secondary * 0.9));
  });

  function handlePointerMove(clientX: number) {
    if (reducedMotion) return;
    if (lastClientXRef.current !== null) {
      const dx = clientX - lastClientXRef.current;
      if (Math.abs(dx) > 1) {
        windBiasRef.current = Math.max(-0.55, Math.min(0.55, windBiasRef.current + dx * 0.015));
      }
    }
    lastClientXRef.current = clientX;
  }

  return (
    <motion.div
      initial={{
        opacity: 0,
        x: fromLeft ? -72 : 72,
        y: 44,
        scale: 0.9,
        rotate: fromLeft ? -3 : 3,
      }}
      animate={{
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        rotate: 0,
      }}
      transition={{
        type: "spring",
        stiffness: 95,
        damping: 16,
        delay: bush.delay,
      }}
      style={{ transformOrigin: fromLeft ? "bottom left" : "bottom right" }}
      className={cn("absolute", bush.wrapperClass)}
    >
      <motion.div
        onPointerEnter={(e) => {
          hoveredRef.current = true;
          lastClientXRef.current = e.clientX;
        }}
        onPointerMove={(e) => handlePointerMove(e.clientX)}
        onPointerLeave={() => {
          hoveredRef.current = false;
          lastClientXRef.current = null;
        }}
        style={{
          aspectRatio: `${bush.width} / ${bush.height}`,
          transformOrigin: "50% 100%",
          ...(reducedMotion ? {} : { rotate, skewX, x }),
        }}
        className={cn("pointer-events-auto relative overflow-hidden", bush.boxClass)}
      >
        <Image
          src={bush.src}
          alt=""
          width={SHEET_WIDTH}
          height={SHEET_HEIGHT}
          loading="eager"
          sizes="(max-width: 640px) 460px, (max-width: 1024px) 760px, 980px"
          className="pointer-events-none absolute max-w-none select-none"
          style={{
            width: `${(SHEET_WIDTH / bush.width) * 100}%`,
            height: "auto",
            left: `${-(bush.minX / bush.width) * 100}%`,
            top: `${-(bush.minY / bush.height) * 100}%`,
          }}
        />
      </motion.div>
    </motion.div>
  );
}

export function CornerBushes() {
  return (
    <MotionConfig reducedMotion="user">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-64 overflow-hidden select-none sm:h-80"
      >
        {BUSHES.map((bush) => (
          <BushItem key={bush.id} bush={bush} />
        ))}
      </div>
    </MotionConfig>
  );
}
