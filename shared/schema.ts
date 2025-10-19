import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const keywords = pgTable("keywords", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  keyword: text("keyword").notNull().unique(),
});

export const keywordsRelations = relations(keywords, ({ many }) => ({
  products: many(products),
}));

export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  keywordId: varchar("keyword_id").notNull().references(() => keywords.id, { onDelete: "cascade" }),
  asin: text("asin").notNull(),
  productTitle: text("product_title"),
  currentRank: integer("current_rank"),
  previousRank: integer("previous_rank"),
  lastChecked: timestamp("last_checked"),
});

export const productsRelations = relations(products, ({ one, many }) => ({
  keyword: one(keywords, {
    fields: [products.keywordId],
    references: [keywords.id],
  }),
  rankHistory: many(rankHistory),
}));

export const rankHistory = pgTable("rank_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  rank: integer("rank"),
  checkedAt: timestamp("checked_at").notNull().default(sql`now()`),
});

export const rankHistoryRelations = relations(rankHistory, ({ one }) => ({
  product: one(products, {
    fields: [rankHistory.productId],
    references: [products.id],
  }),
}));

export const insertKeywordSchema = createInsertSchema(keywords).omit({
  id: true,
}).extend({
  keyword: z.string().min(1, "Keyword is required"),
  asins: z.array(z.string().regex(/^B[0-9A-Z]{9}$/, "ASIN must be in format B followed by 9 alphanumeric characters")).min(1, "At least one ASIN is required"),
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  currentRank: true,
  previousRank: true,
  lastChecked: true,
  productTitle: true,
}).extend({
  asin: z.string().regex(/^B[0-9A-Z]{9}$/, "ASIN must be in format B followed by 9 alphanumeric characters"),
});

export const insertRankHistorySchema = createInsertSchema(rankHistory).omit({
  id: true,
  checkedAt: true,
});

export type Keyword = typeof keywords.$inferSelect;
export type InsertKeyword = z.infer<typeof insertKeywordSchema>;
export type Product = typeof products.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type RankHistory = typeof rankHistory.$inferSelect;
export type InsertRankHistory = z.infer<typeof insertRankHistorySchema>;
