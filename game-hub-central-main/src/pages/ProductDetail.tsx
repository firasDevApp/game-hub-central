import { useParams, useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { ShoppingCart, ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  description: string;
  features: string[];
}

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);

  useEffect(() => {
    // Récupérer le produit depuis localStorage ou générer des détails
    const savedProducts = localStorage.getItem("products");
    if (savedProducts) {
      const products = JSON.parse(savedProducts);
      const found = products.find((p: Product) => p.id === id);
      if (found) {
        setProduct(found);
        return;
      }
    }

    // Si pas trouvé, générer des détails basés sur l'ID
    if (id) {
      const [category, num] = id.split("-");
      setProduct({
        id,
        name: `${category.charAt(0).toUpperCase() + category.slice(1)} ${num}`,
        price: Math.floor(Math.random() * 100) + 20,
        image: `https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&h=800&fit=crop`,
        category,
        description: `Découvrez ce produit gaming exceptionnel de la catégorie ${category}. Une expérience de jeu incomparable avec des performances optimales et un design élégant.`,
        features: [
          "Performance haute qualité",
          "Design ergonomique",
          "Technologie de pointe",
          "Compatible avec toutes les plateformes",
          "Garantie 2 ans"
        ]
      });
    }
  }, [id]);

  const handleAddToCart = () => {
    if (product) {
      addToCart(product);
    }
  };

  if (!product) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="container mx-auto px-4 py-8 text-center">
          <p className="text-xl">Produit non trouvé</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Button>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="aspect-square overflow-hidden rounded-lg border border-border">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-6">
            <div>
              <p className="text-sm text-muted-foreground mb-2">{product.category}</p>
              <h1 className="text-4xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
                {product.name}
              </h1>
              <p className="text-3xl font-bold text-primary">{product.price}€</p>
            </div>

            <div>
              <h2 className="text-xl font-semibold mb-3">Description</h2>
              <p className="text-muted-foreground leading-relaxed">
                {product.description}
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold mb-3">Caractéristiques</h2>
              <ul className="space-y-2">
                {product.features.map((feature, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-primary" />
                    <span className="text-muted-foreground">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Button
              onClick={handleAddToCart}
              size="lg"
              className="w-full gaming-button"
            >
              <ShoppingCart className="h-5 w-5 mr-2" />
              Ajouter au panier
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
