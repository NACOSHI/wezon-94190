import React, { useEffect, useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { ThemeProvider } from "next-themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ServiceWorkerProvider } from "@/components/optimization/ServiceWorker";
import { AccessibilityWrapper } from "@/components/AccessibilityWrapper";
import { useCrashTelemetry } from "@/hooks/useCrashTelemetry";
import { SOSButton } from "@/components/SOSButton";
import { ScrollToTopButton } from "@/components/ScrollToTopButton";
import { supabase } from "@/integrations/supabase/client";
import { LanguageProvider } from "./components/MultiLanguageSupport";
import { SearchProvider } from "./contexts/SearchContext";
import { CountryProvider } from "./contexts/CountryContext";
import Index from "./pages/Index";
import Tools from "./pages/Tools";
import Properties from "./pages/Properties";
import Restaurants from "./pages/Restaurants";
import Experiences from "./pages/Experiences";
import Auth from "./pages/Auth";
import AuthGuard from "./components/AuthGuard";
import NotFound from "./pages/NotFound";
import BookingDashboard from "./pages/BookingDashboard";
import CleaningServicesPage from "./pages/CleaningServicesPage";
import RatingsPage from "./pages/RatingsPage";
import HostImageUpload from "./components/HostImageUpload";
import AvailabilityCheckSystem from "./components/AvailabilityCheckSystem";
import WestAfricanPaymentTracking from "./components/WestAfricanPaymentTracking";
import LovableAIAssistant from "./components/LovableAIAssistant";
import EnhancedAppDashboard from "./components/EnhancedAppDashboard";
import SmartSearchRecommendation from "./components/SmartSearchRecommendation";
import AdvancedBookingSystem from "./components/AdvancedBookingSystem";
import InvestorDashboard from "./components/InvestorDashboard";
import CompetitiveAdvantageFeatures from "./components/CompetitiveAdvantageFeatures";
import CarRentalServices from "./components/CarRentalServices";
import WezonServicesOverview from "./components/WezonServicesOverview";
import HostDashboard from "./pages/HostDashboard";
import AirportTransfers from "./pages/AirportTransfers";
import VIPDashboard from "./pages/VIPDashboard";
import CarRentals from "./pages/CarRentals";
import GroupTravel from "./pages/GroupTravel";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";
import Notifications from "./pages/Notifications";
import Security from "./pages/Security";
import Help from "./pages/Help";
import AdminAgents from "./pages/AdminAgents";
import LoyaltyPage from "./pages/LoyaltyPage";
import Donations from "./pages/Donations";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
      refetchOnWindowFocus: false,
      retry: (failureCount, error: any) => {
        if (error?.status === 404) return false;
        return failureCount < 3;
      }
    }
  }
});

const SOSWrapper = () => {
  const [currentUser, setCurrentUser] = useState<any>(null);
  
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setCurrentUser(session?.user || null);
    });
    
    return () => subscription.unsubscribe();
  }, []);

  if (!currentUser) return null;
  
  return <SOSButton userId={currentUser.id} />;
};

const TelemetryWrapper = ({ children }: { children: React.ReactNode }) => {
  useCrashTelemetry();
  return <>{children}</>;
};

