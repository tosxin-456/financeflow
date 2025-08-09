import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  createTransactionSchema, 
  updateBalanceSchema, 
  setupPinSchema,
  createSavingsGoalSchema 
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // PIN routes
  app.post('/api/pin/setup', isAuthenticated, async (req: any, res) => {
    try {
      const { pin, confirmPin } = setupPinSchema.parse(req.body);
      const userId = req.user.claims.sub;
      
      if (pin !== confirmPin) {
        return res.status(400).json({ message: "PINs don't match" });
      }
      
      await storage.setupPin(userId, pin);
      res.json({ message: "PIN setup successful" });
    } catch (error) {
      console.error("Error setting up PIN:", error);
      res.status(500).json({ message: "Failed to setup PIN" });
    }
  });

  app.post('/api/pin/verify', isAuthenticated, async (req: any, res) => {
    try {
      const { pin } = z.object({ pin: z.string() }).parse(req.body);
      const userId = req.user.claims.sub;
      
      const isValid = await storage.verifyPin(userId, pin);
      res.json({ valid: isValid });
    } catch (error) {
      console.error("Error verifying PIN:", error);
      res.status(500).json({ message: "Failed to verify PIN" });
    }
  });

  // Balance routes
  app.post('/api/balance/update', isAuthenticated, async (req: any, res) => {
    try {
      const { amount, type, pin } = updateBalanceSchema.parse(req.body);
      const userId = req.user.claims.sub;
      
      // Verify PIN
      const isPinValid = await storage.verifyPin(userId, pin);
      if (!isPinValid) {
        return res.status(401).json({ message: "Invalid PIN" });
      }
      
      const user = await storage.updateBalance(userId, amount, type);
      res.json(user);
    } catch (error) {
      console.error("Error updating balance:", error);
      res.status(500).json({ message: "Failed to update balance" });
    }
  });

  // Transaction routes
  app.post('/api/transactions', isAuthenticated, async (req: any, res) => {
    try {
      const { pin, ...transactionData } = createTransactionSchema.parse(req.body);
      const userId = req.user.claims.sub;
      
      // Verify PIN
      const isPinValid = await storage.verifyPin(userId, pin);
      if (!isPinValid) {
        return res.status(401).json({ message: "Invalid PIN" });
      }
      
      const transaction = await storage.createTransaction({
        ...transactionData,
        userId,
      });
      
      // Update balance based on transaction type
      if (transactionData.type === 'transfer_out' || transactionData.type === 'bill_payment') {
        await storage.updateBalance(userId, transactionData.amount, 'subtract');
      } else if (transactionData.type === 'transfer_in' || transactionData.type === 'cashback') {
        await storage.updateBalance(userId, transactionData.amount, 'add');
      }
      
      res.json(transaction);
    } catch (error) {
      console.error("Error creating transaction:", error);
      res.status(500).json({ message: "Failed to create transaction" });
    }
  });

  app.get('/api/transactions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      
      const transactions = await storage.getUserTransactions(userId, limit);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  app.get('/api/transactions/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const transaction = await storage.getTransaction(id);
      
      if (!transaction) {
        return res.status(404).json({ message: "Transaction not found" });
      }
      
      res.json(transaction);
    } catch (error) {
      console.error("Error fetching transaction:", error);
      res.status(500).json({ message: "Failed to fetch transaction" });
    }
  });

  // Savings routes
  app.post('/api/savings/goals', isAuthenticated, async (req: any, res) => {
    try {
      const goalData = createSavingsGoalSchema.parse(req.body);
      const userId = req.user.claims.sub;
      
      const goal = await storage.createSavingsGoal(userId, goalData);
      res.json(goal);
    } catch (error) {
      console.error("Error creating savings goal:", error);
      res.status(500).json({ message: "Failed to create savings goal" });
    }
  });

  app.get('/api/savings/goals', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const goals = await storage.getUserSavingsGoals(userId);
      res.json(goals);
    } catch (error) {
      console.error("Error fetching savings goals:", error);
      res.status(500).json({ message: "Failed to fetch savings goals" });
    }
  });

  // Virtual card routes
  app.post('/api/cards/virtual', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Check if user already has a card
      const existingCard = await storage.getUserVirtualCard(userId);
      if (existingCard) {
        return res.status(400).json({ message: "User already has a virtual card" });
      }
      
      const card = await storage.createVirtualCard(userId);
      res.json(card);
    } catch (error) {
      console.error("Error creating virtual card:", error);
      res.status(500).json({ message: "Failed to create virtual card" });
    }
  });

  app.get('/api/cards/virtual', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const card = await storage.getUserVirtualCard(userId);
      res.json(card);
    } catch (error) {
      console.error("Error fetching virtual card:", error);
      res.status(500).json({ message: "Failed to fetch virtual card" });
    }
  });

  // Group savings routes
  app.get('/api/group-savings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const groups = await storage.getUserGroupSavings(userId);
      res.json(groups);
    } catch (error) {
      console.error("Error fetching group savings:", error);
      res.status(500).json({ message: "Failed to fetch group savings" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
