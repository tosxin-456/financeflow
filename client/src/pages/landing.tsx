import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Wallet, Shield, TrendingUp, Users, CreditCard, MessageCircle } from "lucide-react";

export default function Landing() {
  const features = [
    {
      icon: <Wallet className="h-8 w-8 text-tasiri-orange" />,
      title: "Digital Wallet",
      description: "Send and receive money instantly across Africa using phone numbers or QR codes."
    },
    {
      icon: <TrendingUp className="h-8 w-8 text-tasiri-green" />,
      title: "Savings & Investments", 
      description: "Grow your money with competitive interest rates and vetted investment opportunities."
    },
    {
      icon: <Users className="h-8 w-8 text-african-gold" />,
      title: "Group Savings (Ajo)",
      description: "Join traditional group savings with modern digital convenience and transparency."
    },
    {
      icon: <CreditCard className="h-8 w-8 text-tasiri-blue" />,
      title: "Virtual & Physical Cards",
      description: "Get instant virtual cards and order physical debit cards for global spending."
    },
    {
      icon: <MessageCircle className="h-8 w-8 text-tasiri-purple" />,
      title: "Secure Messaging",
      description: "Chat, call, and share media with end-to-end encryption and disappearing messages."
    },
    {
      icon: <Shield className="h-8 w-8 text-neutral-600" />,
      title: "Bank-Grade Security",
      description: "Your money is protected with 256-bit encryption and multi-factor authentication."
    }
  ];

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-tasiri-orange via-orange-500 to-african-gold">
        <div className="absolute inset-0 african-pattern opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <div className="flex items-center justify-center mb-8">
              <div className="w-16 h-16 bg-white bg-opacity-20 rounded-2xl flex items-center justify-center mr-4">
                <Wallet className="h-10 w-10 text-white" />
              </div>
              <h1 className="text-4xl md:text-6xl font-bold text-white">Tasiri</h1>
            </div>
            <p className="text-xl md:text-2xl text-orange-100 mb-4 max-w-3xl mx-auto">
              The comprehensive fintech platform empowering financial inclusion across Africa
            </p>
            <p className="text-lg text-orange-200 mb-12 max-w-2xl mx-auto">
              Send money, save, invest, and communicate - all in one secure, user-friendly app designed for Africans, by Africans.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                className="bg-white text-tasiri-orange hover:bg-neutral-50 font-semibold py-3 px-8"
                onClick={() => window.location.href = "/api/login"}
                data-testid="button-get-started"
              >
                Get Started Free
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                className="border-white text-white hover:bg-white hover:text-tasiri-orange font-semibold py-3 px-8"
                data-testid="button-learn-more"
              >
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-neutral-900 mb-4">
              Everything you need for financial success
            </h2>
            <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
              Tasiri combines traditional African financial practices with cutting-edge technology
              to provide a complete financial ecosystem.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="border-neutral-100 hover:shadow-lg transition-shadow duration-300">
                <CardHeader>
                  <div className="mb-4">{feature.icon}</div>
                  <CardTitle className="text-xl text-neutral-900">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-neutral-600 leading-relaxed">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20 bg-gradient-to-r from-tasiri-purple to-tasiri-blue">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to transform your financial life?
          </h2>
          <p className="text-xl text-blue-100 mb-10">
            Join thousands of Africans who are already using Tasiri to send money, 
            save for the future, and build wealth.
          </p>
          <Button 
            size="lg" 
            className="bg-white text-tasiri-purple hover:bg-neutral-50 font-semibold py-3 px-12"
            onClick={() => window.location.href = "/api/login"}
            data-testid="button-join-now"
          >
            Join Tasiri Today
          </Button>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-neutral-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center mb-4 md:mb-0">
              <div className="w-8 h-8 bg-gradient-to-br from-tasiri-orange to-african-gold rounded-lg flex items-center justify-center mr-3">
                <Wallet className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold">Tasiri</span>
            </div>
            <div className="text-neutral-400 text-sm">
              © 2025 Tasiri. Empowering Africa's financial future.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
