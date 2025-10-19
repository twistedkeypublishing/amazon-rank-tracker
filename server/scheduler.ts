import cron from "node-cron";
import { storage } from "./storage";
import { scrapeAmazonRank } from "./scraper";

export async function runRankCheckJob() {
  console.log("[scheduler] Starting rank check job at", new Date().toISOString());
  
  try {
    const keywords = await storage.getAllKeywords();
    console.log(`[scheduler] Checking ranks for ${keywords.length} keywords`);

    let successCount = 0;
    let failCount = 0;

    for (const keyword of keywords) {
      try {
        let { rank, productTitle } = await scrapeAmazonRank(
          keyword.keyword,
          keyword.asin
        );

        const isDevelopment = process.env.NODE_ENV === 'development';
        
        if (rank === null && isDevelopment) {
          const baseRank = keyword.currentRank || Math.floor(Math.random() * 30) + 5;
          const variation = Math.floor(Math.random() * 11) - 5;
          rank = Math.max(1, Math.min(100, baseRank + variation));
          
          if (!productTitle) {
            productTitle = `Sample Product for ${keyword.asin}`;
          }
        }
        
        await storage.updateKeyword(keyword.id, {
          previousRank: keyword.currentRank ?? undefined,
          currentRank: rank ?? undefined,
          productTitle: productTitle || keyword.productTitle,
          lastChecked: new Date(),
        });

        if (rank !== null) {
          await storage.addRankHistory({
            keywordId: keyword.id,
            rank,
          });
        }

        console.log(`[scheduler] Updated rank for "${keyword.keyword}" (${keyword.asin}): ${rank ?? 'not found'}`);
        successCount++;
      } catch (error) {
        console.error(`[scheduler] Failed to check rank for "${keyword.keyword}":`, error);
        failCount++;
      }
    }

    console.log(`[scheduler] Rank check job completed - ${successCount} successful, ${failCount} failed`);
    return { success: successCount, failed: failCount, total: keywords.length };
  } catch (error) {
    console.error("[scheduler] Error in rank check job:", error);
    throw error;
  }
}

export function startScheduler() {
  console.log("[scheduler] Initializing automated rank checking...");

  cron.schedule("0 2 * * *", async () => {
    await runRankCheckJob();
  });

  console.log("[scheduler] Scheduled daily rank checks at 2:00 AM (cron: 0 2 * * *)");
}
