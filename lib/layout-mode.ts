"use client";

// 화면 구성 모드 — 방문자가 고른 히어로 구성을 기기별(PC·모바일 따로)로 기억한다.
// 색 테마(주간/야간/E-ink, theme-switcher)와는 별개 축이다.
// 페인트 전에 app/layout.tsx 의 LAYOUT_INIT 가 <html data-layout> 을 먼저 맞춰
// 폴더 모드를 고른 사람에게 기존 히어로가 번쩍 보이지 않게 한다(globals.css).
import { useEffect, useState } from "react";

export type LayoutMode = "classic" | "folder";
export type LayoutDevice = "desktop" | "mobile";

export const LAYOUT_MODES: { id: LayoutMode; label: string; desc: string }[] = [
  { id: "classic", label: "기존 모드", desc: "슬로건 + 사이트 아이콘 캐러셀" },
  { id: "folder", label: "프로스티드 폴더", desc: "반투명 파일 폴더를 열면 메뉴 4장이 펼쳐져요" },
];

/** LAYOUT_INIT 스크립트와 같은 기준이어야 한다 (Tailwind md 미만 = 모바일) */
export const MOBILE_QUERY = "(max-width: 767px)";
const KEY = (d: LayoutDevice) => `25world:layout:${d}`;
const EVENT = "25world:layout-changed";

function readMode(d: LayoutDevice): LayoutMode {
  try {
    const v = localStorage.getItem(KEY(d));
    if (LAYOUT_MODES.some((m) => m.id === v)) return v as LayoutMode;
  } catch {}
  return "classic";
}

export function setLayoutMode(d: LayoutDevice, mode: LayoutMode) {
  try {
    localStorage.setItem(KEY(d), mode);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

/** 지금 화면 폭(PC/모바일)과 그 기기에서 고른 모드. ready 전에는 기본(classic) */
export function useLayoutMode() {
  const [state, setState] = useState<{ device: LayoutDevice; mode: LayoutMode; ready: boolean }>({
    device: "desktop",
    mode: "classic",
    ready: false,
  });
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const sync = () => {
      const device: LayoutDevice = mq.matches ? "mobile" : "desktop";
      const mode = readMode(device);
      document.documentElement.dataset.layout = mode;
      setState({ device, mode, ready: true });
    };
    sync();
    mq.addEventListener("change", sync);
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      mq.removeEventListener("change", sync);
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return state;
}
