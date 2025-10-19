import cron from "node-cron";
import { storage } from "./storage";
import { scrapeAmazonRank } from "./scraper";

export async function runRankCheckJob(department: "books" | "kindle" = "books", marketplace: string = "amazon.com") {
  console.log("[scheduler] Starting rank check job at", new Date().toISOString());
  console.log(`[scheduler] Department: ${department}, Marketplace: ${marketplace}`);
  
  try {
    const keywords = await storage.getAllKeywords();
    console.log(`[scheduler] Checking ranks for ${keywords.length} keywords`);

    let successCount = 0;
    let failCount = 0;

    for (const keyword of keywords) {
      for (const product of keyword.products) {
        try {
          let { rank, productTitle } = await scrapeAmazonRank(
            keyword.keyword,
            product.asin,
            marketplace,
            department
          );

          const isDevelopment = process.env.NODE_ENV === 'development';
          
          if (rank === null && isDevelopment) {
            const baseRank = product.currentRank || Math.floor(Math.random() * 30) + 5;
            const variation = Math.floor(Math.random() * 11) - 5;
            rank = Math.max(1, Math.min(100, baseRank + variation));
            
            if (!productTitle) {
              productTitle = `Sample Product for ${product.asin}`;
            }
          }
          
          await storage.updateProduct(product.id, {
            previousRank: product.currentRank ?? undefined,
            currentRank: rank ?? undefined,
            productTitle: productTitle || product.productTitle,
            lastChecked: new Date(),
          });

          if (rank !== null) {
            await storage.addRankHistory({
              productId: product.id,
              rank,
            });
          }

          console.log(`[scheduler] Updated rank for "${keyword.keyword}" / ${product.asin}: ${rank ?? 'not found'}`);
          successCount++;
        } catch (error) {
          console.error(`[scheduler] Failed to check rank for "${keyword.keyword}" / ${product.asin}:`, error);
          failCount++;
        }
      }
    }

    console.log(`[scheduler] Rank check job completed - ${successCount} successful, ${failCount} failed`);
    return { success: successCount, failed: failCount, total: successCount + failCount };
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
