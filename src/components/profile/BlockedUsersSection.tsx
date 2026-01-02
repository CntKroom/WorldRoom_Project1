import { useState } from "react";
import { Ban, User, Loader2, UserX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useBlocking } from "@/hooks/useBlocking";
import { useNavigate } from "react-router-dom";

interface BlockedUsersSectionProps {
  compact?: boolean;
}

const BlockedUsersSection = ({ compact = false }: BlockedUsersSectionProps) => {
  const navigate = useNavigate();
  const { blockedUsers, isLoading, unblockUser } = useBlocking();
  const [unblockingId, setUnblockingId] = useState<string | null>(null);
  const [confirmUnblock, setConfirmUnblock] = useState<{
    userId: string;
    username: string;
  } | null>(null);

  const handleUnblock = async () => {
    if (!confirmUnblock) return;

    setUnblockingId(confirmUnblock.userId);
    await unblockUser(confirmUnblock.userId);
    setUnblockingId(null);
    setConfirmUnblock(null);
  };

  if (isLoading) {
    return (
      <div className={compact ? "py-4" : "px-6"}>
        {!compact && (
          <div className="flex items-center gap-2 mb-4">
            <Ban className="w-5 h-5 text-muted-foreground" />
            <h3 className="text-lg font-serif text-foreground">Utilisateurs bloqués</h3>
          </div>
        )}
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (blockedUsers.length === 0) {
    return (
      <div className={compact ? "" : "px-6"}>
        {!compact && (
          <div className="flex items-center gap-2 mb-4">
            <Ban className="w-5 h-5 text-muted-foreground" />
            <h3 className="text-lg font-serif text-foreground">Utilisateurs bloqués</h3>
          </div>
        )}
        <div className="text-center py-8 text-muted-foreground">
          <UserX className="w-10 h-10 mx-auto mb-3 opacity-50" />
          <p className="text-sm">Aucun utilisateur bloqué</p>
        </div>
      </div>
    );
  }

  return (
    <div className={compact ? "" : "px-6"}>
      {!compact && (
        <div className="flex items-center gap-2 mb-4">
          <Ban className="w-5 h-5 text-muted-foreground" />
          <h3 className="text-lg font-serif text-foreground">Utilisateurs bloqués</h3>
        </div>
      )}
      <div className="space-y-3">
        {blockedUsers.map((blocked) => (
          <div
            key={blocked.id}
            className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-card/30"
          >
            <div 
              className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => navigate(`/profile/${blocked.blocked_user_id}`)}
            >
              <Avatar className="w-10 h-10">
                <AvatarImage src={blocked.avatar_url || undefined} />
                <AvatarFallback className="bg-muted">
                  <User className="w-5 h-5 text-muted-foreground" />
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium text-foreground text-sm">
                  {blocked.username}
                </p>
                <Badge
                  variant="outline"
                  className="text-xs mt-0.5 border-muted-foreground/30"
                >
                  {blocked.is_creator ? "Créateur" : "Utilisateur"}
                </Badge>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setConfirmUnblock({
                  userId: blocked.blocked_user_id,
                  username: blocked.username,
                })
              }
              disabled={unblockingId === blocked.blocked_user_id}
              className="text-xs"
            >
              {unblockingId === blocked.blocked_user_id ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                "Débloquer"
              )}
            </Button>
          </div>
        ))}
      </div>

      {/* Confirm Unblock Dialog */}
      <AlertDialog
        open={!!confirmUnblock}
        onOpenChange={(open) => !open && setConfirmUnblock(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Débloquer {confirmUnblock?.username} ?</AlertDialogTitle>
            <AlertDialogDescription>
              Les interactions futures seront à nouveau possibles. Les messages passés ne seront pas récupérés.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleUnblock}>Débloquer</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default BlockedUsersSection;
