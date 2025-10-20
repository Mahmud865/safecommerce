import { Link } from "react-router-dom";
import { Button } from "./ui/button";
import { ArrowRight, Shield, Download, Star } from "lucide-react";

const Hero = () => {
  return (
    <section className="relative bg-gradient-hero py-20 md:py-32 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent/10 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          {/* Badge */}
          <div className="inline-flex items-center space-x-2 bg-primary/10 px-4 py-2 rounded-full">
            <Shield className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-primary">Trusted by 10,000+ Developers</span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl md:text-6xl font-bold leading-tight">
            Bangladesh's Premier
            <br />
            <span className="bg-gradient-primary bg-clip-text text-transparent">
              Digital Product Marketplace
            </span>
          </h1>

          {/* Description */}
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            Discover premium themes, plugins, source code, and mobile apps. All products come with
            lifetime updates and professional support.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link to="/products">
              <Button variant="hero" size="lg" className="group">
                Browse Products
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link to="/about">
              <Button variant="outline" size="lg">
                Learn More
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 pt-12 max-w-2xl mx-auto">
            <div className="space-y-2">
              <div className="flex items-center justify-center">
                <Download className="h-5 w-5 text-primary mr-2" />
                <span className="text-2xl md:text-3xl font-bold">50K+</span>
              </div>
              <p className="text-sm text-muted-foreground">Downloads</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-center">
                <Star className="h-5 w-5 text-secondary mr-2 fill-secondary" />
                <span className="text-2xl md:text-3xl font-bold">4.9</span>
              </div>
              <p className="text-sm text-muted-foreground">Average Rating</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-center">
                <Shield className="h-5 w-5 text-success mr-2" />
                <span className="text-2xl md:text-3xl font-bold">100%</span>
              </div>
              <p className="text-sm text-muted-foreground">Secure</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
