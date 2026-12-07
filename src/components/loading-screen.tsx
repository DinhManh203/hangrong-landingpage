"use client";

import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion, useMotionValue } from "motion/react";
import Image from "next/image";
import Script from "next/script";

interface SakugaProgressElement extends HTMLElement {
  set(value: number, instant?: boolean): void;
  reset(): void;
  readonly value: number;
  readonly done: boolean;
}

declare global {
  interface Window {
    SakugaFX?: {
      clear?: () => void;
    };
  }
}

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "sakuga-progress": React.DetailedHTMLProps<
        React.HTMLAttributes<SakugaProgressElement>,
        SakugaProgressElement
      > & {
        label?: string;
        value?: string | number;
        "done-label"?: string;
        demo?: boolean;
      };
    }
  }
}

function setSakugaCanvasOpacity(opacity: string, transition = "") {
  const canvas = document.querySelector<HTMLCanvasElement>("canvas.sakuga-fx");
  if (!canvas) return;
  canvas.style.transition = transition;
  canvas.style.opacity = opacity;
}

export function LoadingScreen({ children }: { children?: ReactNode }) {
  const [phase, setPhase] = useState<"loading" | "clearing" | "done">("loading");
  const [riderHidden, setRiderHidden] = useState(false);
  const [scriptReady, setScriptReady] = useState(false);
  const progressRef = useRef<SakugaProgressElement | null>(null);
  const riderTrackRef = useRef<HTMLDivElement | null>(null);
  const riderRef = useRef<HTMLDivElement | null>(null);
  const completedRef = useRef(false);
  const riderX = useMotionValue(0);

  const visible = phase !== "done";

  const startExitSequence = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    setRiderHidden(true);
    setPhase("clearing");
    setSakugaCanvasOpacity("0", "opacity 260ms ease-out");

    setTimeout(() => {
      window.SakugaFX?.clear?.();
      setSakugaCanvasOpacity("", "");
      setPhase("done");
    }, 280);
  }, []);

  // Sync the scooter rider position with SakugaProgress's smoothed internal progress
  useEffect(() => {
    if (!visible) return;
    let rafId = 0;

    const syncRider = () => {
      const el = progressRef.current as (SakugaProgressElement & { p?: number }) | null;
      const track = riderTrackRef.current;
      const rider = riderRef.current;

      if (el && track && rider) {
        const rawP =
          typeof el.p === "number"
            ? el.p
            : Number(
                el.shadowRoot?.querySelector('[role="progressbar"]')?.getAttribute("aria-valuenow") ??
                  0
              ) / 100;
        const clamped = Math.max(0, Math.min(1, rawP));
        const maxTravel = Math.max(0, track.clientWidth - rider.clientWidth);
        riderX.set(clamped * maxTravel);
      }

      rafId = requestAnimationFrame(syncRider);
    };

    rafId = requestAnimationFrame(syncRider);
    return () => cancelAnimationFrame(rafId);
  }, [riderX, visible]);

  useEffect(() => {
    if (phase !== "loading") return;
    const el = progressRef.current;
    if (!el) return;

    let cancelled = false;
    let holdTimer: ReturnType<typeof setTimeout> | undefined;
    const stepTimers: ReturnType<typeof setTimeout>[] = [];

    const handleDone = () => {
      if (cancelled) return;
      setRiderHidden(true);
      holdTimer = setTimeout(() => {
        if (!cancelled) startExitSequence();
      }, 900);
    };

    el.addEventListener("sakuga:done", handleDone);

    const runProgress = async () => {
      await customElements.whenDefined("sakuga-progress");
      if (cancelled || typeof el.set !== "function") return;

      const startedAt = performance.now();
      el.set(0.28);

      stepTimers.push(setTimeout(() => !cancelled && el.set(0.58), 400));
      stepTimers.push(setTimeout(() => !cancelled && el.set(0.84), 900));

      const waitForDocument =
        document.readyState === "complete"
          ? Promise.resolve()
          : new Promise<void>((resolve) => {
              window.addEventListener("load", () => resolve(), { once: true });
            });

      await Promise.all([waitForDocument, document.fonts?.ready ?? Promise.resolve()]);
      const elapsed = performance.now() - startedAt;
      const remaining = Math.max(0, 1450 - elapsed);

      stepTimers.push(
        setTimeout(() => {
          if (!cancelled) el.set(1);
        }, remaining)
      );
    };

    if (scriptReady || customElements.get("sakuga-progress")) {
      void runProgress();
    }

    // Safety guard so a slow/blocked resource never locks the overlay
    const fallbackTimer = setTimeout(() => {
      if (!cancelled) startExitSequence();
    }, 7000);

    return () => {
      cancelled = true;
      el.removeEventListener("sakuga:done", handleDone);
      stepTimers.forEach(clearTimeout);
      if (holdTimer) clearTimeout(holdTimer);
      clearTimeout(fallbackTimer);
    };
  }, [phase, scriptReady, startExitSequence]);

  return (
    <>
      <Script
        id="sakuga-progress-script"
        src="/sakuga-vfx/progress.js"
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
      />

      {!visible && children}

      <AnimatePresence>
        {visible && (
          <motion.div
            key="loading-screen"
            role="status"
            aria-live="polite"
            aria-label="Đang tải trang"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.35, ease: "easeOut" } }}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-linear-to-b from-[#0e4990] via-[#2770b4] to-[#8ac0dc] px-6 select-none"
          >
            <motion.div
              animate={
                phase === "clearing"
                  ? { opacity: 0, y: -10, scale: 0.97 }
                  : { opacity: 1, y: 0, scale: 1 }
              }
              transition={{ duration: 0.26, ease: "easeOut" }}
              className="w-[min(400px,86vw)]"
            >
              {/* Rider drives right above Sakuga's cloud & checkmark zone */}
              <div ref={riderTrackRef} className="relative -mb-4 h-28 w-full sm:h-32">
                <div
                  className={
                    riderHidden
                      ? "absolute inset-x-2 bottom-2 border-b-2 border-dashed border-white/50 opacity-0 transition-opacity duration-200"
                      : "absolute inset-x-2 bottom-2 border-b-2 border-dashed border-white/50 transition-opacity duration-200"
                  }
                />
                <motion.div
                  ref={riderRef}
                  style={{ x: riderX }}
                  className="absolute bottom-0 left-0 size-28 will-change-transform sm:size-32"
                >
                  <AnimatePresence>
                    {!riderHidden && (
                      <motion.div
                        key="loading-rider"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{
                          opacity: 0,
                          x: 24,
                          scale: 0.85,
                          transition: { duration: 0.16, ease: "easeOut" },
                        }}
                        transition={{ duration: 0.35, ease: "easeOut" }}
                        className="size-full"
                      >
                        <Image
                          src="/gif/loading-rider-transparent.gif"
                          alt="Nhân vật đang lái xe máy giao hàng"
                          width={424}
                          height={424}
                          unoptimized
                          loading="eager"
                          className="size-full object-contain drop-shadow-[0_4px_8px_rgba(0,0,0,0.22)]"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </div>

              <sakuga-progress
                ref={progressRef}
                label="Đang tải Flavour Street"
                done-label="Sẵn sàng!"
                style={{ "--sk-progress-width": "100%" } as CSSProperties}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
