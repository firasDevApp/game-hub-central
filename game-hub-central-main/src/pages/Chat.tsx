import { useState, useEffect, useRef } from "react";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Send, Smile, Trash2, Edit2 } from "lucide-react";
import { toast } from "sonner";

interface Message {
  id: string;
  text: string;
  userName: string;
  userAvatar: string;
  timestamp: Date;
  reactions: { [key: string]: string[] };
}

const Chat = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [userName, setUserName] = useState("");
  const [userAvatar, setUserAvatar] = useState("");
  const [isSetup, setIsSetup] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("chatUser");
    if (savedUser) {
      const user = JSON.parse(savedUser);
      setUserName(user.name);
      setUserAvatar(user.avatar);
      setIsSetup(true);
    }

    const savedMessages = localStorage.getItem("chatMessages");
    if (savedMessages) {
      setMessages(JSON.parse(savedMessages));
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUserAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const setupUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim()) return;
    
    localStorage.setItem("chatUser", JSON.stringify({ name: userName, avatar: userAvatar }));
    setIsSetup(true);
    toast.success("Profil créé!");
  };

  const sendMessage = () => {
    if (!newMessage.trim()) return;

    const message: Message = {
      id: editingId || Date.now().toString(),
      text: newMessage,
      userName,
      userAvatar,
      timestamp: new Date(),
      reactions: {},
    };

    let updatedMessages;
    if (editingId) {
      updatedMessages = messages.map(msg => msg.id === editingId ? message : msg);
      setEditingId(null);
    } else {
      updatedMessages = [...messages, message];
    }

    setMessages(updatedMessages);
    localStorage.setItem("chatMessages", JSON.stringify(updatedMessages));
    setNewMessage("");
  };

  const deleteMessage = (id: string) => {
    const updatedMessages = messages.filter(msg => msg.id !== id);
    setMessages(updatedMessages);
    localStorage.setItem("chatMessages", JSON.stringify(updatedMessages));
    toast.success("Message supprimé");
  };

  const editMessage = (msg: Message) => {
    setNewMessage(msg.text);
    setEditingId(msg.id);
  };

  const addReaction = (messageId: string, emoji: string) => {
    const updatedMessages = messages.map(msg => {
      if (msg.id === messageId) {
        const reactions = { ...msg.reactions };
        if (!reactions[emoji]) reactions[emoji] = [];
        if (!reactions[emoji].includes(userName)) {
          reactions[emoji].push(userName);
        }
        return { ...msg, reactions };
      }
      return msg;
    });
    setMessages(updatedMessages);
    localStorage.setItem("chatMessages", JSON.stringify(updatedMessages));
  };

  if (!isSetup) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="container mx-auto px-4 py-12 max-w-md">
          <Card className="gaming-card">
            <CardHeader>
              <h1 className="text-2xl font-bold text-center">Configuration du profil</h1>
            </CardHeader>
            <CardContent>
              <form onSubmit={setupUser} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Nom d'utilisateur</label>
                  <Input
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="Votre nom"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Photo de profil</label>
                  {userAvatar && (
                    <div className="mb-2">
                      <Avatar className="w-20 h-20 mx-auto">
                        <AvatarImage src={userAvatar} />
                        <AvatarFallback>{userName[0] || "?"}</AvatarFallback>
                      </Avatar>
                    </div>
                  )}
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="cursor-pointer"
                  />
                </div>
                <Button type="submit" className="w-full gaming-button">
                  Commencer à chatter
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Card className="gaming-card h-[calc(100vh-12rem)]">
          <CardHeader className="border-b border-border">
            <h1 className="text-2xl font-bold">Chat Communautaire</h1>
          </CardHeader>
          <CardContent className="p-4 h-[calc(100%-8rem)] flex flex-col">
            <div className="flex-1 overflow-y-auto space-y-4 mb-4">
              {messages.map((msg) => (
                <div key={msg.id} className="flex gap-3 group">
                  <Avatar>
                    <AvatarImage src={msg.userAvatar} />
                    <AvatarFallback>{msg.userName[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold">{msg.userName}</span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(msg.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="bg-muted rounded-lg p-3 relative group">
                      <p>{msg.text}</p>
                      <div className="absolute -bottom-6 right-0 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                        {msg.userName === userName && (
                          <>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => editMessage(msg)}
                            >
                              <Edit2 className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => deleteMessage(msg.id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => addReaction(msg.id, "👍")}
                        >
                          <Smile className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    {Object.keys(msg.reactions || {}).length > 0 && (
                      <div className="flex gap-2 mt-2">
                        {Object.entries(msg.reactions).map(([emoji, users]) => (
                          <span key={emoji} className="text-xs bg-muted px-2 py-1 rounded">
                            {emoji} {users.length}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <div className="flex gap-2">
              <Input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                placeholder={editingId ? "Modifier le message..." : "Envoyer un message..."}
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

export default Chat;
