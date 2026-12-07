import { cn } from "@/lib/utils";

interface IconProps {
  className?: string;
}

export function CartoonDownloadIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn("shrink-0 transition-transform duration-200 group-hover:scale-110", className)}
    >
      <g className="transition-transform duration-200 group-hover:translate-y-0.5">
        <path
          d="M12 3.8v9.2"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M7.4 10.4 12 15.2l4.6-4.8Z"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </g>
      <path
        d="M4.5 15.8v1.9a3 3 0 0 0 3 3h9a3 3 0 0 0 3-3v-1.9"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CartoonSoundIcon({ muted, className }: IconProps & { muted?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn(
        "shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6",
        className
      )}
    >
      <path
        d="M4.2 9.8A1.8 1.8 0 0 1 6 8h2.6l4.6-3.6a1.2 1.2 0 0 1 1.95.95v13.3a1.2 1.2 0 0 1-1.95.95L8.6 16H6a1.8 1.8 0 0 1-1.8-1.8Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {muted ? (
        <path
          d="m18 9.6 3.5 4.8m0-4.8L18 14.4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.7"
          strokeLinecap="round"
        />
      ) : (
        <g className="transition-transform duration-200 group-hover:translate-x-0.5">
          <path
            d="M17.8 9.2a4.2 4.2 0 0 1 0 5.6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.7"
            strokeLinecap="round"
          />
          <path
            d="M20.2 6.8a7.4 7.4 0 0 1 0 10.4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.7"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
}

export function CartoonMenuIcon({ open, className }: IconProps & { open?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn(
        "shrink-0 transition-transform duration-200 group-hover:scale-110",
        open && "group-hover:rotate-6",
        className
      )}
    >
      {open ? (
        <path
          d="m6.5 6.5 11 11m0-11-11 11"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M4.5 7h15M7 12h10M4.5 17h15"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export function CartoonPlayIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn(
        "shrink-0 transition-transform duration-200 group-hover:scale-115 group-hover:rotate-6",
        className
      )}
    >
      <path
        d="M7.5 5.2 19 12 7.5 18.8Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CartoonPauseIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn("shrink-0 transition-transform duration-200 group-hover:scale-110", className)}
    >
      <path
        d="M8.5 6.2v11.6M15.5 6.2v11.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CartoonStopIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn("shrink-0 transition-transform duration-200 group-hover:scale-110", className)}
    >
      <rect
        x="6.5"
        y="6.5"
        width="11"
        height="11"
        rx="2.6"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CartoonReplayIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn(
        "shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-12",
        className
      )}
    >
      <path
        d="M6.2 8.2A7.2 7.2 0 1 1 5.4 14.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M4.2 4.8v4.6h4.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CartoonFullscreenIcon({
  fullscreen,
  className,
}: IconProps & { fullscreen?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn("shrink-0 transition-transform duration-200 group-hover:scale-110", className)}
    >
      {fullscreen ? (
        <path
          d="M9.2 4.8v4.4H4.8M14.8 4.8v4.4h4.4M9.2 19.2v-4.4H4.8M14.8 19.2v-4.4h4.4"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M4.8 9.2V4.8h4.4M19.2 9.2V4.8h-4.4M4.8 14.8v4.4h4.4M19.2 14.8v4.4h-4.4"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}
