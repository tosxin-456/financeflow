import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import MobileNav from "@/components/mobile-nav";
import Sidebar from "@/components/sidebar";
import BottomNav from "@/components/bottom-nav";
import BalanceCard from "@/components/balance-card";
import QuickActions from "@/components/quick-actions";
import TransactionList from "@/components/transaction-list";
import SavingsOverview from "@/components/savings-overview";
import VirtualCardComponent from "@/components/virtual-card";
import FloatingActionButton from "@/components/floating-action-button";
import { type User, type Transaction, type VirtualCard } from "@shared/schema";

export default function Dashboard() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: transactions = [], isLoading: transactionsLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
    enabled: !!user,
    retry: false,
    meta: {
      onError: (error: Error) => {
        if (isUnauthorizedError(error)) {
          toast({
            title: "Unauthorized",
            description: "You are logged out. Logging in again...",
            variant: "destructive",
          });
          setTimeout(() => {
            window.location.href = "/api/login";
          }, 500);
          return;
        }
      },
    },
  });

  const { data: virtualCard } = useQuery<VirtualCard | null>({
    queryKey: ["/api/cards/virtual"],
    enabled: !!user,
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-tasiri-orange to-african-gold rounded-xl flex items-center justify-center mx-auto mb-4">
            <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-neutral-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const userName = user.firstName || user.email?.split('@')[0] || "User";

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Mobile Navigation */}
      <MobileNav user={user} />

      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="lg:pl-72 flex flex-col flex-1">
        <main className="flex-1 pt-16 lg:pt-0">
          <div className="py-6 px-4 sm:px-6 lg:px-8">
            {/* Welcome Section */}
            <div className="mb-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-neutral-900" data-testid="text-greeting">
                    {getGreeting()}, {userName}! 👋
                  </h1>
                  <p className="mt-1 text-sm text-neutral-600">Welcome back to your financial dashboard</p>
                </div>
                <div className="mt-4 sm:mt-0 flex space-x-3">
                  <button 
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-tasiri-orange hover:bg-orange-600 transition-colors"
                    onClick={() => setLocation("/transfers")}
                    data-testid="button-quick-send"
                  >
                    <i className="fas fa-paper-plane mr-2"></i>
                    Quick Send
                  </button>
                  <button 
                    className="inline-flex items-center px-4 py-2 border border-neutral-300 text-sm font-medium rounded-lg text-neutral-700 bg-white hover:bg-neutral-50 transition-colors"
                    data-testid="button-request-money"
                  >
                    <i className="fas fa-hand-holding-usd mr-2"></i>
                    Request
                  </button>
                </div>
              </div>
            </div>

            {/* Balance Cards */}
            <BalanceCard user={user} />

            {/* Quick Actions */}
            <QuickActions />

            {/* Recent Transactions & Savings Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <TransactionList transactions={transactions} isLoading={transactionsLoading} />
              <SavingsOverview user={user} />
            </div>

            {/* Virtual Card Section */}
            <VirtualCardComponent card={virtualCard} user={user} />
          </div>
        </main>
      </div>

      {/* Bottom Navigation (Mobile) */}
      <BottomNav />

      {/* Floating Action Button */}
      <FloatingActionButton />
    </div>
  );
}
