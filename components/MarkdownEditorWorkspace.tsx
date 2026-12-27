"use client";

import { useRef, useState } from "react";
import VditorMarkdownEditor from "./VditorMarkdownEditor";

interface Props {
  strings: {
    toolbar: {
      newDocument: string;
      open: string;
      download: string;
      clear: string;
    };
    placeholder: string;
    fileName: string;
  };
}

export default function MarkdownEditorWorkspace({ strings }: Props) {
  const [markdown, setMarkdown] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  function downloadMarkdown() {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = strings.fileName;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function openMarkdown(file: File) {
    const reader = new FileReader();
    reader.onload = () => setMarkdown(String(reader.result ?? ""));
    reader.readAsText(file);
  }

  return (
    <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <header className="flex flex-wrap items-center gap-2 border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">
        <button
          type="button"
          onClick={() => setMarkdown("")}
          className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          {strings.toolbar.newDocument}
        </button>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="rounded-lg border border-zinc-200 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:border-blue-300 hover:text-blue-700 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-blue-700 dark:hover:text-blue-400"
        >
          {strings.toolbar.open}
        </button>
        <button
          type="button"
          onClick={downloadMarkdown}
          disabled={!markdown}
          className="rounded-lg border border-zinc-200 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:border-blue-300 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-blue-700 dark:hover:text-blue-400"
        >
          {strings.toolbar.download}
        </button>
        <button
          type="button"
          onClick={() => setMarkdown("")}
          disabled={!markdown}
          className="ml-auto rounded-lg border border-zinc-200 px-3 py-1.5 text-sm font-medium text-zinc-500 hover:border-red-300 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-red-700 dark:hover:text-red-400"
        >
          {strings.toolbar.clear}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".md,.markdown,.mdown,.mkdn,text/markdown,text/plain"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) openMarkdown(file);
            event.target.value = "";
          }}
        />
      </header>
      <VditorMarkdownEditor
        value={markdown}
        ariaLabel={strings.placeholder}
        onChange={setMarkdown}
      />
    </section>
  );
}
