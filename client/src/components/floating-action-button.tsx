import { useState } from "react";
import { Plus, QrCode, UserPlus, Send } from "lucide-react";

export default function FloatingActionButton() {
  const [isOpen, setIsOpen] = useState(false);

  const quickActions = [
    {
      icon: <QrCode className="h-5 w-5" />,
      label: "Scan QR",
      color: "text-tasiri-orange",
    },
    {
      icon: <UserPlus className="h-5 w-5" />,
      label: "Request Money",
      color: "text-tasiri-green",
    },
    {
      icon: <Send className="h-5 w-5" />,
      label: "Pay Contact",
      color: "text-tasiri-blue",
    },
  ];

  return (
    <div className="fixed bottom-20 right-4 lg:bottom-6 lg:right-6 z-40">
      <div className="relative">
        {/* Quick Action Menu */}
        {isOpen && (
          <div className="absolute bottom-16 right-0 space-y-3 animate-fade-in">
            {quickActions.map((action, index) => (
              <button
                key={index}
                className="w-12 h-12 bg-white text-neutral-600 rounded-full shadow-lg border border-neutral-100 hover:shadow-xl transition-all duration-200 flex items-center justify-center group"
                data-testid={`fab-action-${index}`}
              >
                <span className={`group-hover:${action.color} transition-colors`}>
                  {action.icon}
                </span>
              </button>
            ))}
          </div>
        )}
        
        {/* Main FAB */}
        <button
          className="w-14 h-14 bg-gradient-to-r from-tasiri-orange to-african-gold text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center"
          onClick={() => setIsOpen(!isOpen)}
          data-testid="fab-main-button"
        >
          <Plus className={`h-6 w-6 transition-transform duration-200 ${isOpen ? 'rotate-45' : ''}`} />
        </button>
      </div>
    </div>
  );
}
