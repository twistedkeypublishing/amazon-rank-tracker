import { Router } from "express";
import { checkKeywordRank } from "../services/rankChecker";

const router = Router();

/**
 * POST /api/rank
 * body: { asin: string, keyword: string, marketplace?: string, maxPages?: number }
 */
router.post("/rank", async (req, res) => {
  const {
    asin,
    keyword,
    marketplace = "amazon.com",
    maxPages = 3,
  } = req.body || {};
  if (!asin || !keyword)
    return res.status(400).json({ error: "asin and keyword required" });

  const result = await checkKeywordRank({
    asin,
    keyword,
    domain: marketplace,
    maxPages,
  });

  res.json({ asin, keyword, marketplace, ...result });
});

export default router;
