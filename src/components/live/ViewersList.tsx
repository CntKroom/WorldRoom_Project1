import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { X, Users, Shield, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

interface Viewer {
  id: string;
  user_id: string | null;
  username: string;
  avatar_url: string | null;
  joined_at: string;
  is_creator?: boolean;
}

interface ViewersListProps {
  liveId: string;
  isOpen: boolean;
  onClose: () => void;
}

const ViewersList = ({ liveId, isOpen, onClose }: ViewersListProps) => {
  const navigate = useNavigate();
  const [viewers, setViewers] = useState<Viewer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isOpen || !liveId) return;

    const fetchViewers = async () => {
      setIsLoading(true);
      
      // Get current viewers (those who haven't left)
      const { data: viewerData, error } = await supabase
        .from("live_viewers")
        .select("id, user_id, joined_at, session_id")
        .eq("live_id", liveId)
        .is("left_at", null)
        .order("joined_at", { ascending: false });

      if (error) {
        console.error("Error fetching viewers:", error);
        setIsLoading(false);
        return;
      }

      if (!viewerData || viewerData.length === 0) {
        setViewers([]);
        setIsLoading(false);
        return;
      }

      // Get profile info for authenticated viewers
      const userIds = viewerData
        .filter((v) => v.user_id)
        .map((v) => v.user_id as string);

      let profilesMap: Record<string, { username: string; avatar_url: string | null; is_creator: boolean }> = {};

      if (userIds.length > 0) {
        const { data: profiles } = await supabase
          .from("public_profiles")
          .select("id, username, avatar_url, is_creator")
          .in("id", userIds);

      if (profiles) {
          profilesMap = profiles.reduce((acc, p) => {
            if (p.id) {
              acc[p.id] = { 
                username: p.username || "Anonyme", 
                avatar_url: p.avatar_url,
                is_creator: p.is_creator || false
              };
            }
            return acc;
          }, {} as Record<string, { username: string; avatar_url: string | null; is_creator: boolean }>);
        }
      }

      // Map viewers with profile info
      const mappedViewers: Viewer[] = viewerData.map((v, index) => ({
        id: v.id,
        user_id: v.user_id,
        username: v.user_id && profilesMap[v.user_id] 
          ? profilesMap[v.user_id].username 
          : `Visiteur ${index + 1}`,
        avatar_url: v.user_id && profilesMap[v.user_id] 
          ? profilesMap[v.user_id].avatar_url 
          : null,
        joined_at: v.joined_at,
        is_creator: v.user_id && profilesMap[v.user_id] 
          ? profilesMap[v.user_id].is_creator 
          : false,
      }));

      setViewers(mappedViewers);
      setIsLoading(false);
    };

    fetchViewers();

    // Subscribe to real-time changes
    const channel = supabase
      .channel(`viewers-list-${liveId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "live_viewers",
          filter: `live_id=eq.${liveId}`,
        },
        () => {
          fetchViewers();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isOpen, liveId]);

  const handleViewerClick = (viewer: Viewer) => {
    if (!viewer.user_id) return;
    onClose();
    navigate(viewer.is_creator ? `/creator/${viewer.user_id}` : `/profile/${viewer.user_id}`);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative w-full max-w-md max-h-[70vh] bg-card border border-border rounded-t-2xl sm:rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold">Spectateurs</h2>
            <span className="text-sm text-muted-foreground">({viewers.length})</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-8 w-8"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(70vh-64px)] p-2">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : viewers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Aucun spectateur pour le moment
            </div>
          ) : (
            <div className="space-y-1">
              {viewers.map((viewer) => (
                <button
                  key={viewer.id}
                  onClick={() => handleViewerClick(viewer)}
                  disabled={!viewer.user_id}
                  className={cn(
                    "w-full flex items-center gap-3 p-3 rounded-lg transition-colors text-left",
                    viewer.user_id 
                      ? "hover:bg-accent cursor-pointer" 
                      : "cursor-default opacity-60"
                  )}
                >
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={viewer.avatar_url || undefined} />
                    <AvatarFallback className="bg-muted text-muted-foreground">
                      {viewer.username.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{viewer.username}</div>
                    {viewer.user_id && (
                      <div className="text-xs text-muted-foreground flex items-center gap-1">
                        <Shield className="w-3 h-3" />
                        Cliquer pour voir le profil
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ViewersList;
