import { Badge } from "@/components/ui/badge";

interface ProfileTagsProps {
  tags: string[];
  isCreator: boolean;
}

const ProfileTags = ({ tags, isCreator }: ProfileTagsProps) => {
  return (
    <section className="px-6 mb-6">
      <div className="flex flex-wrap justify-center gap-2">
        {tags.map((tag, index) => (
          <Badge
            key={tag}
            variant="outline"
            className={`
              px-3 py-1.5 text-xs border-border/50
              ${isCreator 
                ? "bg-primary/10 text-primary border-primary/30" 
                : "bg-muted/50 text-muted-foreground"
              }
              animate-fade-in-up
            `}
            style={{ animationDelay: `${index * 100}ms` }}
          >
            {tag}
          </Badge>
        ))}
      </div>
    </section>
  );
};

export default ProfileTags;
