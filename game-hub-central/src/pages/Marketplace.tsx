import { useState, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Plus } from "lucide-react";

interface MarketplaceItem {
  id: string;
  name: string;
  price: number;
  description: string;
  seller: string;
  image: string;
}

const Marketplace = () => {
  const [items, setItems] = useState<MarketplaceItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    description: "",
    image: "",
  });

  useEffect(() => {
    const savedItems = localStorage.getItem("marketplace");
    if (savedItems) {
      setItems(JSON.parse(savedItems));
    }
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newItem: MarketplaceItem = {
      id: Date.now().toString(),
      name: formData.name,
      price: parseFloat(formData.price),
      description: formData.description,
      seller: "Utilisateur",
      image: formData.image || "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=400&h=400&fit=crop",
    };

    const updatedItems = [...items, newItem];
    setItems(updatedItems);
    localStorage.setItem("marketplace", JSON.stringify(updatedItems));
    
    setFormData({ name: "", price: "", description: "", image: "" });
    setShowForm(false);
    toast.success("Article ajouté au marketplace!");
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
            Marketplace
          </h1>
          <Button 
            onClick={() => setShowForm(!showForm)}
            className="gaming-button"
          >
            <Plus className="h-4 w-4 mr-2" />
            Vendre un jeu
          </Button>
        </div>

        {showForm && (
          <Card className="gaming-card mb-8">
            <CardContent className="p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Nom du jeu</label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    className="bg-background"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Prix (€)</label>
                  <Input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                    min="0"
                    step="0.01"
                    className="bg-background"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Description</label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    required
                    className="bg-background min-h-[100px]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Image du jeu</label>
                  {formData.image && (
                    <div className="mb-2">
                      <img 
                        src={formData.image} 
                        alt="Aperçu" 
                        className="w-32 h-32 object-cover rounded mx-auto"
                      />
                    </div>
                  )}
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="cursor-pointer bg-background"
                    required
                  />
                </div>
                <div className="flex gap-4">
                  <Button type="submit" className="gaming-button">
                    Publier
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setShowForm(false)}
                  >
                    Annuler
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <Card key={item.id} className="gaming-card overflow-hidden">
              <div className="aspect-square overflow-hidden">
                <img 
                  src={item.image} 
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <CardContent className="p-6">
                <h3 className="text-xl font-bold mb-2">{item.name}</h3>
                <p className="text-2xl font-bold text-primary mb-4">{item.price}€</p>
                <p className="text-muted-foreground mb-4">{item.description}</p>
                <p className="text-sm text-muted-foreground">Vendu par: {item.seller}</p>
              </CardContent>
              <CardFooter className="p-6 pt-0">
                <Button className="w-full gaming-button">
                  Contacter le vendeur
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        {items.length === 0 && !showForm && (
          <div className="text-center py-12">
            <p className="text-xl text-muted-foreground">
              Aucun article dans le marketplace pour le moment
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Marketplace;
