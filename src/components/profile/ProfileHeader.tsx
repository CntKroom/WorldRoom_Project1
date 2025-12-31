import { Camera } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProfileHeaderProps {
  userData: {
    pseudo: string;
    bio: string;
    creatorBio?: string;
    avatar: string;
    coverImage?: string;
  };
  isCreator: boolean;
  isEditing: boolean;
}

const ProfileHeader = ({ userData, isCreator, isEditing }: ProfileHeaderProps) => {
  return (
    <section className="relative mb-6">
      {/* Cover Image (only for creators) */}
      {isCreator && userData.coverImage && (
        <div className="relative h-48 overflow-hidden">
          <img
            src={userData.coverImage}
            alt="Couverture"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
          {isEditing && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute bottom-3 right-3 bg-background/50 backdrop-blur-sm hover:bg-background/70"
            >
              <Camera className="w-4 h-4" />
            </Button>
          )}
        </div>
      )}

      {/* Avatar and Info */}
      <div className={`px-6 ${isCreator && userData.coverImage ? "-mt-16 relative z-10" : "pt-4"}`}>
        <div className={`flex ${isCreator ? "flex-col items-center text-center" : "items-start gap-4"}`}>
          {/* Avatar */}
          <div className="relative">
            <div className={`${isCreator ? "w-28 h-28" : "w-20 h-20"} rounded-full overflow-hidden border-4 border-background shadow-xl`}>
              <img
                src={userData.avatar}
                alt={userData.pseudo}
                className="w-full h-full object-cover"
              />
            </div>
            {isEditing && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute -bottom-1 -right-1 w-8 h-8 bg-primary hover:bg-primary/90 rounded-full"
              >
                <Camera className="w-3 h-3" />
              </Button>
            )}
            {isCreator && (
              <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-gold rounded-full flex items-center justify-center border-2 border-background">
                <span className="text-xs">✨</span>
              </div>
            )}
          </div>

          {/* User Info */}
          <div className={`${isCreator ? "mt-4" : "flex-1"}`}>
            <h2 className={`font-serif ${isCreator ? "text-2xl" : "text-xl"} font-medium text-foreground`}>
              {userData.pseudo}
            </h2>
            <p className={`text-muted-foreground text-sm mt-2 leading-relaxed ${isCreator ? "max-w-xs mx-auto" : ""}`}>
              {isCreator && userData.creatorBio ? userData.creatorBio : userData.bio}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProfileHeader;