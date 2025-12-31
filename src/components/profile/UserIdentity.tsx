import { Edit3, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface UserIdentityProps {
  pseudo: string;
  bio: string;
  avatar: string;
  isEditing: boolean;
}

const UserIdentity = ({ pseudo, bio, avatar, isEditing }: UserIdentityProps) => {
  return (
    <div className="px-6 pt-4 pb-6">
      <div className="flex flex-col items-center text-center">
        {/* Avatar */}
        <div className="relative mb-4">
          <div className="w-28 h-28 md:w-32 md:h-32 rounded-full overflow-hidden border-3 border-border/50 shadow-lg">
            <img
              src={avatar}
              alt={pseudo}
              className="w-full h-full object-cover"
            />
          </div>
          {isEditing && (
            <button className="absolute bottom-1 right-1 w-8 h-8 bg-primary rounded-full flex items-center justify-center shadow-lg hover:bg-primary/90 transition-colors">
              <Edit3 className="w-4 h-4 text-primary-foreground" />
            </button>
          )}
        </div>

        {/* Pseudo */}
        <h2 className="font-serif text-2xl md:text-3xl font-medium text-foreground mb-2">
          {pseudo}
        </h2>

        {/* 18+ Badge */}
        <div className="flex items-center gap-2 mb-3">
          <Badge 
            variant="outline" 
            className="border-gold/40 text-gold bg-gold/10 px-3 py-1"
          >
            <ShieldCheck className="w-3 h-3 mr-1.5" />
            18+ vérifié
          </Badge>
        </div>

        {/* Bio */}
        <p className="text-muted-foreground text-sm md:text-base max-w-sm leading-relaxed">
          {bio}
        </p>
      </div>
    </div>
  );
};

export default UserIdentity;