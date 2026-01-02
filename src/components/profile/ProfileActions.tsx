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
}

const ProfileActions = ({
  targetUserId,
  targetUsername,
  targetUserType,
}: ProfileActionsProps) => {
  const { blockUser, checkIsBlocked } = useBlocking();
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isBlockDialogOpen, setIsBlockDialogOpen] = useState(false);
  const [isBlocking, setIsBlocking] = useState(false);
  const [isUserBlocked, setIsUserBlocked] = useState(false);
  const [isCheckingBlock, setIsCheckingBlock] = useState(true);

  // Check block status on mount
  useEffect(() => {
    const check = async () => {
      setIsCheckingBlock(true);
      const blocked = await checkIsBlocked(targetUserId);
      setIsUserBlocked(blocked);
      setIsCheckingBlock(false);
    };
    check();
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
