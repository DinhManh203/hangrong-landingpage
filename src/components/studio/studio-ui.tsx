"use client";

import { Check, ChevronDown, ChevronRight } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

export function InspectorGroup({
  title,
  defaultOpen = true,
  badge,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  badge?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="border-b border-white/[0.07]">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="flex w-full cursor-pointer items-center justify-between px-3 py-2.5 text-left transition-colors hover:bg-white/[0.03]"
      >
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
            {title}
          </span>
          {badge && (
            <span className="rounded bg-blue-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-blue-300">
              {badge}
            </span>
          )}
        </div>
        <ChevronRight
          className={`size-3.5 text-zinc-500 transition-transform ${open ? "rotate-90" : ""}`}
        />
      </button>
      {open && <div className="space-y-2.5 px-3 pb-3">{children}</div>}
    </section>
  );
}

export function DarkInput({
  label,
  value,
  onChange,
  placeholder,
  mono = false,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  mono?: boolean;
}) {
  const id = useId();
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-[11px] font-medium text-zinc-300">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.currentTarget.value)}
        className={`h-8 w-full rounded-md border border-white/10 bg-[#0b0d12] px-2.5 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-blue-500 focus:outline-none ${
          mono ? "font-mono text-[11px]" : ""
        }`}
      />
    </div>
  );
}

export function DarkTextarea({
  label,
  value,
  onChange,
  rows = 3,
  hint,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  rows?: number;
  hint?: string;
}) {
  const id = useId();
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-[11px] font-medium text-zinc-300">
        {label}
      </label>
      <textarea
        id={id}
        name={id}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.currentTarget.value)}
        className="w-full rounded-md border border-white/10 bg-[#0b0d12] p-2 text-xs leading-relaxed text-zinc-100 focus:border-blue-500 focus:outline-none"
      />
      {hint && <p className="text-[10.5px] text-zinc-500">{hint}</p>}
    </div>
  );
}

interface MenuCoords {
  left: number;
  width: number;
  top?: number;
  bottom?: number;
}

export function CustomDarkSelect<T extends string>({
  id,
  ariaLabel,
  value,
  options,
  onChange,
  className,
}: {
  id?: string;
  ariaLabel?: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (next: T) => void;
  className?: string;
}) {
  const autoId = useId();
  const controlId = id ?? autoId;
  const listboxId = `${controlId}-listbox`;
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<MenuCoords>({ left: 0, width: 180, top: 0 });
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const selected = options.find((opt) => opt.value === value);

  function toggleMenu() {
    if (open) {
      setOpen(false);
      return;
    }
    const el = triggerRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      const estimatedHeight = Math.min(224, options.length * 32 + 12);
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUpward = spaceBelow < estimatedHeight && rect.top > estimatedHeight;
      setCoords({
        left: Math.min(rect.left, window.innerWidth - Math.max(rect.width, 168) - 8),
        width: Math.max(rect.width, 168),
        ...(openUpward
          ? { bottom: window.innerHeight - rect.top + 4 }
          : { top: rect.bottom + 4 }),
      });
    }
    setOpen(true);
  }

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node | null;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    function handleScroll(event: Event) {
      const target = event.target as Node | null;
      if (menuRef.current && target && menuRef.current.contains(target)) {
        return;
      }
      setOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleScroll, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        id={controlId}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        onClick={toggleMenu}
        className={cn(
          "flex h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-white/10 bg-[#0b0d12] px-2.5 text-left text-xs text-zinc-100 transition-colors hover:border-white/25 hover:bg-[#10141c] focus:border-blue-500 focus:ring-2 focus:ring-blue-500/25 focus:outline-none",
          open && "border-blue-500 ring-2 ring-blue-500/25",
          className
        )}
      >
        <span className="truncate font-medium">{selected?.label ?? value}</span>
        <ChevronDown
          className={cn(
            "size-3.5 shrink-0 text-zinc-400 transition-transform duration-150",
            open && "rotate-180 text-blue-400"
          )}
        />
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            id={listboxId}
            role="listbox"
            data-studio="true"
            style={{
              left: `${Math.max(8, coords.left)}px`,
              width: `${coords.width}px`,
              ...(typeof coords.top === "number"
                ? { top: `${coords.top}px` }
                : { bottom: `${coords.bottom}px` }),
            }}
            className="fixed z-[120] max-h-56 overflow-y-auto rounded-lg border border-white/15 bg-[#161922] p-1 font-[system-ui,-apple-system,sans-serif] shadow-[0_14px_38px_rgba(0,0,0,0.72)]"
          >
            {options.map((opt) => {
              const active = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors",
                    active
                      ? "bg-blue-600/25 font-semibold text-white"
                      : "text-zinc-300 hover:bg-white/[0.08] hover:text-white"
                  )}
                >
                  <span className="truncate">{opt.label}</span>
                  {active && <Check className="size-3.5 shrink-0 text-blue-400" />}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </>
  );
}

