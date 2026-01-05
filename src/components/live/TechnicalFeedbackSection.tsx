import { useState, useEffect } from "react";
import { 
  AlertTriangle, 
  Video, 
  Mic, 
  Clock, 
  Wifi, 
  MessageSquare, 
  HelpCircle,
  CheckCircle2,
  Send,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useTechnicalFeedback, type ProblemType, type Timing } from "@/hooks/useTechnicalFeedback";

interface TechnicalFeedbackSectionProps {
  liveId: string;
}

const PROBLEM_TYPES: { value: ProblemType; label: string; icon: any }[] = [
  { value: 'video', label: 'Vidéo', icon: Video },
  { value: 'audio', label: 'Audio', icon: Mic },
  { value: 'latency', label: 'Latence / décalage', icon: Clock },
  { value: 'disconnection', label: 'Déconnexion / coupure', icon: Wifi },
  { value: 'chat', label: 'Chat / commentaires', icon: MessageSquare },
  { value: 'other', label: 'Autre', icon: HelpCircle },
];

const TIMING_OPTIONS: { value: Timing; label: string }[] = [
  { value: 'start', label: 'Début du live' },
  { value: 'during', label: 'Pendant le live' },
  { value: 'end', label: 'Fin du live' },
];

const TechnicalFeedbackSection = ({ liveId }: TechnicalFeedbackSectionProps) => {
  const { isSubmitting, isSubmitted, checkExistingFeedback, submitFeedback } = useTechnicalFeedback(liveId);
  
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedProblemType, setSelectedProblemType] = useState<ProblemType | null>(null);
  const [description, setDescription] = useState("");
  const [selectedTiming, setSelectedTiming] = useState<Timing | null>(null);

  useEffect(() => {
    checkExistingFeedback();
  }, [liveId]);

  const handleSubmit = async () => {
    if (!selectedProblemType) return;

    await submitFeedback({
      problemType: selectedProblemType,
      description: description || undefined,
      timing: selectedTiming || undefined,
    });
  };

  const remainingChars = 500 - description.length;

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardContent className="p-4">
        {/* Collapsible Header */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full flex items-center justify-between py-2 text-left"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
            <span className="font-serif text-lg text-foreground">Rencontre de problème technique ?</span>
          </div>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          )}
        </button>

        {/* Expanded Content */}
        {isExpanded && (
          <div className="mt-4">
            {isSubmitted ? (
              <div className="flex items-center gap-3 p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                <p className="text-sm text-green-500">
                  Merci pour votre retour, il sera pris en compte pour améliorer la plateforme.
                </p>
              </div>
            ) : (
              <>
                <p className="text-sm text-muted-foreground mb-4">
                  Aidez-nous à améliorer l'expérience live en nous indiquant si vous avez rencontré un problème technique pendant ce live.
                </p>

                {/* Problem Type - Required */}
                <div className="space-y-2 mb-4">
                  <label className="text-sm font-medium text-foreground">
                    Type de problème <span className="text-crimson">*</span>
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {PROBLEM_TYPES.map(({ value, label, icon: Icon }) => (
                      <button
                        key={value}
                        onClick={() => setSelectedProblemType(value)}
                        className={cn(
                          "flex items-center gap-2 p-3 rounded-lg border transition-all text-left",
                          selectedProblemType === value
                            ? "border-crimson bg-crimson/10 text-foreground"
                            : "border-border/50 bg-background/30 text-muted-foreground hover:border-border hover:bg-background/50"
                        )}
                      >
                        <Icon className={cn(
                          "w-4 h-4 shrink-0",
                          selectedProblemType === value ? "text-crimson" : "text-muted-foreground"
                        )} />
                        <span className="text-sm">{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Description - Optional */}
                <div className="space-y-2 mb-4">
                  <label className="text-sm font-medium text-foreground">
                    Description du problème <span className="text-muted-foreground">(optionnel)</span>
                  </label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value.slice(0, 500))}
                    placeholder="Décrivez le problème rencontré..."
                    className="min-h-[80px] bg-background/30 border-border/50 resize-none"
                  />
                  <p className={cn(
                    "text-xs text-right",
                    remainingChars < 50 ? "text-orange-500" : "text-muted-foreground"
                  )}>
                    {remainingChars} caractères restants
                  </p>
                </div>

                {/* Timing - Optional */}
                <div className="space-y-2 mb-4">
                  <label className="text-sm font-medium text-foreground">
                    Moment approximatif <span className="text-muted-foreground">(optionnel)</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {TIMING_OPTIONS.map(({ value, label }) => (
                      <button
                        key={value}
                        onClick={() => setSelectedTiming(selectedTiming === value ? null : value)}
                        className={cn(
                          "px-3 py-1.5 rounded-full border text-sm transition-all",
                          selectedTiming === value
                            ? "border-plum bg-plum/10 text-foreground"
                            : "border-border/50 bg-background/30 text-muted-foreground hover:border-border"
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Submit Button */}
                <Button
                  onClick={handleSubmit}
                  disabled={!selectedProblemType || isSubmitting}
                  className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white"
                >
                  {isSubmitting ? (
                    "Envoi en cours..."
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Envoyer le retour
                    </>
                  )}
                </Button>
              </>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TechnicalFeedbackSection;
