import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Send, QrCode, Receipt, Smartphone } from "lucide-react";

export default function QuickActions() {
  const [, setLocation] = useLocation();

  const actions = [
    {
      icon: <Send className="h-6 w-6 text-tasiri-orange" />,
      title: "Send Money",
      bgColor: "bg-tasiri-orange bg-opacity-10 group-hover:bg-tasiri-orange group-hover:bg-opacity-20",
      hoverColor: "hover:border-tasiri-orange hover:bg-orange-50",
      onClick: () => setLocation("/transfers"),
    },
    {
      icon: <QrCode className="h-6 w-6 text-tasiri-green" />,
      title: "Receive",
      bgColor: "bg-tasiri-green bg-opacity-10 group-hover:bg-tasiri-green group-hover:bg-opacity-20",
      hoverColor: "hover:border-tasiri-green hover:bg-green-50",
    },
    {
      icon: <Receipt className="h-6 w-6 text-tasiri-blue" />,
      title: "Pay Bills",
      bgColor: "bg-tasiri-blue bg-opacity-10 group-hover:bg-tasiri-blue group-hover:bg-opacity-20",
      hoverColor: "hover:border-tasiri-blue hover:bg-blue-50",
    },
    {
      icon: <Smartphone className="h-6 w-6 text-tasiri-purple" />,
      title: "Top Up",
      bgColor: "bg-tasiri-purple bg-opacity-10 group-hover:bg-tasiri-purple group-hover:bg-opacity-20",
      hoverColor: "hover:border-tasiri-purple hover:bg-purple-50",
    },
  ];

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {actions.map((action, index) => (
            <button
              key={index}
              className={`flex flex-col items-center p-4 rounded-xl border border-neutral-100 transition-colors group ${action.hoverColor}`}
              onClick={action.onClick}
              data-testid={`quick-action-${index}`}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-colors ${action.bgColor}`}>
                {action.icon}
              </div>
              <span className="text-sm font-medium text-neutral-900">{action.title}</span>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
