import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  decimal,
  text,
  boolean,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  phoneNumber: varchar("phone_number"),
  pin: varchar("pin"), // Hashed PIN for transactions
  mainBalance: decimal("main_balance", { precision: 12, scale: 2 }).default('0.00'),
  savingsBalance: decimal("savings_balance", { precision: 12, scale: 2 }).default('0.00'),
  investmentBalance: decimal("investment_balance", { precision: 12, scale: 2 }).default('0.00'),
  isVerified: boolean("is_verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Transaction types
export const transactionTypeEnum = pgEnum('transaction_type', [
  'transfer_in',
  'transfer_out', 
  'bill_payment',
  'airtime_topup',
  'savings_deposit',
  'savings_withdrawal',
  'investment',
  'cashback',
  'group_savings'
]);

// Transaction status
export const transactionStatusEnum = pgEnum('transaction_status', [
  'pending',
  'completed',
  'failed',
  'cancelled'
]);

// Transactions table
export const transactions = pgTable("transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: transactionTypeEnum("type").notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  description: text("description").notNull(),
  recipientPhone: varchar("recipient_phone"),
  recipientName: varchar("recipient_name"),
  status: transactionStatusEnum("status").default('pending'),
  reference: varchar("reference").unique(),
  metadata: jsonb("metadata"), // For additional transaction data
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Savings goals
export const savingsGoals = pgTable("savings_goals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: varchar("name").notNull(),
  targetAmount: decimal("target_amount", { precision: 12, scale: 2 }).notNull(),
  currentAmount: decimal("current_amount", { precision: 12, scale: 2 }).default('0.00'),
  interestRate: decimal("interest_rate", { precision: 5, scale: 2 }).default('5.20'), // APY
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Group savings (Ajo/Esusu)
export const groupSavings = pgTable("group_savings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  adminId: varchar("admin_id").notNull().references(() => users.id),
  contributionAmount: decimal("contribution_amount", { precision: 12, scale: 2 }).notNull(),
  frequency: varchar("frequency").notNull(), // monthly, weekly, etc.
  nextContributionDate: timestamp("next_contribution_date"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Group savings members
export const groupSavingsMembers = pgTable("group_savings_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  groupId: varchar("group_id").notNull().references(() => groupSavings.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  totalContributed: decimal("total_contributed", { precision: 12, scale: 2 }).default('0.00'),
  joinedAt: timestamp("joined_at").defaultNow(),
});

// Virtual cards
export const virtualCards = pgTable("virtual_cards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  cardNumber: varchar("card_number").notNull(), // Encrypted/masked
  expiryMonth: varchar("expiry_month").notNull(),
  expiryYear: varchar("expiry_year").notNull(),
  cvv: varchar("cvv").notNull(), // Encrypted
  isActive: boolean("is_active").default(true),
  dailyLimit: decimal("daily_limit", { precision: 10, scale: 2 }).default('100000.00'),
  monthlyLimit: decimal("monthly_limit", { precision: 12, scale: 2 }).default('1000000.00'),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  transactions: many(transactions),
  savingsGoals: many(savingsGoals),
  groupSavingsOwned: many(groupSavings, { relationName: "adminGroups" }),
  groupSavingsMemberships: many(groupSavingsMembers),
  virtualCards: many(virtualCards),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  user: one(users, {
    fields: [transactions.userId],
    references: [users.id],
  }),
}));

export const savingsGoalsRelations = relations(savingsGoals, ({ one }) => ({
  user: one(users, {
    fields: [savingsGoals.userId],
    references: [users.id],
  }),
}));

export const groupSavingsRelations = relations(groupSavings, ({ one, many }) => ({
  admin: one(users, {
    fields: [groupSavings.adminId],
    references: [users.id],
    relationName: "adminGroups",
  }),
  members: many(groupSavingsMembers),
}));

export const groupSavingsMembersRelations = relations(groupSavingsMembers, ({ one }) => ({
  group: one(groupSavings, {
    fields: [groupSavingsMembers.groupId],
    references: [groupSavings.id],
  }),
  user: one(users, {
    fields: [groupSavingsMembers.userId],
    references: [users.id],
  }),
}));

export const virtualCardsRelations = relations(virtualCards, ({ one }) => ({
  user: one(users, {
    fields: [virtualCards.userId],
    references: [users.id],
  }),
}));

// Schemas for validation
export const upsertUserSchema = createInsertSchema(users).pick({
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
});

export const createTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  pin: z.string().min(4).max(6), // PIN for transaction authorization
});

export const updateBalanceSchema = z.object({
  amount: z.string().regex(/^\d+(\.\d{1,2})?$/),
  type: z.enum(['add', 'subtract']),
  pin: z.string().min(4).max(6),
});

export const setupPinSchema = z.object({
  pin: z.string().min(4).max(6),
  confirmPin: z.string().min(4).max(6),
}).refine((data) => data.pin === data.confirmPin, {
  message: "PINs don't match",
  path: ["confirmPin"],
});

export const createSavingsGoalSchema = createInsertSchema(savingsGoals).omit({
  id: true,
  userId: true,
  currentAmount: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof createTransactionSchema>;
export type SavingsGoal = typeof savingsGoals.$inferSelect;
export type InsertSavingsGoal = z.infer<typeof createSavingsGoalSchema>;
export type GroupSavings = typeof groupSavings.$inferSelect;
export type GroupSavingsMember = typeof groupSavingsMembers.$inferSelect;
export type VirtualCard = typeof virtualCards.$inferSelect;
