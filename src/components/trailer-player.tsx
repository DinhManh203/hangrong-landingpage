"use client";

import { type KeyboardEvent, useCallback, useEffect, useRef, useState } from "react";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import {
  CartoonFullscreenIcon,
  CartoonPauseIcon,
  CartoonPlayIcon,
  CartoonReplayIcon,
  CartoonSoundIcon,
  CartoonStopIcon,
} from "@/components/cartoon-icons";
import { Button } from "@/components/ui/button";
import { DEFAULT_SITE_CONFIG } from "@/lib/default-site-config";
import type { HomeConfig } from "@/lib/site-config-schema";
import { cn } from "@/lib/utils";

type PlaybackStatus = "stopped" | "loading" | "playing" | "paused" | "ended";

const CONTROL_BTN_CLASS =
  "group size-9 sm:size-10 cursor-pointer rounded-full border border-white/75 bg-black/25 text-white shadow-[0_2px_8px_rgba(0,0,0,0.28)] transition-all hover:-translate-y-0.5 hover:bg-white/20 hover:text-[var(--fs-accent,#fde68a)] active:translate-y-0 dark:hover:bg-white/20";

const SLIDER_CLASS =
  "h-2 cursor-pointer appearance-none rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fde68a] [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-[#fde68a] [&::-webkit-slider-thumb]:shadow-[0_1px_5px_rgba(0,0,0,0.45)] [&::-webkit-slider-thumb]:transition-transform hover:[&::-webkit-slider-thumb]:scale-120 [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-[#fde68a]";

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const whole = Math.floor(seconds);
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export interface TrailerPlayerProps {
  config?: HomeConfig;
  instantReveal?: boolean;
}

