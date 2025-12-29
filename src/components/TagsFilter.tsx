import { ambianceTags } from "@/data/mockLives";
import { cn } from "@/lib/utils";

interface TagsFilterProps {
  selectedTags: string[];
  onTagToggle: (tagId: string) => void;
}

const TagsFilter = ({ selectedTags, onTagToggle }: TagsFilterProps) => {
  return (
    <div className="fixed top-16 left-0 right-0 z-40 px-4 py-2">
      <div className="flex gap-2 overflow-x-auto hide-scrollbar">
        {ambianceTags.map((tag) => {
          const isSelected = selectedTags.includes(tag.id);
          return (
            <button
              key={tag.id}
              onClick={() => onTagToggle(tag.id)}
              className={cn(
                "shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300",
                isSelected 
                  ? "bg-crimson/80 text-foreground glow-crimson" 
                  : "bg-background/40 backdrop-blur-sm border border-border/50 text-foreground/80 hover:bg-background/60"
              )}
            >
              <span>{tag.icon}</span>
              <span>{tag.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default TagsFilter;
