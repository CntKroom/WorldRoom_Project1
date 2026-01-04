import { useState } from "react";
import { ArrowLeft, Mail, MessageSquare, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const Contact = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      toast.error("Veuillez remplir tous les champs");
      return;
    }

    setIsSubmitting(true);
    
    // Simulate sending - backend can be implemented later
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    toast.success("Message envoyé avec succès !");
    setFormData({ name: "", email: "", message: "" });
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="flex items-center gap-4 px-4 py-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            className="shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-serif text-xl font-medium">Contact</h1>
        </div>
      </div>

      <div className="p-6 space-y-8 max-w-2xl mx-auto">
        <div className="flex justify-center">
          <div className="p-4 rounded-full bg-crimson/20">
            <MessageSquare className="w-12 h-12 text-crimson" />
          </div>
        </div>

        <div className="text-center space-y-2">
          <h2 className="font-serif text-2xl font-medium">Nous contacter</h2>
          <p className="text-muted-foreground">
            Une question, un signalement ou besoin d'assistance ? Nous sommes là pour vous aider.
          </p>
        </div>

        <div className="bg-muted/50 rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-crimson/20">
              <Mail className="w-4 h-4 text-crimson" />
            </div>
            <div>
              <p className="font-medium text-sm">Email de contact</p>
              <a 
                href="mailto:support@koilive.app" 
                className="text-sm text-crimson hover:underline"
              >
                support@koilive.app
              </a>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Pour les questions générales, le support technique, les signalements ou les demandes légales.
          </p>
        </div>

        <div className="border-t border-border pt-8">
          <h3 className="font-medium text-lg mb-4">Formulaire de contact</h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nom</Label>
              <Input
                id="name"
                placeholder="Votre nom"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                maxLength={100}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="votre@email.com"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                maxLength={255}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                placeholder="Décrivez votre demande..."
                value={formData.message}
                onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                className="min-h-[120px] resize-none"
                maxLength={1000}
              />
              <p className="text-xs text-muted-foreground text-right">
                {formData.message.length}/1000
              </p>
            </div>

            <Button 
              type="submit" 
              className="w-full bg-crimson hover:bg-crimson/90"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                "Envoi en cours..."
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Envoyer le message
                </>
              )}
            </Button>
          </form>
        </div>

        <p className="text-xs text-muted-foreground text-center">
          Nous répondons généralement sous 24-48 heures ouvrées.
        </p>
      </div>
    </div>
  );
};

export default Contact;
