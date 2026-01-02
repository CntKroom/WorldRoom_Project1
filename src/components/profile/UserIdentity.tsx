import { useState, useRef } from "react";
import { Camera, Loader2, Check, X, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface UserIdentityProps {
  pseudo: string;
  avatar: string;
  bio?: string | null;
  isEditing: boolean;
  userId?: string;
  lastProfileEditAt?: string | null;
  onProfileUpdate?: () => void;
}

const UserIdentity = ({ 
  pseudo, 
  avatar,
  bio,
  isEditing, 
  userId,
  lastProfileEditAt,
  onProfileUpdate 
}: UserIdentityProps) => {
  const [isUploading, setIsUploading] = useState(false);
  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [newUsername, setNewUsername] = useState(pseudo);
  const [isSavingUsername, setIsSavingUsername] = useState(false);
  const [showWarningDialog, setShowWarningDialog] = useState(false);
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [newBio, setNewBio] = useState(bio || "");
  const [isSavingBio, setIsSavingBio] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Check if 30 days have passed since last edit
  const canEdit = () => {
    if (!lastProfileEditAt) return true;
    const lastEdit = new Date(lastProfileEditAt);
    const now = new Date();
    const daysSinceEdit = (now.getTime() - lastEdit.getTime()) / (1000 * 60 * 60 * 24);
    return daysSinceEdit >= 30;
  };

  const getDaysUntilEdit = () => {
    if (!lastProfileEditAt) return 0;
    const lastEdit = new Date(lastProfileEditAt);
    const now = new Date();
    const daysSinceEdit = (now.getTime() - lastEdit.getTime()) / (1000 * 60 * 60 * 24);
    return Math.max(0, Math.ceil(30 - daysSinceEdit));
  };

  const handleAvatarClick = () => {
    if (!isEditing || !userId) return;
    
    if (!canEdit()) {
      toast({
        title: "Modification non disponible",
        description: `Vous pourrez modifier votre profil dans ${getDaysUntilEdit()} jours.`,
        variant: "destructive",
      });
      return;
    }
    
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !userId) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Format invalide",
        description: "Veuillez sélectionner une image.",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Fichier trop volumineux",
        description: "La taille maximale est de 5 Mo.",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${userId}/avatar.${fileExt}`;

      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from('creator-media')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('creator-media')
        .getPublicUrl(fileName);

      // Update profile
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ 
          avatar_url: publicUrl,
          last_profile_edit_at: new Date().toISOString()
        })
        .eq('id', userId);

      if (updateError) throw updateError;

      toast({
        title: "Photo mise à jour",
        description: "Votre photo de profil a été modifiée.",
      });

      onProfileUpdate?.();
    } catch (error) {
      console.error('Error uploading avatar:', error);
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour la photo.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleUsernameEditClick = () => {
    if (!isEditing || !userId) return;
    
    if (!canEdit()) {
      toast({
        title: "Modification non disponible",
        description: `Vous pourrez modifier votre profil dans ${getDaysUntilEdit()} jours.`,
        variant: "destructive",
      });
      return;
    }
    
    // Show warning dialog before editing
    setShowWarningDialog(true);
  };

  const handleConfirmEdit = () => {
    setShowWarningDialog(false);
    setNewUsername(pseudo);
    setIsEditingUsername(true);
  };

  const handleSaveUsername = async () => {
    if (!userId || !newUsername.trim()) return;

    // Validate username length
    if (newUsername.trim().length < 3 || newUsername.trim().length > 30) {
      toast({
        title: "Pseudo invalide",
        description: "Le pseudo doit contenir entre 3 et 30 caractères.",
        variant: "destructive",
      });
      return;
    }

    setIsSavingUsername(true);

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ 
          username: newUsername.trim(),
          last_profile_edit_at: new Date().toISOString()
        })
        .eq('id', userId);

      if (error) throw error;

      toast({
        title: "Pseudo mis à jour",
        description: "Votre pseudo a été modifié.",
      });

      setIsEditingUsername(false);
      onProfileUpdate?.();
    } catch (error) {
      console.error('Error updating username:', error);
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour le pseudo.",
        variant: "destructive",
      });
    } finally {
      setIsSavingUsername(false);
    }
  };

  const handleCancelUsername = () => {
    setNewUsername(pseudo);
    setIsEditingUsername(false);
  };

  const handleBioEditClick = () => {
    if (!isEditing || !userId) return;
    setNewBio(bio || "");
    setIsEditingBio(true);
  };

  const handleSaveBio = async () => {
    if (!userId) return;

    // Validate bio length
    if (newBio.trim().length > 150) {
      toast({
        title: "Description trop longue",
        description: "La description doit contenir au maximum 150 caractères.",
        variant: "destructive",
      });
      return;
    }

    setIsSavingBio(true);

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ bio: newBio.trim() || null })
        .eq('id', userId);

      if (error) throw error;

      toast({
        title: "Description mise à jour",
        description: "Votre description a été modifiée.",
      });

      setIsEditingBio(false);
      onProfileUpdate?.();
    } catch (error) {
      console.error('Error updating bio:', error);
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour la description.",
        variant: "destructive",
      });
    } finally {
      setIsSavingBio(false);
    }
  };

  const handleCancelBio = () => {
    setNewBio(bio || "");
    setIsEditingBio(false);
  };

  return (
    <div className="px-6 pt-4 pb-6">
      <div className="flex flex-col items-center text-center">
        {/* Avatar */}
        <div className="relative mb-4">
          <div 
            className={`w-28 h-28 md:w-32 md:h-32 rounded-full overflow-hidden border-3 border-border/50 shadow-lg ${isEditing && canEdit() ? 'cursor-pointer' : ''}`}
            onClick={handleAvatarClick}
          >
            {isUploading ? (
              <div className="w-full h-full bg-muted flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <img
                src={avatar || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop&crop=face"}
                alt={pseudo}
                className="w-full h-full object-cover"
              />
            )}
          </div>
          {isEditing && canEdit() && (
            <button 
              onClick={handleAvatarClick}
              className="absolute bottom-1 right-1 w-8 h-8 bg-primary rounded-full flex items-center justify-center shadow-lg hover:bg-primary/90 transition-colors"
            >
              <Camera className="w-4 h-4 text-primary-foreground" />
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        {/* Pseudo */}
        {isEditingUsername ? (
          <div className="flex items-center gap-2 mb-2">
            <Input
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              className="text-center font-serif text-xl max-w-[200px]"
              maxLength={30}
              autoFocus
            />
            <Button
              size="icon"
              variant="ghost"
              onClick={handleSaveUsername}
              disabled={isSavingUsername}
              className="h-8 w-8 text-green-500 hover:text-green-600 hover:bg-green-500/10"
            >
              {isSavingUsername ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={handleCancelUsername}
              disabled={isSavingUsername}
              className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2 mb-2">
            <h2 className="font-serif text-2xl md:text-3xl font-medium text-foreground">
              {pseudo}
            </h2>
            {isEditing && canEdit() && (
              <button
                onClick={handleUsernameEditClick}
                className="w-7 h-7 bg-primary rounded-full flex items-center justify-center shadow-lg hover:bg-primary/90 transition-colors"
              >
                <Pencil className="w-3.5 h-3.5 text-primary-foreground" />
              </button>
            )}
          </div>
        )}

        {/* Bio / Description */}
        {isEditingBio ? (
          <div className="w-full max-w-xs flex flex-col gap-2">
            <Textarea
              value={newBio}
              onChange={(e) => setNewBio(e.target.value)}
              placeholder="Une petite description de vous..."
              className="text-center text-sm min-h-[60px] resize-none"
              maxLength={150}
              autoFocus
            />
            <div className="flex items-center justify-center gap-2">
              <span className="text-xs text-muted-foreground">
                {newBio.length}/150
              </span>
              <Button
                size="icon"
                variant="ghost"
                onClick={handleSaveBio}
                disabled={isSavingBio}
                className="h-8 w-8 text-green-500 hover:text-green-600 hover:bg-green-500/10"
              >
                {isSavingBio ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={handleCancelBio}
                disabled={isSavingBio}
                className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            {bio ? (
              <p className="text-sm text-muted-foreground max-w-xs">{bio}</p>
            ) : isEditing ? (
              <p className="text-sm text-muted-foreground/50 italic">Ajouter une description...</p>
            ) : null}
            {isEditing && (
              <button
                onClick={handleBioEditClick}
                className="w-6 h-6 bg-primary/80 rounded-full flex items-center justify-center shadow hover:bg-primary transition-colors"
              >
                <Pencil className="w-3 h-3 text-primary-foreground" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Warning Dialog */}
      <AlertDialog open={showWarningDialog} onOpenChange={setShowWarningDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Modifier votre pseudo</AlertDialogTitle>
            <AlertDialogDescription>
              Attention : vous ne pouvez modifier votre pseudo qu'une seule fois tous les 30 jours. 
              Êtes-vous sûr de vouloir continuer ?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmEdit}>
              Continuer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default UserIdentity;