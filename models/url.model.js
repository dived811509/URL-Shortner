import { pgTable, uuid, varchar, text, timestamp } from "drizzle-orm/pg-core";
import { userTable } from "./user.model.js  ";
export const urlsTable = pgTable("urls", {
  id: uuid().defaultRandom().primaryKey(),
  code: varchar("code", { length: 10 }).notNull(),
  targetUrl: text("target_url").notNull(),
  userId: uuid("user_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
