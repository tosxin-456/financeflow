import { Bell, Wallet } from "lucide-react";
import { type User } from "@shared/schema";

interface MobileNavProps {
  user: User;
}

export default function MobileNav({ user }: MobileNavProps) {
  return (
    <div className="fixed top-0 left-0 right-0 bg-white shadow-sm z-50 lg:hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-br from-tasiri-orange to-african-gold rounded-lg flex items-center justify-center">
            <Wallet className="h-4 w-4 text-white" />
          </div>
          <span className="font-semibold text-lg">Tasiri</span>
        </div>
        <div className="flex items-center space-x-4">
          <button className="relative" data-testid="button-notifications">
            <Bell className="h-5 w-5 text-neutral-600" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-tasiri-orange rounded-full"></span>
          </button>
          <button data-testid="button-profile">
            {user.profileImageUrl ? (
              <img 
                src={user.profileImageUrl} 
                alt="Profile" 
                className="w-8 h-8 rounded-full object-cover"
              />
            ) : (
              <div className="w-8 h-8 bg-gradient-to-br from-tasiri-purple to-tasiri-blue rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-medium">
                  {user.firstName?.charAt(0) || user.email?.charAt(0) || 'U'}
                </span>
              </div>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
