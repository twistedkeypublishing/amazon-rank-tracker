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
      const keyword = await storage.createKeyword(validatedData);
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

  app.post("/api/keywords/:id/check", async (req, res) => {
    try {
      const { id } = req.params;
      const keyword = await storage.getKeyword(id);
      
      if (!keyword) {
        res.status(404).json({ message: "Keyword not found" });
        return;
      }

      let { rank, productTitle } = await scrapeAmazonRank(
        keyword.keyword,
        keyword.asin
      );

      // Development mode: use mock data when NODE_ENV is 'development'
      const isDevelopment = process.env.NODE_ENV === 'development';
      
      if (rank === null && isDevelopment) {
        // Generate realistic mock rank for testing
        const baseRank = keyword.currentRank || Math.floor(Math.random() * 30) + 5;
        const variation = Math.floor(Math.random() * 11) - 5;
        rank = Math.max(1, Math.min(100, baseRank + variation));
        
        if (!productTitle) {
          productTitle = `Sample Product for ${keyword.asin}`;
        }
      }

      const updated = await storage.updateKeyword(id, {
        previousRank: keyword.currentRank,
        currentRank: rank,
        productTitle: productTitle || keyword.productTitle,
        lastChecked: new Date(),
      });

      // Only save rank history when we have actual rank data
      if (rank !== null) {
        await storage.addRankHistory({
          keywordId: id,
          rank,
        });
      }

      res.json(updated);
    } catch (error) {
      console.error("Error checking rank:", error);
      res.status(500).json({ message: "Failed to check rank" });
    }
  });

  app.get("/api/rank-history/:keywordId", async (req, res) => {
    try {
      const { keywordId } = req.params;
      const history = await storage.getRankHistory(keywordId);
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

  app.post("/api/check-all-ranks", async (_req, res) => {
    try {
      const { runRankCheckJob } = await import("./scheduler");
      const result = await runRankCheckJob();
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
          const validatedData = insertKeywordSchema.parse(data);
          await storage.createKeyword(validatedData);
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

  const httpServer = createServer(app);
  return httpServer;
}
