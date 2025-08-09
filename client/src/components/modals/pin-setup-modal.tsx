import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Shield, Eye, EyeOff, Check } from "lucide-react";

const pinSetupSchema = z.object({
  pin: z.string().min(4, "PIN must be at least 4 digits").max(6, "PIN must be at most 6 digits").regex(/^\d+$/, "PIN must contain only numbers"),
  confirmPin: z.string().min(4, "PIN must be at least 4 digits").max(6, "PIN must be at most 6 digits").regex(/^\d+$/, "PIN must contain only numbers"),
}).refine((data) => data.pin === data.confirmPin, {
  message: "PINs don't match",
  path: ["confirmPin"],
});

type PinSetupForm = z.infer<typeof pinSetupSchema>;

interface PinSetupModalProps {
  onClose: () => void;
  onSetup: (data: PinSetupForm) => void;
  isLoading: boolean;
}

export default function PinSetupModal({ onClose, onSetup, isLoading }: PinSetupModalProps) {
  const [showPin, setShowPin] = useState(false);
  const [showConfirmPin, setShowConfirmPin] = useState(false);

  const form = useForm<PinSetupForm>({
    resolver: zodResolver(pinSetupSchema),
    defaultValues: {
      pin: "",
      confirmPin: "",
    },
  });

  const onSubmit = (data: PinSetupForm) => {
    onSetup(data);
  };

  const pinValue = form.watch("pin");
  const confirmPinValue = form.watch("confirmPin");

  const pinRequirements = [
    { label: "4-6 digits long", met: pinValue.length >= 4 && pinValue.length <= 6 },
    { label: "Numbers only", met: /^\d+$/.test(pinValue) },
    { label: "PINs match", met: pinValue === confirmPinValue && pinValue.length > 0 },
  ];

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl font-semibold">
            <div className="w-8 h-8 bg-tasiri-blue bg-opacity-10 rounded-lg flex items-center justify-center mr-3">
              <Shield className="h-4 w-4 text-tasiri-blue" />
            </div>
            Setup Transaction PIN
          </DialogTitle>
          <DialogDescription>
            Create a secure PIN to authorize transactions and protect your account
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="pin"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Create PIN (4-6 digits)</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input 
                        type={showPin ? "text" : "password"}
                        placeholder="Enter your PIN"
                        maxLength={6}
                        {...field}
                        data-testid="input-create-pin"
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

            <FormField
              control={form.control}
              name="confirmPin"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm PIN</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input 
                        type={showConfirmPin ? "text" : "password"}
                        placeholder="Confirm your PIN"
                        maxLength={6}
                        {...field}
                        data-testid="input-confirm-pin"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPin(!showConfirmPin)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                        data-testid="button-toggle-confirm-pin-visibility"
                      >
                        {showConfirmPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* PIN Requirements */}
            <div className="bg-neutral-50 rounded-lg p-4">
              <h4 className="text-sm font-medium text-neutral-900 mb-3">PIN Requirements:</h4>
              <div className="space-y-2">
                {pinRequirements.map((requirement, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <div className={`w-4 h-4 rounded-full flex items-center justify-center ${
                      requirement.met ? 'bg-tasiri-green text-white' : 'bg-neutral-200'
                    }`}>
                      {requirement.met && <Check className="h-3 w-3" />}
                    </div>
                    <span className={`text-sm ${requirement.met ? 'text-tasiri-green' : 'text-neutral-600'}`}>
                      {requirement.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Security Notice */}
            <div className="bg-tasiri-blue bg-opacity-5 border border-tasiri-blue border-opacity-20 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Shield className="h-5 w-5 text-tasiri-blue mt-0.5" />
                <div>
                  <h4 className="text-sm font-medium text-tasiri-blue mb-1">Security Notice</h4>
                  <p className="text-xs text-tasiri-blue opacity-80">
                    Your PIN will be used to authorize all transactions. Keep it safe and don't share it with anyone.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex space-x-3 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={onClose} 
                className="flex-1"
                data-testid="button-cancel-pin-setup"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={isLoading || !form.formState.isValid}
                className="flex-1 bg-tasiri-blue hover:bg-blue-600"
                data-testid="button-confirm-pin-setup"
              >
                {isLoading ? "Setting up..." : "Setup PIN"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
