import { useState, useEffect } from "react";
import { Send } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import AuthPromptDialog from "./AuthPromptDialog";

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
  liveId?: string;
}

const ChatOverlay = ({ isActive, variant = "mobile", liveId = "default" }: ChatOverlayProps) => {
  const [messages, setMessages] = useState<ChatMessage[]>(mockMessages);
  const [inputValue, setInputValue] = useState("");
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (!isActive) return;

    // Fetch real messages from database
    const fetchMessages = async () => {
      const { data } = await supabase
        .from("live_messages")
        .select(`
          id,
          message,
          created_at,
          profiles:user_id (username)
        `)
        .eq("live_id", liveId)
        .order("created_at", { ascending: true })
        .limit(50);

      if (data && data.length > 0) {
        const formattedMessages: ChatMessage[] = data.map((msg) => ({
          id: msg.id,
          username: (msg.profiles as any)?.username || "Anonyme",
          message: msg.message,
          timestamp: new Date(msg.created_at).getTime(),
        }));
        setMessages([...mockMessages, ...formattedMessages]);
      }
    };

    fetchMessages();

    // Subscribe to new messages
    const channel = supabase
      .channel(`live-messages-${liveId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "live_messages",
          filter: `live_id=eq.${liveId}`,
        },
        async (payload) => {
          // Fetch the profile for this message
          const { data: profile } = await supabase
            .from("profiles")
            .select("username")
            .eq("id", payload.new.user_id)
            .maybeSingle();

          const newMsg: ChatMessage = {
            id: payload.new.id,
            username: profile?.username || "Anonyme",
            message: payload.new.message,
            timestamp: new Date(payload.new.created_at).getTime(),
          };

          setMessages((prev) => [...prev.slice(-19), newMsg]);
        }
      )
      .subscribe();

    // Simulate some fake messages for demo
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

      setMessages((prev) => [
        ...prev.slice(-9),
        {
          id: Date.now().toString(),
          username: randomUsername,
          message: randomMessage,
          timestamp: Date.now(),
        },
      ]);
    }, 5000);

    return () => {
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, [isActive, liveId]);

  const handleSend = async () => {
    if (!inputValue.trim()) return;

    // Check if user is authenticated
    if (!user) {
      setShowAuthPrompt(true);
      return;
    }

    // Send message to database
    const { error } = await supabase.from("live_messages").insert({
      user_id: user.id,
      live_id: liveId,
      message: inputValue.trim(),
    });

    if (!error) {
      setInputValue("");
    }
  };

  // Desktop variant - full sidebar with better UX
  if (variant === "desktop") {
    return (
      <>
        <AuthPromptDialog open={showAuthPrompt} onOpenChange={setShowAuthPrompt} />
        <div className="h-full w-full flex flex-col bg-gradient-to-r from-background/90 via-background/70 to-transparent backdrop-blur-sm">
          {/* Header - more subtle */}
          <div className="p-4 pb-2">
            <h2 className="font-serif text-sm font-medium text-gold-soft/80">Chat en direct</h2>
          </div>

          {/* Messages - fade from bottom */}
          <div className="flex-1 overflow-y-auto px-4 py-2 space-y-2 flex flex-col justify-end">
            {messages.slice(-12).map((msg, index) => {
              const opacity = 0.4 + (index / 12) * 0.6;
              return (
                <div
                  key={msg.id}
                  className="animate-fade-in"
                  style={{ 
                    animationDelay: `${index * 30}ms`,
                    opacity 
                  }}
                >
                  <div className="bg-background/30 rounded-lg px-3 py-2 border border-border/10 max-w-[90%]">
                    <span className="text-xs font-medium text-gold-soft/70 mr-2">
                      {msg.username}
                    </span>
                    <span className="text-sm text-foreground/80">{msg.message}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Input - cleaner design */}
          <div className="p-4 pt-2">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder={user ? "Écris un message..." : "Connectez-vous..."}
                className="flex-1 bg-background/40 border border-border/30 rounded-full px-4 py-2 text-sm placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-crimson/30 focus:border-crimson/30 transition-all"
              />
              <button
                onClick={handleSend}
                className="p-2 rounded-full bg-crimson/60 hover:bg-crimson/80 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Mobile variant - overlay (hidden on desktop)
  return (
    <>
      <AuthPromptDialog open={showAuthPrompt} onOpenChange={setShowAuthPrompt} />
      <div className="absolute bottom-20 left-4 right-4 z-10 lg:hidden flex flex-col">
        {/* Messages */}
        <div className="space-y-2 mb-4 pr-16">
          {messages.slice(-5).map((msg, index) => (
            <div
              key={msg.id}
              className="animate-fade-in-up"
              style={{
                animationDelay: `${index * 100}ms`,
                opacity: 0.6 + index * 0.1,
              }}
            >
              <div className="inline-flex items-center gap-2 bg-background/30 backdrop-blur-sm rounded-full px-3 py-1.5 max-w-full">
                <span className="text-xs font-medium text-gold-soft shrink-0">
                  {msg.username}
                </span>
                <span className="text-sm text-foreground/90 truncate">{msg.message}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Input - below chat */}
        <div className="flex items-center gap-2">
          <div className="flex-1 relative">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder={user ? "Écris un message..." : "Connectez-vous pour écrire..."}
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
    </>
  );
};

export default ChatOverlay;
