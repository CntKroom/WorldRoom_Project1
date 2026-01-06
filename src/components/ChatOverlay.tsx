import { useState, useEffect, useRef, useCallback, forwardRef, useImperativeHandle } from "react";
import { Send, Eye, ChevronDown, Trophy, Crown, Timer, Shield, Trash2, VolumeX, Volume2, Ban } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import AuthPromptDialog from "./AuthPromptDialog";
import { cn } from "@/lib/utils";
import { getRankFromLevel, getLevelFromXp } from "@/hooks/useUserProgression";
import { toast } from "@/components/ui/sonner";
import { useLiveMutes } from "@/hooks/useModerators";
import { useBlocking } from "@/hooks/useBlocking";
import { useForbiddenWordsCheck } from "@/hooks/useForbiddenWords";

export interface ChatOverlayRef {
  handleSend: () => void;
}

interface ChatMessage {
  id: string;
  userId: string;
  username: string;
  avatarUrl?: string | null;
  message: string;
  timestamp: number;
  totalXp?: number;
  isSystem?: boolean;
  isUserCreator?: boolean;
}

interface ChatOverlayProps {
  isActive: boolean;
  variant?: "mobile" | "desktop";
  liveId?: string;
  viewers?: number;
  isInverted?: boolean;
  onSendMessage?: () => void;
  inputValue?: string;
  onInputChange?: (value: string) => void;
  hideSendButton?: boolean;
  hideInputBar?: boolean;
  showInputToggle?: boolean;
  /** Optional: when provided, the parent controls chat enabled state (no local realtime subscription). */
  chatEnabled?: boolean;
  /** Optional: when provided, the parent controls slow chat enabled state (no local realtime subscription). */
  slowChatEnabled?: boolean;
  /** Creator ID for checking moderator status */
  creatorId?: string;
  /** Whether the current user is the creator */
  isCreator?: boolean;
}

