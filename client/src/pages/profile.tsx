import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import MobileNav from "@/components/mobile-nav";
import Sidebar from "@/components/sidebar";
import BottomNav from "@/components/bottom-nav";
import PinSetupModal from "@/components/modals/pin-setup-modal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { 
  User, 
  Shield, 
  CreditCard, 
  Bell, 
  HelpCircle, 
  LogOut, 
  Settings,
  Lock,
  Smartphone,
  Mail,
  Phone
} from "lucide-react";

export default function Profile() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showPinSetup, setShowPinSetup] = useState(false);

  const setupPinMutation = useMutation({
    mutationFn: async (data: { pin: string; confirmPin: string }) => {
      await apiRequest("POST", "/api/pin/setup", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "PIN setup completed successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setShowPinSetup(false);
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
        description: error.message || "Failed to setup PIN",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-tasiri-purple to-tasiri-blue rounded-xl flex items-center justify-center mx-auto mb-4">
            <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-neutral-600">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const profileItems = [
    {
      icon: <User className="h-5 w-5" />,
      title: "Personal Information",
      description: "Update your personal details",
      action: "Edit",
    },
    {
      icon: <Lock className="h-5 w-5" />,
      title: "Transaction PIN",
      description: user.pin ? "Change your transaction PIN" : "Setup transaction PIN for secure payments",
      action: user.pin ? "Change" : "Setup",
      onClick: () => setShowPinSetup(true),
    },
    {
      icon: <CreditCard className="h-5 w-5" />,
      title: "Cards & Payments",
      description: "Manage your cards and payment methods",
      action: "Manage",
    },
    {
      icon: <Shield className="h-5 w-5" />,
      title: "Security & Privacy",
      description: "Two-factor authentication, login alerts",
      action: "Configure",
    },
  ];

  const settingsItems = [
    {
      icon: <Bell className="h-5 w-5" />,
      title: "Notifications",
      description: "Push notifications, SMS alerts",
      hasSwitch: true,
      enabled: true,
    },
    {
      icon: <Smartphone className="h-5 w-5" />,
      title: "Biometric Authentication",
      description: "Use fingerprint or face ID to login",
      hasSwitch: true,
      enabled: false,
    },
  ];

  const supportItems = [
    {
      icon: <HelpCircle className="h-5 w-5" />,
      title: "Help & Support",
      description: "FAQs, contact support, live chat",
    },
    {
      icon: <Settings className="h-5 w-5" />,
      title: "App Settings",
      description: "Language, currency, app preferences",
    },
  ];

  return (
    <div className="min-h-screen bg-neutral-50">
      <MobileNav user={user} />
      <Sidebar />

      <div className="lg:pl-72 flex flex-col flex-1">
        <main className="flex-1 pt-16 lg:pt-0">
          <div className="py-6 px-4 sm:px-6 lg:px-8">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-neutral-900" data-testid="text-profile-title">
                Profile & Settings
              </h1>
              <p className="mt-1 text-sm text-neutral-600">
                Manage your account settings and preferences
              </p>
            </div>

            {/* Profile Card */}
            <Card className="mb-8">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-tasiri-orange to-african-gold rounded-xl flex items-center justify-center">
                    {user.profileImageUrl ? (
                      <img 
                        src={user.profileImageUrl} 
                        alt="Profile" 
                        className="w-16 h-16 rounded-xl object-cover"
                        data-testid="img-profile-picture"
                      />
                    ) : (
                      <User className="h-8 w-8 text-white" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-semibold text-neutral-900" data-testid="text-user-name">
                      {user.firstName && user.lastName 
                        ? `${user.firstName} ${user.lastName}`
                        : user.email?.split('@')[0] || "User"}
                    </h2>
                    <div className="flex items-center space-x-4 mt-2">
                      {user.email && (
                        <div className="flex items-center text-sm text-neutral-600">
                          <Mail className="h-4 w-4 mr-1" />
                          <span data-testid="text-user-email">{user.email}</span>
                        </div>
                      )}
                      {user.phoneNumber && (
                        <div className="flex items-center text-sm text-neutral-600">
                          <Phone className="h-4 w-4 mr-1" />
                          <span data-testid="text-user-phone">{user.phoneNumber}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center space-x-2 mt-2">
                      <Badge 
                        variant={user.isVerified ? "default" : "secondary"}
                        className={user.isVerified ? "bg-tasiri-green" : ""}
                        data-testid="badge-verification-status"
                      >
                        {user.isVerified ? "Verified" : "Unverified"}
                      </Badge>
                      {user.pin && (
                        <Badge className="bg-tasiri-blue" data-testid="badge-pin-status">
                          PIN Enabled
                        </Badge>
                      )}
                    </div>
                  </div>
                  <Button variant="outline" size="sm" data-testid="button-edit-profile">
                    Edit Profile
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Account Section */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Account & Security</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {profileItems.map((item, index) => (
                    <div key={index}>
                      <div 
                        className="flex items-center justify-between p-3 rounded-xl hover:bg-neutral-50 transition-colors cursor-pointer"
                        onClick={item.onClick}
                        data-testid={`profile-item-${index}`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-neutral-100 rounded-xl flex items-center justify-center">
                            {item.icon}
                          </div>
                          <div>
                            <p className="font-medium text-neutral-900">{item.title}</p>
                            <p className="text-sm text-neutral-600">{item.description}</p>
                          </div>
                        </div>
                        <Button variant="outline" size="sm">
                          {item.action}
                        </Button>
                      </div>
                      {index < profileItems.length - 1 && <Separator className="my-2" />}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Settings Section */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>App Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {settingsItems.map((item, index) => (
                    <div key={index}>
                      <div className="flex items-center justify-between p-3 rounded-xl hover:bg-neutral-50 transition-colors" data-testid={`settings-item-${index}`}>
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-neutral-100 rounded-xl flex items-center justify-center">
                            {item.icon}
                          </div>
                          <div>
                            <p className="font-medium text-neutral-900">{item.title}</p>
                            <p className="text-sm text-neutral-600">{item.description}</p>
                          </div>
                        </div>
                        {item.hasSwitch && (
                          <Switch defaultChecked={item.enabled} data-testid={`switch-${index}`} />
                        )}
                      </div>
                      {index < settingsItems.length - 1 && <Separator className="my-2" />}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Support Section */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Support & Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {supportItems.map((item, index) => (
                    <div key={index}>
                      <div className="flex items-center justify-between p-3 rounded-xl hover:bg-neutral-50 transition-colors cursor-pointer" data-testid={`support-item-${index}`}>
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-neutral-100 rounded-xl flex items-center justify-center">
                            {item.icon}
                          </div>
                          <div>
                            <p className="font-medium text-neutral-900">{item.title}</p>
                            <p className="text-sm text-neutral-600">{item.description}</p>
                          </div>
                        </div>
                      </div>
                      {index < supportItems.length - 1 && <Separator className="my-2" />}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Logout Button */}
            <Card>
              <CardContent className="p-6">
                <Button 
                  variant="outline" 
                  className="w-full border-red-200 text-red-600 hover:bg-red-50"
                  onClick={() => window.location.href = "/api/logout"}
                  data-testid="button-logout"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      <BottomNav />

      {/* PIN Setup Modal */}
      {showPinSetup && (
        <PinSetupModal
          onClose={() => setShowPinSetup(false)}
          onSetup={(data) => setupPinMutation.mutate(data)}
          isLoading={setupPinMutation.isPending}
        />
      )}
    </div>
  );
}
