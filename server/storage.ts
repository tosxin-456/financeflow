import {
  users,
  transactions,
  savingsGoals,
  groupSavings,
  groupSavingsMembers,
  virtualCards,
  type User,
  type UpsertUser,
  type Transaction,
  type InsertTransaction,
  type SavingsGoal,
  type InsertSavingsGoal,
  type GroupSavings,
  type VirtualCard,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";
import bcrypt from "bcrypt";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // PIN operations
  setupPin(userId: string, pin: string): Promise<void>;
  verifyPin(userId: string, pin: string): Promise<boolean>;
  
  // Balance operations
  updateBalance(userId: string, amount: string, type: 'add' | 'subtract'): Promise<User>;
  
  // Transaction operations
  createTransaction(transaction: Omit<InsertTransaction, 'pin'>): Promise<Transaction>;
  getUserTransactions(userId: string, limit?: number): Promise<Transaction[]>;
  getTransaction(id: string): Promise<Transaction | undefined>;
  
  // Savings operations
  createSavingsGoal(userId: string, goal: InsertSavingsGoal): Promise<SavingsGoal>;
  getUserSavingsGoals(userId: string): Promise<SavingsGoal[]>;
  
  // Virtual card operations
  createVirtualCard(userId: string): Promise<VirtualCard>;
  getUserVirtualCard(userId: string): Promise<VirtualCard | undefined>;
  
  // Group savings operations
  getUserGroupSavings(userId: string): Promise<GroupSavings[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // PIN operations
  async setupPin(userId: string, pin: string): Promise<void> {
    const hashedPin = await bcrypt.hash(pin, 10);
    await db
      .update(users)
      .set({ pin: hashedPin, updatedAt: new Date() })
      .where(eq(users.id, userId));
  }

  async verifyPin(userId: string, pin: string): Promise<boolean> {
    const [user] = await db
      .select({ pin: users.pin })
      .from(users)
      .where(eq(users.id, userId));
    
    if (!user?.pin) return false;
    return await bcrypt.compare(pin, user.pin);
  }

  // Balance operations
  async updateBalance(userId: string, amount: string, type: 'add' | 'subtract'): Promise<User> {
    const amountValue = parseFloat(amount);
    const operation = type === 'add' ? sql`${users.mainBalance} + ${amountValue}` : sql`${users.mainBalance} - ${amountValue}`;
    
    const [user] = await db
      .update(users)
      .set({ 
        mainBalance: operation,
        updatedAt: new Date() 
      })
      .where(eq(users.id, userId))
      .returning();
    
    return user;
  }

  // Transaction operations
  async createTransaction(transaction: Omit<InsertTransaction, 'pin'>): Promise<Transaction> {
    const reference = `TXN${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    
    const [newTransaction] = await db
      .insert(transactions)
      .values({
        ...transaction,
        reference,
        status: 'completed', // Mock all transactions as successful for MVP
      })
      .returning();
    
    return newTransaction;
  }

  async getUserTransactions(userId: string, limit = 10): Promise<Transaction[]> {
    return await db
      .select()
      .from(transactions)
      .where(eq(transactions.userId, userId))
      .orderBy(desc(transactions.createdAt))
      .limit(limit);
  }

  async getTransaction(id: string): Promise<Transaction | undefined> {
    const [transaction] = await db
      .select()
      .from(transactions)
      .where(eq(transactions.id, id));
    return transaction;
  }

  // Savings operations
  async createSavingsGoal(userId: string, goal: InsertSavingsGoal): Promise<SavingsGoal> {
    const [newGoal] = await db
      .insert(savingsGoals)
      .values({
        ...goal,
        userId,
      })
      .returning();
    
    return newGoal;
  }

  async getUserSavingsGoals(userId: string): Promise<SavingsGoal[]> {
    return await db
      .select()
      .from(savingsGoals)
      .where(and(eq(savingsGoals.userId, userId), eq(savingsGoals.isActive, true)))
      .orderBy(desc(savingsGoals.createdAt));
  }

  // Virtual card operations
  async createVirtualCard(userId: string): Promise<VirtualCard> {
    // Generate mock card details (in production, integrate with card provider)
    const cardNumber = `4829${Math.random().toString().substr(2, 12)}`;
    const expiryMonth = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const expiryYear = String(new Date().getFullYear() + 3);
    const cvv = Math.floor(Math.random() * 900 + 100).toString();
    
    const [card] = await db
      .insert(virtualCards)
      .values({
        userId,
        cardNumber: `****-****-****-${cardNumber.slice(-4)}`, // Masked for display
        expiryMonth,
        expiryYear,
        cvv: '***', // Masked for display
      })
      .returning();
    
    return card;
  }

  async getUserVirtualCard(userId: string): Promise<VirtualCard | undefined> {
    const [card] = await db
      .select()
      .from(virtualCards)
      .where(and(eq(virtualCards.userId, userId), eq(virtualCards.isActive, true)));
    return card;
  }

  // Group savings operations
  async getUserGroupSavings(userId: string): Promise<GroupSavings[]> {
    return await db
      .select({
        id: groupSavings.id,
        name: groupSavings.name,
        description: groupSavings.description,
        adminId: groupSavings.adminId,
        contributionAmount: groupSavings.contributionAmount,
        frequency: groupSavings.frequency,
        nextContributionDate: groupSavings.nextContributionDate,
        isActive: groupSavings.isActive,
        createdAt: groupSavings.createdAt,
        updatedAt: groupSavings.updatedAt,
      })
      .from(groupSavings)
      .innerJoin(groupSavingsMembers, eq(groupSavings.id, groupSavingsMembers.groupId))
      .where(and(
        eq(groupSavingsMembers.userId, userId),
        eq(groupSavings.isActive, true)
      ));
  }
}

export const storage = new DatabaseStorage();
