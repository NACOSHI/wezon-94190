import React, { useState, useEffect } from 'react';
import { Star, MessageSquare, ThumbsUp, ThumbsDown, Award, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface Rating {
  id: string;
  serviceType: 'host' | 'restaurant' | 'car-rental' | 'cleaning';
  serviceId: string;
  serviceName: string;
  userId: string;
  userName: string;
  rating: number;
  review: string;
  timestamp: string;
  bookingId: string;
  photos?: string[];
  helpful: number;
  verified: boolean;
}

interface ServiceStats {
  serviceId: string;
  serviceName: string;
  serviceType: 'host' | 'restaurant' | 'car-rental' | 'cleaning';
  averageRating: number;
  totalRatings: number;
  ratingDistribution: { [key: number]: number };
  recentRatings: Rating[];
  badgeLevel: 'bronze' | 'silver' | 'gold' | 'platinum';
}

interface RatingSystemProps {
  view: 'give-rating' | 'view-ratings' | 'manage-ratings';
  serviceData?: {
    serviceId: string;
    serviceName: string;
    serviceType: 'host' | 'restaurant' | 'car-rental' | 'cleaning';
    bookingId: string;
  };
  userId: string;
}

export const RatingSystem: React.FC<RatingSystemProps> = ({
  view,
  serviceData,
  userId
}) => {
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [serviceStats, setServiceStats] = useState<ServiceStats[]>([]);
  const [newRating, setNewRating] = useState<number>(0);
  const [newReview, setNewReview] = useState<string>('');
  const [hoveredStar, setHoveredStar] = useState<number>(0);
  const [selectedServiceType, setSelectedServiceType] = useState<'host' | 'restaurant' | 'car-rental' | 'cleaning'>('host');

  useEffect(() => {
    loadRatings();
    loadServiceStats();
  }, [selectedServiceType]);

  const loadRatings = async () => {
    // Simulate API call - in real app, this would fetch from backend
    const mockRatings: Rating[] = [
      {
        id: '1',
        serviceType: 'host',
        serviceId: 'host_001',
        serviceName: 'Downtown Luxury Apartment',
        userId: 'user_001',
        userName: 'John Doe',
        rating: 5,
        review: 'Amazing place! Clean, modern, and great location. The host was very responsive and helpful.',
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        bookingId: 'booking_001',
        helpful: 12,
        verified: true
      },
      {
        id: '2',
        serviceType: 'restaurant',
        serviceId: 'restaurant_001',
        serviceName: 'Giuseppe\'s Italian Kitchen',
        userId: 'user_002',
        userName: 'Sarah Smith',
        rating: 4,
        review: 'Great food and service. The pasta was excellent, though the wait time was a bit long.',
        timestamp: new Date(Date.now() - 172800000).toISOString(),
        bookingId: 'booking_002',
        helpful: 8,
        verified: true
      },
      {
        id: '3',
        serviceType: 'cleaning',
        serviceId: 'cleaner_001',
        serviceName: 'Professional Cleaning Co.',
        userId: 'user_003',
        userName: 'Mike Johnson',
        rating: 5,
        review: 'Exceptional cleaning service! They were thorough, professional, and left the place spotless. The before/after photos showed the excellent work quality.',
        timestamp: new Date(Date.now() - 259200000).toISOString(),
        bookingId: 'booking_003',
        helpful: 15,
        verified: true
      },
      {
        id: '4',
        serviceType: 'car-rental',
        serviceId: 'car_001',
        serviceName: 'Premium Car Rentals',
        userId: 'user_004',
        userName: 'Emma Wilson',
        rating: 4,
        review: 'Good car rental experience. The car was clean and in good condition. Pick-up and drop-off were smooth.',
        timestamp: new Date(Date.now() - 345600000).toISOString(),
        bookingId: 'booking_004',
        helpful: 6,
        verified: true
      }
    ];

    setRatings(mockRatings.filter(r => r.serviceType === selectedServiceType));
  };

  const loadServiceStats = async () => {
    // Simulate API call for service statistics
    const mockStats: ServiceStats[] = [
      {
        serviceId: 'host_001',
        serviceName: 'Downtown Luxury Apartment',
        serviceType: 'host',
        averageRating: 4.8,
        totalRatings: 127,
        ratingDistribution: { 5: 89, 4: 28, 3: 7, 2: 2, 1: 1 },
        recentRatings: [],
        badgeLevel: 'gold'
      },
      {
        serviceId: 'restaurant_001',
        serviceName: 'Giuseppe\'s Italian Kitchen',
        serviceType: 'restaurant',
        averageRating: 4.3,
        totalRatings: 89,
        ratingDistribution: { 5: 45, 4: 32, 3: 8, 2: 3, 1: 1 },
        recentRatings: [],
        badgeLevel: 'silver'
      },
      {
        serviceId: 'cleaner_001',
        serviceName: 'Professional Cleaning Co.',
        serviceType: 'cleaning',
        averageRating: 4.9,
        totalRatings: 156,
        ratingDistribution: { 5: 134, 4: 18, 3: 3, 2: 1, 1: 0 },
        recentRatings: [],
        badgeLevel: 'platinum'
      },
      {
        serviceId: 'car_001',
        serviceName: 'Premium Car Rentals',
        serviceType: 'car-rental',
        averageRating: 4.5,
        totalRatings: 78,
        ratingDistribution: { 5: 41, 4: 28, 3: 6, 2: 2, 1: 1 },
        recentRatings: [],
        badgeLevel: 'gold'
      }
    ];

    setServiceStats(mockStats.filter(s => s.serviceType === selectedServiceType));
  };

  const submitRating = async () => {
    if (!serviceData || newRating === 0) return;

    const rating: Rating = {
      id: `rating_${Date.now()}`,
      serviceType: serviceData.serviceType,
      serviceId: serviceData.serviceId,
      serviceName: serviceData.serviceName,
      userId,
      userName: 'Current User',
      rating: newRating,
      review: newReview,
      timestamp: new Date().toISOString(),
      bookingId: serviceData.bookingId,
      helpful: 0,
      verified: true
    };

    setRatings(prev => [rating, ...prev]);
    
    // Reset form
    setNewRating(0);
    setNewReview('');

    // Simulate API call
    await mockApiCall('submit-rating', rating);
  };

  const markHelpful = async (ratingId: string) => {
    setRatings(prev =>
      prev.map(r =>
        r.id === ratingId ? { ...r, helpful: r.helpful + 1 } : r
      )
    );
  };

  const getBadgeColor = (level: string) => {
    switch (level) {
      case 'bronze': return 'bg-amber-600';
      case 'silver': return 'bg-gray-500';
      case 'gold': return 'bg-yellow-500';
      case 'platinum': return 'bg-purple-600';
      default: return 'bg-gray-400';
    }
  };

  const getServiceTypeIcon = (type: string) => {
    switch (type) {
      case 'host': return '🏠';
      case 'restaurant': return '🍽️';
      case 'car-rental': return '🚗';
      case 'cleaning': return '🧽';
      default: return '⭐';
    }
  };

  const mockApiCall = async (endpoint: string, data: any) => {
    return new Promise(resolve => setTimeout(resolve, 1000));
  };

  const renderGiveRating = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Star className="h-5 w-5" />
          Rate Your Experience
        </CardTitle>
        <CardDescription>
          {serviceData && (
            <>
              {getServiceTypeIcon(serviceData.serviceType)} {serviceData.serviceName}
            </>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Star Rating */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Your Rating</label>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map(star => (
              <button
                key={star}
                type="button"
                onClick={() => setNewRating(star)}
                onMouseEnter={() => setHoveredStar(star)}
                onMouseLeave={() => setHoveredStar(0)}
                className="focus:outline-none"
              >
                <Star
                  className={`h-8 w-8 transition-colors ${
                    star <= (hoveredStar || newRating)
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-gray-300 hover:text-yellow-300'
                  }`}
                />
              </button>
            ))}
          </div>
          {newRating > 0 && (
            <p className="text-sm text-gray-600">
              {newRating === 1 && 'Poor'}
              {newRating === 2 && 'Fair'}
              {newRating === 3 && 'Good'}
              {newRating === 4 && 'Very Good'}
              {newRating === 5 && 'Excellent'}
            </p>
          )}
        </div>

        {/* Review Text */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Your Review (Optional)</label>
          <Textarea
            placeholder="Share your experience to help other users..."
            value={newReview}
            onChange={(e) => setNewReview(e.target.value)}
            rows={4}
          />
        </div>

        {/* Submit Button */}
        <Button
          onClick={submitRating}
          disabled={newRating === 0}
          className="w-full"
        >
          Submit Rating
        </Button>
      </CardContent>
    </Card>
  );

  const renderViewRatings = () => (
    <div className="space-y-6">
      {/* Service Type Tabs */}
      <Tabs value={selectedServiceType} onValueChange={(value) => setSelectedServiceType(value as any)}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="host">🏠 Hosts</TabsTrigger>
          <TabsTrigger value="restaurant">🍽️ Restaurants</TabsTrigger>
          <TabsTrigger value="car-rental">🚗 Car Rentals</TabsTrigger>
          <TabsTrigger value="cleaning">🧽 Cleaning</TabsTrigger>
        </TabsList>

        <TabsContent value={selectedServiceType} className="space-y-6">
          {/* Service Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {serviceStats.map(service => (
              <Card key={service.serviceId}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{service.serviceName}</CardTitle>
                    <Badge className={`${getBadgeColor(service.badgeLevel)} text-white`}>
                      <Award className="h-3 w-3 mr-1" />
                      {service.badgeLevel.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map(star => (
                        <Star
                          key={star}
                          className={`h-4 w-4 ${
                            star <= Math.round(service.averageRating)
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="font-semibold">{service.averageRating.toFixed(1)}</span>
                    <span className="text-sm text-gray-600">({service.totalRatings} reviews)</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {[5, 4, 3, 2, 1].map(star => (
                      <div key={star} className="flex items-center gap-2 text-sm">
                        <span className="w-8">{star}★</span>
                        <Progress
                          value={(service.ratingDistribution[star] / service.totalRatings) * 100}
                          className="flex-1"
                        />
                        <span className="w-8 text-right">{service.ratingDistribution[star]}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Individual Ratings */}
          <div className="space-y-4">
            <h3 className="text-xl font-semibold">Recent Reviews</h3>
            {ratings.map(rating => (
              <Card key={rating.id}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold">{rating.userName}</span>
                        {rating.verified && (
                          <Badge variant="secondary" className="text-xs">
                            Verified
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex">
                          {[1, 2, 3, 4, 5].map(star => (
                            <Star
                              key={star}
                              className={`h-4 w-4 ${
                                star <= rating.rating
                                  ? 'fill-yellow-400 text-yellow-400'
                                  : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-gray-600">
                          {new Date(rating.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">
                      {getServiceTypeIcon(rating.serviceType)} {rating.serviceType}
                    </div>
                  </div>
                  
                  <p className="text-gray-700 mb-3">{rating.review}</p>
                  
                  <div className="flex items-center gap-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => markHelpful(rating.id)}
                      className="text-gray-600 hover:text-green-600"
                    >
                      <ThumbsUp className="h-4 w-4 mr-1" />
                      Helpful ({rating.helpful})
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );

  const renderManageRatings = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Rating Analytics
          </CardTitle>
          <CardDescription>
            Manage and analyze ratings for your services
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">4.7</div>
              <p className="text-sm text-gray-600">Average Rating</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">342</div>
              <p className="text-sm text-gray-600">Total Reviews</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">94%</div>
              <p className="text-sm text-gray-600">Positive Reviews</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Service performance breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {['host', 'restaurant', 'car-rental', 'cleaning'].map(serviceType => (
          <Card key={serviceType}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {getServiceTypeIcon(serviceType)}
                {serviceType.charAt(0).toUpperCase() + serviceType.slice(1).replace('-', ' ')} Services
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>Average Rating:</span>
                  <span className="font-semibold">4.6 ⭐</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Reviews:</span>
                  <span className="font-semibold">89</span>
                </div>
                <div className="flex justify-between">
                  <span>Response Rate:</span>
                  <span className="font-semibold">96%</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Rating System</h1>
        <p className="text-gray-600">
          {view === 'give-rating' && 'Share your experience with the service'}
          {view === 'view-ratings' && 'Browse ratings and reviews from the community'}
          {view === 'manage-ratings' && 'Manage and analyze your service ratings'}
        </p>
      </div>

      {view === 'give-rating' && renderGiveRating()}
      {view === 'view-ratings' && renderViewRatings()}
      {view === 'manage-ratings' && renderManageRatings()}
    </div>
  );
};

export default RatingSystem;