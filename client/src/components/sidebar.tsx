import { useLocation } from "wouter";
import { Wallet, Home, ArrowRightLeft, Receipt, PiggyBank, CreditCard, Users, MessageCircle, Store, Shield } from "lucide-react";

export default function Sidebar() {
  const [location] = useLocation();

  const navigation = [
    { name: "Dashboard", href: "/", icon: Home, current: location === "/" },
    { name: "Transfers", href: "/transfers", icon: ArrowRightLeft, current: location === "/transfers" },
    { name: "Bills & Payments", href: "/bills", icon: Receipt, current: location === "/bills" },
    { name: "Savings & Investments", href: "/savings", icon: PiggyBank, current: location === "/savings" },
    { name: "Cards", href: "/cards", icon: CreditCard, current: location === "/cards" },
    { name: "Group Savings (Ajo)", href: "/group-savings", icon: Users, current: location === "/group-savings" },
    { name: "Messages", href: "/messages", icon: MessageCircle, current: location === "/messages" },
    { name: "Merchant Tools", href: "/merchant", icon: Store, current: location === "/merchant" },
  ];

  return (
    <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-72 lg:flex-col">
      <div className="flex flex-col flex-grow bg-white border-r border-neutral-100 pt-5 pb-4 overflow-y-auto">
        <div className="flex items-center flex-shrink-0 px-6">
          <div className="w-10 h-10 bg-gradient-to-br from-tasiri-orange to-african-gold rounded-xl flex items-center justify-center">
            <Wallet className="h-6 w-6 text-white" />
          </div>
          <span className="ml-3 text-2xl font-bold text-neutral-900">Tasiri</span>
        </div>
        <nav className="mt-8 flex-1 px-4 space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.name}
                href={item.href}
                className={`${
                  item.current
                    ? "bg-tasiri-orange text-white"
                    : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900"
                } group flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-colors`}
                data-testid={`nav-${item.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
              >
                <Icon className="mr-3 h-5 w-5" />
                {item.name}
              </a>
            );
          })}
        </nav>
        <div className="flex-shrink-0 px-4">
          <div className="flex items-center p-4 bg-gradient-to-r from-tasiri-purple to-tasiri-blue rounded-xl text-white">
            <div className="flex-shrink-0">
              <Shield className="h-6 w-6" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium">Your account is secured</p>
              <p className="text-xs opacity-90">with 256-bit encryption</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
