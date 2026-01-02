import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface Tag {
  id: string;
  label: string;
  icon?: string;
}

interface CollapsibleTagsProps {
  tags: Tag[];
  selectedTags: string[];
  onTagToggle: (tagId: string) => void;
  initialVisibleCount?: number;
  className?: string;
}

const CollapsibleTags = ({
  tags,
  selectedTags,
  onTagToggle,
  initialVisibleCount = 8,
  className,
}: CollapsibleTagsProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const visibleTags = isExpanded ? tags : tags.slice(0, initialVisibleCount);
  const hasMoreTags = tags.length > initialVisibleCount;

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex flex-wrap gap-2">
        {visibleTags.map((tag) => (
          <button
            key={tag.id}
            type="button"
            onClick={() => onTagToggle(tag.id)}
            className={cn(
              "px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200",
              selectedTags.includes(tag.id)
                ? "bg-crimson/80 text-white border border-crimson glow-crimson"
                : "bg-card/50 border border-border/50 text-foreground/80 hover:bg-card/80"
            )}
          >
            {tag.icon && <span className="mr-1.5">{tag.icon}</span>}
            {tag.label}
          </button>
        ))}
      </div>
      
      {hasMoreTags && (
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-1 text-sm text-crimson hover:text-crimson-glow transition-colors"
        >
          {isExpanded ? (
            <>
              <ChevronUp className="w-4 h-4" />
              Voir moins
            </>
          ) : (
            <>
              <ChevronDown className="w-4 h-4" />
              Voir plus ({tags.length - initialVisibleCount})
            </>
          )}
        </button>
      )}
    </div>
  );
};

export default CollapsibleTags;
