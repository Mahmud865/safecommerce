import { Shield, Download, HeadphonesIcon, RefreshCw, Lock, Zap } from "lucide-react";

const features = [
  {
    icon: Shield,
    title: "Secure Transactions",
    description: "All payments are secured with industry-standard encryption and SSLCommerz integration.",
  },
  {
    icon: Download,
    title: "Instant Downloads",
    description: "Get immediate access to your purchased products with secure, time-limited download links.",
  },
  {
    icon: HeadphonesIcon,
    title: "24/7 Support",
    description: "Our dedicated support team is always ready to help you with any questions or issues.",
  },
  {
    icon: RefreshCw,
    title: "Lifetime Updates",
    description: "Receive free updates for all your purchased products to ensure compatibility and security.",
  },
  {
    icon: Lock,
    title: "License Management",
    description: "Easy-to-use license system with domain binding and activation control.",
  },
  {
    icon: Zap,
    title: "Fast Delivery",
    description: "Automated delivery system ensures you get your products within seconds of purchase.",
  },
];

const FeaturesSection = () => {
  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold">Why Choose SafeCommerce?</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            We provide a secure, reliable, and user-friendly platform for all your digital product needs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-card rounded-xl p-6 border hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
            >
              <div className="w-12 h-12 bg-gradient-primary rounded-lg flex items-center justify-center mb-4">
                <feature.icon className="h-6 w-6 text-primary-foreground" />
              </div>
              <h3 className="font-semibold text-xl mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
