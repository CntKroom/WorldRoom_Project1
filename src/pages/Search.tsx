import { useState } from "react";
import { Helmet } from "react-helmet";
import { Search as SearchIcon, X } from "lucide-react";
import { mockLives, ambianceTags } from "@/data/mockLives";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import BottomNav from "@/components/BottomNav";
import RulesModal from "@/components/RulesModal";

const Search = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isRulesOpen, setIsRulesOpen] = useState(false);

  const handleTagToggle = (tagId: string) => {
    setSelectedTags(prev =>
      prev.includes(tagId)
        ? prev.filter(t => t !== tagId)
        : [...prev, tagId]
    );
  };

  const filteredCreators = mockLives.filter(live => {
    const matchesSearch = searchQuery === "" || 
      live.streamerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      live.title.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesTags = selectedTags.length === 0 || 
      live.tags.some(tag => selectedTags.includes(tag));
    
    return matchesSearch && matchesTags;
  });

  return (
    <>
      <Helmet>
        <title>Recherche | Velours</title>
        <meta name="description" content="Recherchez des créateurs et des ambiances sur Velours" />
      </Helmet>

      <main className="min-h-screen bg-background pb-24">
        {/* Search Header */}
        <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border/30 px-4 py-4">
          <div className="relative">
            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un créateur, une ambiance..."
              className="w-full bg-card/50 border border-border/50 rounded-full pl-12 pr-10 py-3 text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-crimson/50 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-muted/50 transition-colors"
              >
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            )}
          </div>
        </header>

        {/* Tags Section */}
        <section className="px-4 py-4">
          <h2 className="font-serif text-lg mb-3 text-foreground/80">Ambiances</h2>
          <div className="flex flex-wrap gap-2">
            {ambianceTags.map((tag) => (
              <button
                key={tag.id}
                onClick={() => handleTagToggle(tag.id)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium transition-all duration-200",
                  selectedTags.includes(tag.id)
                    ? "bg-crimson/80 text-white border border-crimson glow-crimson"
                    : "bg-card/50 border border-border/50 text-foreground/80 hover:bg-card/80"
                )}
              >
                <span className="mr-1.5">{tag.icon}</span>
                {tag.label}
              </button>
            ))}
          </div>
        </section>

        {/* Results Section */}
        <section className="px-4">
          <h2 className="font-serif text-lg mb-3 text-foreground/80">
            {selectedTags.length > 0 || searchQuery ? "Résultats" : "Créateurs populaires"}
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {filteredCreators.map((creator) => (
              <button
                key={creator.id}
                onClick={() => navigate("/")}
                className="relative aspect-[3/4] rounded-xl overflow-hidden group"
              >
                <img
                  src={creator.thumbnail}
                  alt={creator.streamerName}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <img
                      src={creator.avatar}
                      alt={creator.streamerName}
                      className="w-8 h-8 rounded-full border-2 border-crimson object-cover"
                    />
                    <span className="w-2 h-2 bg-crimson rounded-full animate-pulse" />
                  </div>
                  <p className="font-serif text-sm font-medium text-foreground truncate">
                    {creator.streamerName}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">{creator.title}</p>
                </div>
              </button>
            ))}
          </div>

          {filteredCreators.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Aucun résultat trouvé</p>
            </div>
          )}
        </section>

        {/* Bottom Navigation */}
        <BottomNav onRulesClick={() => setIsRulesOpen(true)} />

        {/* Rules Modal */}
        <RulesModal 
          isOpen={isRulesOpen} 
          onClose={() => setIsRulesOpen(false)} 
        />
      </main>
    </>
  );
};

export default Search;
