import { chromium, Browser } from "playwright";

type CheckParams = {
  asin: string;
  keyword: string;
  domain?: string; // e.g., "amazon.com"
  maxPages?: number; // how deep to scan
  delayMs?: number; // politeness delay between pages
  department?: "books" | "kindle"; // Books or Kindle Store
};

type RankResult = {
  position: number | null; // overall position (1-based)
  pageNumber: number | null; // which page it was found on
  pagesScanned: number; // how many pages were scanned
};

const INDEX_MAP = {
  books: "stripbooks",
  kindle: "digital-text",
} as const;

export async function checkKeywordRank({
  asin,
  keyword,
  domain = "amazon.com",
  maxPages = 3,
  delayMs = 1200,
  department = "books", // Default to Books department
}: CheckParams): Promise<RankResult> {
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
    const index = INDEX_MAP[department];
    
    for (let p = 1; p <= maxPages; p++) {
      const q = encodeURIComponent(keyword.trim());
      // Search in specific department (Books or Kindle) with neutral locale
      const url = `https://www.${domain}/s?k=${q}&i=${index}&language=en_US&page=${p}`;
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });

      // Scroll to trigger lazy-loaded results
      await page.evaluate(async () => {
        const delay = (ms: number) => new Promise(r => setTimeout(r, ms));
        let lastHeight = 0;
        for (let i = 0; i < 6; i++) {
          window.scrollTo(0, document.body.scrollHeight);
          await delay(600);
          const newHeight = document.body.scrollHeight;
          if (newHeight === lastHeight) break;
          lastHeight = newHeight;
        }
      });

      // Get only organic search result cards (not sponsored)
      const cards = await page.$$('[data-component-type="s-search-result"][data-asin]');
      
      const items = await Promise.all(
        cards.map(async (card) => {
          const cardAsin = await card.getAttribute("data-asin");
          // Check if this is a sponsored result
          const sponsoredBadge = await card.$('span[aria-label="Sponsored"], span:has-text("Sponsored")');
          const isSponsored = sponsoredBadge !== null;
          return { asin: cardAsin, isSponsored };
        })
      );

      // Filter to only organic results with valid ASINs
      const organicResults = items.filter((item) => item.asin && !item.isSponsored);

      // Count positions in organic results only
      for (const result of organicResults) {
        globalIndex += 1;
        if (result.asin === asin) {
          await ctx.close();
          await browser.close();
          return { 
            position: globalIndex, 
            pageNumber: p,
            pagesScanned: p 
          };
        }
      }

      if (p < maxPages) await page.waitForTimeout(delayMs); // be polite
    }

    await ctx.close();
    await browser.close();
    return { position: null, pageNumber: null, pagesScanned: maxPages };
  } catch (err) {
    if (browser) await browser.close();
    console.error("[rankChecker] error:", err);
    return { position: null, pageNumber: null, pagesScanned: 0 };
  }
}
