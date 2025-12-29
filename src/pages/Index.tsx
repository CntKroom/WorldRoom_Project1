import { useState, useRef, useEffect } from "react";
import { Helmet } from "react-helmet";
import { mockLives } from "@/data/mockLives";
import LiveCard from "@/components/LiveCard";
import FocusModeToggle from "@/components/FocusModeToggle";
import TagsFilter from "@/components/TagsFilter";
import BottomNav from "@/components/BottomNav";
import RulesModal from "@/components/RulesModal";
import AgeVerificationModal from "@/components/AgeVerificationModal";

const Index = () => {
  const [currentLiveIndex, setCurrentLiveIndex] = useState(0);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [isAgeVerified, setIsAgeVerified] = useState(() => {
    return sessionStorage.getItem("age-verified") === "true";
  });
  const containerRef = useRef<HTMLDivElement>(null);

  const handleAgeConfirm = () => {
    sessionStorage.setItem("age-verified", "true");
    setIsAgeVerified(true);
  };

  const filteredLives = selectedTags.length > 0
    ? mockLives.filter(live => live.tags.some(tag => selectedTags.includes(tag)))
    : mockLives;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const scrollPosition = container.scrollTop;
      const itemHeight = window.innerHeight;
      const newIndex = Math.round(scrollPosition / itemHeight);
      setCurrentLiveIndex(newIndex);
    };

    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  const handleTagToggle = (tagId: string) => {
    setSelectedTags(prev => 
      prev.includes(tagId) 
        ? prev.filter(t => t !== tagId)
        : [...prev, tagId]
    );
  };

  return (
    <>
      <Helmet>
        <title>Velours - Lives intimistes et élégants</title>
        <meta name="description" content="Découvrez des lives intimistes dans une atmosphère élégante et respectueuse. Navigation fluide, ambiance coquine et suggestive." />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="theme-color" content="#0d0d0d" />
      </Helmet>

      <main className="fixed inset-0 bg-background">
        {/* Focus Mode Toggle */}
        <FocusModeToggle 
          isFocusMode={isFocusMode} 
          onToggle={() => setIsFocusMode(!isFocusMode)} 
        />

        {/* Tags Filter */}
        {!isFocusMode && (
          <TagsFilter 
            selectedTags={selectedTags} 
            onTagToggle={handleTagToggle} 
          />
        )}

        {/* Lives Container */}
        <div 
          ref={containerRef}
          className="h-full overflow-y-auto snap-mandatory hide-scrollbar"
        >
          {filteredLives.map((live, index) => (
            <LiveCard
              key={live.id}
              live={live}
              isActive={index === currentLiveIndex}
              isFocusMode={isFocusMode}
              onToggleFocus={() => setIsFocusMode(!isFocusMode)}
            />
          ))}
        </div>

        {/* Bottom Navigation */}
        {!isFocusMode && (
          <BottomNav onRulesClick={() => setIsRulesOpen(true)} />
        )}

        {/* Rules Modal */}
        <RulesModal 
          isOpen={isRulesOpen} 
          onClose={() => setIsRulesOpen(false)} 
        />

        {/* Age Verification Modal */}
        {!isAgeVerified && (
          <AgeVerificationModal onConfirm={handleAgeConfirm} />
        )}
      </main>
    </>
  );
};

export default Index;
