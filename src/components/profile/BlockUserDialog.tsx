import { Ban } from "lucide-react";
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

interface BlockUserDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  targetUsername: string;
  isBlocking: boolean;
}

const BlockUserDialog = ({
  isOpen,
  onClose,
  onConfirm,
  targetUsername,
  isBlocking,
}: BlockUserDialogProps) => {
  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <Ban className="w-5 h-5 text-crimson" />
            Bloquer {targetUsername} ?
          </AlertDialogTitle>
          <AlertDialogDescription className="space-y-2">
            <p>
              Vous ne verrez plus ses lives, messages ou interactions.
            </p>
            <p className="text-xs text-muted-foreground">
              Vous pourrez débloquer cet utilisateur à tout moment depuis vos paramètres.
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isBlocking}>Annuler</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={isBlocking}
            className="bg-crimson hover:bg-crimson/90"
          >
            {isBlocking ? "Blocage..." : "Bloquer"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default BlockUserDialog;
