import { useState, useEffect } from "react";
import { Send } from "lucide-react";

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
}

const ChatOverlay = ({ isActive }: ChatOverlayProps) => {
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
        ...prev.slice(-4),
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
      ...prev.slice(-4),
      {
        id: Date.now().toString(),
        username: "Moi",
        message: inputValue,
        timestamp: Date.now(),
      }
    ]);
    setInputValue("");
  };

  return (
    <div className="absolute bottom-4 left-4 right-20 z-10">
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
