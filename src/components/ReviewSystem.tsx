import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Star, ThumbsUp, Flag, Camera, MapPin, Verified } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';

interface Review {
  id: string;
  reviewer_id: string;
  entity_id: string;
  entity_type: string;
  rating: number;
  title?: string;
  comment?: string;
  photos?: string[];
  helpful_votes: number;
  is_verified_local: boolean;
  local_insights?: any;
  created_at: string;
}

interface ReviewSystemProps {
  entityId: string;
  entityType: 'property' | 'restaurant' | 'experience';
  userCanReview?: boolean;
  className?: string;
}

export const ReviewSystem: React.FC<ReviewSystemProps> = ({
  entityId,
  entityType,
  userCanReview = false,
  className
}) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [showWriteReview, setShowWriteReview] = useState(false);
  const [newReview, setNewReview] = useState({
    rating: 0,
    title: '',
    comment: '',
    photos: []
  });
  const [sortBy, setSortBy] = useState('newest');
  const [filterBy, setFilterBy] = useState('all');
  const { toast } = useToast();

  useEffect(() => {
    loadReviews();
  }, [entityId, sortBy, filterBy]);

  const loadReviews = async () => {
    try {
      setLoading(true);
      
      let query = supabase
        .from('community_reviews')
        .select('*')
        .eq('entity_id', entityId)
        .eq('entity_type', entityType);

      // Apply filters
      if (filterBy === 'verified') {
        query = query.eq('is_verified_local', true);
      } else if (filterBy === 'recent') {
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        query = query.gte('created_at', oneWeekAgo.toISOString());
      } else if (filterBy !== 'all') {
        const rating = parseInt(filterBy);
        query = query.eq('rating', rating);
      }

      // Apply sorting
      if (sortBy === 'newest') {
        query = query.order('created_at', { ascending: false });
      } else if (sortBy === 'oldest') {
        query = query.order('created_at', { ascending: true });
      } else if (sortBy === 'highest') {
        query = query.order('rating', { ascending: false });
      } else if (sortBy === 'lowest') {
        query = query.order('rating', { ascending: true });
      } else if (sortBy === 'helpful') {
        query = query.order('helpful_votes', { ascending: false });
      }

      const { data, error } = await query;
      
      if (error) throw error;
      setReviews(data || []);
    } catch (error: any) {
      toast({
        title: "Error loading reviews",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const submitReview = async () => {
    try {
      if (newReview.rating === 0) {
        toast({
          title: "Rating required",
          description: "Please select a rating",
          variant: "destructive",
        });
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase
        .from('community_reviews')
        .insert({
          reviewer_id: user.id,
          entity_id: entityId,
          entity_type: entityType,
          rating: newReview.rating,
          title: newReview.title || null,
          comment: newReview.comment || null,
          photos: newReview.photos.length > 0 ? newReview.photos : null
        });

      if (error) throw error;

      toast({
        title: "Review submitted",
        description: "Thank you for your feedback!",
      });

      setNewReview({ rating: 0, title: '', comment: '', photos: [] });
      setShowWriteReview(false);
      loadReviews();
    } catch (error: any) {
      toast({
        title: "Error submitting review",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const markHelpful = async (reviewId: string) => {
    try {
      const { error } = await supabase
        .from('community_reviews')
        .update({ 
          helpful_votes: reviews.find(r => r.id === reviewId)?.helpful_votes + 1 || 1 
        })
        .eq('id', reviewId);

      if (error) throw error;
      
      loadReviews();
      toast({
        title: "Thank you!",
        description: "Your feedback has been recorded.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const getAverageRating = () => {
    if (reviews.length === 0) return 0;
    return reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length;
  };

  const getRatingDistribution = () => {
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    reviews.forEach(review => {
      distribution[review.rating as keyof typeof distribution]++;
    });
    return distribution;
  };

  const renderStars = (rating: number, interactive = false, onRate?: (rating: number) => void) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(star => (
          <Star
            key={star}
            className={cn(
              "h-4 w-4",
              interactive && "cursor-pointer hover:text-yellow-500",
              star <= rating ? "fill-yellow-500 text-yellow-500" : "text-gray-300"
            )}
            onClick={() => interactive && onRate?.(star)}
          />
        ))}
      </div>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const averageRating = getAverageRating();
  const distribution = getRatingDistribution();

  return (
    <div className={cn("space-y-6", className)}>
      {/* Reviews Summary */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="flex items-center gap-2">
                Reviews & Ratings
                <Badge variant="secondary">{reviews.length}</Badge>
              </CardTitle>
              <div className="flex items-center gap-2 mt-2">
                {renderStars(Math.round(averageRating))}
                <span className="text-2xl font-bold">{averageRating.toFixed(1)}</span>
                <span className="text-muted-foreground">({reviews.length} reviews)</span>
              </div>
            </div>
            
            {userCanReview && (
              <Button onClick={() => setShowWriteReview(true)}>
                Write Review
              </Button>
            )}
          </div>
        </CardHeader>
        
        <CardContent>
          {/* Rating Distribution */}
          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map(rating => (
              <div key={rating} className="flex items-center gap-4">
                <div className="flex items-center gap-1 w-12">
                  <span className="text-sm">{rating}</span>
                  <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                </div>
                <Progress 
                  value={reviews.length > 0 ? (distribution[rating as keyof typeof distribution] / reviews.length) * 100 : 0} 
                  className="flex-1" 
                />
                <span className="text-sm text-muted-foreground w-8">
                  {distribution[rating as keyof typeof distribution]}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Write Review Form */}
      {showWriteReview && (
        <Card>
          <CardHeader>
            <CardTitle>Write a Review</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Rating</label>
              {renderStars(newReview.rating, true, (rating) => 
                setNewReview(prev => ({ ...prev, rating }))
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Title (Optional)</label>
              <Input
                value={newReview.title}
                onChange={(e) => setNewReview(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Summarize your experience..."
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Your Review</label>
              <Textarea
                value={newReview.comment}
                onChange={(e) => setNewReview(prev => ({ ...prev, comment: e.target.value }))}
                placeholder="Share your experience and help others make informed decisions..."
                rows={4}
              />
            </div>
            
            <div className="flex gap-2">
              <Button onClick={submitReview} disabled={newReview.rating === 0}>
                Submit Review
              </Button>
              <Button variant="outline" onClick={() => setShowWriteReview(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters and Sort */}
      <div className="flex flex-wrap gap-2 justify-between items-center">
        <div className="flex gap-2">
          <Button
            variant={filterBy === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterBy('all')}
          >
            All Reviews
          </Button>
          <Button
            variant={filterBy === 'verified' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterBy('verified')}
          >
            <Verified className="h-3 w-3 mr-1" />
            Verified Locals
          </Button>
          <Button
            variant={filterBy === 'recent' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterBy('recent')}
          >
            Recent
          </Button>
          {[5, 4, 3, 2, 1].map(rating => (
            <Button
              key={rating}
              variant={filterBy === rating.toString() ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterBy(rating.toString())}
            >
              {rating}★
            </Button>
          ))}
        </div>
        
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="px-3 py-1 border rounded-md text-sm"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="highest">Highest Rated</option>
          <option value="lowest">Lowest Rated</option>
          <option value="helpful">Most Helpful</option>
        </select>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : reviews.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <Star className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No reviews yet. Be the first to review!</p>
            </CardContent>
          </Card>
        ) : (
          reviews.map((review) => (
            <Card key={review.id}>
              <CardContent className="p-6">
                <div className="flex gap-4">
                  <Avatar>
                    <AvatarFallback>
                      {review.reviewer_id.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">
                            Anonymous User
                          </span>
                          {review.is_verified_local && (
                            <Badge variant="secondary" className="text-xs">
                              <Verified className="h-3 w-3 mr-1" />
                              Local
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          {renderStars(review.rating)}
                          <span className="text-sm text-muted-foreground">
                            {formatDate(review.created_at)}
                          </span>
                        </div>
                      </div>
                      
                      <Button variant="ghost" size="sm">
                        <Flag className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    {review.title && (
                      <h4 className="font-medium">{review.title}</h4>
                    )}
                    
                    {review.comment && (
                      <p className="text-muted-foreground">{review.comment}</p>
                    )}
                    
                    {review.photos && review.photos.length > 0 && (
                      <div className="flex gap-2">
                        {review.photos.map((photo, index) => (
                          <div key={index} className="w-20 h-20 bg-muted rounded-lg flex items-center justify-center">
                            <Camera className="h-6 w-6 text-muted-foreground" />
                          </div>
                        ))}
                      </div>
                    )}
                    
                    <div className="flex items-center gap-4 pt-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => markHelpful(review.id)}
                      >
                        <ThumbsUp className="h-4 w-4 mr-1" />
                        Helpful ({review.helpful_votes})
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};