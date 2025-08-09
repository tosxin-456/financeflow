import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Phone, CreditCard, QrCode, Eye, EyeOff } from "lucide-react";
import { type User } from "@shared/schema";

const sendMoneySchema = z.object({
  amount: z.string().min(1, "Amount is required").regex(/^\d+(\.\d{1,2})?$/, "Invalid amount format"),
  description: z.string().min(1, "Description is required"),
  recipientPhone: z.string().optional(),
  recipientName: z.string().optional(),
  pin: z.string().min(4, "PIN must be at least 4 digits").max(6, "PIN must be at most 6 digits"),
});

type SendMoneyForm = z.infer<typeof sendMoneySchema>;

interface SendMoneyModalProps {
  user: User;
  onClose: () => void;
  onSend: (data: any) => void;
  isLoading: boolean;
}

export default function SendMoneyModal({ user, onClose, onSend, isLoading }: SendMoneyModalProps) {
  const [transferType, setTransferType] = useState<"phone" | "bank" | "qr">("phone");
  const [showPin, setShowPin] = useState(false);

  const form = useForm<SendMoneyForm>({
    resolver: zodResolver(sendMoneySchema),
    defaultValues: {
      amount: "",
      description: "",
      recipientPhone: "",
      recipientName: "",
      pin: "",
    },
  });

  const onSubmit = (data: SendMoneyForm) => {
    const submitData = {
      type: "transfer_out",
      amount: data.amount,
      description: data.description,
      recipientPhone: data.recipientPhone,
      recipientName: data.recipientName,
      pin: data.pin,
    };
    onSend(submitData);
  };

  const maxAmount = parseFloat(user.mainBalance || '0');

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl font-semibold">
            <div className="w-8 h-8 bg-tasiri-orange bg-opacity-10 rounded-lg flex items-center justify-center mr-3">
              <Phone className="h-4 w-4 text-tasiri-orange" />
            </div>
            Send Money
          </DialogTitle>
          <DialogDescription>
            Send money instantly to friends, family, or anyone across Africa
          </DialogDescription>
        </DialogHeader>

        <Tabs value={transferType} onValueChange={(value) => setTransferType(value as any)} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="phone" className="flex items-center space-x-2">
              <Phone className="h-4 w-4" />
              <span>Phone</span>
            </TabsTrigger>
            <TabsTrigger value="bank" className="flex items-center space-x-2">
              <CreditCard className="h-4 w-4" />
              <span>Bank</span>
            </TabsTrigger>
            <TabsTrigger value="qr" className="flex items-center space-x-2">
              <QrCode className="h-4 w-4" />
              <span>QR Code</span>
            </TabsTrigger>
          </TabsList>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
              <TabsContent value="phone" className="space-y-4">
                <FormField
                  control={form.control}
                  name="recipientPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Recipient Phone Number</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="+234 801 234 5678" 
                          {...field}
                          data-testid="input-recipient-phone"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="recipientName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Recipient Name (Optional)</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter recipient name" 
                          {...field}
                          data-testid="input-recipient-name"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>

              <TabsContent value="bank" className="space-y-4">
                <div className="text-center py-8">
                  <CreditCard className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
                  <h3 className="font-semibold text-neutral-900 mb-2">Bank Transfer</h3>
                  <p className="text-sm text-neutral-600">
                    Bank transfer feature coming soon. Use phone number transfer for now.
                  </p>
                </div>
              </TabsContent>

              <TabsContent value="qr" className="space-y-4">
                <div className="text-center py-8">
                  <QrCode className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
                  <h3 className="font-semibold text-neutral-900 mb-2">QR Code Transfer</h3>
                  <p className="text-sm text-neutral-600">
                    QR code scanner coming soon. Use phone number transfer for now.
                  </p>
                </div>
              </TabsContent>

              {transferType === "phone" && (
                <>
                  <FormField
                    control={form.control}
                    name="amount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Amount (₦)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            {...field}
                            data-testid="input-amount"
                          />
                        </FormControl>
                        <div className="flex justify-between text-xs text-neutral-600">
                          <span>Available: ₦{maxAmount.toLocaleString()}</span>
                          <button
                            type="button"
                            onClick={() => form.setValue('amount', maxAmount.toString())}
                            className="text-tasiri-orange hover:underline"
                            data-testid="button-use-max-amount"
                          >
                            Use Max
                          </button>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="What's this payment for?"
                            className="resize-none"
                            {...field}
                            data-testid="input-description"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="pin"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Transaction PIN</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input 
                              type={showPin ? "text" : "password"}
                              placeholder="Enter your PIN"
                              {...field}
                              data-testid="input-transaction-pin"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPin(!showPin)}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                              data-testid="button-toggle-pin-visibility"
                            >
                              {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex space-x-3 pt-4">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={onClose} 
                      className="flex-1"
                      data-testid="button-cancel-send"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={isLoading || !form.formState.isValid}
                      className="flex-1 bg-tasiri-orange hover:bg-orange-600"
                      data-testid="button-confirm-send"
                    >
                      {isLoading ? "Sending..." : "Send Money"}
                    </Button>
                  </div>
                </>
              )}
            </form>
          </Form>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
