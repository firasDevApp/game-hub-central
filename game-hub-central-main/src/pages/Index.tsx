import { Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Gamepad2, Monitor, Headphones, Shield, Truck, CreditCard } from "lucide-react";

const Index = () => {
  const categories = [
    { name: "Jeux", icon: Gamepad2, link: "/shop?category=jeux", color: "text-primary" },
    { name: "Consoles", icon: Monitor, link: "/shop?category=consoles", color: "text-secondary" },
    { name: "Accessoires", icon: Headphones, link: "/shop?category=accessoires", color: "text-accent" },
  ];

  const services = [
    { icon: Shield, title: "Paiement Sécurisé", description: "Transactions 100% sécurisées" },
    { icon: Truck, title: "Livraison Rapide", description: "Livraison sous 48h" },
    { icon: CreditCard, title: "Garantie", description: "Satisfait ou remboursé" },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-secondary/20 to-accent/20 opacity-50" />
        <div className="container mx-auto relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-primary via-secondary to-accent animate-in fade-in slide-in-from-bottom-4 duration-1000">
              Bienvenue sur GameZone
            </h1>
            <p className="text-xl text-muted-foreground mb-8 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-150">
              Votre destination ultime pour les jeux vidéo, consoles et accessoires gaming
            </p>
            <div className="flex gap-4 justify-center animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-300">
              <Link to="/shop">
                <Button size="lg" className="gaming-button">
                  Voir le Shop
                </Button>
              </Link>
              <Link to="/marketplace">
                <Button size="lg" variant="outline" className="border-primary hover:bg-primary/10">
                  Marketplace
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Nos Catégories</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {categories.map((category, index) => (
              <Link key={index} to={category.link}>
                <Card className="gaming-card group cursor-pointer transition-all hover:scale-105 hover:shadow-lg hover:shadow-primary/20">
                  <CardContent className="p-8 text-center">
                    <category.icon className={`h-16 w-16 mx-auto mb-4 ${category.color} transition-transform group-hover:scale-110`} />
                    <h3 className="text-2xl font-bold">{category.name}</h3>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="py-16 px-4 bg-gaming-card/50">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Nos Services</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {services.map((service, index) => (
              <Card key={index} className="gaming-card text-center">
                <CardContent className="p-8">
                  <service.icon className="h-12 w-12 mx-auto mb-4 text-primary" />
                  <h3 className="text-xl font-bold mb-2">{service.title}</h3>
                  <p className="text-muted-foreground">{service.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
