import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { LevelUpNotification } from "@/components/LevelUpNotification";
import { EmailVerificationRequired } from "@/components/EmailVerificationRequired";
import Index from "./pages/Index";
import Profile from "./pages/Profile";
import PublicProfile from "./pages/PublicProfile";
import CreatorProfile from "./pages/CreatorProfile";
import Search from "./pages/Search";
import Auth from "./pages/Auth";
import Shop from "./pages/Shop";
import CreatorDashboard from "./pages/CreatorDashboard";
import BecomeCreator from "./pages/BecomeCreator";
import NotFound from "./pages/NotFound";
import ResetPassword from "./pages/ResetPassword";
import PersonalSpace from "./pages/PersonalSpace";
import { TermsOfUse, TermsOfSale, PrivacyPolicy, CookiesPolicy, CommunityGuidelines, LegalNotice, AdultOnly, Contact } from "./pages/legal";
import { AccountSettings, PreferencesSettings, SecuritySettings, HelpSettings, CreatorSettings } from "./pages/settings";

const queryClient = new QueryClient();

const AppContent = () => {
  const { user, totalXp, isEmailConfirmed, signOut, loading } = useAuth();
  
  // Show email verification screen if user is logged in but email not confirmed
  if (!loading && user && !isEmailConfirmed) {
    return (
      <>
        <Toaster />
        <Sonner />
        <EmailVerificationRequired email={user.email || ""} onSignOut={signOut} />
      </>
    );
  }
  
  return (
    <>
      <LevelUpNotification totalXp={totalXp} />
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/profile/:id" element={<PublicProfile />} />
          <Route path="/creator/:id" element={<CreatorProfile />} />
          <Route path="/search" element={<Search />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/creator" element={<CreatorDashboard />} />
          <Route path="/creator/settings" element={<CreatorSettings />} />
          <Route path="/become-creator" element={<BecomeCreator />} />
          {/* Settings pages */}
          <Route path="/settings/account" element={<AccountSettings />} />
          <Route path="/settings/preferences" element={<PreferencesSettings />} />
          <Route path="/settings/security" element={<SecuritySettings />} />
          <Route path="/settings/help" element={<HelpSettings />} />
          {/* Redirect old settings routes to profile */}
          <Route path="/settings" element={<Navigate to="/profile" replace />} />
          <Route path="/security" element={<Navigate to="/profile" replace />} />
          <Route path="/personal-space" element={<PersonalSpace />} />
          <Route path="/legal/terms" element={<TermsOfUse />} />
          <Route path="/legal/terms-of-use" element={<TermsOfUse />} />
          <Route path="/legal/sales" element={<TermsOfSale />} />
          <Route path="/legal/privacy" element={<PrivacyPolicy />} />
          <Route path="/legal/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/legal/cookies" element={<CookiesPolicy />} />
          <Route path="/legal/community" element={<CommunityGuidelines />} />
          <Route path="/legal/community-guidelines" element={<CommunityGuidelines />} />
          <Route path="/legal/notice" element={<LegalNotice />} />
          <Route path="/legal/adult-only" element={<AdultOnly />} />
          <Route path="/legal/contact" element={<Contact />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
