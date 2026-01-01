import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet";
import {
  Video,
  Calendar,
  Settings,
  Eye,
  Mic,
  Camera,
  Users,
  Coins,
  Heart,
  Radio,
  MessageSquare,
  VolumeX,
  Clock,
  Shield,
  History,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import BottomNav from "@/components/BottomNav";
import RulesModal from "@/components/RulesModal";
import { AMBIANCE_TAGS } from "@/lib/constants";
import { CreatorLevelBadge, CreatorProgressCard } from "@/components/creator";
import { useCreatorLevel } from "@/hooks/useCreatorLevel";

interface CreatorProfile {
  username: string;
  avatar_url: string | null;
  koi_coins: number;
  koi_credits: number;
  total_coins_received: number;
}

interface CreatorStats {
  followers: number;
  totalLives: number;
  avgEngagement: number;
}

const CreatorDashboard = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading, signOut } = useAuth();
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  
  // Profile state
  const [profile, setProfile] = useState<CreatorProfile | null>(null);
  const [isLive, setIsLive] = useState(false);
  
  // Live preparation state
  const [liveTitle, setLiveTitle] = useState("");
  const [liveDescription, setLiveDescription] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [chatEnabled, setChatEnabled] = useState(true);
  const [slowChatEnabled, setSlowChatEnabled] = useState(false);
  const [muteByDefault, setMuteByDefault] = useState(true);
  const [rulesAccepted, setRulesAccepted] = useState(false);
  
  // Device status (mock)
  const [micReady, setMicReady] = useState(true);
  const [cameraReady, setCameraReady] = useState(true);
  
  // Stats (mock data for now)
  const [stats] = useState<CreatorStats>({
    followers: 1247,
    totalLives: 42,
    avgEngagement: 78,
  });
  
  // Creator level progression
  const creatorProgression = useCreatorLevel(profile?.total_coins_received || 0);

  // Fetch profile and check creator status
  useEffect(() => {
    if (!user) return;
    
    const fetchProfile = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("username, avatar_url, koi_coins, koi_credits, is_creator, total_coins_received")
        .eq("id", user.id)
        .maybeSingle();
      
      if (data) {
        // Redirect if not a creator
        if (!data.is_creator) {
          navigate("/profile");
          return;
        }
        setProfile(data as CreatorProfile);
      }
    };
    
    fetchProfile();
  }, [user, navigate]);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const handleStartLive = () => {
    if (!rulesAccepted) return;
    // Future: Start live stream
    setIsLive(true);
  };

  const canStartLive = liveTitle.trim() !== "" && rulesAccepted && micReady && cameraReady;

  const handleSignOut = async () => {
    await signOut();
    toast({
      title: "Déconnexion réussie",
      description: "À bientôt !",
    });
    navigate("/");
  };
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Chargement...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <>
      <Helmet>
        <title>Tableau de bord créateur - Velours</title>
        <meta name="description" content="Gérez votre profil, préparez et lancez vos lives sur Velours." />
      </Helmet>

      <div className="min-h-screen bg-background pb-24 lg:pb-8">
        {/* Header */}
        <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-lg border-b border-border/50">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate("/")}
                className="text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-xl sm:text-2xl font-serif text-foreground">Tableau de bord</h1>
                <p className="text-xs sm:text-sm text-muted-foreground">Gérez votre profil et vos lives</p>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
          {/* 1. Identity & Status Header */}
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                {/* Avatar */}
                <div className="relative">
                  <Avatar className="w-20 h-20 sm:w-24 sm:h-24 border-2 border-gold/30">
                    <AvatarImage src={profile?.avatar_url || undefined} />
                    <AvatarFallback className="bg-plum text-foreground text-2xl font-serif">
                      {profile?.username?.charAt(0).toUpperCase() || "C"}
                    </AvatarFallback>
                  </Avatar>
                  {/* Live indicator */}
                  <div className={cn(
                    "absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-2 border-card flex items-center justify-center",
                    isLive ? "bg-crimson animate-pulse" : "bg-muted"
                  )}>
                    <Radio className="w-3 h-3 text-foreground" />
                  </div>
                </div>

                {/* Info */}
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-2xl font-serif text-foreground">{profile?.username || "Créateur"}</h2>
                    <CreatorLevelBadge 
                      tier={creatorProgression.currentTier.tier} 
                      level={creatorProgression.currentTier} 
                      size="md"
                    />
                    <Badge variant="secondary" className="bg-gold/20 text-gold border-gold/30">
                      18+ vérifié
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm">
                    <span className={cn(
                      "flex items-center gap-1.5",
                      isLive ? "text-crimson-glow" : "text-muted-foreground"
                    )}>
                      <span className={cn(
                        "w-2 h-2 rounded-full",
                        isLive ? "bg-crimson animate-pulse" : "bg-muted-foreground"
                      )} />
                      {isLive ? "En live" : "Hors ligne"}
                    </span>
                    
                    <Separator orientation="vertical" className="h-4" />
                    
                    <span className={cn(
                      "flex items-center gap-1.5",
                      micReady ? "text-green-500" : "text-destructive"
                    )}>
                      <Mic className="w-4 h-4" />
                      {micReady ? "Micro prêt" : "Micro non détecté"}
                    </span>
                    
                    <span className={cn(
                      "flex items-center gap-1.5",
                      cameraReady ? "text-green-500" : "text-destructive"
                    )}>
                      <Camera className="w-4 h-4" />
                      {cameraReady ? "Caméra prête" : "Caméra non détectée"}
                    </span>
                  </div>
                </div>

                {/* CTA Button - Desktop */}
                <div className="hidden sm:block">
                  <Button
                    onClick={handleStartLive}
                    disabled={!canStartLive}
                    size="lg"
                    className={cn(
                      "bg-gradient-to-r from-crimson to-crimson-glow hover:from-crimson-glow hover:to-crimson",
                      "text-foreground font-medium px-8 glow-crimson",
                      "disabled:opacity-50 disabled:cursor-not-allowed"
                    )}
                  >
                    <Video className="w-5 h-5 mr-2" />
                    Lancer un live
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 2. Quick Actions */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Button
              variant="outline"
              className="h-auto py-4 flex-col gap-2 border-border/50 hover:border-crimson/50 hover:bg-crimson/5"
            >
              <Calendar className="w-5 h-5 text-gold" />
              <span className="text-xs">Programmer</span>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-4 flex-col gap-2 border-border/50 hover:border-crimson/50 hover:bg-crimson/5"
              onClick={() => navigate("/profile")}
            >
              <Settings className="w-5 h-5 text-gold" />
              <span className="text-xs">Modifier profil</span>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-4 flex-col gap-2 border-border/50 hover:border-crimson/50 hover:bg-crimson/5"
            >
              <Eye className="w-5 h-5 text-gold" />
              <span className="text-xs">Profil public</span>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-4 flex-col gap-2 border-border/50 hover:border-crimson/50 hover:bg-crimson/5"
              onClick={() => navigate("/shop")}
            >
              <Coins className="w-5 h-5 text-gold" />
              <span className="text-xs">Koi Coins</span>
            </Button>
          </div>

          {/* 3. Live Preparation */}
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="font-serif text-lg flex items-center gap-2">
                <Video className="w-5 h-5 text-crimson" />
                Préparation du live
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="live-title">Titre du live *</Label>
                <Input
                  id="live-title"
                  placeholder="Ex: Soirée détente & discussion..."
                  value={liveTitle}
                  onChange={(e) => setLiveTitle(e.target.value)}
                  className="bg-background/50 border-border/50"
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="live-description">Description courte</Label>
                <Textarea
                  id="live-description"
                  placeholder="Décrivez l'ambiance de votre live..."
                  value={liveDescription}
                  onChange={(e) => setLiveDescription(e.target.value)}
                  className="bg-background/50 border-border/50 resize-none"
                  rows={3}
                />
              </div>

              {/* Ambiance Tags */}
              <div className="space-y-2">
                <Label>Ambiance</Label>
                <div className="flex flex-wrap gap-2">
                  {AMBIANCE_TAGS.map((tag) => (
                    <button
                      key={tag}
                      onClick={() => toggleTag(tag)}
                      className={cn(
                        "px-3 py-1.5 rounded-full text-sm transition-all",
                        selectedTags.includes(tag)
                          ? "bg-crimson text-foreground"
                          : "bg-muted text-muted-foreground hover:bg-muted/80"
                      )}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Options */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-background/30">
                  <div className="flex items-center gap-2">
                    <Camera className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">Vidéo</span>
                  </div>
                  <Switch checked={videoEnabled} onCheckedChange={setVideoEnabled} />
                </div>
                
                <div className="flex items-center justify-between p-3 rounded-lg bg-background/30">
                  <div className="flex items-center gap-2">
                    <Mic className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">Audio</span>
                  </div>
                  <Switch checked={audioEnabled} onCheckedChange={setAudioEnabled} />
                </div>
                
                <div className="flex items-center justify-between p-3 rounded-lg bg-background/30">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">Chat activé</span>
                  </div>
                  <Switch checked={chatEnabled} onCheckedChange={setChatEnabled} />
                </div>
                
                <div className="flex items-center justify-between p-3 rounded-lg bg-background/30">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">Slow chat (5s)</span>
                  </div>
                  <Switch checked={slowChatEnabled} onCheckedChange={setSlowChatEnabled} />
                </div>
                
                <div className="flex items-center justify-between p-3 rounded-lg bg-background/30 sm:col-span-2">
                  <div className="flex items-center gap-2">
                    <VolumeX className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">Mute par défaut pour les viewers</span>
                  </div>
                  <Switch checked={muteByDefault} onCheckedChange={setMuteByDefault} />
                </div>
              </div>

              {/* Rules acceptance */}
              <div className="flex items-start gap-3 p-4 rounded-lg bg-crimson/10 border border-crimson/20">
                <button
                  onClick={() => setRulesAccepted(!rulesAccepted)}
                  className={cn(
                    "mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center transition-all",
                    rulesAccepted 
                      ? "bg-crimson border-crimson" 
                      : "border-muted-foreground hover:border-crimson"
                  )}
                >
                  {rulesAccepted && <CheckCircle2 className="w-3 h-3 text-foreground" />}
                </button>
                <div className="flex-1">
                  <p className="text-sm text-foreground">
                    J'accepte les règles de la plateforme et je m'engage à respecter les limites de ma communauté.
                  </p>
                  <button 
                    onClick={() => setIsRulesOpen(true)}
                    className="text-xs text-crimson-glow hover:underline mt-1"
                  >
                    Lire les règles
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 4. Creator Level Progression & Wallet */}
          <CreatorProgressCard 
            progression={creatorProgression} 
            koiCredits={profile?.koi_credits || 0}
          />

          {/* 5. Personal Statistics */}
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="font-serif text-lg">Statistiques</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 rounded-lg bg-background/30">
                  <Users className="w-6 h-6 text-gold mx-auto mb-2" />
                  <p className="text-2xl font-semibold text-foreground">{stats.followers.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">Followers</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-background/30">
                  <Video className="w-6 h-6 text-crimson mx-auto mb-2" />
                  <p className="text-2xl font-semibold text-foreground">{stats.totalLives}</p>
                  <p className="text-xs text-muted-foreground">Lives réalisés</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-background/30">
                  <Heart className="w-6 h-6 text-rose mx-auto mb-2" />
                  <p className="text-2xl font-semibold text-foreground">{stats.avgEngagement}%</p>
                  <p className="text-xs text-muted-foreground">Engagement moyen</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 6. Account Management */}
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="font-serif text-lg">Gestion du compte</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              <button className="w-full flex items-center justify-between p-4 rounded-lg hover:bg-background/30 transition-colors">
                <div className="flex items-center gap-3">
                  <Settings className="w-5 h-5 text-muted-foreground" />
                  <span className="text-sm">Modifier bio et ambiances</span>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
              
              <button className="w-full flex items-center justify-between p-4 rounded-lg hover:bg-background/30 transition-colors">
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-muted-foreground" />
                  <span className="text-sm">Gérer planning des lives</span>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
              
              <button className="w-full flex items-center justify-between p-4 rounded-lg hover:bg-background/30 transition-colors">
                <div className="flex items-center gap-3">
                  <Shield className="w-5 h-5 text-muted-foreground" />
                  <span className="text-sm">Paramètres de modération</span>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
              
              <button className="w-full flex items-center justify-between p-4 rounded-lg hover:bg-background/30 transition-colors">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-muted-foreground" />
                  <span className="text-sm">Règles personnelles & limites</span>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
              
              <button className="w-full flex items-center justify-between p-4 rounded-lg hover:bg-background/30 transition-colors">
                <div className="flex items-center gap-3">
                  <History className="w-5 h-5 text-muted-foreground" />
                  <span className="text-sm">Historique des Koi Coins</span>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
              
              <Separator className="my-2" />
              
              <button 
                onClick={handleSignOut}
                className="w-full flex items-center justify-between p-4 rounded-lg hover:bg-destructive/10 transition-colors text-destructive"
              >
                <div className="flex items-center gap-3">
                  <LogOut className="w-5 h-5" />
                  <span className="text-sm">Se déconnecter</span>
                </div>
              </button>
            </CardContent>
          </Card>
        </main>

        {/* Sticky CTA Button - Mobile */}
        <div className="fixed bottom-20 left-4 right-4 sm:hidden z-30">
          <Button
            onClick={handleStartLive}
            disabled={!canStartLive}
            size="lg"
            className={cn(
              "w-full bg-gradient-to-r from-crimson to-crimson-glow hover:from-crimson-glow hover:to-crimson",
              "text-foreground font-medium glow-crimson",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            <Video className="w-5 h-5 mr-2" />
            Lancer un live
          </Button>
        </div>

        {/* Bottom Navigation */}
        <BottomNav onRulesClick={() => setIsRulesOpen(true)} />

        {/* Rules Modal */}
        <RulesModal 
          isOpen={isRulesOpen} 
          onClose={() => setIsRulesOpen(false)} 
        />
      </div>
    </>
  );
};

export default CreatorDashboard;
