import { useState } from "react";
import { X, VolumeX, Volume2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLiveMutes } from "@/hooks/useModerators";

interface MutedUsersListProps {
  liveId: string;
  isOpen: boolean;
  onClose: () => void;
}

const MutedUsersList = ({ liveId, isOpen, onClose }: MutedUsersListProps) => {
  const { mutedUsers, isLoading, unmuteUser } = useLiveMutes(liveId);
  const [unmutingId, setUnmutingId] = useState<string | null>(null);

  const handleUnmute = async (userId: string, username: string) => {
    setUnmutingId(userId);
    await unmuteUser(userId, username);
    setUnmutingId(null);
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
      <div className="relative w-full max-w-md max-h-[70vh] bg-card border border-border rounded-t-2xl sm:rounded-2xl overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <VolumeX className="w-5 h-5 text-muted-foreground" />
            <h3 className="font-semibold text-foreground">Utilisateurs muets</h3>
            <span className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-xs">
              {mutedUsers.length}
            </span>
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
        <div className="p-4 overflow-y-auto max-h-[calc(70vh-60px)]">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : mutedUsers.length === 0 ? (
            <div className="text-center py-8">
              <Volume2 className="w-12 h-12 mx-auto text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground">Aucun utilisateur muet</p>
              <p className="text-sm text-muted-foreground/70 mt-1">
                Les utilisateurs que vous rendez muets apparaîtront ici
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {mutedUsers.map((mutedUser) => (
                <div
                  key={mutedUser.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-background flex items-center justify-center">
                      <VolumeX className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground text-sm">
                        {mutedUser.username}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Muet depuis {new Date(mutedUser.muted_at).toLocaleTimeString("fr-FR", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleUnmute(mutedUser.user_id, mutedUser.username)}
                    disabled={unmutingId === mutedUser.user_id}
                    className="h-8 gap-1.5"
                  >
                    {unmutingId === mutedUser.user_id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                    Démuter
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MutedUsersList;
