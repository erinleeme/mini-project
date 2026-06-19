"use client";

import type { Tone } from "@/app/actions";

type Props = {
  value: Tone;
  onChange: (next: Tone) => void;
};

const options: { id: Tone; label: string; hint: string }[] = [
  { id: "default", label: "일반", hint: "결론 중심 3줄" },
  { id: "casual", label: "캐주얼", hint: "트위터 톤 ✨" },
  { id: "kids", label: "쉽게", hint: "초등학생도 이해" },
];

export default function ToneSelector({ value, onChange }: Props) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            aria-pressed={active}
            className={[
              "flex flex-col items-start rounded-lg border px-3 py-2 text-left transition-all",
              active
                ? "border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500 dark:border-emerald-400 dark:bg-emerald-950/30 dark:ring-emerald-400"
                : "border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700",
            ].join(" ")}
          >
            <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              {opt.label}
            </span>
            <span className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {opt.hint}
            </span>
          </button>
        );
      })}
    </div>
  );
}
