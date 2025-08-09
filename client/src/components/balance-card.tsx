import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Eye, EyeOff, TrendingUp, ArrowUp } from "lucide-react";
import { type User } from "@shared/schema";

interface BalanceCardProps {
  user: User;
}

export default function BalanceCard({ user }: BalanceCardProps) {
  const [balanceVisible, setBalanceVisible] = useState(true);

  const formatBalance = (balance: string | null) => {
    if (!balanceVisible) return "••••••••";
    return `₦${parseFloat(balance || '0').toLocaleString()}`;
  };

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-8">
      {/* Main Balance Card */}
      <Card className="relative bg-gradient-to-br from-tasiri-orange via-orange-500 to-african-gold text-white overflow-hidden">
        <div className="absolute inset-0 african-pattern opacity-10"></div>
        <CardContent className="relative z-10 p-6">
          <p className="text-orange-100 text-sm font-medium">Main Balance</p>
          <div className="flex items-baseline mt-2">
            <span className="text-3xl font-bold" data-testid="text-main-balance">
              {formatBalance(user.mainBalance)}
            </span>
            <button 
              className="ml-2 p-1 rounded-full hover:bg-white hover:bg-opacity-20 transition-colors"
              onClick={() => setBalanceVisible(!balanceVisible)}
              data-testid="button-toggle-balance"
            >
              {balanceVisible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </button>
          </div>
          <div className="flex items-center mt-3">
            <ArrowUp className="h-3 w-3 text-green-300" />
            <span className="text-green-300 text-xs ml-1">+12.5% this month</span>
          </div>
        </CardContent>
      </Card>

      {/* Savings Balance Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-neutral-600 text-sm font-medium">Total Savings</p>
              <p className="text-2xl font-bold text-neutral-900 mt-2" data-testid="text-savings-balance">
                {formatBalance(user.savingsBalance)}
              </p>
              <div className="flex items-center mt-2">
                <div className="w-3 h-3 bg-tasiri-green rounded-full"></div>
                <span className="text-tasiri-green text-xs ml-2 font-medium">5.2% APY</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-tasiri-green bg-opacity-10 rounded-xl flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-tasiri-green" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Investment Balance Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-neutral-600 text-sm font-medium">Investments</p>
              <p className="text-2xl font-bold text-neutral-900 mt-2" data-testid="text-investment-balance">
                {formatBalance(user.investmentBalance)}
              </p>
              <div className="flex items-center mt-2">
                <ArrowUp className="h-3 w-3 text-tasiri-green" />
                <span className="text-tasiri-green text-xs ml-1 font-medium">+8.7% return</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-tasiri-purple bg-opacity-10 rounded-xl flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-tasiri-purple" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
