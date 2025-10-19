import {
  type Keyword,
  type InsertKeyword,
  type RankHistory,
  type InsertRankHistory,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getAllKeywords(): Promise<Keyword[]>;
  getKeyword(id: string): Promise<Keyword | undefined>;
  createKeyword(keyword: InsertKeyword): Promise<Keyword>;
  updateKeyword(id: string, updates: Partial<Keyword>): Promise<Keyword | undefined>;
  deleteKeyword(id: string): Promise<boolean>;
  
  getRankHistory(keywordId: string): Promise<RankHistory[]>;
  addRankHistory(history: InsertRankHistory): Promise<RankHistory>;
}

export class MemStorage implements IStorage {
  private keywords: Map<string, Keyword>;
  private rankHistory: Map<string, RankHistory>;

  constructor() {
    this.keywords = new Map();
    this.rankHistory = new Map();
  }

  async getAllKeywords(): Promise<Keyword[]> {
    return Array.from(this.keywords.values());
  }

  async getKeyword(id: string): Promise<Keyword | undefined> {
    return this.keywords.get(id);
  }

  async createKeyword(insertKeyword: InsertKeyword): Promise<Keyword> {
    const id = randomUUID();
    const keyword: Keyword = {
      ...insertKeyword,
      id,
      productTitle: null,
      currentRank: null,
      previousRank: null,
      lastChecked: null,
    };
    this.keywords.set(id, keyword);
    return keyword;
  }

  async updateKeyword(id: string, updates: Partial<Keyword>): Promise<Keyword | undefined> {
    const existing = this.keywords.get(id);
    if (!existing) {
      return undefined;
    }
    const updated = { ...existing, ...updates };
    this.keywords.set(id, updated);
    return updated;
  }

  async deleteKeyword(id: string): Promise<boolean> {
    const deleted = this.keywords.delete(id);
    
    // Also delete associated rank history
    const historyToDelete = Array.from(this.rankHistory.entries())
      .filter(([_, history]) => history.keywordId === id)
      .map(([id]) => id);
    
    historyToDelete.forEach(historyId => this.rankHistory.delete(historyId));
    
    return deleted;
  }

  async getRankHistory(keywordId: string): Promise<RankHistory[]> {
    return Array.from(this.rankHistory.values())
      .filter(history => history.keywordId === keywordId)
      .sort((a, b) => new Date(a.checkedAt).getTime() - new Date(b.checkedAt).getTime());
  }

  async addRankHistory(insertHistory: InsertRankHistory): Promise<RankHistory> {
    const id = randomUUID();
    const history: RankHistory = {
      id,
      keywordId: insertHistory.keywordId,
      rank: insertHistory.rank ?? null,
      checkedAt: new Date(),
    };
    this.rankHistory.set(id, history);
    return history;
  }
}

export const storage = new MemStorage();
