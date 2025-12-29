import { useState, useEffect } from "react";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatMessage {
  id: string;
  username: string;
  message: string;
  timestamp: number;
}

const mockMessages: ChatMessage[] = [
  { id: "1", username: "Étoile_nocturne", message: "Quelle ambiance... 💫", timestamp: Date.now() - 5000 },
  { id: "2", username: "Rêveur_42", message: "Ta voix est magique", timestamp: Date.now() - 3000 },
  { id: "3", username: "Luna_douce", message: "✨", timestamp: Date.now() - 1000 },
];

interface ChatOverlayProps {
  isActive: boolean;
  variant?: "mobile" | "desktop";
}

const ChatOverlay = ({ isActive, variant = "mobile" }: ChatOverlayProps) => {
  const [messages, setMessages] = useState<ChatMessage[]>(mockMessages);
  const [inputValue, setInputValue] = useState("");

  useEffect(() => {
    if (!isActive) return;

    const newMessages = [
      "Magnifique...",
      "Continue 💋",
      "J'adore cette ambiance",
      "🔥",
      "Tu es incroyable",
      "✨✨",
      "Parfait",
      "Quelle douceur...",
    ];

    const interval = setInterval(() => {
      const randomMessage = newMessages[Math.floor(Math.random() * newMessages.length)];
      const randomUsername = `User_${Math.floor(Math.random() * 1000)}`;
      
      setMessages(prev => [
        ...prev.slice(-9),
        {
          id: Date.now().toString(),
          username: randomUsername,
          message: randomMessage,
          timestamp: Date.now(),
        }
      ]);
    }, 3000);

    return () => clearInterval(interval);
  }, [isActive]);

  const handleSend = () => {
    if (!inputValue.trim()) return;
    
    setMessages(prev => [
      ...prev.slice(-9),
      {
        id: Date.now().toString(),
        username: "Moi",
        message: inputValue,
        timestamp: Date.now(),
      }
    ]);
    setInputValue("");
  };

  // Desktop variant - full sidebar
  if (variant === "desktop") {
    return (
      <div className="h-full w-full flex flex-col bg-background/80 backdrop-blur-md border-l border-border/30">
        {/* Header */}
        <div className="p-4 border-b border-border/30">
          <h2 className="font-serif text-lg font-medium text-gold-soft">Chat en direct</h2>
          <p className="text-xs text-muted-foreground mt-1">{messages.length} messages</p>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg, index) => (
            <div 
              key={msg.id}
              className="animate-fade-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="bg-background/50 rounded-lg px-3 py-2 border border-border/20">
                <span className="text-xs font-medium text-gold-soft block mb-1">
                  {msg.username}
                </span>
                <span className="text-sm text-foreground/90">
                  {msg.message}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="p-4 border-t border-border/30">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Écris un message..."
              className="flex-1 bg-background/60 border border-border/50 rounded-lg px-4 py-2.5 text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-crimson/50 transition-all"
            />
            <button
              onClick={handleSend}
              className="p-2.5 rounded-lg bg-crimson/80 hover:bg-crimson transition-colors glow-crimson"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Mobile variant - overlay (hidden on desktop)
  return (
    <div className="absolute bottom-4 left-4 right-20 z-10 lg:hidden">
      {/* Messages */}
      <div className="space-y-2 mb-4">
        {messages.slice(-5).map((msg, index) => (
          <div 
            key={msg.id}
            className="animate-fade-in-up"
            style={{ 
              animationDelay: `${index * 100}ms`,
              opacity: 0.6 + (index * 0.1)
            }}
          >
            <div className="inline-flex items-center gap-2 bg-background/30 backdrop-blur-sm rounded-full px-3 py-1.5 max-w-full">
              <span className="text-xs font-medium text-gold-soft shrink-0">
                {msg.username}
              </span>
              <span className="text-sm text-foreground/90 truncate">
                {msg.message}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="flex items-center gap-2">
        <div className="flex-1 relative">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Écris un message..."
            className="w-full bg-background/40 backdrop-blur-sm border border-border/50 rounded-full px-4 py-2.5 text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-crimson/50 transition-all"
          />
        </div>
        <button
          onClick={handleSend}
          className="p-2.5 rounded-full bg-crimson/80 hover:bg-crimson transition-colors glow-crimson"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default ChatOverlay;
