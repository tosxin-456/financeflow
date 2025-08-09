import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { PiggyBank, Users, TrendingUp, Target } from "lucide-react";
import { type User, type SavingsGoal, type GroupSavings } from "@shared/schema";

interface SavingsOverviewProps {
  user: User;
}

export default function SavingsOverview({ user }: SavingsOverviewProps) {
  const { data: savingsGoals = [] } = useQuery<SavingsGoal[]>({
    queryKey: ["/api/savings/goals"],
    enabled: !!user,
    retry: false,
  });

  const { data: groupSavings = [] } = useQuery<GroupSavings[]>({
    queryKey: ["/api/group-savings"],
    enabled: !!user,
    retry: false,
  });

  const getProgressPercentage = (current: string, target: string) => {
    const currentAmount = parseFloat(current);
    const targetAmount = parseFloat(target);
    return Math.min((currentAmount / targetAmount) * 100, 100);
  };

  const getRemainingAmount = (current: string, target: string) => {
    const currentAmount = parseFloat(current);
    const targetAmount = parseFloat(target);
    return Math.max(targetAmount - currentAmount, 0);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Savings & Investments</CardTitle>
          <Button 
            variant="ghost" 
            size="sm"
            className="text-tasiri-orange hover:text-orange-600 hover:bg-orange-50"
            data-testid="button-manage-savings"
          >
            Manage
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Personal Savings */}
          <div className="p-4 border border-neutral-100 rounded-xl">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-tasiri-green bg-opacity-10 rounded-lg flex items-center justify-center">
                  <PiggyBank className="h-4 w-4 text-tasiri-green" />
                </div>
                <div>
                  <p className="font-medium text-neutral-900">Personal Savings</p>
                  <p className="text-xs text-neutral-600">5.2% APY</p>
                </div>
              </div>
              <p className="font-semibold text-neutral-900" data-testid="text-personal-savings-amount">
                ₦{parseFloat(user.savingsBalance || '0').toLocaleString()}
              </p>
            </div>
            
            {savingsGoals.length > 0 && (
              <>
                <Progress 
                  value={getProgressPercentage(savingsGoals[0].currentAmount, savingsGoals[0].targetAmount)} 
                  className="h-2 mb-2" 
                />
                <p className="text-xs text-neutral-600">
                  ₦{getRemainingAmount(savingsGoals[0].currentAmount, savingsGoals[0].targetAmount).toLocaleString()} to reach ₦{parseFloat(savingsGoals[0].targetAmount).toLocaleString()} goal
                </p>
              </>
            )}
          </div>

          {/* Group Savings (Ajo) */}
          {groupSavings.length > 0 ? (
            <div className="p-4 border border-neutral-100 rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-african-gold bg-opacity-10 rounded-lg flex items-center justify-center">
                    <Users className="h-4 w-4 text-african-gold" />
                  </div>
                  <div>
                    <p className="font-medium text-neutral-900">{groupSavings[0].name}</p>
                    <p className="text-xs text-neutral-600">{groupSavings[0].frequency} contribution</p>
                  </div>
                </div>
                <p className="font-semibold text-neutral-900" data-testid="text-group-savings-contribution">
                  ₦{parseFloat(groupSavings[0].contributionAmount).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center justify-between text-xs text-neutral-600">
                <span>
                  Next contribution: {groupSavings[0].nextContributionDate 
                    ? new Date(groupSavings[0].nextContributionDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                    : 'TBD'}
                </span>
                <span className="text-african-gold font-medium">Active</span>
              </div>
            </div>
          ) : (
            <div className="p-4 border border-neutral-100 rounded-xl">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-8 h-8 bg-african-gold bg-opacity-10 rounded-lg flex items-center justify-center">
                  <Users className="h-4 w-4 text-african-gold" />
                </div>
                <div>
                  <p className="font-medium text-neutral-900">Group Savings (Ajo)</p>
                  <p className="text-xs text-neutral-600">Join or create a group</p>
                </div>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full border-african-gold text-african-gold hover:bg-yellow-50"
                data-testid="button-join-ajo-group"
              >
                Join Ajo Group
              </Button>
            </div>
          )}

          {/* Investment Portfolio */}
          <div className="p-4 border border-neutral-100 rounded-xl">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-tasiri-purple bg-opacity-10 rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-4 w-4 text-tasiri-purple" />
                </div>
                <div>
                  <p className="font-medium text-neutral-900">Investment Portfolio</p>
                  <p className="text-xs text-neutral-600">Diversified fund</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-neutral-900" data-testid="text-investment-portfolio-amount">
                  ₦{parseFloat(user.investmentBalance || '0').toLocaleString()}
                </p>
                <p className="text-xs text-tasiri-green">+8.7% return</p>
              </div>
            </div>
            <div className="flex space-x-2 text-xs">
              <Badge className="bg-tasiri-blue bg-opacity-10 text-tasiri-blue border-0">
                Stocks 40%
              </Badge>
              <Badge className="bg-tasiri-green bg-opacity-10 text-tasiri-green border-0">
                Bonds 35%
              </Badge>
              <Badge className="bg-tasiri-purple bg-opacity-10 text-tasiri-purple border-0">
                REITs 25%
              </Badge>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex space-x-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="flex-1 border-tasiri-green text-tasiri-green hover:bg-green-50"
              data-testid="button-add-to-savings"
            >
              <PiggyBank className="h-4 w-4 mr-2" />
              Add to Savings
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="flex-1 border-tasiri-purple text-tasiri-purple hover:bg-purple-50"
              data-testid="button-invest-now"
            >
              <TrendingUp className="h-4 w-4 mr-2" />
              Invest Now
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
