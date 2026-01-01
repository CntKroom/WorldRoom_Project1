import { Play, Calendar, Clock, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { format, isToday, isTomorrow } from "date-fns";
import { fr } from "date-fns/locale";
import type { ScheduledLive } from "@/hooks/useScheduledLives";

interface CreatorLiveSectionProps {
  isLive: boolean;
  activeLiveId: string | null;
  scheduledLives: ScheduledLive[];
  isOwner: boolean;
}

const CreatorLiveSection = ({
  isLive,
  activeLiveId,
  scheduledLives,
  isOwner,
}: CreatorLiveSectionProps) => {
  const navigate = useNavigate();

  const getDateLabel = (dateStr: string): string => {
    const date = new Date(dateStr);
    if (isToday(date)) return "Aujourd'hui";
    if (isTomorrow(date)) return "Demain";
    return format(date, "EEEE d MMMM", { locale: fr });
  };

  const handleJoinLive = () => {
    navigate("/");
  };

  // If no live content and not owner, don't show section
  if (!isLive && scheduledLives.length === 0 && !isOwner) {
    return null;
  }

  return (
    <section className="px-6 py-6">
      <div className="space-y-4">
        {/* Current Live */}
        {isLive && (
          <div className="bg-rose/10 border border-rose/30 rounded-2xl p-5 animate-pulse-subtle">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-3 h-3 bg-rose rounded-full animate-pulse" />
              <h2 className="text-sm font-semibold text-rose uppercase tracking-wider">
                En direct maintenant
              </h2>
            </div>
            {!isOwner && (
              <Button
                onClick={handleJoinLive}
                className="w-full py-5 bg-rose hover:bg-rose/90 text-white font-semibold shadow-lg shadow-rose/25"
              >
                <Play className="w-5 h-5 mr-2 fill-white" />
                Rejoindre le live
              </Button>
            )}
          </div>
        )}

        {/* Scheduled Lives */}
        {scheduledLives.length > 0 && (
          <div className="bg-card/40 backdrop-blur-sm border border-border/30 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-4 h-4 text-gold" />
              <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                Lives à venir
              </h2>
            </div>

            <div className="space-y-3">
              {scheduledLives.slice(0, 3).map((live) => {
                const scheduledDate = new Date(live.scheduledAt);

                return (
                  <div
                    key={live.id}
                    className="p-4 rounded-xl bg-background/30 border border-border/30"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-foreground truncate mb-1">
                          {live.title}
                        </h3>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {getDateLabel(live.scheduledAt)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {format(scheduledDate, "HH:mm")}
                          </span>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className="border-gold/50 text-gold bg-gold/10 shrink-0"
                      >
                        <Radio className="w-3 h-3 mr-1" />
                        Programmé
                      </Badge>
                    </div>

                    {live.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {live.tags.slice(0, 3).map((tag) => (
                          <Badge
                            key={tag}
                            variant="secondary"
                            className="text-xs bg-muted/50"
                          >
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {scheduledLives.length > 3 && (
                <p className="text-center text-sm text-muted-foreground pt-2">
                  +{scheduledLives.length - 3} autres lives programmés
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default CreatorLiveSection;
