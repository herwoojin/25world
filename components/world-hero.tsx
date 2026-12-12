"use client";

import dynamic from "next/dynamic";
import IconMarquee from "@/components/icon-marquee";
import { SpotlightReveal } from "@/components/ui/image-reveal";
import { useSiteGate } from "@/lib/membership";
import FolderHero from "@/components/folder-hero";
import { useLayoutMode } from "@/lib/layout-mode";

// 주인장 전용 — 일반 방문자는 코드도 받지 않도록 지연 로딩
const ResearchPanel = dynamic(() => import("@/components/research-panel"), { ssr: false });

export default function WorldHero() {
  const { sites, locked, paidOnly } = useSiteGate();
  // 화면 구성 선택(헤더 버튼) — 이 기기에서 "프로스티드 폴더"를 골랐으면 폴더 히어로로 바꾼다
  const { mode, ready } = useLayoutMode();
  // ERD §4.3: 짝/홀 인덱스 자동 분할 — 사이트 추가 시 두 줄에 균등 분배
  const row1 = sites.filter((_, i) => i % 2 === 0);
  const row2 = sites.filter((_, i) => i % 2 === 1);

  if (ready && mode === "folder") return <FolderHero siteCount={sites.length} />;

  return (
    <section className="hero-classic relative overflow-hidden py-24 sm:py-32">
      {/* 도트 그리드 배경 (24px) — 다크에서는 별하늘이 대신함 */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle,rgba(0,0,0,0.04)_1px,transparent_1px)] [background-size:24px_24px] dark:hidden"
      />

      <div className="relative mx-auto max-w-4xl px-4 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-zinc-300 px-4 py-1.5 text-sm text-zinc-600 dark:border-zinc-700 dark:text-zinc-300">
          🌏 AI네이티브, 사람은 병목은 휴먼루프 설계자!
        </span>
        <h1 className="mt-6 bg-gradient-to-r from-teal-300 via-sky-300 to-violet-300 bg-clip-text text-4xl font-bold tracking-tight text-transparent lg:text-6xl">
          25WORLD
        </h1>
        <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">
          바이브코딩으로 만든 {sites.length}개의 사이트, 한 곳에서.
        </p>
        <p className="mt-8 text-base font-semibold leading-relaxed text-zinc-800 sm:text-lg dark:text-zinc-200">
          세상 모든 데이터를 연결하라.
          <br />
          그 세계에서 나만의 커스텀 SaaS를 만들어라.
          <br />
          그리고, AI에게 질문하라.
        </p>
        <ResearchPanel />
      </div>

      {/* 아이콘 무한 캐러셀 2줄 — 마우스를 따라 스포트라이트가 아이콘을 또렷하게 비춘다.
          세기·색·블러는 테마별 CSS 변수(--spot-*, globals.css)가 정한다 —
          주간/야간/E-ink 각각 대비가 나는 방식이 다르기 때문. */}
      <SpotlightReveal className="mt-14 sm:mt-16">
        <div className="space-y-5 sm:space-y-6">
          <IconMarquee sites={row1} direction="left" locked={locked} paidOnly={paidOnly} />
          <IconMarquee sites={row2} direction="right" locked={locked} paidOnly={paidOnly} />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 !mt-0 w-24 bg-gradient-to-r from-background to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 !mt-0 w-24 bg-gradient-to-l from-background to-transparent"
          />
        </div>
      </SpotlightReveal>
    </section>
  );
}
