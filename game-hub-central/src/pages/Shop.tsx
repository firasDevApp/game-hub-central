import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";

// ---------------------
// Images par catégorie
// ---------------------
const categoryImages: Record<string, string[]> = {
  jeux: [
    "https://images.unsplash.com/photo-1606813902917-4ec2a0c2ac99",
    "https://images.unsplash.com/photo-1605902711622-cfb43c44367f",
    "https://images.unsplash.com/photo-1587202372775-98927c532d77",
  ],
  consoles: [
    "https://images.unsplash.com/photo-1606813902917-b96e65bc6fd4",
    "https://images.unsplash.com/photo-1615869444436-25c8c1d736f2",
    "https://images.unsplash.com/photo-1580894908361-96772b1b76c1",
  ],
  accessoires: [
    "https://images.unsplash.com/photo-1621259182978-95a8eac83351",
    "https://images.unsplash.com/photo-1610399217995-a8f6bfa99894",
    "https://images.unsplash.com/photo-1518444021433-9ea9f2a5c37b",
  ],
};

// ---------------------
// URL Unsplash propre
// ---------------------
const buildUnsplashUrl = (base: string, width = 400, height = 400, sig?: number) => {
  const signature = sig ? `&sig=${sig}` : "";
  return `${base}?auto=format&fit=crop&w=${width}&h=${height}&q=80${signature}`;
};

// ---------------------
// Génération des produits
// ---------------------
const generateProducts = (category: string, count: number = 20) => {
  const images = categoryImages[category] || [];
  const products = [];

  for (let i = 1; i <= count; i++) {
    const base =
      images[Math.floor(Math.random() * images.length)] ||
      "https://images.unsplash.com/photo-1503602642458-232111445657";

    const imageUrl = buildUnsplashUrl(base, 400, 400, i);

    products.push({
      id: `${category}-${i}`,
      name: `${category.charAt(0).toUpperCase() + category.slice(1)} ${i}`,
      price: Math.floor(Math.random() * 100) + 20,
      image: imageUrl,
      category,
    });
  }

  return products;
};

const Shop = () => {
  const [searchParams] = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get("category") || "jeux"
  );
  const [products, setProducts] = useState(generateProducts(selectedCategory));

  useEffect(() => {
    setProducts(generateProducts(selectedCategory));
  }, [selectedCategory]);

  const categories = ["jeux", "consoles", "accessoires"];

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8 bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
          Shop Gaming
        </h1>

        <div className="flex gap-4 mb-8 flex-wrap">
          {categories.map((category) => (
            <Button
              key={category}
              onClick={() => setSelectedCategory(category)}
              variant={selectedCategory === category ? "default" : "outline"}
              className={selectedCategory === category ? "gaming-button" : ""}
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </Button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Shop;
