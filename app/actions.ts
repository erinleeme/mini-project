"use server";

export type Tone = "default" | "casual" | "kids";

export async function fetchUrlContent(url: string): Promise<string> {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error("올바른 URL을 입력해 주세요.");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("http/https URL만 지원합니다.");
  }

  const res = await fetch(parsed.toString(), {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; SummarizerMVP/1.0; +https://example.com)",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`URL을 가져오지 못했습니다 (HTTP ${res.status})`);
  }

  const html = await res.text();
  return extractText(html);
}

function extractText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
    .replace(/<footer[\s\S]*?<\/footer>/gi, " ")
    .replace(/<header[\s\S]*?<\/header>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export async function summarize(text: string, tone: Tone): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) {
    throw new Error("요약할 내용이 비어 있습니다.");
  }

  await new Promise((r) => setTimeout(r, 1200));

  const samples: Record<Tone, string> = {
    default:
      "• 입력하신 글의 핵심 주제를 한 문장으로 정리했습니다.\n• 두 번째 줄에서는 중요한 근거나 맥락을 짚어드립니다.\n• 마지막 줄에서는 결론 또는 시사점을 제시합니다.",
    casual:
      "📌 한 줄 요약: 이 글 핵심은 이거임 ㅋㅋ\n💬 풀어쓰면: 이런 맥락에서 저런 일이 있었다는 얘기!\n🎯 결론: 그래서 우리한테 이게 의미가 있다는 거지~",
    kids:
      "1. 이 글은 어떤 주제에 대해 이야기하고 있어요.\n2. 그중에서 가장 중요한 내용은 이것이에요.\n3. 그래서 우리는 이런 점을 기억하면 좋아요!",
  };

  return samples[tone];
}