export function DarkSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (next: T) => void;
}) {
  const id = useId();
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-[11px] font-medium text-zinc-300">
        {label}
      </label>
      <CustomDarkSelect
        id={id}
        ariaLabel={label}
        value={value}
        options={options}
        onChange={onChange}
      />
    </div>
  );
}

export function DarkRange({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "",
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (next: number) => void;
}) {
  const id = useId();
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-[11px] font-medium text-zinc-300">
          {label}
        </label>
        <span className="rounded bg-[#0b0d12] px-1.5 py-0.5 font-mono text-[10.5px] text-zinc-300 tabular-nums">
          {value}
          {unit}
        </span>
      </div>
      <input
        id={id}
        name={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.currentTarget.value))}
        className="h-1.5 w-full cursor-pointer accent-blue-500"
      />
    </div>
  );
}

export function DarkColorRow({
  label,
  value,
  onChange,
  onClear,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  onClear?: () => void;
}) {
  const colorId = useId();
  const hexId = useId();
  const safeHex = /^#[0-9a-fA-F]{6}$/.test(value) ? value : "#ffffff";

  return (
    <div className="flex items-center justify-between gap-2">
      <label htmlFor={hexId} className="text-[11px] font-medium text-zinc-300">
        {label}
      </label>
      <div className="flex items-center gap-1">
        <div className="flex h-7 items-center overflow-hidden rounded-md border border-white/10 bg-[#0b0d12] focus-within:border-blue-500">
          <input
            id={colorId}
            name={colorId}
            aria-label={`Chọn ${label}`}
            type="color"
            value={safeHex}
            onChange={(e) => onChange(e.currentTarget.value)}
            className="h-7 w-7 shrink-0 cursor-pointer border-0 bg-transparent p-0.5"
          />
          <input
            id={hexId}
            name={hexId}
            type="text"
            value={value}
            onChange={(e) => onChange(e.currentTarget.value)}
            maxLength={32}
            className="h-7 w-[72px] bg-transparent px-1.5 font-mono text-[11px] text-zinc-200 uppercase focus:outline-none"
          />
        </div>
        {onClear && value && (
          <button
            type="button"
            title="Đặt lại màu mặc định"
            onClick={onClear}
            className="cursor-pointer rounded px-1.5 py-0.5 text-[10px] text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}

export function DarkSwitch({
  label,
  checked,
  onChange,
  hint,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  hint?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border border-white/[0.06] bg-[#0b0d12]/70 px-2.5 py-2 text-left transition-colors hover:border-white/15"
    >
      <div>
        <div className="text-[11.5px] font-medium text-zinc-200">{label}</div>
        {hint && <div className="text-[10.5px] text-zinc-500">{hint}</div>}
      </div>
      <span
        className={`relative inline-flex h-4.5 w-8 shrink-0 items-center rounded-full transition-colors ${
          checked ? "bg-blue-600" : "bg-zinc-700"
        }`}
      >
        <span
          className={`inline-block size-3.5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-4" : "translate-x-0.5"
          }`}
        />
      </span>
    </button>
  );
}
