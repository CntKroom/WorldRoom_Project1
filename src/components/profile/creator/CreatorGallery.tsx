import { useState, useEffect, useRef } from "react";
import { Image, Plus, Trash2, Loader2, X } from "lucide-react";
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
import { cn } from "@/lib/utils";

interface GalleryPhoto {
  id: string;
  photo_url: string;
  caption: string | null;
  display_order: number;
}

interface CreatorGalleryProps {
  creatorId: string;
  isOwner: boolean;
  isEditMode: boolean;
}

const CreatorGallery = ({ creatorId, isOwner, isEditMode }: CreatorGalleryProps) => {
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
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
  }, [creatorId]);

  const fetchPhotos = async () => {
    const { data, error } = await supabase
      .from("creator_gallery_photos")
      .select("*")
      .eq("creator_id", creatorId)
      .order("display_order", { ascending: true });

    if (!error && data) {
      setPhotos(data);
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
          });

        if (insertError) throw insertError;
      }

      toast({ title: "Photos ajoutées avec succès" });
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

  if (isLoading) {
    return (
      <section className="px-6 py-6">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      </section>
    );
  }

  // Always show gallery section (even if empty for visitors to see the section exists)

  return (
    <section className="px-6 py-6">
      <div className="bg-card/40 backdrop-blur-sm border border-border/30 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
            <Image className="w-4 h-4" />
            Galerie
          </h2>
          {isOwner && isEditMode && (
            <>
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
            </>
          )}
        </div>

        {photos.length === 0 ? (
          <div className="text-center py-8">
            <Image className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">
              {isOwner ? "Ajoutez des photos pour présenter votre univers" : "Aucune photo disponible"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className="relative aspect-square rounded-lg overflow-hidden cursor-pointer group"
                onClick={() => !isEditMode && setSelectedPhoto(photo)}
              >
                <img
                  src={photo.photo_url}
                  alt=""
                  className="w-full h-full object-cover transition-transform group-hover:scale-105"
                />
                {isOwner && isEditMode && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeletingPhotoId(photo.id);
                    }}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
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

export default CreatorGallery;
