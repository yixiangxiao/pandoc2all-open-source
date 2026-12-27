"use client";

import dynamic from "next/dynamic";
import type { Dictionary } from "@/i18n/getDictionary";

const UniverSnapshotEditor = dynamic(
  () => import("@/components/univer/UniverSnapshotEditor"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[820px] w-full animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800" />
    ),
  }
);

interface Props {
  locale: string;
  strings: Dictionary["docxEditor"];
}

export default function UniverSnapshotPreview({ locale, strings }: Props) {
  return <UniverSnapshotEditor locale={locale} strings={strings} />;
}
