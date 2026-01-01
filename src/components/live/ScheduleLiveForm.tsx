import { useState } from "react";
import {
  Calendar as CalendarIcon,
  Clock,
  Video,
  Mic,
  Loader2,
  CheckCircle2,
  X,
} from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { AMBIANCE_TAGS } from "@/lib/constants";
import type { ScheduledLiveConfig } from "@/hooks/useScheduledLives";

interface ScheduleLiveFormProps {
  onSchedule: (config: ScheduledLiveConfig) => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
  initialData?: Partial<ScheduledLiveConfig>;
  isEditing?: boolean;
}

const TIME_OPTIONS = Array.from({ length: 48 }, (_, i) => {
  const hours = Math.floor(i / 2);
  const minutes = i % 2 === 0 ? "00" : "30";
  return `${hours.toString().padStart(2, "0")}:${minutes}`;
});

const DURATION_OPTIONS = [
  { value: 30, label: "30 min" },
  { value: 60, label: "1h" },
  { value: 90, label: "1h30" },
  { value: 120, label: "2h" },
  { value: 180, label: "3h" },
];

const ScheduleLiveForm = ({
  onSchedule,
  onCancel,
  isLoading,
  initialData,
  isEditing = false,
}: ScheduleLiveFormProps) => {
  const [title, setTitle] = useState(initialData?.title || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    initialData?.scheduledAt ? new Date(initialData.scheduledAt) : undefined
  );
  const [selectedTime, setSelectedTime] = useState(
    initialData?.scheduledAt
      ? format(new Date(initialData.scheduledAt), "HH:mm")
      : "20:00"
  );
  const [selectedDuration, setSelectedDuration] = useState<number | undefined>(
    initialData?.estimatedDurationMinutes
  );
  const [liveType, setLiveType] = useState<"video" | "audio">(
    initialData?.type || "video"
  );
  const [selectedTags, setSelectedTags] = useState<string[]>(
    initialData?.tags || []
  );

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const getScheduledDateTime = (): Date | null => {
    if (!selectedDate) return null;
    const [hours, minutes] = selectedTime.split(":").map(Number);
    const dateTime = new Date(selectedDate);
    dateTime.setHours(hours, minutes, 0, 0);
    return dateTime;
  };

  const isValidSchedule = (): boolean => {
    const dateTime = getScheduledDateTime();
    if (!dateTime) return false;
    // Must be at least 5 minutes in the future
    return dateTime.getTime() > Date.now() + 5 * 60 * 1000;
  };

  const canSubmit =
    title.trim() !== "" &&
    selectedDate &&
    isValidSchedule() &&
    !isLoading;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    const dateTime = getScheduledDateTime();
    if (!dateTime) return;

    await onSchedule({
      title: title.trim(),
      description: description.trim() || undefined,
      type: liveType,
      tags: selectedTags,
      scheduledAt: dateTime,
      estimatedDurationMinutes: selectedDuration,
    });
  };

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="font-serif text-lg flex items-center gap-2">
          <CalendarIcon className="w-5 h-5 text-gold" />
          {isEditing ? "Modifier le live" : "Programmer un live"}
        </CardTitle>
        <Button variant="ghost" size="icon" onClick={onCancel}>
          <X className="w-5 h-5" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Title */}
        <div className="space-y-2">
          <Label htmlFor="schedule-title">Titre du live *</Label>
          <Input
            id="schedule-title"
            placeholder="Ex: Soirée détente & discussion..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-background/50 border-border/50"
            maxLength={100}
          />
        </div>

        {/* Description */}
        <div className="space-y-2">
          <Label htmlFor="schedule-description">Description courte</Label>
          <Textarea
            id="schedule-description"
            placeholder="Décrivez l'ambiance de votre live..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="bg-background/50 border-border/50 resize-none"
            rows={3}
            maxLength={500}
          />
        </div>

        {/* Date & Time */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Date *</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal bg-background/50 border-border/50",
                    !selectedDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {selectedDate
                    ? format(selectedDate, "dd MMM yyyy", { locale: fr })
                    : "Choisir"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 bg-card z-50" align="start">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  disabled={(date) => date < new Date()}
                  initialFocus
                  className="p-3 pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label>Heure *</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-start text-left font-normal bg-background/50 border-border/50"
                >
                  <Clock className="mr-2 h-4 w-4" />
                  {selectedTime}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-48 p-0 bg-card z-50" align="start">
                <div className="max-h-60 overflow-y-auto p-2">
                  {TIME_OPTIONS.map((time) => (
                    <button
                      key={time}
                      onClick={() => setSelectedTime(time)}
                      className={cn(
                        "w-full text-left px-3 py-2 rounded-md text-sm transition-colors",
                        selectedTime === time
                          ? "bg-crimson text-foreground"
                          : "hover:bg-muted"
                      )}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>

        {/* Duration */}
        <div className="space-y-2">
          <Label>Durée estimée (optionnel)</Label>
          <div className="flex flex-wrap gap-2">
            {DURATION_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() =>
                  setSelectedDuration(
                    selectedDuration === option.value ? undefined : option.value
                  )
                }
                className={cn(
                  "px-4 py-2 rounded-lg text-sm transition-all",
                  selectedDuration === option.value
                    ? "bg-gold text-background"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Live Type */}
        <div className="space-y-2">
          <Label>Type de live</Label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setLiveType("video")}
              className={cn(
                "flex items-center justify-center gap-2 p-4 rounded-lg transition-all",
                liveType === "video"
                  ? "bg-crimson text-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              )}
            >
              <Video className="w-5 h-5" />
              Vidéo
            </button>
            <button
              type="button"
              onClick={() => setLiveType("audio")}
              className={cn(
                "flex items-center justify-center gap-2 p-4 rounded-lg transition-all",
                liveType === "audio"
                  ? "bg-crimson text-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              )}
            >
              <Mic className="w-5 h-5" />
              Audio
            </button>
          </div>
        </div>

        {/* Tags */}
        <div className="space-y-2">
          <Label>Ambiance / Tags</Label>
          <div className="flex flex-wrap gap-2">
            {AMBIANCE_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={cn(
                  "px-3 py-1.5 rounded-full text-sm transition-all",
                  selectedTags.includes(tag)
                    ? "bg-crimson text-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                )}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3 pt-4">
          <Button
            variant="outline"
            onClick={onCancel}
            className="flex-1"
            disabled={isLoading}
          >
            Annuler
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className={cn(
              "flex-1 bg-gradient-to-r from-gold to-gold/80 hover:from-gold/90 hover:to-gold/70",
              "text-background font-medium"
            )}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                {isEditing ? "Modification..." : "Programmation..."}
              </>
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5 mr-2" />
                {isEditing ? "Enregistrer" : "Programmer"}
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ScheduleLiveForm;
