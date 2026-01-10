import React from 'react';
import { CompactLayout } from "@/components/CompactLayout";
import { LandingHero } from "@/components/home/LandingHero";
import { VIPServices } from "@/components/home/VIPServices";
import { VIPBookingSystem } from "@/components/VIPBookingSystem";
import { GlobalSearchBar } from "@/components/search/GlobalSearchBar";
import { DashboardGrid } from "@/components/dashboard/DashboardGrid";
import { SEOHead } from "@/components/optimization/SEOHead";
import SmartRecommendations from "@/components/SmartRecommendations";
import { ProfileVerificationStatus } from "@/components/ProfileVerificationStatus";
import ARPropertyPreview from "@/components/ARPropertyPreview";
import AITravelAssistant from "@/components/AITravelAssistant";
import { ReviewsTestimonials } from "@/components/home/ReviewsTestimonials";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, ArrowRight, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Index = () => {
  const navigate = useNavigate();

  return (
    <>
      <SEOHead 
        title="Wezon - Discover West Africa's Best Travel Experiences"
        description="Book unique accommodations, restaurants, and cultural experiences across Togo and West Africa. Authentic local hosts, secure payments, verified properties."
        keywords="Togo travel, West Africa accommodation, local restaurants, cultural experiences, vacation rentals, authentic travel, African hospitality"
        structuredData={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          "name": "Wezon",
          "description": "Travel & Hospitality Platform for West Africa",
          "url": "https://wezon.co",
          "potentialAction": {
            "@type": "SearchAction",
            "target": "https://wezon.co/search?q={search_term_string}",
            "query-input": "required name=search_term_string"
          }
        }}
      />
      
      <CompactLayout>
        <div className="w-full max-w-7xl mx-auto">
          {/* Search Bar */}
          <div className="p-4 sm:p-6 pb-4">
            <GlobalSearchBar />
          </div>
          
          {/* Landing Hero Section */}
          <div className="px-4 sm:px-6 pb-6 sm:pb-10">
            <LandingHero />
          </div>

          {/* VIP Services Section */}
          <div className="px-4 sm:px-6 pb-6 sm:pb-10">
            <VIPServices />
          </div>

          {/* VIP Booking System */}
          <div className="px-4 sm:px-6 pb-6 sm:pb-10">
            <VIPBookingSystem />
          </div>

          {/* Reviews & Testimonials */}
          <div className="px-4 sm:px-6 pb-6 sm:pb-10">
            <ReviewsTestimonials />
          </div>
          
          {/* Dashboard Grid */}
          <DashboardGrid />
        
          {/* Enhanced Features Banner */}
          <div className="px-4 sm:px-6 mb-4 sm:mb-6">
            <Card className="bg-gradient-to-r from-purple-600 via-blue-600 to-teal-600 text-white overflow-hidden relative">
              <div className="absolute inset-0 bg-black/20"></div>
              <CardContent className="p-6 relative z-10">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className="bg-white/20 text-white border-white/30">
                        <Sparkles className="h-3 w-3 mr-1" />
                        NEW
                      </Badge>
                      <Badge className="bg-white/20 text-white border-white/30">
                        <Star className="h-3 w-3 mr-1" />
                        Premium
                      </Badge>
                    </div>
                    <h2 className="text-xl font-bold mb-2">🚀 WEZON Enhanced Platform</h2>
                    <p className="text-sm opacity-90 mb-4">
                      Experience next-generation features: AI search, blockchain verification, 
                      IoT controls, advanced analytics & sustainability tracking.
                    </p>
                    <Button 
                      onClick={() => navigate('/enhanced-dashboard')}
                      className="bg-white text-purple-600 hover:bg-gray-100 font-semibold"
                    >
                      Explore Advanced Features
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                  <div className="hidden md:block text-6xl opacity-30">
                    🌟
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Additional Features in Accordion */}
          <div className="px-4 sm:px-6 pb-4 sm:pb-6">
            <Accordion type="single" collapsible className="space-y-4">
              <AccordionItem value="recommendations" className="luxury-card">
                <AccordionTrigger className="px-4 hover:no-underline">
                  <CardTitle className="text-left">Recommandations Intelligentes</CardTitle>
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-4">
                  <SmartRecommendations />
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="verification" className="luxury-card">
                <AccordionTrigger className="px-4 hover:no-underline">
                  <CardTitle className="text-left">Statut de Vérification</CardTitle>
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-4">
                  <ProfileVerificationStatus showIDVerification={true} />
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="ar-preview" className="luxury-card">
                <AccordionTrigger className="px-4 hover:no-underline">
                  <CardTitle className="text-left">Aperçu AR des Propriétés</CardTitle>
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-4">
                  <ARPropertyPreview />
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
        
        {/* AI Travel Assistant Chatbot */}
        <AITravelAssistant />
      </CompactLayout>
    </>
  );
};

export default Index;
