import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, ArrowDownLeft, Receipt, Smartphone, Users, Coins } from "lucide-react";
import { type Transaction } from "@shared/schema";

interface TransactionListProps {
  transactions: Transaction[];
  isLoading: boolean;
}

export default function TransactionList({ transactions, isLoading }: TransactionListProps) {
  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'transfer_out':
        return <ArrowUpRight className="h-5 w-5 text-tasiri-orange" />;
      case 'transfer_in':
        return <ArrowDownLeft className="h-5 w-5 text-tasiri-green" />;
      case 'bill_payment':
        return <Receipt className="h-5 w-5 text-tasiri-blue" />;
      case 'airtime_topup':
        return <Smartphone className="h-5 w-5 text-tasiri-purple" />;
      case 'group_savings':
        return <Users className="h-5 w-5 text-african-gold" />;
      case 'cashback':
        return <Coins className="h-5 w-5 text-tasiri-green" />;
      default:
        return <ArrowUpRight className="h-5 w-5 text-neutral-600" />;
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'transfer_in':
      case 'cashback':
        return 'text-tasiri-green';
      default:
        return 'text-neutral-900';
    }
  };

  const formatAmount = (amount: string, type: string) => {
    const isIncoming = type === 'transfer_in' || type === 'cashback';
    const sign = isIncoming ? '+' : '-';
    return `${sign}₦${parseFloat(amount).toLocaleString()}`;
  };

  const formatTransactionDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    const transactionDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    if (transactionDate.getTime() === today.getTime()) {
      return `Today, ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
    } else if (transactionDate.getTime() === yesterday.getTime()) {
      return `Yesterday, ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Recent Transactions</CardTitle>
          <Button 
            variant="ghost" 
            size="sm"
            className="text-tasiri-orange hover:text-orange-600 hover:bg-orange-50"
            data-testid="button-view-all-transactions"
          >
            View All
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4 animate-pulse">
                <div className="w-10 h-10 bg-neutral-200 rounded-xl"></div>
                <div className="flex-1">
                  <div className="h-4 bg-neutral-200 rounded w-2/3 mb-2"></div>
                  <div className="h-3 bg-neutral-200 rounded w-1/3"></div>
                </div>
                <div className="text-right">
                  <div className="h-4 bg-neutral-200 rounded w-20 mb-2"></div>
                  <div className="h-5 bg-neutral-200 rounded w-16"></div>
                </div>
              </div>
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-neutral-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <ArrowUpRight className="h-8 w-8 text-neutral-400" />
            </div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-2">No transactions yet</h3>
            <p className="text-neutral-600 mb-6">
              Your transaction history will appear here once you start using Tasiri
            </p>
            <Button 
              className="bg-tasiri-orange hover:bg-orange-600"
              data-testid="button-start-first-transaction"
            >
              Send Your First Payment
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {transactions.slice(0, 4).map((transaction) => (
              <div
                key={transaction.id}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-neutral-50 transition-colors cursor-pointer"
                data-testid={`transaction-item-${transaction.id}`}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-neutral-100 rounded-xl flex items-center justify-center">
                    {getTransactionIcon(transaction.type)}
                  </div>
                  <div>
                    <p className="font-medium text-neutral-900" data-testid={`transaction-description-${transaction.id}`}>
                      {transaction.description}
                    </p>
                    <p className="text-xs text-neutral-600" data-testid={`transaction-timestamp-${transaction.id}`}>
                      {formatTransactionDate(transaction.createdAt!)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-semibold ${getTransactionColor(transaction.type)}`} data-testid={`transaction-amount-${transaction.id}`}>
                    {formatAmount(transaction.amount, transaction.type)}
                  </p>
                  <Badge 
                    variant={transaction.status === 'completed' ? 'default' : 'secondary'}
                    className={`text-xs ${
                      transaction.status === 'completed' 
                        ? 'bg-green-100 text-green-800' 
                        : transaction.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                    data-testid={`transaction-status-${transaction.id}`}
                  >
                    {transaction.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
