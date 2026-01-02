import { useState, useEffect } from "react";
import { Flag, Ban, MoreVertical, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import ReportUserModal from "./ReportUserModal";
import BlockUserDialog from "./BlockUserDialog";
import { useBlocking } from "@/hooks/useBlocking";

interface ProfileActionsProps {
  targetUserId: string;
  targetUsername: string;
  targetUserType: "user" | "creator";
  variant?: "header" | "bottom";
}

const ProfileActions = ({
  targetUserId,
  targetUsername,
  targetUserType,
  variant = "header",
}: ProfileActionsProps) => {
  const { blockUser, checkIsBlocked } = useBlocking();
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isBlockDialogOpen, setIsBlockDialogOpen] = useState(false);
  const [isBlocking, setIsBlocking] = useState(false);
  const [isUserBlocked, setIsUserBlocked] = useState(false);
  const [isCheckingBlock, setIsCheckingBlock] = useState(true);

  // Check block status on mount
  useEffect(() => {
    let isMounted = true;
    const check = async () => {
      setIsCheckingBlock(true);
      try {
        const blocked = await checkIsBlocked(targetUserId);
        if (isMounted) {
          setIsUserBlocked(blocked);
        }
      } catch (error) {
        console.error("Error checking block status:", error);
      } finally {
        if (isMounted) {
          setIsCheckingBlock(false);
        }
      }
    };
    check();
    return () => { isMounted = false; };
  }, [targetUserId, checkIsBlocked]);

  const handleBlock = async () => {
    setIsBlocking(true);
    const success = await blockUser(targetUserId);
    if (success) {
      setIsUserBlocked(true);
    }
    setIsBlocking(false);
    setIsBlockDialogOpen(false);
  };

  // Bottom variant - full width buttons at bottom of profile
  if (variant === "bottom") {
    if (isCheckingBlock) {
      return (
        <div className="flex justify-center py-4">
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        </div>
      );
    }

    return (
      <>
        <div className="flex flex-col gap-3">
          <Button
            variant="outline"
            onClick={() => setIsReportModalOpen(true)}
            className="w-full border-border/50 text-muted-foreground hover:text-foreground hover:border-border"
          >
            <Flag className="w-4 h-4 mr-2" />
            Signaler ce profil
          </Button>

          {!isUserBlocked && (
            <Button
              variant="outline"
              onClick={() => setIsBlockDialogOpen(true)}
              className="w-full border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <Ban className="w-4 h-4 mr-2" />
              Bloquer cet utilisateur
            </Button>
          )}
        </div>

        <ReportUserModal
          isOpen={isReportModalOpen}
          onClose={() => setIsReportModalOpen(false)}
          targetUserId={targetUserId}
          targetUsername={targetUsername}
          targetUserType={targetUserType}
        />

        <BlockUserDialog
          isOpen={isBlockDialogOpen}
          onClose={() => setIsBlockDialogOpen(false)}
          onConfirm={handleBlock}
          targetUsername={targetUsername}
          isBlocking={isBlocking}
        />
      </>
    );
  }

  // Header variant (dropdown)
  if (isCheckingBlock) {
    return (
      <Button variant="ghost" size="icon" disabled>
        <Loader2 className="w-4 h-4 animate-spin" />
      </Button>
    );
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-foreground"
          >
            <MoreVertical className="w-5 h-5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem
            onClick={() => setIsReportModalOpen(true)}
            className="text-crimson focus:text-crimson"
          >
            <Flag className="w-4 h-4 mr-2" />
            Signaler
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {isUserBlocked ? (
            <DropdownMenuItem disabled className="text-muted-foreground">
              <Ban className="w-4 h-4 mr-2" />
              Déjà bloqué
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem
              onClick={() => setIsBlockDialogOpen(true)}
              className="text-crimson focus:text-crimson"
            >
              <Ban className="w-4 h-4 mr-2" />
              Bloquer
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Report Modal */}
      <ReportUserModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        targetUserId={targetUserId}
        targetUsername={targetUsername}
        targetUserType={targetUserType}
      />

      {/* Block Dialog */}
      <BlockUserDialog
        isOpen={isBlockDialogOpen}
        onClose={() => setIsBlockDialogOpen(false)}
        onConfirm={handleBlock}
        targetUsername={targetUsername}
        isBlocking={isBlocking}
      />
    </>
  );
};

export default ProfileActions;
