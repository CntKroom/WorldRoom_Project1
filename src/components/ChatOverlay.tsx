import { useState, useEffect, useRef } from "react";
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
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const isUserScrolledUp = useRef(false);
  const isInitialLoad = useRef(true);

  // Check if user is near the bottom of the chat
  const isNearBottom = () => {
    const container = messagesContainerRef.current;
    if (!container) return true;
    const threshold = 100; // pixels from bottom
    return container.scrollHeight - container.scrollTop - container.clientHeight < threshold;
  };

  // Handle scroll to track if user scrolled up
  const handleScroll = () => {
    isUserScrolledUp.current = !isNearBottom();
  };

  // Auto-scroll to bottom for desktop variant (only if user hasn't scrolled up)
  const scrollToBottom = (force = false) => {
    if (variant === "desktop" && messagesEndRef.current) {
      if (force || !isUserScrolledUp.current) {
        messagesEndRef.current.scrollIntoView({ behavior: force ? "auto" : "smooth" });
      }
    }
  };

  // Scroll to bottom on initial load only
  useEffect(() => {
    if (variant === "desktop" && isInitialLoad.current && messages.length > 0) {
      scrollToBottom(true);
      isInitialLoad.current = false;
    }
  }, [messages, variant]);

  // Scroll to bottom when new messages arrive (only if near bottom)
  useEffect(() => {
    if (variant === "desktop" && !isInitialLoad.current) {
      scrollToBottom();
    }
  }, [messages]);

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

  // Desktop variant - full sidebar
  if (variant === "desktop") {
    return (
      <>
        <AuthPromptDialog open={showAuthPrompt} onOpenChange={setShowAuthPrompt} />
        <div className="h-full w-full flex flex-col bg-background/80 backdrop-blur-md border-l border-border/30">
          {/* Header */}
          <div className="p-4 border-b border-border/30">
            <h2 className="font-serif text-lg font-medium text-gold-soft">Chat en direct</h2>
            <p className="text-xs text-muted-foreground mt-1">{messages.length} messages</p>
          </div>

          {/* Messages - scrollbar on left */}
          <div 
            ref={messagesContainerRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0 scrollbar-left"
          >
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
                  <span className="text-sm text-foreground/90">{msg.message}</span>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-border/30">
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
                placeholder={user ? "Écris un message..." : "Connectez-vous pour écrire..."}
                className="flex-1 bg-background/60 border border-border/50 rounded-lg px-4 py-2.5 text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-crimson/50 transition-all"
              />
              <button
                onClick={handleSend}
                className="p-2.5 rounded-lg bg-crimson/80 hover:bg-crimson transition-colors glow-crimson"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
            {!user && (
              <p className="text-xs text-muted-foreground mt-2 text-center">
                Inscription requise pour envoyer un message
              </p>
            )}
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
