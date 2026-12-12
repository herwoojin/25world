"use client";

// 화면 구성 "프로스티드 폴더" 모드의 히어로 — 반투명 파일 폴더를 열면 25WORLD 의
// 네 갈래(사이트·듀얼 브레인·자료실·블로그)가 사진 시트로 펼쳐지고, 시트를 누르면 그 섹션으로 간다.
// 사진: Unsplash(무료 라이선스) 4장을 public/lookbook 에 직접 저장해 쓴다.
import dynamic from "next/dynamic";
import { useMemo } from "react";
import type { FolderSheet } from "@/components/ui/frosted-folder-lookbook";
import { CATEGORIES } from "@/lib/sites";

// 기존 모드를 쓰는 방문자는 폴더 코드를 받지 않도록 지연 로딩
const FrostedFolderLookbook = dynamic(() => import("@/components/ui/frosted-folder-lookbook"), {
  ssr: false,
});
// 주인장 전용 "연구하기" — 기존 모드와 똑같이 히어로 아래에 둔다
const ResearchPanel = dynamic(() => import("@/components/research-panel"), { ssr: false });

export default function FolderHero({ siteCount }: { siteCount: number }) {
  const sheets = useMemo<FolderSheet[]>(
    () => [
      {
        image: "/lookbook/sheet-1.webp",
        alt: "노트북 화면에 띄운 데이터 대시보드",
        code: "File 01",
        title: "사이트 모음",
        detail: `바이브코딩 ${siteCount}개`,
        href: `#cat-${CATEGORIES[0].id}`,
      },
      {
        image: "/lookbook/sheet-2.webp",
        alt: "AI 를 형상화한 푸른 입체 문자",
        code: "File 02",
        title: "듀얼 브레인",
        detail: "블로그에 질문하기",
        href: "#blog",
      },
      {
        image: "/lookbook/sheet-3.webp",
        alt: "책이 빼곡히 꽂힌 서가",
        code: "File 03",
        title: "자료실",
        detail: "프로그램·문서 받기",
        href: "#library",
      },
      {
        image: "/lookbook/sheet-4.webp",
        alt: "만년필로 글을 쓰는 펜촉",
        code: "File 04",
        title: "블로그",
        detail: "글로 다시 읽자",
        href: "#blog-posts",
      },
    ],
    [siteCount]
  );

  return (
    <section aria-label="25WORLD 파일 폴더">
      <FrostedFolderLookbook
        title="25WORLD"
        subtitle={`바이브코딩 사이트 ${siteCount}개`}
        line="세상 모든 데이터를 연결하라"
        footer="AI에게 질문하라"
        wordmark="World"
        sheets={sheets}
        openLabel="파일 열기"
        closeLabel="파일 닫기"
        height="calc(100svh - 3.5rem)"
      />
      <div className="mx-auto max-w-4xl px-4 pt-10 text-center">
        <p className="text-base font-semibold leading-relaxed text-zinc-800 sm:text-lg dark:text-zinc-200">
          세상 모든 데이터를 연결하라.
          <br />
          그 세계에서 나만의 커스텀 SaaS를 만들어라.
          <br />
          그리고, AI에게 질문하라.
        </p>
        <ResearchPanel />
      </div>
    </section>
  );
}
