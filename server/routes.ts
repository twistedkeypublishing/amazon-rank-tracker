import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertKeywordSchema } from "@shared/schema";
import { scrapeAmazonRank } from "./scraper";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  app.get("/api/keywords", async (_req, res) => {
    try {
      const keywords = await storage.getAllKeywords();
      res.json(keywords);
    } catch (error) {
      console.error("Error fetching keywords:", error);
      res.status(500).json({ message: "Failed to fetch keywords" });
    }
  });

  app.post("/api/keywords", async (req, res) => {
    try {
      const validatedData = insertKeywordSchema.parse(req.body);
      const keyword = await storage.createKeyword(validatedData.keyword, validatedData.asins);
      res.status(201).json(keyword);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid input", errors: error.errors });
      } else {
        console.error("Error creating keyword:", error);
        res.status(500).json({ message: "Failed to create keyword" });
      }
    }
  });

  app.delete("/api/keywords/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteKeyword(id);
      
      if (!deleted) {
        res.status(404).json({ message: "Keyword not found" });
        return;
      }
      
      res.status(200).json({ message: "Keyword deleted successfully" });
    } catch (error) {
      console.error("Error deleting keyword:", error);
      res.status(500).json({ message: "Failed to delete keyword" });
    }
  });

  app.post("/api/products/:id/check", async (req, res) => {
    try {
      const { id } = req.params;
      const { department = "books", marketplace = "amazon.com" } = req.body || {};
      const product = await storage.getProduct(id);
      
      if (!product) {
        res.status(404).json({ message: "Product not found" });
        return;
      }

      const keywordData = await storage.getKeyword(product.keywordId);
      if (!keywordData) {
        res.status(404).json({ message: "Keyword not found" });
        return;
      }

      let { rank, productTitle } = await scrapeAmazonRank(
        keywordData.keyword,
        product.asin,
        marketplace,
        department as "books" | "kindle"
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

      const updated = await storage.updateProduct(id, {
        previousRank: product.currentRank ?? undefined,
        currentRank: rank ?? undefined,
        productTitle: productTitle || product.productTitle,
        lastChecked: new Date(),
      });

      if (rank !== null) {
        await storage.addRankHistory({
          productId: id,
          rank,
        });
      }

      res.json(updated);
    } catch (error) {
      console.error("Error checking rank:", error);
      res.status(500).json({ message: "Failed to check rank" });
    }
  });

  app.delete("/api/products/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteProduct(id);
      
      if (!deleted) {
        res.status(404).json({ message: "Product not found" });
        return;
      }
      
      res.status(200).json({ message: "Product deleted successfully" });
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(500).json({ message: "Failed to delete product" });
    }
  });

  app.get("/api/rank-history/:productId", async (req, res) => {
    try {
      const { productId } = req.params;
      const history = await storage.getRankHistory(productId);
      res.json(history);
    } catch (error) {
      console.error("Error fetching rank history:", error);
      res.status(500).json({ message: "Failed to fetch rank history" });
    }
  });

  app.get("/api/keywords/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const keyword = await storage.getKeyword(id);
      
      if (!keyword) {
        res.status(404).json({ message: "Keyword not found" });
        return;
      }
      
      res.json(keyword);
    } catch (error) {
      console.error("Error fetching keyword:", error);
      res.status(500).json({ message: "Failed to fetch keyword" });
    }
  });

  app.post("/api/check-all-ranks", async (req, res) => {
    try {
      const { department = "books", marketplace = "amazon.com" } = req.body || {};
      
      // Debug logging
      console.log("[/api/check-all-ranks] params:", { department, marketplace });
      
      const { runRankCheckJob } = await import("./scheduler");
      const result = await runRankCheckJob(department as "books" | "kindle", marketplace);
      
      console.log("[/api/check-all-ranks] completed:", result);
      
      res.json({
        message: "Rank check completed",
        ...result,
      });
    } catch (error) {
      console.error("Error running rank check job:", error);
      res.status(500).json({ message: "Failed to run rank check job" });
    }
  });

  app.post("/api/keywords/bulk", async (req, res) => {
    try {
      const keywordsData = req.body;
      
      if (!Array.isArray(keywordsData)) {
        res.status(400).json({ message: "Request body must be an array" });
        return;
      }

      let successCount = 0;
      let failCount = 0;
      const errors: string[] = [];

      for (const data of keywordsData) {
        try {
          const validatedData = insertKeywordSchema.parse({
            keyword: data.keyword,
            asins: [data.asin],
          });
          await storage.createKeyword(validatedData.keyword, validatedData.asins);
          successCount++;
        } catch (error) {
          failCount++;
          if (error instanceof z.ZodError) {
            errors.push(`Invalid data for ${data.keyword || 'unknown'}: ${error.errors[0].message}`);
          } else {
            errors.push(`Failed to add ${data.keyword || 'unknown'}`);
          }
        }
      }

      res.status(201).json({
        success: successCount,
        failed: failCount,
        errors: errors.length > 0 ? errors : undefined,
      });
    } catch (error) {
      console.error("Error bulk importing keywords:", error);
      res.status(500).json({ message: "Failed to bulk import keywords" });
    }
  });

  app.post("/api/rank", async (req, res) => {
    try {
      const { asin, keyword, marketplace = "amazon.com", maxPages = 3, department = "books" } = req.body;

      // Debug logging as recommended in guide
      console.log("[/api/rank] params:", { asin, keyword, marketplace, department, maxPages });

      if (!asin || !keyword) {
        res.status(400).json({ message: "asin and keyword are required" });
        return;
      }

      const { checkKeywordRank } = await import("./services/rankChecker");
      const { position, pageNumber, pagesScanned } = await checkKeywordRank({
        asin,
        keyword,
        domain: marketplace,
        maxPages,
        department: department as "books" | "kindle",
      });

      // Log the result
      console.log("[/api/rank] result:", { asin, keyword, position, pageNumber, department });

      res.json({
        asin,
        keyword,
        marketplace,
        department,
        position,
        pageNumber,
        pagesScanned,
      });
    } catch (error) {
      console.error("Error checking rank via Playwright:", error);
      res.status(500).json({ message: "Failed to check rank" });
    }
  });

  app.get("/api/debug/serp", async (req, res) => {
    try {
      const { keyword, marketplace = "amazon.com", page = "1", department = "books" } = req.query as any;

      if (!keyword) {
        res.status(400).json({ error: "keyword parameter is required" });
        return;
      }

      const INDEX_MAP = { books: "stripbooks", kindle: "digital-text" };
      const index = INDEX_MAP[department as "books" | "kindle"] || "stripbooks";

      const { chromium } = await import("playwright");
      const browser = await chromium.launch({ headless: true });
      const ctx = await browser.newContext({ locale: "en-US" });
      const p = await ctx.newPage();

      const q = encodeURIComponent(keyword.trim());
      const url = `https://www.${marketplace}/s?k=${q}&i=${index}&language=en_US&page=${page}`;
      await p.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });

      // Scroll to load all items
      await p.evaluate(async () => {
        for (let i = 0; i < 6; i++) {
          window.scrollTo(0, document.body.scrollHeight);
          await new Promise((r) => setTimeout(r, 400));
        }
      });

      const data = await p.$$eval('[data-component-type="s-search-result"][data-asin]', (nodes) =>
        nodes.map((n) => ({
          asin: n.getAttribute("data-asin") || "",
          sponsored: !!(
            n.querySelector('span[aria-label="Sponsored"]') ||
            n.textContent?.toLowerCase().includes("sponsored")
          ),
          hidden: n.getAttribute("aria-hidden") === "true",
          title: n.querySelector("h2 a span")?.textContent?.trim() || "",
        }))
      );

      await browser.close();
      res.json({
        url,
        organic: data.filter((d) => d.asin && !d.sponsored && !d.hidden).slice(0, 80),
      });
    } catch (error) {
      console.error("Error in debug SERP endpoint:", error);
      res.status(500).json({ error: "Failed to fetch search results" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
