"use client";

// 화면 구성 선택 버튼 (헤더) — 지금 보고 있는 기기(PC/모바일)의 히어로 구성을 고른다.
// 고른 값은 이 기기에 저장돼 다음 방문에도 그대로 보인다 (lib/layout-mode.ts).
import { useEffect, useRef, useState } from "react";
import { Check, LayoutTemplate } from "lucide-react";
import { cn } from "@/lib/utils";
import { LAYOUT_MODES, setLayoutMode, useLayoutMode } from "@/lib/layout-mode";

export default function LayoutSwitcher() {
  const { device, mode, ready } = useLayoutMode();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const where = device === "mobile" ? "📱 모바일" : "🖥️ PC";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        title="화면 구성 선택"
        className="flex h-[42px] w-[42px] items-center justify-center rounded-full border border-zinc-300 text-zinc-500 transition-colors hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border-zinc-700 dark:text-zinc-400 dark:hover:text-white"
      >
        <LayoutTemplate className="h-4 w-4" aria-hidden="true" />
        <span className="sr-only">화면 구성 선택</span>
      </button>
      {open && ready && (
        <div
          role="menu"
          aria-label={`${where} 화면 구성`}
          className="absolute right-0 top-[50px] z-50 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-zinc-200 bg-background p-2 shadow-xl dark:border-zinc-800"
        >
          <p className="px-2 pb-2 pt-1 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="font-semibold text-foreground">{where} 화면 구성</span> — 고르면 이
            기기에서 다음에도 이대로 보여요
          </p>
          {LAYOUT_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="menuitemradio"
              aria-checked={mode === m.id}
              onClick={() => {
                setLayoutMode(device, m.id);
                setOpen(false);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={cn(
                "flex w-full items-start gap-2 rounded-lg px-2 py-2 text-left transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:hover:bg-zinc-800",
                mode === m.id && "bg-zinc-100 dark:bg-zinc-800"
              )}
            >
              <Check
                className={cn("mt-0.5 h-4 w-4 shrink-0 text-teal-500", mode !== m.id && "invisible")}
                aria-hidden="true"
              />
              <span>
                <span className="block text-sm font-semibold">{m.label}</span>
                <span className="block text-xs text-zinc-500 dark:text-zinc-400">{m.desc}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
