import { useState, useEffect, useRef, useCallback, type TouchEvent } from "react";
import { Send, Eye, ChevronDown } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import AuthPromptDialog from "./AuthPromptDialog";
import { cn } from "@/lib/utils";

interface ChatMessage {
  id: string;
  username: string;
  avatarUrl?: string | null;
  message: string;
  timestamp: number;
}

interface ChatOverlayProps {
  isActive: boolean;
  variant?: "mobile" | "desktop";
  liveId?: string;
  viewers?: number;
}

const ChatOverlay = ({ isActive, variant = "mobile", liveId = "default", viewers }: ChatOverlayProps) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const [hasNewMessages, setHasNewMessages] = useState(false);
  const { user } = useAuth();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const mobileMessagesRef = useRef<HTMLDivElement>(null);
  const isUserScrolledUp = useRef(false);
  const isInitialLoad = useRef(true);
  const touchStartY = useRef<number>(0);
  const wasAtBottomOnTouchStart = useRef(false);
  const feedScrollTopOnTouchStart = useRef<number>(0);
  const prevFeedOverflowY = useRef<string | null>(null);

  const isNearBottom = useCallback(() => {
    const container = messagesContainerRef.current;
    if (!container) return true;
    const threshold = 100;
    return container.scrollHeight - container.scrollTop - container.clientHeight < threshold;
  }, []);

  // Handle scroll to track if user scrolled up
  const handleScroll = useCallback(() => {
    const nearBottom = isNearBottom();
    isUserScrolledUp.current = !nearBottom;
    if (nearBottom) {
      setHasNewMessages(false);
    }
  }, [isNearBottom]);

  // Check if mobile container is at bottom
  const isMobileAtBottom = useCallback(() => {
    const container = mobileMessagesRef.current;
    if (!container) return true;
    const threshold = 40;
    return container.scrollHeight - container.scrollTop - container.clientHeight <= threshold;
  }, []);

  const setMobileOverscrollBehavior = useCallback((behavior: "contain" | "auto") => {
    const container = mobileMessagesRef.current;
    if (!container) return;
    container.style.setProperty("overscroll-behavior-y", behavior);
  }, []);

  const lockFeedScroll = useCallback(() => {
    const feed = document.querySelector<HTMLElement>(".snap-mandatory");
    if (!feed) return;
    if (prevFeedOverflowY.current === null) {
      prevFeedOverflowY.current = feed.style.overflowY;
    }
    feed.style.overflowY = "hidden";
  }, []);

  const unlockFeedScroll = useCallback(() => {
    const feed = document.querySelector<HTMLElement>(".snap-mandatory");
    if (!feed) return;
    if (prevFeedOverflowY.current !== null) {
      feed.style.overflowY = prevFeedOverflowY.current;
      prevFeedOverflowY.current = null;
    } else {
      feed.style.overflowY = "";
    }
  }, []);

  // Safety cleanup (avoid leaving the feed locked)
  useEffect(() => {
    return () => unlockFeedScroll();
  }, [unlockFeedScroll]);

  // Handle touch start to track initial position
  const handleMobileTouchStart = useCallback(
    (e: TouchEvent<HTMLDivElement>) => {
      touchStartY.current = e.touches[0].clientY;

      const feed = document.querySelector<HTMLElement>(".snap-mandatory");
      feedScrollTopOnTouchStart.current = feed?.scrollTop ?? 0;

      wasAtBottomOnTouchStart.current = isMobileAtBottom();

      // Default: prevent scroll chaining to the live feed
      setMobileOverscrollBehavior("contain");

      // If we're NOT at the bottom, lock the feed to avoid accidental live switching.
      // If we ARE at the bottom, keep it unlocked so a swipe can switch live.
      if (wasAtBottomOnTouchStart.current) {
        unlockFeedScroll();
      } else {
        lockFeedScroll();
      }
    },
    [isMobileAtBottom, lockFeedScroll, setMobileOverscrollBehavior, unlockFeedScroll]
  );

  // Handle touch move with smart scroll priority
  const handleMobileTouchMove = useCallback(
    (e: TouchEvent<HTMLDivElement>) => {
      const currentY = e.touches[0].clientY;
      const deltaY = touchStartY.current - currentY;
      const isSwipingUp = deltaY > 0;

      // If user started at bottom and is swiping up: allow global scroll to chain
      if (wasAtBottomOnTouchStart.current && isSwipingUp) {
        unlockFeedScroll();
        setMobileOverscrollBehavior("auto");
        return;
      }

      // Otherwise: keep scroll inside the comments
      setMobileOverscrollBehavior("contain");
      lockFeedScroll();
      e.stopPropagation();
    },
    [lockFeedScroll, setMobileOverscrollBehavior, unlockFeedScroll]
  );

  const handleMobileTouchEnd = useCallback(
    (e: TouchEvent<HTMLDivElement>) => {
      const endY = e.changedTouches?.[0]?.clientY ?? touchStartY.current;
      const deltaY = touchStartY.current - endY;
      const isSwipingUp = deltaY > 30;

      const feed = document.querySelector<HTMLElement>(".snap-mandatory");
      const feedDidNotMove = Math.abs((feed?.scrollTop ?? 0) - feedScrollTopOnTouchStart.current) < 4;

      // Fallback: if chaining didn't happen, manually move to next live.
      if (wasAtBottomOnTouchStart.current && isSwipingUp && feedDidNotMove) {
        feed?.scrollBy({ top: window.innerHeight, behavior: "smooth" });
      }

      wasAtBottomOnTouchStart.current = false;
      setMobileOverscrollBehavior("contain");
      unlockFeedScroll();
    },
    [setMobileOverscrollBehavior, unlockFeedScroll]
  );
  // Auto-scroll to bottom
  const scrollToBottom = useCallback((force = false) => {
    if (messagesEndRef.current) {
      if (force || !isUserScrolledUp.current) {
        messagesEndRef.current.scrollIntoView({ behavior: force ? "auto" : "smooth" });
        setHasNewMessages(false);
      }
    }
  }, []);

  // Scroll to bottom on initial load only
  useEffect(() => {
    if (isInitialLoad.current && messages.length > 0) {
      scrollToBottom(true);
      isInitialLoad.current = false;
    }
  }, [messages, scrollToBottom]);

  // Scroll to bottom when new messages arrive (only if near bottom)
  useEffect(() => {
    if (!isInitialLoad.current && messages.length > 0) {
      if (isUserScrolledUp.current) {
        setHasNewMessages(true);
      } else {
        scrollToBottom();
      }
    }
  }, [messages, scrollToBottom]);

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
          profiles:user_id (username, avatar_url)
        `)
        .eq("live_id", liveId)
        .order("created_at", { ascending: true })
        .limit(50);

      if (data && data.length > 0) {
        const formattedMessages: ChatMessage[] = data.map((msg) => ({
          id: msg.id,
          username: (msg.profiles as any)?.username || "Anonyme",
          avatarUrl: (msg.profiles as any)?.avatar_url,
          message: msg.message,
          timestamp: new Date(msg.created_at).getTime(),
        }));
        setMessages(formattedMessages);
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
          const { data: profile } = await supabase
            .from("profiles")
            .select("username, avatar_url")
            .eq("id", payload.new.user_id)
            .maybeSingle();

          const newMsg: ChatMessage = {
            id: payload.new.id,
            username: profile?.username || "Anonyme",
            avatarUrl: profile?.avatar_url,
            message: payload.new.message,
            timestamp: new Date(payload.new.created_at).getTime(),
          };

          setMessages((prev) => [...prev.slice(-49), newMsg]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isActive, liveId]);

  const handleSend = async () => {
    if (!inputValue.trim()) return;

    if (!user) {
      setShowAuthPrompt(true);
      return;
    }

    const { error } = await supabase.from("live_messages").insert({
      user_id: user.id,
      live_id: liveId,
      message: inputValue.trim(),
    });

    if (!error) {
      setInputValue("");
      // Force scroll after sending own message
      setTimeout(() => scrollToBottom(true), 100);
    }
  };

  // Format timestamp
  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  };

  // Message component for reuse
  const MessageItem = ({ msg, isDesktop = false }: { msg: ChatMessage; isDesktop?: boolean }) => (
    <div className="animate-fade-in">
      <div className={cn(
        isDesktop ? "bg-background/50 rounded-lg px-3 py-2 border border-border/20" : ""
      )}>
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className={cn(
            "font-medium text-gold-soft",
            isDesktop ? "text-xs" : "text-[11px]"
          )}>
            {msg.username}
          </span>
          {isDesktop && (
            <span className="text-[10px] text-muted-foreground/50">
              {formatTime(msg.timestamp)}
            </span>
          )}
        </div>
        <p className={cn(
          "text-foreground/90 break-words whitespace-pre-wrap",
          isDesktop ? "text-sm mt-0.5" : "text-xs"
        )}>
          {msg.message}
        </p>
      </div>
    </div>
  );

  // Desktop variant - full sidebar
  if (variant === "desktop") {
    return (
      <>
        <AuthPromptDialog open={showAuthPrompt} onOpenChange={setShowAuthPrompt} />
        <div className="h-full w-full flex flex-col bg-background/80 backdrop-blur-md border-l border-border/30">
          {/* Header */}
          <div className="px-4 py-2 border-b border-border/30 flex items-center justify-between shrink-0">
            <h2 className="font-serif text-lg font-medium text-gold-soft">Chat en direct</h2>
            {viewers !== undefined && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-background/40">
                <Eye className="w-4 h-4 text-gold-soft" />
                <span className="text-sm font-medium text-foreground/90">{viewers.toLocaleString()}</span>
              </div>
            )}
          </div>

          {/* Messages container */}
          <div className="flex-1 min-h-0 relative">
            <div 
              ref={messagesContainerRef}
              onScroll={handleScroll}
              className="absolute inset-0 overflow-y-auto p-4 space-y-3 scrollbar-styled"
              style={{ direction: 'rtl' }}
            >
              <div style={{ direction: 'ltr' }}>
                {messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full">
                    <p className="text-sm text-muted-foreground/50 italic">Aucun message pour le moment</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {messages.map((msg) => (
                      <MessageItem key={msg.id} msg={msg} isDesktop />
                    ))}
                  </div>
                )}
              </div>
              <div ref={messagesEndRef} />
            </div>

            {/* New messages indicator */}
            {hasNewMessages && (
              <button
                onClick={() => scrollToBottom(true)}
                className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1 px-3 py-1.5 rounded-full bg-crimson/90 text-white text-xs font-medium shadow-lg hover:bg-crimson transition-colors animate-fade-in"
              >
                <ChevronDown className="w-3 h-3" />
                Nouveaux messages
              </button>
            )}
          </div>

          {/* Input */}
          <div className="px-3 py-2 border-t border-border/30 shrink-0">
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
                className="flex-1 bg-background/60 border border-border/50 rounded-lg px-3 py-2 text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-crimson/50 transition-all"
              />
              <button
                onClick={handleSend}
                className="p-2 rounded-lg bg-crimson/80 hover:bg-crimson transition-colors glow-crimson"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            {!user && (
              <p className="text-xs text-muted-foreground mt-1 text-center">
                Inscription requise
              </p>
            )}
          </div>
        </div>
      </>
    );
  }

  // Mobile variant - overlay
  return (
    <>
      <AuthPromptDialog open={showAuthPrompt} onOpenChange={setShowAuthPrompt} />
      <div className="absolute bottom-20 left-4 right-4 z-10 lg:hidden flex flex-col pointer-events-none">
        {/* Messages - scrollable independently with smart propagation */}
        <div 
          ref={mobileMessagesRef}
          className="space-y-2 mb-4 pr-16 max-h-40 overflow-y-auto pointer-events-auto overscroll-contain"
          style={{ WebkitOverflowScrolling: "touch" }}
          onTouchStart={handleMobileTouchStart}
          onTouchMoveCapture={handleMobileTouchMove}
          onTouchEnd={handleMobileTouchEnd}
          onTouchCancel={handleMobileTouchEnd}
        >
          {messages.map((msg, index) => (
            <div
              key={msg.id}
              className="animate-fade-in-up"
              style={{
                animationDelay: `${index * 80}ms`,
              }}
            >
              <div className="bg-background/40 backdrop-blur-sm rounded-xl px-3 py-2 max-w-[85%]">
                <span className="text-[11px] font-medium text-gold-soft block">
                  {msg.username}
                </span>
                <p className="text-xs text-foreground/90 break-words whitespace-pre-wrap leading-relaxed">
                  {msg.message}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Input - interactive */}
        <div className="flex items-center gap-2 pointer-events-auto">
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
