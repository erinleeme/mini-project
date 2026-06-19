"use client";

import { useState, useTransition } from "react";
import InputTabs, { type InputType } from "./InputTabs";
import ToneSelector from "./ToneSelector";
import ResultPanel from "./ResultPanel";
import { fetchUrlContent, summarize, type Tone } from "@/app/actions";

export default function SummarizerCard() {
  const [inputType, setInputType] = useState<InputType>("text");
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [tone, setTone] = useState<Tone>("default");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const currentInput = inputType === "text" ? text : url;
  const disabled = !currentInput.trim() || isPending;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setResult("");

    startTransition(async () => {
      try {
        const source =
          inputType === "url" ? await fetchUrlContent(url.trim()) : text;
        const summary = await summarize(source, tone);
        setResult(summary);
      } catch (err) {
        setError(err instanceof Error ? err.message : "알 수 없는 오류");
      }
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-5 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-8"
    >
      <div className="flex flex-col gap-2">
        <label className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
          1. 무엇을 요약할까요?
        </label>
        <InputTabs value={inputType} onChange={setInputType} />
        {inputType === "text" ? (
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="요약할 글을 여기에 붙여넣으세요…"
            rows={8}
            className="mt-2 w-full resize-y rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500"
          />
        ) : (
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/article"
            className="mt-2 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500"
          />
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
          2. 어떤 톤으로?
        </label>
        <ToneSelector value={tone} onChange={setTone} />
      </div>

      <button
        type="submit"
        disabled={disabled}
        className="rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-zinc-300 dark:disabled:bg-zinc-700"
      >
        {isPending ? "요약하는 중…" : "요약하기"}
      </button>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}

      {result && <ResultPanel result={result} />}
    </form>
  );
}
