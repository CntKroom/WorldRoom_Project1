import { useState, useEffect, useRef } from "react";
import { Image, Plus, Trash2, Loader2, X, Lock, Globe, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useSubscription } from "@/hooks/useSubscription";
import { useAuth } from "@/hooks/useAuth";
import { formatLocalDate } from "@/lib/timezone";

interface GalleryPhoto {
  id: string;
  photo_url: string;
  caption: string | null;
  display_order: number;
  visibility: "public" | "subscribers";
}

interface CreatorGalleryProps {
  creatorId: string;
  isOwner: boolean;
  isEditMode: boolean;
}

const CreatorGallery = ({ creatorId, isOwner, isEditMode }: CreatorGalleryProps) => {
  const { user } = useAuth();
  const { isSubscribed, isLoading: subscriptionLoading } = useSubscription(creatorId);
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [lockedPhotosCount, setLockedPhotosCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadVisibility, setUploadVisibility] = useState<"public" | "subscribers">("subscribers");
  const [deletingPhotoId, setDeletingPhotoId] = useState<string | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryPhoto | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchPhotos();

    // Subscribe to changes
    const channel = supabase
      .channel(`gallery-${creatorId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "creator_gallery_photos",
          filter: `creator_id=eq.${creatorId}`,
        },
        () => {
          fetchPhotos();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [creatorId, isSubscribed]);

  const fetchPhotos = async () => {
    // Fetch all photos the user can see (RLS handles access)
    const { data, error } = await supabase
      .from("creator_gallery_photos")
      .select("*")
      .eq("creator_id", creatorId)
      .order("display_order", { ascending: true });

    if (!error && data) {
      setPhotos(data as GalleryPhoto[]);
    }

    // If not subscribed and not owner, count locked photos using DB function
    if (!isOwner && !isSubscribed) {
      const { data: countData } = await supabase
        .rpc("count_subscriber_photos", { p_creator_id: creatorId });
      
      if (countData !== null) {
        setLockedPhotosCount(countData);
      }
    }

    setIsLoading(false);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const fileExt = file.name.split(".").pop();
        const fileName = `${Date.now()}_${i}.${fileExt}`;
        const filePath = `${creatorId}/gallery/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("creator-media")
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from("creator-media")
          .getPublicUrl(filePath);

        const { error: insertError } = await supabase
          .from("creator_gallery_photos")
          .insert({
            creator_id: creatorId,
            photo_url: publicUrl,
            display_order: photos.length + i,
            visibility: uploadVisibility,
          });

        if (insertError) throw insertError;
      }

      toast({ 
        title: "Photos ajoutées avec succès",
        description: uploadVisibility === "subscribers" 
          ? "Visibles uniquement par vos abonnés" 
          : "Visibles par tout le monde"
      });
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Impossible d'ajouter les photos",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleToggleVisibility = async (photo: GalleryPhoto) => {
    const newVisibility = photo.visibility === "public" ? "subscribers" : "public";
    
    const { error } = await supabase
      .from("creator_gallery_photos")
      .update({ visibility: newVisibility })
      .eq("id", photo.id);

    if (error) {
      toast({
        title: "Erreur",
        description: "Impossible de modifier la visibilité",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Visibilité modifiée",
        description: newVisibility === "subscribers" 
          ? "Photo réservée aux abonnés" 
          : "Photo publique"
      });
    }
  };

  const handleDelete = async () => {
    if (!deletingPhotoId) return;

    const photo = photos.find((p) => p.id === deletingPhotoId);
    if (!photo) return;

    try {
      // Extract file path from URL
      const urlParts = photo.photo_url.split("/");
      const filePath = urlParts.slice(-3).join("/");

      // Delete from storage
      await supabase.storage.from("creator-media").remove([filePath]);

      // Delete from database
      const { error } = await supabase
        .from("creator_gallery_photos")
        .delete()
        .eq("id", deletingPhotoId);

      if (error) throw error;

      toast({ title: "Photo supprimée" });
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Impossible de supprimer la photo",
        variant: "destructive",
      });
    } finally {
      setDeletingPhotoId(null);
    }
  };

  if (isLoading || subscriptionLoading) {
    return (
      <section className="px-6 py-6">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      </section>
    );
  }

  const publicPhotos = photos.filter(p => p.visibility === "public");
  const subscriberPhotos = photos.filter(p => p.visibility === "subscribers");
  const hasLockedContent = !isSubscribed && !isOwner && subscriberPhotos.length === 0;

  return (
    <section className="px-6 py-6">
      <div className="bg-card/40 backdrop-blur-sm border border-border/30 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
            <Image className="w-4 h-4" />
            Galerie
          </h2>
          {isOwner && isEditMode && (
            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground hover:text-foreground"
                  >
                    {uploadVisibility === "public" ? (
                      <>
                        <Globe className="w-4 h-4 mr-1" />
                        Public
                      </>
                    ) : (
                      <>
                        <Users className="w-4 h-4 mr-1" />
                        Abonnés
                      </>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-card border-border">
                  <DropdownMenuItem onClick={() => setUploadVisibility("public")}>
                    <Globe className="w-4 h-4 mr-2" />
                    Public
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setUploadVisibility("subscribers")}>
                    <Users className="w-4 h-4 mr-2" />
                    Abonnés uniquement
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleUpload}
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="text-muted-foreground hover:text-foreground"
              >
                {isUploading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-1" />
                    Ajouter
                  </>
                )}
              </Button>
            </div>
          )}
        </div>

        {photos.length === 0 && !hasLockedContent ? (
          <div className="text-center py-8">
            <Image className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">
              {isOwner ? "Ajoutez des photos pour présenter votre univers" : "Aucune photo disponible"}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Public Photos Section */}
            {(publicPhotos.length > 0 || isOwner) && (
              <div>
                {isOwner && (
                  <div className="flex items-center gap-2 mb-3">
                    <Globe className="w-4 h-4 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground uppercase tracking-wider">
                      Photos publiques ({publicPhotos.length})
                    </span>
                  </div>
                )}
                {publicPhotos.length > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {publicPhotos.map((photo) => (
                      <PhotoCard
                        key={photo.id}
                        photo={photo}
                        isOwner={isOwner}
                        isEditMode={isEditMode}
                        onSelect={() => !isEditMode && setSelectedPhoto(photo)}
                        onDelete={() => setDeletingPhotoId(photo.id)}
                        onToggleVisibility={() => handleToggleVisibility(photo)}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Subscriber Photos Section */}
            {(subscriberPhotos.length > 0 || (!isSubscribed && !isOwner && lockedPhotosCount > 0)) && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Lock className="w-4 h-4 text-primary" />
                  <span className="text-xs text-muted-foreground uppercase tracking-wider">
                    Réservé aux abonnés {(isOwner || isSubscribed) ? `(${subscriberPhotos.length})` : lockedPhotosCount > 0 ? `(${lockedPhotosCount})` : ""}
                  </span>
                </div>
                
                {isSubscribed || isOwner ? (
                  <div className="grid grid-cols-3 gap-2">
                    {subscriberPhotos.map((photo) => (
                      <PhotoCard
                        key={photo.id}
                        photo={photo}
                        isOwner={isOwner}
                        isEditMode={isEditMode}
                        onSelect={() => !isEditMode && setSelectedPhoto(photo)}
                        onDelete={() => setDeletingPhotoId(photo.id)}
                        onToggleVisibility={() => handleToggleVisibility(photo)}
                      />
                    ))}
                  </div>
                ) : (
                  <LockedGalleryPreview creatorId={creatorId} count={lockedPhotosCount} />
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setSelectedPhoto(null)}
        >
          <button
            className="absolute top-4 right-4 p-2 text-white/80 hover:text-white"
            onClick={() => setSelectedPhoto(null)}
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={selectedPhoto.photo_url}
            alt=""
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingPhotoId} onOpenChange={() => setDeletingPhotoId(null)}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cette photo ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
};

interface PhotoCardProps {
  photo: GalleryPhoto;
  isOwner: boolean;
  isEditMode: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onToggleVisibility: () => void;
}

const PhotoCard = ({ photo, isOwner, isEditMode, onSelect, onDelete, onToggleVisibility }: PhotoCardProps) => {
  return (
    <div
      className="relative aspect-square rounded-lg overflow-hidden cursor-pointer group"
      onClick={onSelect}
    >
      <img
        src={photo.photo_url}
        alt=""
        className="w-full h-full object-cover transition-transform group-hover:scale-105"
      />
      
      {/* Visibility badge */}
      {isOwner && (
        <div className={cn(
          "absolute top-2 left-2 p-1.5 rounded-full",
          photo.visibility === "subscribers" 
            ? "bg-primary/80 text-primary-foreground" 
            : "bg-black/60 text-white"
        )}>
          {photo.visibility === "subscribers" ? (
            <Lock className="w-3 h-3" />
          ) : (
            <Globe className="w-3 h-3" />
          )}
        </div>
      )}
      
      {isOwner && isEditMode && (
        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleVisibility();
            }}
            className="p-1.5 rounded-full bg-black/60 text-white hover:bg-black/80"
            title={photo.visibility === "public" ? "Rendre privé" : "Rendre public"}
          >
            {photo.visibility === "public" ? (
              <Lock className="w-4 h-4" />
            ) : (
              <Globe className="w-4 h-4" />
            )}
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="p-1.5 rounded-full bg-black/60 text-white hover:bg-destructive"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

interface LockedGalleryPreviewProps {
  creatorId: string;
  count: number;
}

const LockedGalleryPreview = ({ creatorId, count }: LockedGalleryPreviewProps) => {
  const { subscribe, isLoading, creatorSettings } = useSubscription(creatorId);
  const { user } = useAuth();
  const [isSubscribing, setIsSubscribing] = useState(false);

  const handleSubscribe = async () => {
    if (!user) {
      toast({
        title: "Connexion requise",
        description: "Connectez-vous pour vous abonner",
        variant: "destructive",
      });
      return;
    }

    if (!creatorSettings?.subscriptions_enabled) {
      toast({
        title: "Abonnements indisponibles",
        description: "Ce créateur n'a pas activé les abonnements",
        variant: "destructive",
      });
      return;
    }
    
    setIsSubscribing(true);
    const result = await subscribe();
    setIsSubscribing(false);
    
    if (result.success) {
      toast({
        title: "Abonnement activé !",
        description: result.expiresAt 
          ? `Accès jusqu'au ${formatLocalDate(result.expiresAt, "d MMMM yyyy")}`
          : "Vous avez maintenant accès au contenu exclusif"
      });
    } else {
      toast({
        title: "Erreur",
        description: "Impossible de vous abonner. Réessayez plus tard.",
        variant: "destructive",
      });
    }
  };

  // Show up to 3 placeholders, or actual count if less
  const placeholderCount = Math.min(count || 3, 6);
  const subscriptionPrice = creatorSettings?.subscription_price ?? 500;
  const subscriptionsEnabled = creatorSettings?.subscriptions_enabled ?? false;

  return (
    <div className="space-y-4">
      {/* Blurred placeholder thumbnails */}
      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: Math.min(placeholderCount, 3) }).map((_, i) => (
          <div
            key={i}
            className="relative aspect-square rounded-lg overflow-hidden bg-muted/30"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-primary/5 backdrop-blur-xl" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Lock className="w-6 h-6 text-muted-foreground/50" />
            </div>
          </div>
        ))}
      </div>
      
      {/* CTA */}
      <div className="text-center py-4">
        <p className="text-sm text-muted-foreground mb-3">
          {count > 0 
            ? `${count} photo${count > 1 ? 's' : ''} réservée${count > 1 ? 's' : ''} aux abonnés`
            : "Contenu réservé aux abonnés"
          }
        </p>
        {subscriptionsEnabled ? (
          <>
            <Button
              onClick={handleSubscribe}
              disabled={isLoading || isSubscribing}
              className="bg-primary hover:bg-primary/90"
            >
              {isLoading || isSubscribing ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Users className="w-4 h-4 mr-2" />
              )}
              S'abonner pour {subscriptionPrice} KoiCoins/mois
            </Button>
            <p className="text-xs text-muted-foreground mt-2">
              Paiement mensuel • Résiliable à tout moment
            </p>
          </>
        ) : (
          <p className="text-xs text-muted-foreground">
            Les abonnements ne sont pas encore disponibles pour ce créateur
          </p>
        )}
      </div>
    </div>
  );
};

export default CreatorGallery;
