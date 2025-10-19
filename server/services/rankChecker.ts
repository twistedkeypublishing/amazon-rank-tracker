import { chromium, Browser } from "playwright";

type CheckParams = {
  asin: string;
  keyword: string;
  domain?: string; // e.g., "amazon.com"
  maxPages?: number; // how deep to scan
  delayMs?: number; // politeness delay between pages
};

export async function checkKeywordRank({
  asin,
  keyword,
  domain = "amazon.com",
  maxPages = 3,
  delayMs = 1200,
}: CheckParams): Promise<{ position: number | null; pagesScanned: number }> {
  let browser: Browser | null = null;
  try {
    browser = await chromium.launch({ headless: true });
    const ctx = await browser.newContext({
      userAgent:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36",
      locale: "en-US",
    });
    const page = await ctx.newPage();

    let globalIndex = 0;
    for (let p = 1; p <= maxPages; p++) {
      const q = encodeURIComponent(keyword.trim());
      const url = `https://www.${domain}/s?k=${q}&page=${p}`;
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });

      // Each search result on Amazon usually has a data-asin attribute
      const asins = await page.$$eval(
        "div[data-asin]",
        (nodes) => nodes.map((n) => n.getAttribute("data-asin") || ""),
      );

      // Count only non-empty ASINs (real result cards)
      for (const a of asins.filter(Boolean)) {
        globalIndex += 1;
        if (a === asin) {
          await ctx.close();
          await browser.close();
          return { position: globalIndex, pagesScanned: p };
        }
      }

      if (p < maxPages) await page.waitForTimeout(delayMs); // be polite
    }

    await ctx.close();
    await browser.close();
    return { position: null, pagesScanned: maxPages };
  } catch (err) {
    if (browser) await browser.close();
    console.error("[rankChecker] error:", err);
    return { position: null, pagesScanned: 0 };
  }
}
