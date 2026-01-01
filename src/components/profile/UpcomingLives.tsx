import { format, isToday, isTomorrow } from "date-fns";
import { fr } from "date-fns/locale";
import { Calendar, Clock, Video, Mic } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ScheduledLive } from "@/hooks/useScheduledLives";

interface UpcomingLivesProps {
  scheduledLives: ScheduledLive[];
  isLoading: boolean;
}

const UpcomingLives = ({ scheduledLives, isLoading }: UpcomingLivesProps) => {
  if (isLoading) {
    return (
      <section className="animate-fade-in-up">
        <Card className="bg-card/30 backdrop-blur-sm border-border/30">
          <CardContent className="p-5">
            <div className="animate-pulse space-y-3">
              <div className="h-4 bg-muted rounded w-1/3" />
              <div className="h-16 bg-muted rounded" />
            </div>
          </CardContent>
        </Card>
      </section>
    );
  }

  if (scheduledLives.length === 0) {
    return null;
  }

  const getDateLabel = (dateStr: string): string => {
    const date = new Date(dateStr);
    if (isToday(date)) return "Aujourd'hui";
    if (isTomorrow(date)) return "Demain";
    return format(date, "EEEE d MMMM", { locale: fr });
  };

  return (
    <section className="animate-fade-in-up" style={{ animationDelay: "200ms" }}>
      <Card className="bg-card/30 backdrop-blur-sm border-border/30">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Lives à venir
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {scheduledLives.map((live) => {
            const scheduledDate = new Date(live.scheduledAt);

            return (
              <div
                key={live.id}
                className="flex items-start gap-3 p-3 rounded-lg bg-background/20 border border-border/20"
              >
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gold/10 flex items-center justify-center">
                  {live.type === "video" ? (
                    <Video className="w-5 h-5 text-gold" />
                  ) : (
                    <Mic className="w-5 h-5 text-gold" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-medium text-foreground truncate">
                      {live.title}
                    </h4>
                    <Badge
                      variant="outline"
                      className="border-gold/50 text-gold bg-gold/10 text-xs flex-shrink-0"
                    >
                      À venir
                    </Badge>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {getDateLabel(live.scheduledAt)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {format(scheduledDate, "HH:mm")}
                    </span>
                    {live.estimatedDurationMinutes && (
                      <span>~{live.estimatedDurationMinutes}min</span>
                    )}
                  </div>

                  {live.description && (
                    <p className="text-xs text-muted-foreground/80 mt-1 line-clamp-1">
                      {live.description}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </section>
  );
};

export default UpcomingLives;
