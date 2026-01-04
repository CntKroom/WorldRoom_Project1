import { useState } from "react";
import { Mail, MessageSquare, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import LegalPageLayout from "@/components/legal/LegalPageLayout";

const Contact = () => {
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
    <LegalPageLayout title="Contact">
      <div className="not-prose flex justify-center mb-8">
        <div className="p-4 rounded-full bg-crimson/20">
          <MessageSquare className="w-12 h-12 text-crimson" />
        </div>
      </div>

      <div className="not-prose text-center space-y-2 mb-8">
        <h2 className="font-serif text-2xl font-medium">Nous contacter</h2>
        <p className="text-muted-foreground">
          Une question, un signalement ou besoin d'assistance ? Nous sommes là pour vous aider.
        </p>
      </div>

      <div className="not-prose bg-muted/50 rounded-xl p-4 space-y-3 mb-8">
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

      <div className="not-prose border-t border-border pt-8">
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

      <p className="text-xs text-muted-foreground text-center mt-8">
        Nous répondons généralement sous 24-48 heures ouvrées.
      </p>
    </LegalPageLayout>
  );
};

export default Contact;
