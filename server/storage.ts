import {
  keywords,
  rankHistory,
  type Keyword,
  type InsertKeyword,
  type RankHistory,
  type InsertRankHistory,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getAllKeywords(): Promise<Keyword[]>;
  getKeyword(id: string): Promise<Keyword | undefined>;
  createKeyword(keyword: InsertKeyword): Promise<Keyword>;
  updateKeyword(id: string, updates: Partial<Keyword>): Promise<Keyword | undefined>;
  deleteKeyword(id: string): Promise<boolean>;
  
  getRankHistory(keywordId: string): Promise<RankHistory[]>;
  addRankHistory(history: InsertRankHistory): Promise<RankHistory>;
}

export class DatabaseStorage implements IStorage {
  async getAllKeywords(): Promise<Keyword[]> {
    return await db.select().from(keywords);
  }

  async getKeyword(id: string): Promise<Keyword | undefined> {
    const [keyword] = await db.select().from(keywords).where(eq(keywords.id, id));
    return keyword || undefined;
  }

  async createKeyword(insertKeyword: InsertKeyword): Promise<Keyword> {
    const [keyword] = await db
      .insert(keywords)
      .values(insertKeyword)
      .returning();
    return keyword;
  }

  async updateKeyword(id: string, updates: Partial<Keyword>): Promise<Keyword | undefined> {
    const [updated] = await db
      .update(keywords)
      .set(updates)
      .where(eq(keywords.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteKeyword(id: string): Promise<boolean> {
    const result = await db.delete(keywords).where(eq(keywords.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }

  async getRankHistory(keywordId: string): Promise<RankHistory[]> {
    return await db
      .select()
      .from(rankHistory)
      .where(eq(rankHistory.keywordId, keywordId))
      .orderBy(rankHistory.checkedAt);
  }

  async addRankHistory(insertHistory: InsertRankHistory): Promise<RankHistory> {
    const [history] = await db
      .insert(rankHistory)
      .values({
        keywordId: insertHistory.keywordId,
        rank: insertHistory.rank ?? null,
      })
      .returning();
    return history;
  }
}

export const storage = new DatabaseStorage();
