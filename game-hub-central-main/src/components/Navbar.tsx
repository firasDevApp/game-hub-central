import { Link } from "react-router-dom";
import { ShoppingCart, Gamepad2, MessageSquare, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/contexts/CartContext";

export const Navbar = () => {
  const { totalItems } = useCart();

  return (
    <nav className="sticky top-0 z-50 border-b border-border/40 backdrop-blur-lg bg-background/80">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 group">
            <Gamepad2 className="h-8 w-8 text-primary transition-transform group-hover:scale-110" />
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
              GameZone
            </span>
          </Link>

          <div className="flex items-center gap-6">
            <Link to="/">
              <Button variant="ghost" className="hover:text-primary transition-colors">
                Accueil
              </Button>
            </Link>
            <Link to="/shop">
              <Button variant="ghost" className="hover:text-primary transition-colors">
                Shop
              </Button>
            </Link>
            <Link to="/marketplace">
              <Button variant="ghost" className="hover:text-primary transition-colors">
                Marketplace
              </Button>
            </Link>
            <Link to="/about">
              <Button variant="ghost" className="hover:text-primary transition-colors">
                À propos
              </Button>
            </Link>
            <Link to="/chat">
              <Button variant="ghost" size="icon" className="hover:text-secondary transition-colors">
                <MessageSquare className="h-5 w-5" />
              </Button>
            </Link>
            <Link to="/chatbot">
              <Button variant="ghost" size="icon" className="hover:text-secondary transition-colors">
                <Bot className="h-5 w-5" />
              </Button>
            </Link>
            <Link to="/cart" className="relative">
              <Button variant="ghost" size="icon" className="hover:text-accent transition-colors">
                <ShoppingCart className="h-5 w-5" />
                {totalItems > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-accent text-accent-foreground">
                    {totalItems}
                  </Badge>
                )}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};
