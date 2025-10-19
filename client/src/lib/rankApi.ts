export type RankResponse = {
  asin: string;
  keyword: string;
  marketplace: string;
  department: string;
  position: number | null;
  pageNumber: number | null;
  pagesScanned: number;
};

export async function getRank(
  asin: string,
  keyword: string,
  marketplace = "amazon.com",
  maxPages = 3,
  department = "stripbooks"
): Promise<RankResponse> {
  const res = await fetch("/api/rank", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ asin, keyword, marketplace, maxPages, department }),
  });
  if (!res.ok) throw new Error(`Rank API failed: ${res.status}`);
  return res.json();
}
