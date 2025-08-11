import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import MobileNav from "@/components/mobile-nav";
import Sidebar from "@/components/sidebar";
import BottomNav from "@/components/bottom-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { PiggyBank, Target, TrendingUp, Users, Plus } from "lucide-react";
import { type SavingsGoal, type GroupSavings } from "@shared/schema";

export default function Savings() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: savingsGoals = [], isLoading: goalsLoading } = useQuery<SavingsGoal[]>({
    queryKey: ["/api/savings/goals"],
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

  const { data: groupSavings = [] } = useQuery<GroupSavings[]>({
    queryKey: ["/api/group-savings"],
    enabled: !!user,
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-tasiri-green to-tasiri-blue rounded-xl flex items-center justify-center mx-auto mb-4">
            <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-neutral-600">Loading your savings...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const getProgressPercentage = (current: string | null, target: string | null) => {
    if (!current || !target) return 0;
    const currentAmount = parseFloat(current);
    const targetAmount = parseFloat(target);
    return Math.min((currentAmount / targetAmount) * 100, 100);
  };

  const getRemainingAmount = (current: string | null, target: string | null) => {
    if (!current || !target) return 0;
    const currentAmount = parseFloat(current);
    const targetAmount = parseFloat(target);
    return Math.max(targetAmount - currentAmount, 0);
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      <MobileNav user={user} />
      <Sidebar />

      <div className="lg:pl-72 flex flex-col flex-1">
        <main className="flex-1 pt-16 lg:pt-0">
          <div className="py-6 px-4 sm:px-6 lg:px-8">
            {/* Header */}
            <div className="mb-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-neutral-900" data-testid="text-savings-title">
                    Savings & Investments
                  </h1>
                  <p className="mt-1 text-sm text-neutral-600">
                    Grow your money with smart savings and investment strategies
                  </p>
                </div>
                <Button className="mt-4 sm:mt-0 bg-tasiri-green hover:bg-green-600" data-testid="button-create-goal">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Goal
                </Button>
              </div>
            </div>

            {/* Savings Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-neutral-600 text-sm font-medium">Total Savings</p>
                      <p className="text-2xl font-bold text-neutral-900 mt-2" data-testid="text-total-savings">
                        ₦{parseFloat(user?.savingsBalance || '0').toLocaleString()}
                      </p>
                      <p className="text-xs text-tasiri-green mt-1 font-medium">5.2% APY</p>
                    </div>
                    <div className="w-12 h-12 bg-tasiri-green bg-opacity-10 rounded-xl flex items-center justify-center">
                      <PiggyBank className="h-6 w-6 text-tasiri-green" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-neutral-600 text-sm font-medium">Active Goals</p>
                      <p className="text-2xl font-bold text-neutral-900 mt-2" data-testid="text-active-goals">
                        {savingsGoals.length}
                      </p>
                      <p className="text-xs text-tasiri-blue mt-1 font-medium">
                        {savingsGoals.filter(goal => parseFloat(goal.currentAmount || '0') >= parseFloat(goal.targetAmount || '0')).length} completed
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-tasiri-blue bg-opacity-10 rounded-xl flex items-center justify-center">
                      <Target className="h-6 w-6 text-tasiri-blue" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-neutral-600 text-sm font-medium">Investments</p>
                      <p className="text-2xl font-bold text-neutral-900 mt-2" data-testid="text-total-investments">
                        ₦{parseFloat(user?.investmentBalance || '0').toLocaleString()}
                      </p>
                      <p className="text-xs text-tasiri-purple mt-1 font-medium">+8.7% return</p>
                    </div>
                    <div className="w-12 h-12 bg-tasiri-purple bg-opacity-10 rounded-xl flex items-center justify-center">
                      <TrendingUp className="h-6 w-6 text-tasiri-purple" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Savings Goals */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Your Savings Goals</CardTitle>
              </CardHeader>
              <CardContent>
                {goalsLoading ? (
                  <div className="space-y-6">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="animate-pulse">
                        <div className="h-4 bg-neutral-200 rounded w-1/4 mb-2"></div>
                        <div className="h-2 bg-neutral-200 rounded w-full mb-2"></div>
                        <div className="h-3 bg-neutral-200 rounded w-1/3"></div>
                      </div>
                    ))}
                  </div>
                ) : savingsGoals.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-neutral-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                      <Target className="h-8 w-8 text-neutral-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-neutral-900 mb-2">No savings goals yet</h3>
                    <p className="text-neutral-600 mb-6">
                      Create your first savings goal to start building your future
                    </p>
                    <Button className="bg-tasiri-green hover:bg-green-600" data-testid="button-first-goal">
                      Create Your First Goal
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {savingsGoals.map((goal) => {
                      const progress = getProgressPercentage(goal.currentAmount, goal.targetAmount);
                      const remaining = getRemainingAmount(goal.currentAmount, goal.targetAmount);
                      
                      return (
                        <div key={goal.id} className="p-4 border border-neutral-100 rounded-xl" data-testid={`savings-goal-${goal.id}`}>
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-tasiri-green bg-opacity-10 rounded-lg flex items-center justify-center">
                                <PiggyBank className="h-4 w-4 text-tasiri-green" />
                              </div>
                              <div>
                                <p className="font-medium text-neutral-900" data-testid={`goal-name-${goal.id}`}>
                                  {goal.name}
                                </p>
                                <p className="text-xs text-neutral-600">
                                  {goal.interestRate}% APY
                                </p>
                              </div>
                            </div>
                            <p className="font-semibold text-neutral-900" data-testid={`goal-current-${goal.id}`}>
                              ₦{parseFloat(goal.currentAmount || '0').toLocaleString()}
                            </p>
                          </div>
                          
                          <Progress value={progress} className="h-2 mb-2" />
                          
                          <div className="flex justify-between text-xs text-neutral-600">
                            <span>₦{remaining.toLocaleString()} to reach ₦{parseFloat(goal.targetAmount || '0').toLocaleString()} goal</span>
                            <span>{progress.toFixed(1)}%</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Group Savings (Ajo) */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="h-5 w-5 mr-2" />
                  Group Savings (Ajo)
                </CardTitle>
              </CardHeader>
              <CardContent>
                {groupSavings.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-neutral-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                      <Users className="h-8 w-8 text-neutral-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-neutral-900 mb-2">No group savings yet</h3>
                    <p className="text-neutral-600 mb-6">
                      Join or create a group savings (Ajo) to save with friends and family
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                      <Button variant="outline" data-testid="button-join-group">
                        Join Group
                      </Button>
                      <Button className="bg-african-gold hover:bg-yellow-600" data-testid="button-create-group">
                        Create Group
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {groupSavings.map((group) => (
                      <div key={group.id} className="p-4 border border-neutral-100 rounded-xl" data-testid={`group-savings-${group.id}`}>
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-african-gold bg-opacity-10 rounded-lg flex items-center justify-center">
                              <Users className="h-4 w-4 text-african-gold" />
                            </div>
                            <div>
                              <p className="font-medium text-neutral-900" data-testid={`group-name-${group.id}`}>
                                {group.name}
                              </p>
                              <p className="text-xs text-neutral-600">
                                {group.frequency} contribution
                              </p>
                            </div>
                          </div>
                          <Badge className="bg-african-gold bg-opacity-20 text-african-gold" data-testid={`group-amount-${group.id}`}>
                            ₦{parseFloat(group.contributionAmount).toLocaleString()}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center justify-between text-xs text-neutral-600">
                          <span>
                            Next contribution: {group.nextContributionDate ? 
                              new Date(group.nextContributionDate).toLocaleDateString() : 'TBD'}
                          </span>
                          <span className="text-african-gold font-medium">
                            Active
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      <BottomNav />
    </div>
  );
}
