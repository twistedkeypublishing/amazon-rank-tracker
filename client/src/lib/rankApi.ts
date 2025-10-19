export type RankResponse = {
  asin: string;
  keyword: string;
  marketplace: string;
  department: "books" | "kindle";
  position: number | null;
  pageNumber: number | null;
  pagesScanned: number;
};

export async function getRank(
  asin: string,
  keyword: string,
  marketplace = "amazon.com",
  department: "books" | "kindle" = "books",
  maxPages = 3
): Promise<RankResponse> {
  const res = await fetch("/api/rank", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ asin, keyword, marketplace, department, maxPages }),
  });
  if (!res.ok) throw new Error(`Rank API failed: ${res.status}`);
  return res.json();
}
