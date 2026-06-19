import SummarizerCard from "@/components/SummarizerCard";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-4 py-12 sm:py-20">
      <header className="flex flex-col gap-2">
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          MVP · mock 동작
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
          한 줄 요약기
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          긴 글이나 URL을 붙여넣고, 원하는 톤으로 핵심만 받아보세요.
        </p>
      </header>

      <SummarizerCard />

      <footer className="text-center text-xs text-zinc-400 dark:text-zinc-600">
        © 2026 한 줄 요약기 · 빠르게 만든 MVP
      </footer>
    </main>
  );
}
