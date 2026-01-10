import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star, Quote, ChevronLeft, ChevronRight, Verified, MapPin, ThumbsUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Review {
  id: string;
  name: string;
  avatar?: string;
  location: string;
  country: string;
  rating: number;
  date: string;
  comment: string;
  serviceType: 'property' | 'car' | 'restaurant' | 'experience';
  verified: boolean;
  helpful: number;
}

const reviews: Review[] = [
  {
    id: '1',
    name: 'Aminata Koné',
    avatar: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=100&h=100&fit=crop',
    location: 'Abidjan',
    country: 'Côte d\'Ivoire',
    rating: 5,
    date: '2025-01-05',
    comment: 'Service exceptionnel ! L\'appartement était exactement comme sur les photos. Le propriétaire était très accueillant et m\'a même recommandé les meilleurs maquis du quartier. Je recommande vivement WEZON !',
    serviceType: 'property',
    verified: true,
    helpful: 47
  },
  {
    id: '2',
    name: 'Kwame Asante',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
    location: 'Accra',
    country: 'Ghana',
    rating: 5,
    date: '2025-01-03',
    comment: 'The car rental process was seamless. I paid with mobile money at the agent location, and the vehicle was in perfect condition. Much better than international competitors!',
    serviceType: 'car',
    verified: true,
    helpful: 32
  },
  {
    id: '3',
    name: 'Folake Adeyemi',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    location: 'Lagos',
    country: 'Nigeria',
    rating: 5,
    date: '2024-12-28',
    comment: 'Finally a platform that understands African travelers! The local language support and payment options made everything so easy. Booked a villa in Lomé for my family reunion.',
    serviceType: 'property',
    verified: true,
    helpful: 65
  },
  {
    id: '4',
    name: 'Edem Amevor',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop',
    location: 'Lomé',
    country: 'Togo',
    rating: 5,
    date: '2024-12-20',
    comment: 'Mí wɔ azɔ nyui aɖe le WEZON ƒe dɔwɔƒea! Le Eʋegbe me míate ŋu ablɔ̃ɖe xɔ nɛ. Service excellent avec paiement Flooz!',
    serviceType: 'experience',
    verified: true,
    helpful: 28
  },
  {
    id: '5',
    name: 'Ibrahim Moussa',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop',
    location: 'Kara',
    country: 'Togo',
    rating: 4,
    date: '2024-12-15',
    comment: 'Le transfert aéroport était ponctuel et le chauffeur très professionnel. Le prix était clairement affiché, pas de mauvaises surprises. Merci WEZON !',
    serviceType: 'car',
    verified: true,
    helpful: 19
  },
  {
    id: '6',
    name: 'Akua Mensah',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop',
    location: 'Kumasi',
    country: 'Ghana',
    rating: 5,
    date: '2024-12-10',
    comment: 'Best hospitality platform for West Africa! The cleaning service after checkout was automatic and professional. My guests were impressed.',
    serviceType: 'property',
    verified: true,
    helpful: 41
  }
];

