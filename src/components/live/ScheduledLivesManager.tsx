import { useState } from "react";
import { format, isPast, isToday, isTomorrow } from "date-fns";
import { fr } from "date-fns/locale";
import {
  Calendar,
  Clock,
  Video,
  Mic,
  Edit3,
  Trash2,
  Play,
  Loader2,
  CalendarPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { cn } from "@/lib/utils";
import type { ScheduledLive, ScheduledLiveConfig } from "@/hooks/useScheduledLives";
import ScheduleLiveForm from "./ScheduleLiveForm";

interface ScheduledLivesManagerProps {
  scheduledLives: ScheduledLive[];
  isLoading: boolean;
  onSchedule: (config: ScheduledLiveConfig) => Promise<string | null>;
  onUpdate: (liveId: string, updates: Partial<ScheduledLiveConfig>) => Promise<boolean>;
  onCancel: (liveId: string) => Promise<boolean>;
  onLaunch: (liveId: string) => Promise<boolean>;
  onClose: () => void;
}

const ScheduledLivesManager = ({
  scheduledLives,
  isLoading,
  onSchedule,
  onUpdate,
  onCancel,
  onLaunch,
  onClose,
}: ScheduledLivesManagerProps) => {
  const [showForm, setShowForm] = useState(false);
  const [editingLive, setEditingLive] = useState<ScheduledLive | null>(null);
  const [deletingLiveId, setDeletingLiveId] = useState<string | null>(null);
  const [launchingLiveId, setLaunchingLiveId] = useState<string | null>(null);

  const handleSchedule = async (config: ScheduledLiveConfig) => {
    const result = await onSchedule(config);
    if (result) {
      setShowForm(false);
    }
  };

  const handleUpdate = async (config: ScheduledLiveConfig) => {
    if (!editingLive) return;
    const result = await onUpdate(editingLive.id, config);
    if (result) {
      setEditingLive(null);
    }
  };

  const handleDelete = async () => {
    if (!deletingLiveId) return;
    await onCancel(deletingLiveId);
    setDeletingLiveId(null);
  };

  const handleLaunch = async (liveId: string) => {
    setLaunchingLiveId(liveId);
    const success = await onLaunch(liveId);
    setLaunchingLiveId(null);
    if (success) {
      onClose();
    }
  };

  const canLaunchLive = (live: ScheduledLive): boolean => {
    const scheduledDate = new Date(live.scheduledAt);
    // Can launch if scheduled time has passed or is within 5 minutes
    return scheduledDate.getTime() <= Date.now() + 5 * 60 * 1000;
  };

  const getDateLabel = (dateStr: string): string => {
    const date = new Date(dateStr);
    if (isToday(date)) return "Aujourd'hui";
    if (isTomorrow(date)) return "Demain";
    return format(date, "EEEE d MMMM", { locale: fr });
  };

  // Show form
  if (showForm) {
    return (
      <ScheduleLiveForm
        onSchedule={handleSchedule}
        onCancel={() => setShowForm(false)}
        isLoading={isLoading}
      />
    );
  }

  // Show edit form
  if (editingLive) {
    return (
      <ScheduleLiveForm
        onSchedule={handleUpdate}
        onCancel={() => setEditingLive(null)}
        isLoading={isLoading}
        isEditing
        initialData={{
          title: editingLive.title,
          description: editingLive.description || undefined,
          type: editingLive.type,
          tags: editingLive.tags,
          scheduledAt: new Date(editingLive.scheduledAt),
          estimatedDurationMinutes: editingLive.estimatedDurationMinutes || undefined,
        }}
      />
    );
  }

  return (
    <>
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="font-serif text-lg flex items-center gap-2">
            <Calendar className="w-5 h-5 text-gold" />
            Planning des lives
          </CardTitle>
          <Button
            onClick={() => setShowForm(true)}
            size="sm"
            className="bg-gold text-background hover:bg-gold/90"
          >
            <CalendarPlus className="w-4 h-4 mr-2" />
            Programmer
          </Button>
        </CardHeader>
        <CardContent>
          {scheduledLives.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">Aucun live programmé</p>
              <p className="text-xs mt-1">
                Programmez vos lives à l'avance pour prévenir votre audience
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {scheduledLives.map((live) => {
                const scheduledDate = new Date(live.scheduledAt);
                const canLaunch = canLaunchLive(live);
                const isLaunching = launchingLiveId === live.id;

                return (
                  <div
                    key={live.id}
                    className={cn(
                      "p-4 rounded-lg border transition-all",
                      canLaunch
                        ? "bg-crimson/10 border-crimson/30"
                        : "bg-background/30 border-border/50"
                    )}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {live.type === "video" ? (
                            <Video className="w-4 h-4 text-crimson flex-shrink-0" />
                          ) : (
                            <Mic className="w-4 h-4 text-crimson flex-shrink-0" />
                          )}
                          <h4 className="font-medium text-foreground truncate">
                            {live.title}
                          </h4>
                        </div>

                        <div className="flex items-center gap-3 text-sm text-muted-foreground mb-2">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {getDateLabel(live.scheduledAt)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {format(scheduledDate, "HH:mm")}
                          </span>
                          {live.estimatedDurationMinutes && (
                            <span className="text-xs">
                              ~{live.estimatedDurationMinutes}min
                            </span>
                          )}
                        </div>

                        {live.description && (
                          <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                            {live.description}
                          </p>
                        )}

                        {live.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {live.tags.slice(0, 3).map((tag) => (
                              <Badge
                                key={tag}
                                variant="secondary"
                                className="text-xs bg-muted/50"
                              >
                                {tag}
                              </Badge>
                            ))}
                            {live.tags.length > 3 && (
                              <Badge variant="secondary" className="text-xs bg-muted/50">
                                +{live.tags.length - 3}
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col gap-2">
                        {canLaunch ? (
                          <Button
                            onClick={() => handleLaunch(live.id)}
                            disabled={isLaunching || isLoading}
                            size="sm"
                            className="bg-crimson text-foreground hover:bg-crimson/90"
                          >
                            {isLaunching ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <>
                                <Play className="w-4 h-4 mr-1" />
                                Lancer
                              </>
                            )}
                          </Button>
                        ) : (
                          <Badge
                            variant="outline"
                            className="border-gold/50 text-gold bg-gold/10"
                          >
                            À venir
                          </Badge>
                        )}

                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => setEditingLive(live)}
                          >
                            <Edit3 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => setDeletingLiveId(live.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!deletingLiveId}
        onOpenChange={() => setDeletingLiveId(null)}
      >
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle>Annuler ce live programmé ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Vos abonnés ne seront plus notifiés
              de ce live.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Garder</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Annuler le live
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default ScheduledLivesManager;
