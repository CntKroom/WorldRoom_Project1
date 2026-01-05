import { useState } from "react";
import { Shield, User, Loader2, UserX, Search, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
import { useModerators } from "@/hooks/useModerators";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface ModeratorsSectionProps {
  compact?: boolean;
}

const ModeratorsSection = ({ compact = false }: ModeratorsSectionProps) => {
  const navigate = useNavigate();
  const { moderators, isLoading, removeModerator, addModerator } = useModerators();
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState<{
    userId: string;
    username: string;
  } | null>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Array<{
    id: string;
    username: string;
    avatar_url: string | null;
  }>>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);

  const handleRemove = async () => {
    if (!confirmRemove) return;

    setRemovingId(confirmRemove.userId);
    await removeModerator(confirmRemove.userId);
    setRemovingId(null);
    setConfirmRemove(null);
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    const { data, error } = await supabase
      .from("public_profiles")
      .select("id, username, avatar_url")
      .ilike("username", `%${query}%`)
      .limit(5);

    if (error) {
      console.error("Search error:", error);
      setSearchResults([]);
    } else {
      // Filter out existing moderators
      const filtered = (data || []).filter(
        (u) => !moderators.some((m) => m.user_id === u.id)
      );
      setSearchResults(filtered);
    }
    setIsSearching(false);
  };

  const handleAddModerator = async (userId: string) => {
    setAddingId(userId);
    const success = await addModerator(userId);
    if (success) {
      setSearchQuery("");
      setSearchResults([]);
    }
    setAddingId(null);
  };

  if (isLoading) {
    return (
      <div className={compact ? "py-4" : "px-6"}>
        {!compact && (
          <div className="flex items-center gap-2 mb-4">
            <Shield className="w-5 h-5 text-gold" />
            <h3 className="text-lg font-serif text-foreground">Modérateurs</h3>
          </div>
        )}
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  return (
    <div className={compact ? "" : "px-6"}>
      {!compact && (
        <div className="flex items-center gap-2 mb-4">
          <Shield className="w-5 h-5 text-gold" />
          <h3 className="text-lg font-serif text-foreground">Modérateurs</h3>
        </div>
      )}

      {/* Search to add moderator */}
      <div className="mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher un utilisateur..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-9 bg-background/50"
          />
        </div>
        
        {/* Search results */}
        {searchResults.length > 0 && (
          <div className="mt-2 space-y-2 p-2 rounded-lg border border-border/50 bg-card/50">
            {searchResults.map((result) => (
              <div
                key={result.id}
                className="flex items-center justify-between p-2 rounded-lg hover:bg-background/30"
              >
                <div 
                  className="flex items-center gap-3 cursor-pointer"
                  onClick={() => navigate(`/profile/${result.id}`)}
                >
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={result.avatar_url || undefined} />
                    <AvatarFallback className="bg-muted">
                      <User className="w-4 h-4 text-muted-foreground" />
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium">{result.username}</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleAddModerator(result.id)}
                  disabled={addingId === result.id}
                  className="text-xs gap-1"
                >
                  {addingId === result.id ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <>
                      <UserPlus className="w-3 h-3" />
                      Ajouter
                    </>
                  )}
                </Button>
              </div>
            ))}
          </div>
        )}

        {searchQuery.length >= 2 && searchResults.length === 0 && !isSearching && (
          <p className="text-sm text-muted-foreground mt-2 text-center">
            Aucun utilisateur trouvé
          </p>
        )}
      </div>

      {/* Moderators list */}
      {moderators.length === 0 ? (
        <div className="text-center py-6 text-muted-foreground">
          <UserX className="w-10 h-10 mx-auto mb-3 opacity-50" />
          <p className="text-sm">Aucun modérateur</p>
          <p className="text-xs mt-1">
            Recherchez un utilisateur ci-dessus ou ajoutez-le depuis un live
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {moderators.map((moderator) => (
            <div
              key={moderator.id}
              className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-card/30"
            >
              <div 
                className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => navigate(`/profile/${moderator.user_id}`)}
              >
                <Avatar className="w-10 h-10">
                  <AvatarImage src={moderator.avatar_url || undefined} />
                  <AvatarFallback className="bg-muted">
                    <User className="w-5 h-5 text-muted-foreground" />
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-foreground text-sm">
                    {moderator.username}
                  </p>
                  <Badge
                    variant="outline"
                    className="text-xs mt-0.5 border-gold/30 text-gold"
                  >
                    <Shield className="w-2.5 h-2.5 mr-1" />
                    Modérateur
                  </Badge>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setConfirmRemove({
                    userId: moderator.user_id,
                    username: moderator.username,
                  })
                }
                disabled={removingId === moderator.user_id}
                className="text-xs"
              >
                {removingId === moderator.user_id ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  "Retirer"
                )}
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Confirm Remove Dialog */}
      <AlertDialog
        open={!!confirmRemove}
        onOpenChange={(open) => !open && setConfirmRemove(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Retirer {confirmRemove?.username} ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cet utilisateur ne pourra plus modérer vos lives. Il pourra être ajouté à nouveau plus tard.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleRemove}>Retirer</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ModeratorsSection;
