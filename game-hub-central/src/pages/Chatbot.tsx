import { useState, useEffect, useRef } from "react";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, Bot } from "lucide-react";

interface ChatMessage {
  role: "user" | "bot";
  text: string;
}

const Chatbot = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "bot", text: "Bonjour! Je suis votre assistant gaming. Posez-moi vos questions sur les jeux vidéo!" }
  ]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const getBotResponse = (question: string): string => {
    const q = question.toLowerCase();
    
    if (q.includes("meilleur") && (q.includes("jeu") || q.includes("console"))) {
      return "Les meilleurs jeux actuels incluent Elden Ring, The Legend of Zelda: Tears of the Kingdom, et Baldur's Gate 3. Pour les consoles, la PS5 et Xbox Series X sont les plus performantes!";
    }
    if (q.includes("prix") || q.includes("coût")) {
      return "Nos prix varient selon les produits. Les jeux neufs coûtent généralement entre 60-70€, les consoles entre 400-500€, et les accessoires de 20€ à 200€.";
    }
    if (q.includes("livraison")) {
      return "Nous offrons la livraison gratuite sous 48h pour toutes les commandes!";
    }
    if (q.includes("garantie")) {
      return "Tous nos produits sont garantis satisfait ou remboursé pendant 30 jours. Les consoles ont une garantie constructeur de 1 an.";
    }
    if (q.includes("marketplace")) {
      return "Notre marketplace permet aux utilisateurs de vendre leurs jeux d'occasion. C'est un excellent moyen de trouver des bonnes affaires!";
    }
    if (q.includes("rpg") || q.includes("action") || q.includes("fps")) {
      return "Nous avons une large sélection dans tous les genres! RPG: Elden Ring, Final Fantasy. Action: God of War, Devil May Cry. FPS: Call of Duty, Apex Legends.";
    }
    
    return "Intéressante question! Pour plus d'informations sur nos produits, consultez notre shop ou contactez notre support.";
  };

  const sendMessage = () => {
    if (!input.trim()) return;

    const userMessage: ChatMessage = { role: "user", text: input };
    setMessages(prev => [...prev, userMessage]);

    setTimeout(() => {
      const botResponse: ChatMessage = { 
        role: "bot", 
        text: getBotResponse(input) 
      };
      setMessages(prev => [...prev, botResponse]);
    }, 500);

    setInput("");
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Card className="gaming-card h-[calc(100vh-12rem)]">
          <CardHeader className="border-b border-border">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/20">
                <Bot className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Assistant Gaming</h1>
                <p className="text-sm text-muted-foreground">Posez vos questions sur le gaming</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-4 h-[calc(100%-8rem)] flex flex-col">
            <div className="flex-1 overflow-y-auto space-y-4 mb-4">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[70%] rounded-lg p-4 ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`}
                  >
                    {msg.role === "bot" && (
                      <Bot className="h-4 w-4 inline mr-2 text-primary" />
                    )}
                    {msg.text}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <div className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Posez votre question..."
                className="flex-1"
              />
              <Button onClick={sendMessage} className="gaming-button">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Chatbot;