const ChatOverlay = forwardRef<ChatOverlayRef, ChatOverlayProps>(({
  isActive,
  variant = "mobile",
  liveId = "default",
  viewers,
  isInverted = false,
  onSendMessage,
  inputValue: externalInputValue,
  onInputChange,
  hideSendButton = false,
  hideInputBar = false,
  showInputToggle = false,
  chatEnabled: controlledChatEnabled,
  slowChatEnabled: controlledSlowChatEnabled,
  creatorId,
  isCreator = false,
}, ref) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [internalInputValue, setInternalInputValue] = useState("");
  const [isInputVisible, setIsInputVisible] = useState(!hideInputBar);

  const [chatEnabledState, setChatEnabledState] = useState(true);
  const [slowChatEnabledState, setSlowChatEnabledState] = useState(false);

  const isSettingsControlled =
    controlledChatEnabled !== undefined || controlledSlowChatEnabled !== undefined;

  const isChatEnabled = controlledChatEnabled ?? chatEnabledState;
  const isSlowChatEnabled = controlledSlowChatEnabled ?? slowChatEnabledState;

  const [slowChatCooldown, setSlowChatCooldown] = useState(0);
  const [lastMessageTime, setLastMessageTime] = useState<number | null>(null);
  const [queuedMessage, setQueuedMessage] = useState<string | null>(null);
  const autoSendInFlightRef = useRef(false);

  // Use external input if provided, otherwise use internal
  const inputValue = externalInputValue !== undefined ? externalInputValue : internalInputValue;
  const setInputValue = onInputChange || setInternalInputValue;
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const [hasNewMessages, setHasNewMessages] = useState(false);
  const [mobileCommentsVisible, setMobileCommentsVisible] = useState(true);
  const [longPressMessageId, setLongPressMessageId] = useState<string | null>(null);
  const isScrollingRef = useRef(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { user } = useAuth();
  const navigate = useNavigate();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const isUserScrolledUp = useRef(false);
  const isInitialLoad = useRef(true);
  const mobileHideTimerRef = useRef<NodeJS.Timeout | null>(null);
  const handleSendRef = useRef<() => void>(() => {});
  const cooldownIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const prevSettingsRef = useRef<{ chat?: boolean; slow?: boolean }>({});

  // Ensure each ChatOverlay instance has its own realtime channel name (prevents collisions between mobile/desktop overlays)
  const instanceIdRef = useRef<string>(
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`
  );

  // Moderator & mute hooks
  const { muteUser, unmuteUser, isUserMuted, mutedUsers } = useLiveMutes(liveId !== "default" ? liveId : undefined);
  const [currentUserIsModerator, setCurrentUserIsModerator] = useState(false);
  
  // Blocking hook (for creators only)
  const { blockUser, isBlocked: isBlockedUser } = useBlocking();
  const [blockingUserId, setBlockingUserId] = useState<string | null>(null);
  
  // Forbidden words check hook
  const { checkMessage: checkForbiddenWords } = useForbiddenWordsCheck(creatorId);
  
  // Check if current user is muted in this live
  const isCurrentUserMuted = user ? isUserMuted(user.id) : false;
  const [moderatorIds, setModeratorIds] = useState<Set<string>>(new Set());

  // Check if current user is a moderator for this live's creator
  useEffect(() => {
    if (!user || !creatorId || isCreator) {
      setCurrentUserIsModerator(false);
      return;
    }

    const checkModeratorStatus = async () => {
      const { data } = await supabase
        .from("creator_moderators")
        .select("id")
        .eq("creator_id", creatorId)
        .eq("user_id", user.id)
        .maybeSingle();

      setCurrentUserIsModerator(!!data);
    };

    checkModeratorStatus();

    // Subscribe to changes
    const channel = supabase
      .channel(`mod-status-${creatorId}-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "creator_moderators",
          filter: `creator_id=eq.${creatorId}`,
        },
        () => {
          checkModeratorStatus();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, creatorId, isCreator]);

  // Fetch all moderator IDs for this creator to show badges
  useEffect(() => {
    if (!creatorId) return;

    const fetchModerators = async () => {
      const { data } = await supabase
        .from("creator_moderators")
        .select("user_id")
        .eq("creator_id", creatorId);

      if (data) {
        setModeratorIds(new Set(data.map((m) => m.user_id)));
      }
    };

    fetchModerators();

    const channel = supabase
      .channel(`moderators-list-${creatorId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "creator_moderators",
          filter: `creator_id=eq.${creatorId}`,
        },
        () => {
          fetchModerators();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [creatorId]);

  // Check if user can moderate (is creator or moderator)
  const canModerate = isCreator || currentUserIsModerator;

  // Listen for custom event to toggle chat input (from CreatorLiveOverlay)
  useEffect(() => {
    const handleToggleChatInput = () => {
      setIsInputVisible(prev => !prev);
    };
    window.addEventListener('toggle-creator-chat-input', handleToggleChatInput);
    return () => {
      window.removeEventListener('toggle-creator-chat-input', handleToggleChatInput);
    };
  }, []);

  // Subscribe to live settings (chat_enabled, slow_chat_enabled) in real-time
  // (Only when not controlled by parent)
  useEffect(() => {
    if (!isActive || liveId === "default" || isSettingsControlled) return;

    // Fetch initial settings
    const fetchSettings = async () => {
      const { data, error } = await supabase
        .from("lives")
        .select("chat_enabled, slow_chat_enabled")
        .eq("id", liveId)
        .maybeSingle();

      if (error) {
        console.warn("[ChatOverlay] fetchSettings error", error);
        return;
      }

      if (data) {
        const wasEnabled = isChatEnabled;
        setChatEnabledState(data.chat_enabled);
        setSlowChatEnabledState(data.slow_chat_enabled);

        // Add system message when chat is disabled
        if (wasEnabled && !data.chat_enabled) {
          addSystemMessage("Les commentaires sont temporairement désactivés par le créateur.");
        }
      }
    };

    fetchSettings();

    // Fallback: poll settings (in case realtime is blocked by the network)
    const pollId = setInterval(fetchSettings, 2000);

    // Subscribe to changes
    const channel = supabase
      .channel(`live-settings-${liveId}-${instanceIdRef.current}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "lives",
          filter: `id=eq.${liveId}`,
        },
        (payload) => {
          console.log("[ChatOverlay] lives UPDATE", payload);
          const newData = payload.new as any;
          const oldData = payload.old as any;

          // Chat enabled changed
          if (newData.chat_enabled !== undefined) {
            setChatEnabledState(newData.chat_enabled);
            if (oldData?.chat_enabled && !newData.chat_enabled) {
              addSystemMessage("Les commentaires sont temporairement désactivés par le créateur.");
            } else if (oldData?.chat_enabled === false && newData.chat_enabled) {
              addSystemMessage("Les commentaires sont à nouveau activés.");
            }
          }

          // Slow chat changed
          if (newData.slow_chat_enabled !== undefined) {
            setSlowChatEnabledState(newData.slow_chat_enabled);
            if (oldData?.slow_chat_enabled === false && newData.slow_chat_enabled) {
              addSystemMessage("Mode slow chat activé (30 secondes entre chaque message).");
            } else if (oldData?.slow_chat_enabled && !newData.slow_chat_enabled) {
              addSystemMessage("Mode slow chat désactivé.");
            }
          }
        }
      )
      .subscribe((status) => {
        console.log("[ChatOverlay] live settings channel status", status, liveId);
      });

    return () => {
      clearInterval(pollId);
      supabase.removeChannel(channel);
    };
  }, [isActive, liveId, isSettingsControlled]);

  // Add system message helper
  const addSystemMessage = useCallback((text: string) => {
    const systemMsg: ChatMessage = {
      id: `system-${Date.now()}`,
      userId: "system",
      username: "Système",
      message: text,
      timestamp: Date.now(),
      isSystem: true,
    };
    setMessages((prev) => [...prev.slice(-49), systemMsg]);
  }, []);

  // When the parent controls settings, announce changes here.
  useEffect(() => {
    if (!isActive || !isSettingsControlled) return;

    const prev = prevSettingsRef.current;

    // First run: just initialize baseline
    if (prev.chat === undefined && prev.slow === undefined) {
      prevSettingsRef.current = { chat: isChatEnabled, slow: isSlowChatEnabled };
      return;
    }

    if (prev.chat !== undefined && prev.chat !== isChatEnabled) {
      addSystemMessage(
        isChatEnabled
          ? "Les commentaires sont à nouveau activés."
          : "Les commentaires sont temporairement désactivés par le créateur."
      );
    }

    if (prev.slow !== undefined && prev.slow !== isSlowChatEnabled) {
      addSystemMessage(
        isSlowChatEnabled
          ? "Mode slow chat activé (30 secondes entre chaque message)."
          : "Mode slow chat désactivé."
      );
    }

    prevSettingsRef.current = { chat: isChatEnabled, slow: isSlowChatEnabled };
  }, [isActive, isSettingsControlled, isChatEnabled, isSlowChatEnabled, addSystemMessage]);

  // Slow chat cooldown timer
  useEffect(() => {
    if (slowChatCooldown > 0) {
      cooldownIntervalRef.current = setInterval(() => {
        setSlowChatCooldown((prev) => {
          if (prev <= 1) {
            if (cooldownIntervalRef.current) {
              clearInterval(cooldownIntervalRef.current);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (cooldownIntervalRef.current) {
        clearInterval(cooldownIntervalRef.current);
      }
    };
  }, [slowChatCooldown]);


  // Reset mobile hide timer (15 seconds)
  const resetMobileHideTimer = useCallback(() => {
    if (mobileHideTimerRef.current) {
      clearTimeout(mobileHideTimerRef.current);
    }
    setMobileCommentsVisible(true);
    mobileHideTimerRef.current = setTimeout(() => {
      setMobileCommentsVisible(false);
    }, 15000);
  }, []);

  // Start timer on mount and when new messages arrive (mobile only)
  useEffect(() => {
    if (variant === "mobile" && messages.length > 0) {
      resetMobileHideTimer();
    }
    return () => {
      if (mobileHideTimerRef.current) {
        clearTimeout(mobileHideTimerRef.current);
      }
    };
  }, [messages, variant, resetMobileHideTimer]);

  const isNearBottom = useCallback(() => {
    const container = messagesContainerRef.current;
    if (!container) return true;
    const threshold = 100;
    return container.scrollHeight - container.scrollTop - container.clientHeight < threshold;
  }, []);

  // Handle mobile scroll interaction - also track if user scrolled up
  const handleMobileScroll = useCallback(() => {
    resetMobileHideTimer();
    const nearBottom = isNearBottom();
    isUserScrolledUp.current = !nearBottom;
    if (nearBottom) {
      setHasNewMessages(false);
    }
  }, [resetMobileHideTimer, isNearBottom]);

  // Handle scroll to track if user scrolled up
  const handleScroll = useCallback(() => {
    const nearBottom = isNearBottom();
    isUserScrolledUp.current = !nearBottom;
    if (nearBottom) {
      setHasNewMessages(false);
    }
  }, [isNearBottom]);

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
        .select("id, message, created_at, user_id")
        .eq("live_id", liveId)
        .order("created_at", { ascending: true })
        .limit(50);

      if (data && data.length > 0) {
        // Fetch profiles separately for each unique user
        const userIds = [...new Set(data.map(msg => msg.user_id))];
        const { data: profiles } = await supabase
          .from("public_profiles")
          .select("id, username, avatar_url, total_xp, is_creator")
          .in("id", userIds);

        const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);

        const formattedMessages: ChatMessage[] = data.map((msg) => {
          const profile = profileMap.get(msg.user_id);
          return {
            id: msg.id,
            userId: msg.user_id,
            username: profile?.username || "Anonyme",
            avatarUrl: profile?.avatar_url || null,
            message: msg.message,
            timestamp: new Date(msg.created_at).getTime(),
            totalXp: profile?.total_xp || 0,
            isUserCreator: profile?.is_creator || false,
          };
        });
        setMessages(formattedMessages);
      }
    };

    fetchMessages();

    // Subscribe to new messages and deletions
    // Note: Using unfiltered subscription and filtering client-side for reliability
    const channel = supabase
      .channel(`live-messages-${liveId}-${instanceIdRef.current}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "live_messages",
        },
        async (payload) => {
          console.log("[ChatOverlay] live_messages INSERT payload", payload);

          // Filter client-side - use String() to ensure consistent comparison
          if (String((payload as any).new?.live_id) !== String(liveId)) return;

          const { data: profile } = await supabase
            .from("public_profiles")
            .select("id, username, avatar_url, total_xp, is_creator")
            .eq("id", (payload as any).new.user_id)
            .maybeSingle();

          const newMsg: ChatMessage = {
            id: (payload as any).new.id,
            userId: (payload as any).new.user_id,
            username: profile?.username || "Anonyme",
            avatarUrl: profile?.avatar_url,
            message: (payload as any).new.message,
            timestamp: new Date((payload as any).new.created_at).getTime(),
            totalXp: profile?.total_xp || 0,
            isUserCreator: profile?.is_creator || false,
          };

          setMessages((prev) => {
            if (prev.some((m) => m.id === newMsg.id)) return prev;
            return [...prev.slice(-49), newMsg];
          });
        }
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "live_messages",
        },
        (payload) => {
          console.log("[ChatOverlay] live_messages DELETE payload", payload);

          // Filter client-side - use String() for consistent comparison
          if (String((payload as any).old?.live_id) !== String(liveId)) return;

          const deletedId = (payload as any).old?.id;
          if (deletedId) {
            setMessages((prev) => prev.filter((m) => m.id !== deletedId));
          }
        }
      )
      .subscribe((status) => {
        console.log("[ChatOverlay] live messages channel status", status, liveId);
      });

    // Subscribe to system messages broadcast (mute/unmute notifications)
    const systemChannel = supabase
      .channel(`live-system-${liveId}`)
      .on("broadcast", { event: "system-message" }, (payload) => {
        console.log("[ChatOverlay] system-message broadcast", payload);
        if (payload.payload?.message) {
          addSystemMessage(payload.payload.message);
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
      supabase.removeChannel(systemChannel);
    };
  }, [isActive, liveId, addSystemMessage]);

  const sendMessageToDb = useCallback(
    async (rawMessage: string, opts?: { fromQueue?: boolean }) => {
      const trimmed = rawMessage.trim();
      if (!trimmed) return;

      if (!user) {
        setShowAuthPrompt(true);
        return;
      }

      // Check forbidden words (client-side) - creators are exempt
      if (!isCreator && checkForbiddenWords(trimmed)) {
        toast("Votre message n'a pas été envoyé", {
          description: "Merci de modérer vos propos.",
        });
        return;
      }

      // Check if chat is disabled (creators can always send - hideInputBar means creator)
      if (!isChatEnabled && !hideInputBar) {
        toast("Commentaires désactivés", {
          description: "Le créateur a temporairement désactivé les commentaires.",
        });
        return;
      }

      // Check slow chat cooldown on client side (creators are exempt)
      if (isSlowChatEnabled && !hideInputBar && slowChatCooldown > 0 && !opts?.fromQueue) {
        setQueuedMessage(trimmed);
        toast("Slow chat activé", {
          description: `Votre message sera envoyé dans ${slowChatCooldown}s.`,
        });
        return;
      }

      // Fetch current user's XP for proper rank color
      const { data: profile } = await supabase
        .from("profiles")
        .select("username, avatar_url, total_xp")
        .eq("id", user.id)
        .maybeSingle();

      const { data, error } = await supabase
        .from("live_messages")
        .insert({
          user_id: user.id,
          live_id: liveId,
          message: trimmed,
        })
        .select("id, created_at")
        .single();

      if (error) {
        const errorMessage = error.message || "";

        if (errorMessage.includes("CHAT_DISABLED")) {
          setChatEnabledState(false);
          toast("Commentaires désactivés", {
            description: "Le créateur a temporairement désactivé les commentaires.",
          });
          return;
        }

        if (errorMessage.includes("SLOW_CHAT_WAIT:")) {
          const match = errorMessage.match(/SLOW_CHAT_WAIT:(\d+)/);
          if (match) {
            const waitSeconds = parseInt(match[1], 10);
            setSlowChatCooldown(waitSeconds);
            setQueuedMessage(trimmed);
            toast("Slow chat activé", {
              description: `Votre message sera envoyé dans ${waitSeconds}s.`,
            });
          }
          return;
        }

        if (errorMessage.includes("USER_MUTED")) {
          toast("Vous êtes muet", {
            description: "Vous ne pouvez plus envoyer de messages dans ce live.",
          });
          return;
        }

        if (errorMessage.includes("FORBIDDEN_WORD")) {
          toast("Votre message n'a pas été envoyé", {
            description: "Merci de modérer vos propos.",
          });
          return;
        }

        console.error("Error sending message:", error);
        toast.error("Impossible d'envoyer le message");
        return;
      }

      if (data) {
        const username =
          profile?.username ||
          (user.user_metadata as any)?.username ||
          (user.email ? user.email.split("@")[0] : null) ||
          "Moi";

        const optimisticMsg: ChatMessage = {
          id: data.id,
          userId: user.id,
          username,
          avatarUrl: profile?.avatar_url || null,
          message: trimmed,
          timestamp: new Date(data.created_at).getTime(),
          totalXp: profile?.total_xp || 0,
        };

        setMessages((prev) => {
          if (prev.some((m) => m.id === optimisticMsg.id)) return prev;
          return [...prev.slice(-49), optimisticMsg];
        });

        setInputValue("");
        setQueuedMessage(null);

        // Start slow chat cooldown for viewers after successful send
        if (isSlowChatEnabled && !hideInputBar) {
          setSlowChatCooldown(30);
          setLastMessageTime(Date.now());
        }

        // Force scroll after sending own message
        setTimeout(() => scrollToBottom(true), 100);
      }
    },
    [
      user,
      isChatEnabled,
      hideInputBar,
      isSlowChatEnabled,
      slowChatCooldown,
      liveId,
      scrollToBottom,
      setInputValue,
      isCreator,
      checkForbiddenWords,
    ]
  );

  // Auto-send queued message when cooldown reaches 0
  useEffect(() => {
    if (!isActive || hideInputBar) return;
    if (!queuedMessage) return;
    if (!isChatEnabled) return;
    if (!isSlowChatEnabled) return;
    if (slowChatCooldown !== 0) return;
    if (autoSendInFlightRef.current) return;

    autoSendInFlightRef.current = true;
    sendMessageToDb(queuedMessage, { fromQueue: true }).finally(() => {
      autoSendInFlightRef.current = false;
    });
  }, [
    isActive,
    hideInputBar,
    queuedMessage,
    isChatEnabled,
    isSlowChatEnabled,
    slowChatCooldown,
    sendMessageToDb,
  ]);

  const handleSend = useCallback(async () => {
    await sendMessageToDb(inputValue);
  }, [inputValue, sendMessageToDb]);

  // Expose handleSend to parent via ref
  useImperativeHandle(ref, () => ({
    handleSend
  }), [handleSend]);

  // Format timestamp
  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  };

  // Get rank icon based on level (only for level >= 60)
  const getRankIcon = (level: number, size: string = "w-3 h-3") => {
    if (level >= 90) return <Crown className={size} />;
    if (level >= 60) return <Trophy className={size} />;
    return null; // No icon for Star and Sparkles ranks (level < 60)
  };

  // Delete message handler
  const handleDeleteMessage = async (messageId: string) => {
    const { error } = await supabase
      .from("live_messages")
      .delete()
      .eq("id", messageId);

    if (error) {
      console.error("Error deleting message:", error);
      toast.error("Impossible de supprimer le message");
      return;
    }

    setMessages((prev) => prev.filter((m) => m.id !== messageId));
    toast("Message supprimé");
  };

  // Mute/unmute handler
  const handleToggleMute = async (userId: string, username: string) => {
    if (isUserMuted(userId)) {
      await unmuteUser(userId, username);
    } else {
      await muteUser(userId, username);
    }
  };

  // Block user handler (creator only)
  const handleBlockUser = async (userId: string, username: string) => {
    setBlockingUserId(userId);
    const success = await blockUser(userId);
    if (success) {
      // Broadcast system message
      await supabase.channel(`live-system-${liveId}`).send({
        type: "broadcast",
        event: "system-message",
        payload: { message: `${username} a été bloqué.` },
      });
    }
    setBlockingUserId(null);
  };

  const handleCloseMobileActions = useCallback(() => {
    setLongPressMessageId(null);
  }, []);

  // Message component for reuse
  const MessageItem = ({ msg, isDesktop = false }: { msg: ChatMessage; isDesktop?: boolean }) => {
    // System message styling
    if (msg.isSystem) {
      return (
        <div className="animate-fade-in">
          <div className={cn(
            "rounded-lg px-3 py-2 bg-gold/10 border border-gold/20",
            isDesktop ? "" : "max-w-[95%]"
          )}>
            <p className={cn(
              "text-gold italic",
              isDesktop ? "text-sm" : "text-xs"
            )}>
              {msg.message}
            </p>
          </div>
        </div>
      );
    }

    const level = getLevelFromXp(msg.totalXp || 0);
    const rank = getRankFromLevel(level);
    const icon = getRankIcon(level, isDesktop ? "w-3 h-3" : "w-2.5 h-2.5");
    const isMod = moderatorIds.has(msg.userId);
    const isMutedUser = isUserMuted(msg.userId);
    const isOwnMessage = user?.id === msg.userId;
    const isCreatorMessage = creatorId === msg.userId;
    
    return (
      <div className="animate-fade-in group">
        <div className={cn(
          isDesktop ? "bg-background/50 rounded-lg px-3 py-2 border border-border/20 relative" : "relative"
        )}>
          {/* Moderator actions (visible on hover) */}
          {canModerate && !isOwnMessage && !isCreatorMessage && isDesktop && (
            <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
              <button
                onClick={() => handleDeleteMessage(msg.id)}
                className="p-1 rounded bg-destructive/20 hover:bg-destructive/40 text-destructive transition-colors"
                title="Supprimer le message"
              >
                <Trash2 className="w-3 h-3" />
              </button>
              <button
                onClick={() => handleToggleMute(msg.userId, msg.username)}
                className={cn(
                  "p-1 rounded transition-colors",
                  isMutedUser 
                    ? "bg-gold/20 hover:bg-gold/40 text-gold" 
                    : "bg-muted/20 hover:bg-muted/40 text-muted-foreground"
                )}
                title={isMutedUser ? "Démuter" : "Mute"}
              >
                {isMutedUser ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
              </button>
              {/* Block button - creator only */}
              {isCreator && !isBlockedUser(msg.userId) && (
                <button
                  onClick={() => handleBlockUser(msg.userId, msg.username)}
                  disabled={blockingUserId === msg.userId}
                  className="p-1 rounded bg-crimson/20 hover:bg-crimson/40 text-crimson transition-colors"
                  title="Bloquer"
                >
                  <Ban className="w-3 h-3" />
                </button>
              )}
            </div>
          )}

          <div className="flex items-baseline gap-2 flex-wrap">
            <button 
              onClick={() => navigate(msg.isUserCreator ? `/creator/${msg.userId}` : `/profile/${msg.userId}`)}
              className={cn(
                "font-medium cursor-pointer flex items-center gap-1",
                rank.color,
                rank.textGlow,
                isDesktop ? "text-xs" : "text-[11px]"
              )}
            >
              {msg.username}
              {isMod && <Shield className={cn(isDesktop ? "w-3 h-3" : "w-2.5 h-2.5", "text-gold")} />}
              {icon}
            </button>
            {isDesktop && (
              <span className="text-[10px] text-muted-foreground/50">
                {formatTime(msg.timestamp)}
              </span>
            )}
          </div>
          <p className={cn(
            "text-foreground/90 break-words whitespace-pre-wrap",
            isDesktop ? "text-sm mt-0.5" : "text-xs",
            isMutedUser && "opacity-50 line-through"
          )}>
            {msg.message}
          </p>
        </div>
      </div>
    );
  };

  // Get input placeholder based on chat state
  const getInputPlaceholder = () => {
    if (!user) return "Connectez-vous pour écrire...";
    if (isCurrentUserMuted) return "Vous êtes muet dans ce live";
    if (!isChatEnabled && !hideInputBar) return "Les commentaires sont désactivés";
    if (isSlowChatEnabled && slowChatCooldown > 0 && !hideInputBar) {
      return `Slow chat — attendez ${slowChatCooldown}s`;
    }
    return "Écris un message...";
  };

  // Check if input should be disabled
  const isInputDisabled = !hideInputBar && (isCurrentUserMuted || !isChatEnabled || (isSlowChatEnabled && slowChatCooldown > 0));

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
            {/* Slow chat indicator */}
            {isSlowChatEnabled && (
              <div className="flex items-center gap-2 mb-2 text-xs text-gold">
                <Timer className="w-3 h-3" />
                <span>Slow chat activé (30s)</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isInputDisabled}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder={getInputPlaceholder()}
                className={cn(
                  "flex-1 bg-background/60 border border-border/50 rounded-lg px-3 py-2 text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-crimson/50 transition-all",
                  isInputDisabled && "opacity-50 cursor-not-allowed"
                )}
              />
              <button
                onClick={handleSend}
                disabled={isInputDisabled}
                className={cn(
                  "p-2 rounded-lg bg-crimson/80 hover:bg-crimson transition-colors glow-crimson",
                  isInputDisabled && "opacity-50 cursor-not-allowed"
                )}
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
      
      {/* Input bar - fixed above nav bar (hidden if hideInputBar and not toggled visible) */}
      {(isInputVisible || !hideInputBar) && (
        <div 
          className={cn(
            "fixed z-20 lg:hidden pointer-events-auto transition-all duration-300",
            // Creator view: lower position
            hideInputBar && showInputToggle ? "bottom-4" : "bottom-20",
            isInverted ? "left-24 right-4" : "left-4 right-4"
          )}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Slow chat indicator for mobile */}
          {isSlowChatEnabled && !hideInputBar && (
            <div className="flex items-center gap-2 mb-2 px-2 text-xs text-gold">
              <Timer className="w-3 h-3" />
              <span>Slow chat activé {slowChatCooldown > 0 ? `(${slowChatCooldown}s)` : "(30s)"}</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <div className="flex-1 relative">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                disabled={isInputDisabled}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    onSendMessage ? onSendMessage() : handleSend();
                  }
                }}
                placeholder={getInputPlaceholder()}
                className={cn(
                  "w-full bg-background/40 backdrop-blur-sm border border-border/50 rounded-full px-4 py-2.5 text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-crimson/50 transition-all",
                  isInputDisabled && "opacity-50 cursor-not-allowed"
                )}
              />
            </div>
            {!hideSendButton && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onSendMessage ? onSendMessage() : handleSend();
                }}
                disabled={isInputDisabled}
                className={cn(
                  "p-2.5 rounded-full bg-crimson/80 hover:bg-crimson transition-colors glow-crimson",
                  isInputDisabled && "opacity-50 cursor-not-allowed"
                )}
              >
                <Send className="w-5 h-5" />
              </button>
            )}
            {hideInputBar && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsInputVisible(false);
                }}
                className="p-2.5 rounded-full bg-background/40 backdrop-blur-sm hover:bg-background/60 transition-colors"
              >
                <ChevronDown className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Toggle input button - now controlled via custom event from CreatorLiveOverlay */}
      {hideInputBar && !isInputVisible && showInputToggle && null}

      {/* Messages container - different positioning for creator vs viewer */}
      <div className={cn(
        "fixed z-10 lg:hidden pointer-events-none transition-all duration-300",
        // Creator view: centered at bottom
        hideInputBar && showInputToggle ? (
          cn(
            "left-4 right-4 flex flex-col items-center",
            isInputVisible ? "bottom-20" : "bottom-6"
          )
        ) : (
          // Viewer view: original positioning
          cn(
            isInverted ? "left-24 right-4" : "left-4 right-20",
            (isInputVisible || !hideInputBar) ? "bottom-36" : "bottom-24"
          )
        )
      )}>
        <div className="relative w-full">
          <div 
            ref={messagesContainerRef}
            className={cn(
              "space-y-2 overflow-y-auto pointer-events-auto hide-scrollbar touch-pan-y overscroll-contain",
              hideInputBar && showInputToggle ? "max-h-64 w-full max-w-md" : "max-h-72"
            )}
            style={{ WebkitOverflowScrolling: "touch" }}
            onScroll={(e) => {
              handleMobileScroll();
              // Mark as scrolling when container scrolls
              isScrollingRef.current = true;
              if (scrollTimeoutRef.current) {
                clearTimeout(scrollTimeoutRef.current);
              }
              scrollTimeoutRef.current = setTimeout(() => {
                isScrollingRef.current = false;
              }, 150);
            }}
            onTouchStart={handleMobileScroll}
          >
          {messages.map((msg, index) => {
            const level = getLevelFromXp(msg.totalXp || 0);
            const rank = getRankFromLevel(level);
            const isMod = moderatorIds.has(msg.userId);
            const isMutedUser = isUserMuted(msg.userId);
            const isOwnMessage = user?.id === msg.userId;
            const isCreatorMessage = creatorId === msg.userId;
            
            return (
              <div
                key={msg.id}
                className="animate-fade-in-up"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <div 
                  className={cn(
                    "bg-background/20 backdrop-blur-sm rounded-xl px-3 py-2 max-w-[95%] relative pointer-events-auto touch-pan-y",
                    hideInputBar && showInputToggle && "mx-auto",
                    longPressMessageId === msg.id && "ring-2 ring-crimson",
                    canModerate && !isOwnMessage && !isCreatorMessage && "cursor-pointer"
                  )}
                  onClick={(e) => {
                    // Only open moderation if not scrolling (same behavior for creator and moderators)
                    if (canModerate && !isOwnMessage && !isCreatorMessage && !isScrollingRef.current) {
                      setLongPressMessageId(longPressMessageId === msg.id ? null : msg.id);
                    }
                  }}
                  onContextMenu={(e) => {
                    if (canModerate && !isOwnMessage && !isCreatorMessage) {
                      e.preventDefault();
                      setLongPressMessageId(msg.id);
                    }
                  }}
                >
                  {/* Mobile moderator action menu - shown on long press */}
                  {longPressMessageId === msg.id && canModerate && !isOwnMessage && !isCreatorMessage && (
                    <div 
                      className="absolute -top-12 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-background/95 backdrop-blur-md rounded-full px-3 py-2 shadow-lg border border-border/50 z-50"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteMessage(msg.id);
                          handleCloseMobileActions();
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-destructive/20 hover:bg-destructive/40 text-destructive transition-colors text-xs font-medium"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Supprimer
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleMute(msg.userId, msg.username);
                          handleCloseMobileActions();
                        }}
                        className={cn(
                          "flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-colors text-xs font-medium",
                          isMutedUser 
                            ? "bg-gold/20 hover:bg-gold/40 text-gold" 
                            : "bg-muted/20 hover:bg-muted/40 text-muted-foreground"
                        )}
                      >
                        {isMutedUser ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                        {isMutedUser ? "Démuter" : "Mute"}
                      </button>
                      {/* Block button - creator only */}
                      {isCreator && !isBlockedUser(msg.userId) && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleBlockUser(msg.userId, msg.username);
                            handleCloseMobileActions();
                          }}
                          disabled={blockingUserId === msg.userId}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-crimson/20 hover:bg-crimson/40 text-crimson transition-colors text-xs font-medium"
                        >
                          <Ban className="w-3.5 h-3.5" />
                          Bloquer
                        </button>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCloseMobileActions();
                        }}
                        className="p-1.5 rounded-full bg-muted/20 hover:bg-muted/40 text-muted-foreground transition-colors"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  <button 
                    onClick={() => navigate(msg.isUserCreator ? `/creator/${msg.userId}` : `/profile/${msg.userId}`)}
                    className={cn(
                      "text-[11px] font-medium cursor-pointer flex items-center gap-1 touch-pan-y",
                      rank.color,
                      rank.textGlow
                    )}
                  >
                    {msg.username}
                    {isMod && <Shield className="w-2.5 h-2.5 text-gold" />}
                    {level >= 60 && getRankIcon(level, "w-2.5 h-2.5")}
                  </button>

                  <p className={cn(
                    "text-xs text-foreground/90 break-words whitespace-pre-wrap leading-relaxed",
                    isMutedUser && "opacity-50 line-through"
                  )}>
                    {msg.message}
                  </p>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
          </div>

          {/* New message bubble - positioned at the bottom, slightly left of center */}
          {hasNewMessages && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                scrollToBottom(true);
              }}
              className="absolute bottom-2 left-[40%] -translate-x-1/2 z-20 px-2.5 py-1 rounded-full bg-crimson/90 backdrop-blur-sm text-white text-[10px] font-medium shadow-lg animate-fade-in-up hover:bg-crimson transition-colors pointer-events-auto"
            >
              ↓ Nouveau
            </button>
          )}
        </div>

        {/* Backdrop to close mobile actions */}
        {longPressMessageId && (
          <div 
            className="fixed inset-0 z-40"
            onClick={handleCloseMobileActions}
            onTouchStart={handleCloseMobileActions}
          />
        )}
      </div>
    </>
  );
});

ChatOverlay.displayName = "ChatOverlay";

export default ChatOverlay;
