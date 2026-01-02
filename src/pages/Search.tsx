import { useState, useEffect } from "react";
import { Helmet } from "react-helmet";
import { Search as SearchIcon, X, Radio } from "lucide-react";
import { ambianceTags } from "@/data/mockLives";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import BottomNav from "@/components/BottomNav";
import RulesModal from "@/components/RulesModal";
import { useActiveLives } from "@/hooks/useActiveLives";
import { supabase } from "@/integrations/supabase/client";
import { CreatorLevelBadge } from "@/components/creator";
import { getCreatorTier, CREATOR_TIERS } from "@/lib/creatorLevels";

interface CreatorProfile {
  id: string;
  username: string;
  avatar_url: string | null;
  is_creator: boolean;
  creator_tags: string[] | null;
  creator_bio: string | null;
  total_coins_received: number;
}

const Search = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [allCreators, setAllCreators] = useState<CreatorProfile[]>([]);
  const [isLoadingCreators, setIsLoadingCreators] = useState(true);
  
  const { activeLives, isLoading: livesLoading } = useActiveLives();

  // Fetch all creators
  useEffect(() => {
    const fetchCreators = async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("is_creator", true)
        .order("total_coins_received", { ascending: false });

      if (error) {
        console.error("Error fetching creators:", error);
        return;
      }

      setAllCreators(data || []);
      setIsLoadingCreators(false);
    };

    fetchCreators();
  }, []);

  const handleTagToggle = (tagId: string) => {
    setSelectedTags(prev =>
      prev.includes(tagId)
        ? prev.filter(t => t !== tagId)
        : [...prev, tagId]
    );
  };

  // Create a Set of live creator IDs for quick lookup
  const liveCreatorIds = new Set(activeLives.map((live) => live.creatorId));

  // Filter and prioritize results
  const filteredResults = (() => {
    // Filter creators based on search query and tags
    const matchingCreators = allCreators.filter((creator) => {
      const matchesSearch =
        searchQuery === "" ||
        creator.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (creator.creator_bio?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);

      // Compare tags case-insensitively
      const matchesTags =
        selectedTags.length === 0 ||
        (creator.creator_tags?.some((tag) => selectedTags.includes(tag.toLowerCase())) ?? false);

      return matchesSearch && matchesTags;
    });

    // Filter active lives based on search
    const matchingLives = activeLives.filter((live) => {
      const matchesSearch =
        searchQuery === "" ||
        live.streamerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        live.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (live.description?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);

      // Compare tags case-insensitively (selectedTags are lowercase IDs, live.tags may be labels)
      const matchesTags =
        selectedTags.length === 0 || 
        live.tags.some((tag) => selectedTags.includes(tag.toLowerCase()));

      return matchesSearch && matchesTags;
    });

    // Separate live creators from non-live creators
    const liveCreatorResults = matchingCreators
      .filter((c) => liveCreatorIds.has(c.id))
      .map((creator) => ({
        ...creator,
        isLive: true,
        liveData: activeLives.find((live) => live.creatorId === creator.id),
      }));

    const nonLiveCreatorResults = matchingCreators
      .filter((c) => !liveCreatorIds.has(c.id))
      .map((creator) => ({
        ...creator,
        isLive: false,
        liveData: undefined,
      }));

    // Also include matching lives whose creators might not be in allCreators yet
    const additionalLiveResults = matchingLives
      .filter((live) => !liveCreatorResults.some((c) => c.id === live.creatorId))
      .map((live) => ({
        id: live.creatorId,
        username: live.streamerName,
        avatar_url: live.avatar,
        is_creator: true,
        creator_tags: live.tags,
        creator_bio: live.description,
        total_coins_received: live.totalCoinsReceived,
        isLive: true,
        liveData: live,
      }));

    // Combine: live creators first, then non-live creators
    return [...liveCreatorResults, ...additionalLiveResults, ...nonLiveCreatorResults];
  })();

  const isLoading = isLoadingCreators || livesLoading;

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
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-serif text-lg text-foreground/80">
              {selectedTags.length > 0 || searchQuery ? "Résultats" : "Créateurs"}
            </h2>
            {activeLives.length > 0 && (
              <div className="flex items-center gap-1.5 text-xs text-crimson">
                <Radio className="w-3 h-3 animate-pulse" />
                <span>{activeLives.length} en direct</span>
              </div>
            )}
          </div>
          
          {isLoading ? (
            <div className="grid grid-cols-2 gap-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="aspect-[3/4] rounded-xl bg-card/50 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {filteredResults.map((creator) => {
                const tier = getCreatorTier(creator.total_coins_received);
                const tierData = CREATOR_TIERS[tier];
                
                return (
                  <button
                    key={creator.id}
                    onClick={() => navigate("/")}
                    className="relative aspect-[3/4] rounded-xl overflow-hidden group"
                  >
                    {/* Background Image */}
                    <div className="absolute inset-0 bg-card/30">
                      {creator.avatar_url ? (
                        <img
                          src={creator.avatar_url}
                          alt={creator.username}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-crimson/20 to-background flex items-center justify-center">
                          <span className="text-4xl font-serif text-foreground/30">
                            {creator.username.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                    </div>
                    
                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
                    
                    {/* Live Badge - Top Right */}
                    {creator.isLive && (
                      <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 bg-crimson/90 backdrop-blur-sm rounded-full">
                        <Radio className="w-3 h-3 text-white animate-pulse" />
                        <span className="text-[10px] font-semibold text-white uppercase tracking-wide">
                          Live
                        </span>
                      </div>
                    )}
                    
                    {/* Content */}
                    <div className="absolute bottom-0 left-0 right-0 p-3">
                      <div className="flex items-center gap-2 mb-1.5">
                        {/* Avatar with status indicator */}
                        <div className="relative">
                          <div className={cn(
                            "w-8 h-8 rounded-full border-2 overflow-hidden",
                            creator.isLive ? "border-crimson" : "border-border/50"
                          )}>
                            {creator.avatar_url ? (
                              <img
                                src={creator.avatar_url}
                                alt={creator.username}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full bg-card flex items-center justify-center">
                                <span className="text-xs font-medium">
                                  {creator.username.charAt(0).toUpperCase()}
                                </span>
                              </div>
                            )}
                          </div>
                          
                          {/* Status indicator */}
                          <div className={cn(
                            "absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 border-background flex items-center justify-center",
                            creator.isLive ? "bg-emerald-500" : "bg-muted-foreground"
                          )}>
                            <Radio className={cn("w-2 h-2", creator.isLive ? "text-white" : "text-white/70")} />
                          </div>
                        </div>
                      </div>
                      
                      {/* Name */}
                      <p className="font-serif text-sm font-medium text-foreground truncate">
                        {creator.username}
                      </p>
                      
                      {/* Live title or bio */}
                      <p className="text-xs text-muted-foreground truncate">
                        {creator.isLive && creator.liveData 
                          ? creator.liveData.title 
                          : creator.creator_bio || "Créateur"}
                      </p>
                      
                      {/* Creator Level Badge */}
                      <div className="mt-1.5">
                        <CreatorLevelBadge 
                          tier={tier} 
                          level={tierData} 
                          size="sm" 
                          showLabel={false}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {!isLoading && filteredResults.length === 0 && (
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
