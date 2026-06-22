import React, { Suspense, useEffect, useState, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { ThemeProvider } from "next-themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ServiceWorkerProvider } from "@/components/optimization/ServiceWorker";
import { AccessibilityWrapper } from "@/components/AccessibilityWrapper";
import { AntiTrackingShield } from "@/components/security/AntiTrackingShield";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { useCrashTelemetry } from "@/hooks/useCrashTelemetry";
import { SOSButton } from "@/components/SOSButton";
import { ScrollToTopButton } from "@/components/ScrollToTopButton";
import { supabase } from "@/integrations/supabase/client";
import { LanguageProvider } from "./components/MultiLanguageSupport";
import { AutoTranslate } from "./components/AutoTranslate";
import { FloatingLanguageSwitcher } from "./components/FloatingLanguageSwitcher";
import { SearchProvider } from "./contexts/SearchContext";
import { CountryProvider } from "./contexts/CountryContext";
import AuthGuard from "./components/AuthGuard";
import LovableAIAssistant from "./components/LovableAIAssistant";
import { AdminAccessGate } from "./components/security/AdminAccessGate";

// Eagerly loaded (critical path)
import Auth from "./pages/Auth";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

// Lazy loaded pages (code splitting)
const Properties = lazy(() => import("./pages/Properties"));
const Restaurants = lazy(() => import("./pages/Restaurants"));
const Experiences = lazy(() => import("./pages/Experiences"));
const BookingDashboard = lazy(() => import("./pages/BookingDashboard"));
const CleaningServicesPage = lazy(() => import("./pages/CleaningServicesPage"));
const RatingsPage = lazy(() => import("./pages/RatingsPage"));
const CarRentals = lazy(() => import("./pages/CarRentals"));
const HostDashboard = lazy(() => import("./pages/HostDashboard"));
const AirportTransfers = lazy(() => import("./pages/AirportTransfers"));
const VIPDashboard = lazy(() => import("./pages/VIPDashboard"));
const GroupTravel = lazy(() => import("./pages/GroupTravel"));
const Settings = lazy(() => import("./pages/Settings"));
const Profile = lazy(() => import("./pages/Profile"));
const Notifications = lazy(() => import("./pages/Notifications"));
const Security = lazy(() => import("./pages/Security"));
const Help = lazy(() => import("./pages/Help"));
const AdminAgents = lazy(() => import("./pages/AdminAgents"));
const AdminVerifications = lazy(() => import("./pages/AdminVerifications"));
const LoyaltyPage = lazy(() => import("./pages/LoyaltyPage"));
const Donations = lazy(() => import("./pages/Donations"));
const Tools = lazy(() => import("./pages/Tools"));
const AgentVerification = lazy(() => import("./pages/AgentVerification"));
const ClaimGift = lazy(() => import("./pages/ClaimGift"));
const Safety = lazy(() => import("./pages/Safety"));
const AdminFraud = lazy(() => import("./pages/AdminFraud"));
const AdminIntegrations = lazy(() => import("./pages/AdminIntegrations"));
const TripShareView = lazy(() => import("./pages/TripShareView"));
const IDCaptureFlow = lazy(() => import("./components/identity/IDCaptureFlow"));
const DiasporaMembership = lazy(() => import("./pages/DiasporaMembership"));
const ThankYouCapture = lazy(() => import("./pages/ThankYouCapture"));
const AcceptTerms = lazy(() => import("./pages/AcceptTerms"));

// === LITE VERSION (removable) ===
// To exclude the lite version at publish time:
// 1. Delete src/lite/
// 2. Remove this import and the {liteRoutes} usage below.
import { liteRoutes } from "./lite/routes";
// === END LITE VERSION ===

// Lazy loaded components used as pages
const HostImageUpload = lazy(() => import("./components/HostImageUpload"));
const AvailabilityCheckSystem = lazy(() => import("./components/AvailabilityCheckSystem"));
const WestAfricanPaymentTracking = lazy(() => import("./components/WestAfricanPaymentTracking"));
const EnhancedAppDashboard = lazy(() => import("./components/EnhancedAppDashboard"));
const SmartSearchRecommendation = lazy(() => import("./components/SmartSearchRecommendation"));
const AdvancedBookingSystem = lazy(() => import("./components/AdvancedBookingSystem"));
const InvestorDashboard = lazy(() => import("./components/InvestorDashboard"));
const CompetitiveAdvantageFeatures = lazy(() => import("./components/CompetitiveAdvantageFeatures"));
const CarRentalServices = lazy(() => import("./components/CarRentalServices"));
const WezonServicesOverview = lazy(() => import("./components/WezonServicesOverview"));
const GuestMap = lazy(() => import("./pages/GuestMap"));

// Loading fallback with skeleton
const PageLoader = React.lazy(() => import("@/components/optimization/EnhancedPageLoader").then(m => ({ default: m.EnhancedPageLoader })));

const PageLoaderFallback = () => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <div className="flex flex-col items-center gap-4">
      <div className="h-10 w-10 rounded-full border-4 border-primary border-t-transparent animate-spin" />
      <p className="text-sm text-muted-foreground">Chargement...</p>
    </div>
  </div>
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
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

// Helper for protected lazy routes
const ProtectedLazy = ({ children }: { children: React.ReactNode }) => (
  <AuthGuard>
    <Suspense fallback={<PageLoaderFallback />}>
      {children}
    </Suspense>
  </AuthGuard>
);

const App = () => (
  <ServiceWorkerProvider>
    <AntiTrackingShield />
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
                <ErrorBoundary
                  onError={(error, errorInfo) => {
                    // Log to your error tracking service
                    console.error('App Error:', error);
                    console.error('Error Info:', errorInfo);
                  }}
                >
                  <TelemetryWrapper>
                    <SearchProvider>
                      <Routes>
                      <Route path="/auth" element={<Auth />} />
                      <Route path="/accept-terms" element={
                        <Suspense fallback={<PageLoaderFallback />}><AcceptTerms /></Suspense>
                      } />
                      <Route path="/" element={
                        <AuthGuard><Index /></AuthGuard>
                      } />
                      
                      {/* Core Services */}
                      <Route path="/properties" element={<ProtectedLazy><Properties /></ProtectedLazy>} />
                      <Route path="/restaurants" element={<ProtectedLazy><Restaurants /></ProtectedLazy>} />
                      <Route path="/car-rentals" element={<ProtectedLazy><CarRentals /></ProtectedLazy>} />
                      <Route path="/experiences" element={<ProtectedLazy><Experiences /></ProtectedLazy>} />
                      <Route path="/group-travel" element={<ProtectedLazy><GroupTravel /></ProtectedLazy>} />
                      <Route path="/airport-transfers" element={<ProtectedLazy><AirportTransfers /></ProtectedLazy>} />
                      
                      {/* Bookings & Payments */}
                      <Route path="/bookings" element={<ProtectedLazy><BookingDashboard /></ProtectedLazy>} />
                      <Route path="/cleaning-services" element={<ProtectedLazy><CleaningServicesPage /></ProtectedLazy>} />
                      <Route path="/ratings" element={<ProtectedLazy><RatingsPage /></ProtectedLazy>} />
                      <Route path="/donations" element={<ProtectedLazy><Donations /></ProtectedLazy>} />
                      
                      {/* User Account */}
                      <Route path="/profile" element={<ProtectedLazy><Profile /></ProtectedLazy>} />
                      <Route path="/notifications" element={<ProtectedLazy><Notifications /></ProtectedLazy>} />
                      <Route path="/security" element={<ProtectedLazy><Security /></ProtectedLazy>} />
                      <Route path="/settings" element={<ProtectedLazy><Settings /></ProtectedLazy>} />
                      <Route path="/loyalty" element={<ProtectedLazy><LoyaltyPage /></ProtectedLazy>} />
                      <Route path="/help" element={<ProtectedLazy><Help /></ProtectedLazy>} />
                      <Route path="/tools" element={<ProtectedLazy><Tools /></ProtectedLazy>} />
                      
                      {/* Host */}
                      <Route path="/host-dashboard" element={<ProtectedLazy><HostDashboard /></ProtectedLazy>} />
                      <Route path="/host/images" element={
                        <ProtectedLazy>
                          <div className="container mx-auto p-6">
                            <HostImageUpload listingId="listing_001" listingType="accommodation" />
                          </div>
                        </ProtectedLazy>
                      } />
                      
                      {/* Admin — Protected by Master Password */}
                      <Route path="/admin/agents" element={
                        <ProtectedLazy>
                          <AdminAccessGate><AdminAgents /></AdminAccessGate>
                        </ProtectedLazy>
                      } />
                      <Route path="/admin/verifications" element={
                        <ProtectedLazy>
                          <AdminAccessGate><AdminVerifications /></AdminAccessGate>
                        </ProtectedLazy>
                      } />
                      <Route path="/admin/availability-check" element={
                        <ProtectedLazy>
                          <AdminAccessGate>
                            <div className="container mx-auto p-6">
                              <AvailabilityCheckSystem isAdminView={true} />
                            </div>
                          </AdminAccessGate>
                        </ProtectedLazy>
                      } />
                      <Route path="/admin/payment-tracking" element={
                        <ProtectedLazy>
                          <AdminAccessGate>
                            <div className="container mx-auto p-6">
                              <WestAfricanPaymentTracking isAdminView={true} />
                            </div>
                          </AdminAccessGate>
                        </ProtectedLazy>
                      } />
                      
                      {/* Advanced Features */}
                      <Route path="/enhanced-dashboard" element={<ProtectedLazy><EnhancedAppDashboard /></ProtectedLazy>} />
                      <Route path="/vip-dashboard" element={<ProtectedLazy><VIPDashboard /></ProtectedLazy>} />
                      <Route path="/smart-search" element={
                        <ProtectedLazy><div className="container mx-auto p-6"><SmartSearchRecommendation /></div></ProtectedLazy>
                      } />
                      <Route path="/advanced-booking" element={
                        <ProtectedLazy><div className="container mx-auto p-6"><AdvancedBookingSystem /></div></ProtectedLazy>
                      } />
                      <Route path="/investor-dashboard" element={
                        <ProtectedLazy><div className="container mx-auto p-6"><InvestorDashboard /></div></ProtectedLazy>
                      } />
                      <Route path="/competitive-features" element={
                        <ProtectedLazy><div className="container mx-auto p-6"><CompetitiveAdvantageFeatures /></div></ProtectedLazy>
                      } />
                      <Route path="/car-rental" element={
                        <ProtectedLazy><div className="container mx-auto p-6"><CarRentalServices /></div></ProtectedLazy>
                      } />
                      <Route path="/services-overview" element={
                        <ProtectedLazy><div className="container mx-auto p-6"><WezonServicesOverview /></div></ProtectedLazy>
                      } />
                      <Route path="/guest-map" element={<ProtectedLazy><GuestMap /></ProtectedLazy>} />
                      <Route path="/agent" element={<ProtectedLazy><AgentVerification /></ProtectedLazy>} />
                      <Route path="/claim" element={
                        <Suspense fallback={<PageLoaderFallback />}><ClaimGift /></Suspense>
                      } />
                      <Route path="/safety" element={<ProtectedLazy><Safety /></ProtectedLazy>} />
                      <Route path="/identity" element={
                        <ProtectedLazy><div className="container mx-auto p-6 max-w-2xl"><IDCaptureFlow /></div></ProtectedLazy>
                      } />
                      <Route path="/trip/:token" element={
                        <Suspense fallback={<PageLoaderFallback />}><TripShareView /></Suspense>
                      } />
                      <Route path="/admin/fraud" element={
                        <ProtectedLazy><AdminAccessGate><AdminFraud /></AdminAccessGate></ProtectedLazy>
                      } />
                      <Route path="/admin/integrations" element={
                        <ProtectedLazy><AdminAccessGate><AdminIntegrations /></AdminAccessGate></ProtectedLazy>
                      } />
                      <Route path="/diaspora/membership" element={<ProtectedLazy><DiasporaMembership /></ProtectedLazy>} />
                      <Route path="/thank-you/:token" element={
                        <Suspense fallback={<PageLoaderFallback />}><ThankYouCapture /></Suspense>
                      } />
                      
                      {/* === LITE VERSION (removable) === */}
                      {liteRoutes}
                      {/* === END LITE VERSION === */}

                      <Route path="*" element={<NotFound />} />
                    </Routes>
                    <SOSWrapper />
                    <ScrollToTopButton />
                    <LovableAIAssistant />
                    <FloatingLanguageSwitcher />
                    <AutoTranslate />
                  </SearchProvider>
                </TelemetryWrapper>
                </ErrorBoundary>
              </BrowserRouter>
            </CountryProvider>
          </LanguageProvider>
        </ThemeProvider>
      </AccessibilityWrapper>
    </QueryClientProvider>
  </ServiceWorkerProvider>
);

export default App;
