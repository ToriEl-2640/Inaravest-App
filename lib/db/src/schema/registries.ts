import {
  pgTable,
  text,
  uuid,
  numeric,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const occasionValues = [
  "wedding",
  "graduation",
  "baby_arrival",
  "business_launch",
  "housewarming",
  "birthday",
  "retirement",
  "custom",
] as const;

export const investmentTypeValues = [
  "stocks_etfs",
  "high_yield_savings",
  "business_capital",
  "crypto",
] as const;

export const registriesTable = pgTable("registries", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  editToken: text("edit_token").notNull(),
  occasion: text("occasion").notNull(),
  customOccasionLabel: text("custom_occasion_label"),
  title: text("title").notNull(),
  description: text("description").notNull(),
  goalAmount: numeric("goal_amount", { precision: 14, scale: 2 }).notNull(),
  investmentType: text("investment_type").notNull(),
  creatorName: text("creator_name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const contributionsTable = pgTable("contributions", {
  id: uuid("id").primaryKey().defaultRandom(),
  registryId: uuid("registry_id")
    .notNull()
    .references(() => registriesTable.id, { onDelete: "cascade" }),
  contributorName: text("contributor_name").notNull().default("Anonymous"),
  amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
  message: text("message"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertRegistrySchema = createInsertSchema(registriesTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertRegistry = z.infer<typeof insertRegistrySchema>;
export type Registry = typeof registriesTable.$inferSelect;

export const insertContributionSchema = createInsertSchema(
  contributionsTable,
).omit({ id: true, createdAt: true });
export type InsertContribution = z.infer<typeof insertContributionSchema>;
export type Contribution = typeof contributionsTable.$inferSelect;