export function TrailerPlayer({
  config = DEFAULT_SITE_CONFIG.home,
  instantReveal = false,
}: TrailerPlayerProps) {
  const reducedMotion = useReducedMotion();
  const [delayElapsed, setDelayElapsed] = useState(instantReveal || config.entranceDelayMs === 0);
  const [status, setStatus] = useState<PlaybackStatus>("stopped");
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.85);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);

  const playerFrameRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const idleTimerRef = useRef<number | null>(null);

  const revealed = Boolean(reducedMotion) || instantReveal || config.entranceDelayMs === 0 || delayElapsed;
  const isPlaying = status === "playing";
  const isActivelyTryingToPlay = status === "playing" || status === "loading";
  const progressPct =
    duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;
  const effectiveVolume = muted ? 0 : volume;
  const volumePct = Math.round(effectiveVolume * 100);

  const clearIdleTimer = useCallback(() => {
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
  }, []);

  const revealControls = useCallback(
    (autoHideWhenFullscreen: boolean) => {
      setControlsVisible(true);
      clearIdleTimer();
      if (autoHideWhenFullscreen) {
        idleTimerRef.current = window.setTimeout(() => {
          setControlsVisible(false);
        }, 2400);
      }
    },
    [clearIdleTimer]
  );

  const stopVideo = useCallback(() => {
    const video = videoRef.current;
    if (video) {
      video.pause();
      video.currentTime = 0;
    }
    setCurrentTime(0);
    setStatus("stopped");
    revealControls(false);
  }, [revealControls]);

  const pauseVideo = useCallback(() => {
    const video = videoRef.current;
    if (video) {
      video.pause();
    }
    setStatus("paused");
    revealControls(false);
  }, [revealControls]);

  const playVideo = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    if (status === "ended" || (duration > 0 && video.currentTime >= duration - 0.05)) {
      video.currentTime = 0;
      setCurrentTime(0);
    }

    video.muted = muted;
    video.volume = volume;
    setStatus("loading");
    revealControls(isFullscreen);

    void video.play().catch(() => {
      setStatus((prev) => (prev === "loading" ? "stopped" : prev));
      revealControls(false);
    });
  }, [duration, isFullscreen, muted, revealControls, status, volume]);

  const togglePlayPause = useCallback(() => {
    if (isActivelyTryingToPlay) {
      pauseVideo();
    } else {
      playVideo();
    }
  }, [isActivelyTryingToPlay, pauseVideo, playVideo]);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    const nextMuted = !(muted || volume === 0);
    const nextVolume = !nextMuted && volume === 0 ? 0.85 : volume;
    setMuted(nextMuted);
    setVolume(nextVolume);
    if (video) {
      video.muted = nextMuted;
      video.volume = nextVolume;
    }
    revealControls(isFullscreen && isPlaying);
  }, [isFullscreen, isPlaying, muted, revealControls, volume]);

  const toggleFullscreen = useCallback(() => {
    const target = playerFrameRef.current;
    if (!target) return;

    if (document.fullscreenElement === target) {
      void document.exitFullscreen?.();
    } else if (target.requestFullscreen) {
      void target.requestFullscreen().catch(() => {});
    }
  }, []);

  const seekTo = useCallback(
    (nextTime: number) => {
      const video = videoRef.current;
      if (!video) return;
      const maxTime = Number.isFinite(video.duration) ? video.duration : duration;
      const clamped = Math.max(0, Math.min(maxTime || 0, nextTime));
      video.currentTime = clamped;
      setCurrentTime(clamped);
      if (status === "ended" && maxTime > 0 && clamped < maxTime - 0.05) {
        setStatus("paused");
      }
      revealControls(isFullscreen && isPlaying);
    },
    [duration, isFullscreen, isPlaying, revealControls, status]
  );

  function handleVolumeChange(nextVolume: number) {
    const clamped = Math.max(0, Math.min(1, nextVolume));
    const nextMuted = clamped === 0;
    setVolume(clamped);
    setMuted(nextMuted);
    const video = videoRef.current;
    if (video) {
      video.volume = clamped;
      video.muted = nextMuted;
    }
    revealControls(isFullscreen && isPlaying);
  }

  function handlePlayerKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement | null;
    const onInteractiveControl =
      target?.tagName === "INPUT" || target?.tagName === "BUTTON" || target?.tagName === "A";

    if (event.key === "k" || event.key === "K" || (event.key === " " && !onInteractiveControl)) {
      event.preventDefault();
      togglePlayPause();
      return;
    }

    if (event.key === "m" || event.key === "M") {
      event.preventDefault();
      toggleMute();
      return;
    }

    if (event.key === "f" || event.key === "F") {
      event.preventDefault();
      toggleFullscreen();
      return;
    }

    if ((event.key === "ArrowLeft" || event.key === "ArrowRight") && target?.tagName !== "INPUT") {
      const video = videoRef.current;
      if (!video) return;
      event.preventDefault();
      seekTo(video.currentTime + (event.key === "ArrowRight" ? 2 : -2));
    }
  }

  useEffect(() => {
    if (reducedMotion || instantReveal || config.entranceDelayMs <= 0) return;
    const timer = window.setTimeout(() => {
      setDelayElapsed(true);
    }, config.entranceDelayMs);
    return () => window.clearTimeout(timer);
  }, [config.entranceDelayMs, instantReveal, reducedMotion]);

  useEffect(() => {
    function handleFullscreenChange() {
      const active = document.fullscreenElement === playerFrameRef.current;
      setIsFullscreen(active);
      setControlsVisible(true);
    }
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      clearIdleTimer();
    };
  }, [clearIdleTimer]);

  return (
    <MotionConfig reducedMotion="user">
      <main className="pointer-events-none relative z-30 flex flex-1 items-center justify-center px-4 pt-6 pb-20 sm:px-6 sm:pt-10 sm:pb-24">
        {revealed && (
          <motion.div
            ref={playerFrameRef}
            tabIndex={-1}
            aria-label="Trình phát trailer Flavour Street"
            initial={reducedMotion ? false : { opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            onKeyDown={handlePlayerKeyDown}
            onPointerMove={() => revealControls(isFullscreen && isPlaying)}
            className={cn(
              "pointer-events-auto relative flex w-full flex-col overflow-hidden text-white focus:outline-none",
              isFullscreen
                ? "size-full bg-black"
                : "max-w-[580px] rounded-2xl border-2 border-white/80 bg-[#0d3e7a] shadow-[0_20px_56px_rgba(4,22,48,0.52)] sm:rounded-3xl lg:max-w-[620px] 2xl:max-w-[760px]"
            )}
          >
        <div
          className={cn(
            "relative w-full overflow-hidden bg-black select-none",
            isFullscreen ? "flex-1" : "aspect-video"
          )}
        >
          <video
            ref={videoRef}
            src={config.trailerSrc}
            preload="none"
            playsInline
            disablePictureInPicture
            onClick={togglePlayPause}
            onLoadedMetadata={(event) => {
              const d = event.currentTarget.duration;
              if (Number.isFinite(d)) setDuration(d);
            }}
            onDurationChange={(event) => {
              const d = event.currentTarget.duration;
              if (Number.isFinite(d)) setDuration(d);
            }}
            onTimeUpdate={(event) => {
              setCurrentTime(event.currentTarget.currentTime);
            }}
            onPlaying={() => {
              setStatus("playing");
              revealControls(isFullscreen);
            }}
            onPause={(event) => {
              if (event.currentTarget.ended) return;
              setStatus((prev) => (prev === "stopped" ? "stopped" : "paused"));
              revealControls(false);
            }}
            onEnded={() => {
              setStatus("ended");
              revealControls(false);
            }}
            className={cn(
              "size-full cursor-pointer object-contain",
              isPlaying ? "opacity-100" : "opacity-0"
            )}
          />

          {/* Solid black screen covers the viewport initially and whenever stopped, paused, or ended */}
          {!isPlaying && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-black px-4">
              {status === "loading" ? (
                <div
                  role="status"
                  aria-label="Đang tải video"
                  className="size-12 animate-spin rounded-full border-4 border-white/20 border-t-[#fde68a]"
                />
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={playVideo}
                  className="group h-12 cursor-pointer gap-2.5 rounded-full border border-white/85 bg-[#0a2d5c]/80 px-7 text-lg font-bold tracking-[0.02em] text-white shadow-[0_4px_14px_rgba(0,0,0,0.45)] transition-all hover:scale-[1.03] hover:bg-white/20 hover:text-[var(--fs-accent,#fde68a)] active:scale-[0.98] sm:text-xl dark:hover:bg-white/20"
                >
                  {status === "ended" ? (
                    <CartoonReplayIcon className="size-5" />
                  ) : (
                    <CartoonPlayIcon className="size-5" />
                  )}
                  <span>
                    {status === "ended"
                      ? config.replayOverlayLabel
                      : status === "paused"
                        ? config.pauseOverlayLabel
                        : config.playButtonLabel}
                  </span>
                </Button>
              )}
            </div>
          )}
        </div>

        <div
          style={
            isFullscreen
              ? undefined
              : {
                  backgroundImage:
                    "linear-gradient(to right, var(--fs-sky-from, #0e4990), var(--fs-sky-via, #1c5ca4), var(--fs-sky-to, #2770b4))",
                }
          }
          className={cn(
            "z-20 flex flex-col gap-2.5 border-t border-white/20 bg-linear-to-r from-[#0e4990] via-[#1c5ca4] to-[#2770b4] px-3.5 py-2.5 transition-opacity duration-200 sm:px-5 sm:py-3",
            isFullscreen &&
              "absolute inset-x-0 bottom-0 border-t-0 bg-linear-to-t from-[#061b36]/95 via-[#0b3366]/80 to-transparent pt-8",
            isFullscreen && !controlsVisible ? "pointer-events-none opacity-0" : "opacity-100"
          )}
        >
          <input
            type="range"
            min={0}
            max={duration > 0 ? duration : 0}
            step={0.05}
            value={Math.min(currentTime, duration || 0)}
            disabled={duration <= 0}
            onChange={(event) => seekTo(Number(event.currentTarget.value))}
            aria-label="Thanh thời lượng video"
            style={{
              background: `linear-gradient(to right, var(--fs-accent, #fde68a) ${progressPct}%, rgba(255,255,255,0.28) ${progressPct}%)`,
            }}
            className={cn(SLIDER_CLASS, "w-full disabled:cursor-default disabled:opacity-50")}
          />

          <div className="flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={togglePlayPause}
                aria-label={isActivelyTryingToPlay ? "Tạm dừng" : "Phát"}
                className={CONTROL_BTN_CLASS}
              >
                {isActivelyTryingToPlay ? (
                  <CartoonPauseIcon className="size-5" />
                ) : (
                  <CartoonPlayIcon className="size-5" />
                )}
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={stopVideo}
                aria-label="Dừng hẳn"
                className={CONTROL_BTN_CLASS}
              >
                <CartoonStopIcon className="size-4.5" />
              </Button>

              <div className="ml-0.5 rounded-full border border-white/30 bg-black/20 px-3 py-1 text-sm font-semibold tabular-nums text-white/95 sm:text-base">
                {formatTime(currentTime)}{" "}
                <span className="text-white/55">/ {formatTime(duration)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 rounded-full border border-white/30 bg-black/15 p-0.5 sm:pr-3">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={toggleMute}
                  aria-label={muted || volume === 0 ? "Bật âm thanh" : "Tắt âm thanh"}
                  aria-pressed={!muted && volume > 0}
                  className={cn(CONTROL_BTN_CLASS, "size-8 sm:size-9 border-0 bg-transparent shadow-none")}
                >
                  <CartoonSoundIcon muted={muted || volume === 0} className="size-5" />
                </Button>

                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={effectiveVolume}
                  onChange={(event) => handleVolumeChange(Number(event.currentTarget.value))}
                  aria-label="Âm lượng"
                  style={{
                    background: `linear-gradient(to right, var(--fs-accent, #fde68a) ${volumePct}%, rgba(255,255,255,0.28) ${volumePct}%)`,
                  }}
                  className={cn(SLIDER_CLASS, "hidden w-20 sm:block")}
                />
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? "Thoát toàn màn hình" : "Toàn màn hình"}
                aria-pressed={isFullscreen}
                className={CONTROL_BTN_CLASS}
              >
                <CartoonFullscreenIcon fullscreen={isFullscreen} className="size-5" />
              </Button>
            </div>
          </div>
        </div>
          </motion.div>
        )}
      </main>
    </MotionConfig>
  );
}
