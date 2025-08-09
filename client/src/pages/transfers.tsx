import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import MobileNav from "@/components/mobile-nav";
import Sidebar from "@/components/sidebar";
import BottomNav from "@/components/bottom-nav";
import SendMoneyModal from "@/components/modals/send-money-modal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowUpRight, ArrowDownLeft, QrCode, Phone, CreditCard } from "lucide-react";
import { type Transaction } from "@shared/schema";

export default function Transfers() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showSendModal, setShowSendModal] = useState(false);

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

  const sendMoneyMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("POST", "/api/transactions", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Money sent successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setShowSendModal(false);
    },
    onError: (error) => {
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
      toast({
        title: "Error",
        description: error.message || "Failed to send money",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-tasiri-orange to-african-gold rounded-xl flex items-center justify-center mx-auto mb-4">
            <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-neutral-600">Loading transfers...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const transferTransactions = transactions.filter(t => 
    t.type === 'transfer_in' || t.type === 'transfer_out'
  );

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'transfer_out':
        return <ArrowUpRight className="h-5 w-5 text-tasiri-orange" />;
      case 'transfer_in':
        return <ArrowDownLeft className="h-5 w-5 text-tasiri-green" />;
      default:
        return <ArrowUpRight className="h-5 w-5 text-neutral-600" />;
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'transfer_out':
        return 'text-neutral-900';
      case 'transfer_in':
        return 'text-tasiri-green';
      default:
        return 'text-neutral-900';
    }
  };

  const formatAmount = (amount: string, type: string) => {
    const sign = type === 'transfer_in' ? '+' : '-';
    return `${sign}₦${parseFloat(amount).toLocaleString()}`;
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
              <h1 className="text-2xl font-bold text-neutral-900" data-testid="text-transfers-title">
                Money Transfers
              </h1>
              <p className="mt-1 text-sm text-neutral-600">
                Send and receive money instantly across Africa
              </p>
            </div>

            {/* Quick Transfer Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setShowSendModal(true)}>
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 bg-tasiri-orange bg-opacity-10 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <Phone className="h-6 w-6 text-tasiri-orange" />
                  </div>
                  <h3 className="font-semibold text-neutral-900 mb-2">Send to Phone</h3>
                  <p className="text-sm text-neutral-600">Send money using phone number</p>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 bg-tasiri-green bg-opacity-10 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <QrCode className="h-6 w-6 text-tasiri-green" />
                  </div>
                  <h3 className="font-semibold text-neutral-900 mb-2">Scan QR Code</h3>
                  <p className="text-sm text-neutral-600">Quick transfer with QR scan</p>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 bg-tasiri-blue bg-opacity-10 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <CreditCard className="h-6 w-6 text-tasiri-blue" />
                  </div>
                  <h3 className="font-semibold text-neutral-900 mb-2">Bank Transfer</h3>
                  <p className="text-sm text-neutral-600">Transfer to bank account</p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Transfers */}
            <Card>
              <CardHeader>
                <CardTitle>Transfer History</CardTitle>
              </CardHeader>
              <CardContent>
                {transactionsLoading ? (
                  <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="flex items-center space-x-4 animate-pulse">
                        <div className="w-10 h-10 bg-neutral-200 rounded-xl"></div>
                        <div className="flex-1">
                          <div className="h-4 bg-neutral-200 rounded w-1/3 mb-2"></div>
                          <div className="h-3 bg-neutral-200 rounded w-1/4"></div>
                        </div>
                        <div className="h-4 bg-neutral-200 rounded w-20"></div>
                      </div>
                    ))}
                  </div>
                ) : transferTransactions.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-neutral-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                      <ArrowUpRight className="h-8 w-8 text-neutral-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-neutral-900 mb-2">No transfers yet</h3>
                    <p className="text-neutral-600 mb-6">
                      Start by sending money to friends and family
                    </p>
                    <Button 
                      onClick={() => setShowSendModal(true)}
                      className="bg-tasiri-orange hover:bg-orange-600"
                      data-testid="button-first-transfer"
                    >
                      Send Your First Transfer
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {transferTransactions.map((transaction) => (
                      <div
                        key={transaction.id}
                        className="flex items-center justify-between p-3 rounded-xl hover:bg-neutral-50 transition-colors cursor-pointer"
                        data-testid={`transaction-${transaction.id}`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-neutral-100 rounded-xl flex items-center justify-center">
                            {getTransactionIcon(transaction.type)}
                          </div>
                          <div>
                            <p className="font-medium text-neutral-900" data-testid={`transaction-description-${transaction.id}`}>
                              {transaction.description}
                            </p>
                            <p className="text-xs text-neutral-600" data-testid={`transaction-date-${transaction.id}`}>
                              {new Date(transaction.createdAt!).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`font-semibold ${getTransactionColor(transaction.type)}`} data-testid={`transaction-amount-${transaction.id}`}>
                            {formatAmount(transaction.amount, transaction.type)}
                          </p>
                          <Badge 
                            variant={transaction.status === 'completed' ? 'default' : 'secondary'}
                            className={`${transaction.status === 'completed' ? 'status-completed' : 'status-pending'}`}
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
          </div>
        </main>
      </div>

      <BottomNav />

      {/* Send Money Modal */}
      {showSendModal && (
        <SendMoneyModal
          user={user}
          onClose={() => setShowSendModal(false)}
          onSend={(data) => sendMoneyMutation.mutate(data)}
          isLoading={sendMoneyMutation.isPending}
        />
      )}
    </div>
  );
}
