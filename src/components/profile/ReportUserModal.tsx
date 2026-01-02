import { useState } from "react";
import { Flag, AlertTriangle, MessageSquare, UserX, Megaphone, HelpCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useReporting, ReportReason } from "@/hooks/useReporting";
import { cn } from "@/lib/utils";

interface ReportUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetUserId: string;
  targetUsername: string;
  targetUserType: "user" | "creator";
}

const REPORT_REASONS: { value: ReportReason; label: string; icon: React.ReactNode }[] = [
  {
    value: "inappropriate_content",
    label: "Contenu inapproprié",
    icon: <AlertTriangle className="w-4 h-4" />,
  },
  {
    value: "abusive_behavior",
    label: "Comportement abusif",
    icon: <UserX className="w-4 h-4" />,
  },
  {
    value: "harassment",
    label: "Harcèlement",
    icon: <MessageSquare className="w-4 h-4" />,
  },
  {
    value: "spam",
    label: "Spam",
    icon: <Megaphone className="w-4 h-4" />,
  },
  {
    value: "other",
    label: "Autre",
    icon: <HelpCircle className="w-4 h-4" />,
  },
];

const ReportUserModal = ({
  isOpen,
  onClose,
  targetUserId,
  targetUsername,
  targetUserType,
}: ReportUserModalProps) => {
  const { reportUser, isSubmitting } = useReporting();
  const [selectedReason, setSelectedReason] = useState<ReportReason | null>(null);
  const [additionalDetails, setAdditionalDetails] = useState("");

  const handleSubmit = async () => {
    if (!selectedReason) return;

    const success = await reportUser(targetUserId, targetUserType, {
      reason: selectedReason,
      additionalDetails: additionalDetails.trim() || undefined,
    });

    if (success) {
      handleClose();
    }
  };

  const handleClose = () => {
    setSelectedReason(null);
    setAdditionalDetails("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Flag className="w-5 h-5 text-crimson" />
            Signaler {targetUsername}
          </DialogTitle>
          <DialogDescription>
            Sélectionnez une raison pour signaler cet utilisateur. Notre équipe examinera votre signalement de manière confidentielle.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Reason Selection */}
          <div className="space-y-2">
            <Label>Raison du signalement</Label>
            <div className="grid gap-2">
              {REPORT_REASONS.map((reason) => (
                <button
                  key={reason.value}
                  type="button"
                  onClick={() => setSelectedReason(reason.value)}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-lg border text-left transition-all",
                    selectedReason === reason.value
                      ? "border-crimson bg-crimson/10 text-foreground"
                      : "border-border hover:border-muted-foreground/50 text-muted-foreground hover:text-foreground"
                  )}
                >
                  {reason.icon}
                  <span className="text-sm font-medium">{reason.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Additional Details */}
          <div className="space-y-2">
            <Label htmlFor="details">Détails supplémentaires (optionnel)</Label>
            <Textarea
              id="details"
              value={additionalDetails}
              onChange={(e) => setAdditionalDetails(e.target.value)}
              placeholder="Décrivez le problème en détail..."
              className="resize-none"
              rows={3}
              maxLength={500}
            />
            <p className="text-xs text-muted-foreground text-right">
              {additionalDetails.length}/500
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>
            Annuler
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!selectedReason || isSubmitting}
            className="bg-crimson hover:bg-crimson/90"
          >
            {isSubmitting ? "Envoi..." : "Envoyer le signalement"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ReportUserModal;