const serviceTypeLabels: Record<string, { label: string; color: string }> = {
  property: { label: '🏠 Hébergement', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' },
  car: { label: '🚗 Location', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' },
  restaurant: { label: '🍽️ Restaurant', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300' },
  experience: { label: '✨ Expérience', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300' }
};

const StarRating = ({ rating }: { rating: number }) => (
  <div className="flex gap-0.5">
    {[1, 2, 3, 4, 5].map((star) => (
      <Star
        key={star}
        className={`h-4 w-4 ${
          star <= rating 
            ? 'text-yellow-400 fill-yellow-400' 
            : 'text-muted-foreground/30'
        }`}
      />
    ))}
  </div>
);

export const ReviewsTestimonials = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const reviewsPerPage = 3;

  const nextSlide = () => {
    setCurrentIndex((prev) => 
      prev + reviewsPerPage >= reviews.length ? 0 : prev + reviewsPerPage
    );
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => 
      prev - reviewsPerPage < 0 ? Math.max(0, reviews.length - reviewsPerPage) : prev - reviewsPerPage
    );
  };

  const visibleReviews = reviews.slice(currentIndex, currentIndex + reviewsPerPage);

  // Calculate average rating
  const avgRating = (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1);
  const totalReviews = reviews.length;

  return (
    <section className="py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <h2 className="text-2xl font-bold">Avis de nos voyageurs</h2>
            <Badge variant="secondary" className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300">
              <Verified className="h-3 w-3 mr-1" />
              Vérifiés
            </Badge>
          </div>
          <p className="text-muted-foreground">
            Découvrez ce que nos clients disent de leurs expériences avec WEZON
          </p>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-6">
          <div className="text-center">
            <div className="flex items-center gap-1">
              <span className="text-3xl font-bold text-foreground">{avgRating}</span>
              <Star className="h-6 w-6 text-yellow-400 fill-yellow-400" />
            </div>
            <p className="text-sm text-muted-foreground">Note moyenne</p>
          </div>
          <div className="h-10 w-px bg-border" />
          <div className="text-center">
            <span className="text-3xl font-bold text-foreground">{totalReviews * 127}+</span>
            <p className="text-sm text-muted-foreground">Avis vérifiés</p>
          </div>
          <div className="h-10 w-px bg-border hidden sm:block" />
          <div className="text-center hidden sm:block">
            <span className="text-3xl font-bold text-foreground">98%</span>
            <p className="text-sm text-muted-foreground">Satisfaits</p>
          </div>
        </div>
      </div>

      {/* Reviews Carousel */}
      <div className="relative">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <AnimatePresence mode="wait">
            {visibleReviews.map((review, index) => (
              <motion.div
                key={review.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="h-full hover:shadow-lg transition-shadow border-border/50">
                  <CardContent className="p-5">
                    {/* Quote Icon */}
                    <Quote className="h-8 w-8 text-primary/20 mb-3" />
                    
                    {/* Review Text */}
                    <p className="text-sm text-foreground/90 mb-4 line-clamp-4">
                      "{review.comment}"
                    </p>

                    {/* Rating & Service Type */}
                    <div className="flex items-center gap-2 mb-4">
                      <StarRating rating={review.rating} />
                      <Badge className={serviceTypeLabels[review.serviceType].color}>
                        {serviceTypeLabels[review.serviceType].label}
                      </Badge>
                    </div>

                    {/* Reviewer Info */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 border-2 border-primary/20">
                          <AvatarImage src={review.avatar} alt={review.name} />
                          <AvatarFallback>{review.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-1">
                            <span className="font-medium text-sm">{review.name}</span>
                            {review.verified && (
                              <Verified className="h-3.5 w-3.5 text-blue-500" />
                            )}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            {review.location}, {review.country}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <ThumbsUp className="h-3 w-3" />
                        {review.helpful}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-center gap-2 mt-6">
          <Button
            variant="outline"
            size="icon"
            onClick={prevSlide}
            className="h-9 w-9"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          
          {/* Dots */}
          <div className="flex items-center gap-1">
            {Array.from({ length: Math.ceil(reviews.length / reviewsPerPage) }).map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i * reviewsPerPage)}
                className={`h-2 rounded-full transition-all ${
                  Math.floor(currentIndex / reviewsPerPage) === i 
                    ? 'w-6 bg-primary' 
                    : 'w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50'
                }`}
              />
            ))}
          </div>
          
          <Button
            variant="outline"
            size="icon"
            onClick={nextSlide}
            className="h-9 w-9"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Trust Badges */}
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Badge variant="outline" className="py-2 px-4">
          🔒 Paiements sécurisés
        </Badge>
        <Badge variant="outline" className="py-2 px-4">
          ✅ Hôtes vérifiés
        </Badge>
        <Badge variant="outline" className="py-2 px-4">
          💬 Support 24/7
        </Badge>
        <Badge variant="outline" className="py-2 px-4">
          🌍 13 langues
        </Badge>
        <Badge variant="outline" className="py-2 px-4">
          📱 Paiement mobile
        </Badge>
      </div>
    </section>
  );
};

export default ReviewsTestimonials;