const App = () => (
  <ServiceWorkerProvider>
    <QueryClientProvider client={queryClient}>
      <AccessibilityWrapper>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <LanguageProvider>
            <CountryProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter>
                <TelemetryWrapper>
                  <SearchProvider>
              <Routes>
              <Route path="/auth" element={<Auth />} />
              <Route path="/" element={
                <AuthGuard>
                  <Index />
                </AuthGuard>
              } />
              <Route path="/properties" element={
                <AuthGuard>
                  <Properties />
                </AuthGuard>
              } />
              <Route path="/restaurants" element={
                <AuthGuard>
                  <Restaurants />
                </AuthGuard>
              } />
              <Route path="/experiences" element={
                <AuthGuard>
                  <Experiences />
                </AuthGuard>
              } />
              <Route path="/bookings" element={
                <AuthGuard>
                  <BookingDashboard />
                </AuthGuard>
              } />
              <Route path="/cleaning-services" element={
                <AuthGuard>
                  <CleaningServicesPage />
                </AuthGuard>
              } />
              <Route path="/ratings" element={
                <AuthGuard>
                  <RatingsPage />
                </AuthGuard>
              } />
              <Route path="/host/images" element={
                <AuthGuard>
                  <div className="container mx-auto p-6">
                    <HostImageUpload listingId="listing_001" listingType="accommodation" />
                  </div>
                </AuthGuard>
              } />
              <Route path="/admin/availability-check" element={
                <AuthGuard>
                  <div className="container mx-auto p-6">
                    <AvailabilityCheckSystem isAdminView={true} />
                  </div>
                </AuthGuard>
              } />
              <Route path="/admin/payment-tracking" element={
                <AuthGuard>
                  <div className="container mx-auto p-6">
                    <WestAfricanPaymentTracking isAdminView={true} />
                  </div>
                </AuthGuard>
              } />
              <Route path="/enhanced-dashboard" element={
                <AuthGuard>
                  <EnhancedAppDashboard />
                </AuthGuard>
              } />
              <Route path="/smart-search" element={
                <AuthGuard>
                  <div className="container mx-auto p-6">
                    <SmartSearchRecommendation />
                  </div>
                </AuthGuard>
              } />
              <Route path="/advanced-booking" element={
                <AuthGuard>
                  <div className="container mx-auto p-6">
                    <AdvancedBookingSystem />
                  </div>
                </AuthGuard>
              } />
              <Route path="/investor-dashboard" element={
                <AuthGuard>
                  <div className="container mx-auto p-6">
                    <InvestorDashboard />
                  </div>
                </AuthGuard>
              } />
              <Route path="/competitive-features" element={
                <AuthGuard>
                  <div className="container mx-auto p-6">
                    <CompetitiveAdvantageFeatures />
                  </div>
                </AuthGuard>
              } />
              <Route path="/car-rental" element={
                <AuthGuard>
                  <div className="container mx-auto p-6">
                    <CarRentalServices />
                  </div>
                </AuthGuard>
              } />
              <Route path="/car-rentals" element={
                <AuthGuard>
                  <CarRentals />
                </AuthGuard>
              } />
              <Route path="/services-overview" element={
                <AuthGuard>
                  <div className="container mx-auto p-6">
                    <WezonServicesOverview />
                  </div>
                </AuthGuard>
              } />
              <Route path="/host-dashboard" element={
                <AuthGuard>
                  <HostDashboard />
                </AuthGuard>
              } />
              <Route path="/airport-transfers" element={
                <AuthGuard>
                  <AirportTransfers />
                </AuthGuard>
              } />
              <Route path="/vip-dashboard" element={
                <AuthGuard>
                  <VIPDashboard />
                </AuthGuard>
              } />
              <Route path="/tools" element={
                <AuthGuard>
                  <Tools />
                </AuthGuard>
              } />
              <Route path="/group-travel" element={
                <AuthGuard>
                  <GroupTravel />
                </AuthGuard>
              } />
              <Route path="/settings" element={
                <AuthGuard>
                  <Settings />
                </AuthGuard>
              } />
              <Route path="/profile" element={
                <AuthGuard>
                  <Profile />
                </AuthGuard>
              } />
              <Route path="/notifications" element={
                <AuthGuard>
                  <Notifications />
                </AuthGuard>
              } />
              <Route path="/security" element={
                <AuthGuard>
                  <Security />
                </AuthGuard>
              } />
              <Route path="/help" element={
                <AuthGuard>
                  <Help />
                </AuthGuard>
              } />
              <Route path="/admin/agents" element={
                <AuthGuard>
                  <AdminAgents />
                </AuthGuard>
              } />
              <Route path="/loyalty" element={
                <AuthGuard>
                  <LoyaltyPage />
                </AuthGuard>
              } />
              <Route path="/donations" element={
                <AuthGuard>
                  <Donations />
                </AuthGuard>
              } />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
              <SOSWrapper />
              <ScrollToTopButton />
              <LovableAIAssistant />
              </SearchProvider>
                </TelemetryWrapper>
            </BrowserRouter>
          </CountryProvider>
        </LanguageProvider>
      </ThemeProvider>
    </AccessibilityWrapper>
  </QueryClientProvider>
</ServiceWorkerProvider>
);

export default App;
