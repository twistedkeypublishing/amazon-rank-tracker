import * as cheerio from "cheerio";

interface ScrapeResult {
  rank: number | null;
  productTitle: string | null;
}

const INDEX_MAP = {
  books: "stripbooks",
  kindle: "digital-text",
} as const;

export async function scrapeAmazonRank(
  keyword: string,
  targetAsin: string,
  marketplace: string = "amazon.com",
  department: "books" | "kindle" = "books"
): Promise<ScrapeResult> {
  try {
    const index = INDEX_MAP[department];
    const searchUrl = `https://www.${marketplace}/s?k=${encodeURIComponent(keyword)}&i=${index}`;
    
    const response = await fetch(searchUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
      },
      signal: AbortSignal.timeout(10000), // 10 second timeout
    });

    if (!response.ok) {
      console.error(`Amazon returned status ${response.status}`);
      return { rank: null, productTitle: null };
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    let rank: number | null = null;
    let productTitle: string | null = null;
    let position = 0;

    $('[data-component-type="s-search-result"]').each((_, element) => {
      position++;
      
      const asinAttr = $(element).attr("data-asin");
      
      if (asinAttr === targetAsin) {
        rank = position;
        
        const titleElement = $(element).find("h2 a span");
        productTitle = titleElement.text().trim() || null;
        
        return false;
      }
    });

    return { rank, productTitle };
  } catch (error) {
    console.error("Error scraping Amazon:", error);
    return { rank: null, productTitle: null };
  }
}
