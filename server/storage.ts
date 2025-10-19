import {
  keywords,
  products,
  rankHistory,
  type Keyword,
  type InsertKeyword,
  type Product,
  type InsertProduct,
  type RankHistory,
  type InsertRankHistory,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql } from "drizzle-orm";

export interface IStorage {
  getAllKeywords(): Promise<(Keyword & { products: Product[] })[]>;
  getKeyword(id: string): Promise<(Keyword & { products: Product[] }) | undefined>;
  createKeyword(keyword: string, asins: string[]): Promise<Keyword>;
  deleteKeyword(id: string): Promise<boolean>;
  
  getProduct(id: string): Promise<Product | undefined>;
  updateProduct(id: string, updates: Partial<Product>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;
  
  getRankHistory(productId: string): Promise<RankHistory[]>;
  addRankHistory(history: InsertRankHistory): Promise<RankHistory>;
}

export class DatabaseStorage implements IStorage {
  async getAllKeywords(): Promise<(Keyword & { products: Product[] })[]> {
    const keywordsList = await db.select().from(keywords);
    
    const keywordsWithProducts = await Promise.all(
      keywordsList.map(async (keyword) => {
        const productsList = await db
          .select()
          .from(products)
          .where(eq(products.keywordId, keyword.id));
        
        return {
          ...keyword,
          products: productsList,
        };
      })
    );
    
    return keywordsWithProducts;
  }

  async getKeyword(id: string): Promise<(Keyword & { products: Product[] }) | undefined> {
    const [keyword] = await db.select().from(keywords).where(eq(keywords.id, id));
    if (!keyword) return undefined;
    
    const productsList = await db
      .select()
      .from(products)
      .where(eq(products.keywordId, keyword.id));
    
    return {
      ...keyword,
      products: productsList,
    };
  }

  async createKeyword(keyword: string, asins: string[]): Promise<Keyword> {
    const [newKeyword] = await db
      .insert(keywords)
      .values({ keyword })
      .returning();
    
    for (const asin of asins) {
      await db.insert(products).values({
        keywordId: newKeyword.id,
        asin,
      });
    }
    
    return newKeyword;
  }

  async deleteKeyword(id: string): Promise<boolean> {
    const result = await db.delete(keywords).where(eq(keywords.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product || undefined;
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | undefined> {
    const [updated] = await db
      .update(products)
      .set(updates)
      .where(eq(products.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteProduct(id: string): Promise<boolean> {
    const result = await db.delete(products).where(eq(products.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }

  async getRankHistory(productId: string): Promise<RankHistory[]> {
    return await db
      .select()
      .from(rankHistory)
      .where(eq(rankHistory.productId, productId))
      .orderBy(rankHistory.checkedAt);
  }

  async addRankHistory(insertHistory: InsertRankHistory): Promise<RankHistory> {
    const [history] = await db
      .insert(rankHistory)
      .values({
        productId: insertHistory.productId,
        rank: insertHistory.rank ?? null,
      })
      .returning();
    return history;
  }
}

export const storage = new DatabaseStorage();
