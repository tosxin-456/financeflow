import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Gift, Star, Coins } from "lucide-react";
import { type VirtualCard as VirtualCardType, type User } from "@shared/schema";

interface VirtualCardProps {
  card: VirtualCardType | null;
  user: User;
}

export default function VirtualCard({ card, user }: VirtualCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createCardMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/cards/virtual", {});
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Virtual card created successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/cards/virtual"] });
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
        description: error.message || "Failed to create virtual card",
        variant: "destructive",
      });
    },
  });

  return (
    <Card className="mt-8">
      <CardHeader>
        <CardTitle>Your Cards & Benefits</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Virtual Card */}
          <div className="relative">
            {card ? (
              <>
                {/* Card Display */}
                <div className="w-full h-48 bg-gradient-to-br from-tasiri-orange via-orange-500 to-african-gold rounded-2xl p-6 text-white relative overflow-hidden">
                  {/* African Pattern Background */}
                  <div className="absolute inset-0 african-pattern opacity-10"></div>
                  
                  <div className="relative z-10">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-orange-100 text-sm">Virtual Card</p>
                        <p className="text-white font-semibold mt-1">Tasiri Mastercard</p>
                      </div>
                      <div className="text-3xl text-white">
                        <CreditCard className="h-8 w-8" />
                      </div>
                    </div>
                    
                    <div className="mt-8">
                      <p className="text-white text-lg font-mono tracking-wider" data-testid="text-card-number">
                        {card.cardNumber}
                      </p>
                      <div className="flex justify-between mt-4">
                        <div>
                          <p className="text-orange-100 text-xs">Cardholder</p>
                          <p className="text-white text-sm font-medium" data-testid="text-cardholder-name">
                            {user.firstName && user.lastName 
                              ? `${user.firstName.toUpperCase()} ${user.lastName.toUpperCase()}`
                              : (user.email?.split('@')[0] || "USER").toUpperCase()}
                          </p>
                        </div>
                        <div>
                          <p className="text-orange-100 text-xs">Expires</p>
                          <p className="text-white text-sm font-medium" data-testid="text-card-expiry">
                            {card.expiryMonth}/{card.expiryYear}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 flex space-x-3">
                  <Button 
                    className="flex-1 bg-tasiri-orange hover:bg-orange-600"
                    data-testid="button-manage-card"
                  >
                    Manage Card
                  </Button>
                  <Button 
                    variant="outline" 
                    className="flex-1 border-neutral-300 hover:bg-neutral-50"
                    data-testid="button-order-physical"
                  >
                    Order Physical
                  </Button>
                </div>
              </>
            ) : (
              <div className="w-full h-48 border-2 border-dashed border-neutral-200 rounded-2xl p-6 flex flex-col items-center justify-center text-center">
                <CreditCard className="h-12 w-12 text-neutral-400 mb-4" />
                <h3 className="font-semibold text-neutral-900 mb-2">Get Your Virtual Card</h3>
                <p className="text-sm text-neutral-600 mb-4">
                  Create a virtual card for secure online payments
                </p>
                <Button 
                  onClick={() => createCardMutation.mutate()}
                  disabled={createCardMutation.isPending}
                  className="bg-tasiri-orange hover:bg-orange-600"
                  data-testid="button-create-virtual-card"
                >
                  {createCardMutation.isPending ? "Creating..." : "Create Virtual Card"}
                </Button>
              </div>
            )}
          </div>

          {/* Benefits & Rewards */}
          <div>
            <h3 className="font-semibold text-neutral-900 mb-4">This Month's Benefits</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-tasiri-green bg-opacity-5 rounded-xl">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-tasiri-green bg-opacity-10 rounded-xl flex items-center justify-center">
                    <Coins className="h-5 w-5 text-tasiri-green" />
                  </div>
                  <div>
                    <p className="font-medium text-neutral-900">Cashback Earned</p>
                    <p className="text-xs text-neutral-600">From transactions</p>
                  </div>
                </div>
                <p className="font-semibold text-tasiri-green" data-testid="text-cashback-earned">
                  ₦1,240
                </p>
              </div>

              <div className="flex items-center justify-between p-3 bg-tasiri-blue bg-opacity-5 rounded-xl">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-tasiri-blue bg-opacity-10 rounded-xl flex items-center justify-center">
                    <Gift className="h-5 w-5 text-tasiri-blue" />
                  </div>
                  <div>
                    <p className="font-medium text-neutral-900">Reward Points</p>
                    <p className="text-xs text-neutral-600">Available to redeem</p>
                  </div>
                </div>
                <p className="font-semibold text-tasiri-blue" data-testid="text-reward-points">
                  8,450 pts
                </p>
              </div>

              <div className="flex items-center justify-between p-3 bg-african-gold bg-opacity-5 rounded-xl">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-african-gold bg-opacity-10 rounded-xl flex items-center justify-center">
                    <Star className="h-5 w-5 text-african-gold" />
                  </div>
                  <div>
                    <p className="font-medium text-neutral-900">Loyalty Tier</p>
                    <p className="text-xs text-neutral-600">Gold Member</p>
                  </div>
                </div>
                <Badge className="bg-african-gold bg-opacity-20 text-african-gold border-0" data-testid="badge-loyalty-tier">
                  Premium
                </Badge>
              </div>
            </div>

            <Button 
              variant="outline" 
              className="w-full mt-4 border-tasiri-orange text-tasiri-orange hover:bg-orange-50"
              data-testid="button-view-all-rewards"
            >
              View All Rewards
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
