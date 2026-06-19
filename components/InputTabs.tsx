"use client";

export type InputType = "text" | "url";

type Props = {
  value: InputType;
  onChange: (next: InputType) => void;
};

const tabs: { id: InputType; label: string }[] = [
  { id: "text", label: "텍스트" },
  { id: "url", label: "URL" },
];

export default function InputTabs({ value, onChange }: Props) {
  return (
    <div
      role="tablist"
      aria-label="입력 방식"
      className="inline-flex rounded-lg border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-800 dark:bg-zinc-900"
    >
      {tabs.map((tab) => {
        const active = value === tab.id;
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={[
              "rounded-md px-4 py-1.5 text-sm font-medium transition-colors",
              active
                ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-50"
                : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100",
            ].join(" ")}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
