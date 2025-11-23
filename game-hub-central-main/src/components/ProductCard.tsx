import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { useCart } from "@/contexts/CartContext";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

interface ProductCardProps {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
}

const fallbackImage =
  "https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=400&h=400&q=80";

export const ProductCard = ({ id, name, price, image, category }: ProductCardProps) => {
  const { addToCart } = useCart();
  const navigate = useNavigate();

  // 🔥 NEW : image avec fallback automatique
  const [src, setSrc] = useState(image);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart({ id, name, price, image: src, category });
  };

  const handleCardClick = () => {
    navigate(`/product/${id}`);
  };

  return (
    <Card
      className="gaming-card group overflow-hidden transition-all hover:scale-105 hover:shadow-lg hover:shadow-primary/20 cursor-pointer"
      onClick={handleCardClick}
    >
      <div className="aspect-square overflow-hidden">
        <img
          src={src}
          alt={name}
          className="w-full h-full object-cover transition-transform group-hover:scale-110"
          onError={() => {
            if (src !== fallbackImage) setSrc(fallbackImage);
          }}
        />
      </div>

      <CardContent className="p-4">
        <p className="text-xs text-muted-foreground mb-1">{category}</p>
        <h3 className="font-semibold text-lg mb-2 line-clamp-2">{name}</h3>
        <p className="text-2xl font-bold text-primary">{price}€</p>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <Button onClick={handleAddToCart} className="w-full gaming-button">
          <ShoppingCart className="h-4 w-4 mr-2" />
          Ajouter au panier
        </Button>
      </CardFooter>
    </Card>
  );
};
