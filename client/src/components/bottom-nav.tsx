import { useLocation } from "wouter";
import { Home, ArrowRightLeft, PiggyBank, MessageCircle, User } from "lucide-react";

export default function BottomNav() {
  const [location] = useLocation();

  const navigation = [
    { name: "Home", href: "/", icon: Home, current: location === "/" },
    { name: "Transfer", href: "/transfers", icon: ArrowRightLeft, current: location === "/transfers" },
    { name: "Savings", href: "/savings", icon: PiggyBank, current: location === "/savings" },
    { name: "Messages", href: "/messages", icon: MessageCircle, current: location === "/messages" },
    { name: "Profile", href: "/profile", icon: User, current: location === "/profile" },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-100 lg:hidden">
      <div className="grid grid-cols-5 py-2">
        {navigation.map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.name}
              href={item.href}
              className={`flex flex-col items-center py-2 px-1 relative ${
                item.current ? "text-tasiri-orange" : "text-neutral-600"
              }`}
              data-testid={`bottom-nav-${item.name.toLowerCase()}`}
            >
              <Icon className="h-5 w-5 mb-1" />
              <span className="text-xs font-medium">{item.name}</span>
              {item.name === "Messages" && (
                <div className="absolute top-1 right-2 w-2 h-2 bg-tasiri-orange rounded-full"></div>
              )}
            </a>
          );
        })}
      </div>
    </div>
  );
}
