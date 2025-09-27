import React, { useState, useEffect } from 'react';
import { Brain, MapPin, TrendingUp, Users, Clock, Heart } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface Recommendation {
  id: string;
  type: 'property' | 'restaurant' | 'experience' | 'route';
  title: string;
  description: string;
  location: string;
  price: number;
  confidence: number;
  reasons: string[];
  image: string;
  trending?: boolean;
  localFavorite?: boolean;
}

const SmartRecommendations = () => {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [userPreferences, setUserPreferences] = useState({
    budget: 'medium',
    interests: ['culture', 'food', 'business'],
    travelStyle: 'comfort'
  });

  // Mock AI recommendations based on user behavior
  useEffect(() => {
    const mockRecommendations: Recommendation[] = [
      {
        id: '1',
        type: 'property',
        title: 'Villa Cotonou Business Hub',
        description: 'Perfect for business travelers with meeting rooms and fast WiFi',
        location: 'Cotonou Centre, Bénin',
        price: 65000,
        confidence: 95,
        reasons: ['Matches your business travel history', 'High-speed internet', 'Near financial district'],
        image: '/placeholder.svg',
        trending: true
      },
      {
        id: '2',
        type: 'restaurant',
        title: 'Chez Fatima - Cuisine Authentique',
        description: 'Local favorite serving traditional Togolese dishes',
        location: 'Lomé, Togo',
        price: 18000,
        confidence: 88,
        reasons: ['Highly rated by locals', 'Matches your food preferences', 'Budget-friendly'],
        image: '/placeholder.svg',
        localFavorite: true
      },
      {
        id: '3',
        type: 'experience',
        title: 'Artisan Market Tour + Cooking Class',
        description: 'Learn to cook traditional dishes with local ingredients',
        location: 'Ouagadougou, Burkina Faso',
        price: 35000,
        confidence: 82,
        reasons: ['Cultural interest match', 'Weekend timing perfect', 'Group-friendly'],
        image: '/placeholder.svg'
      }
    ];
    
    setRecommendations(mockRecommendations);
  }, [userPreferences]);

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 90) return 'bg-green-500';
    if (confidence >= 75) return 'bg-yellow-500';
    return 'bg-orange-500';
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'property': return <MapPin className="h-4 w-4" />;
      case 'restaurant': return <Users className="h-4 w-4" />;
      case 'experience': return <Heart className="h-4 w-4" />;
      default: return <Brain className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Brain className="h-8 w-8 text-purple-600" />
          <h2 className="text-2xl font-bold">Recommandations Intelligentes</h2>
        </div>
        <p className="text-muted-foreground">
          IA personnalisée basée sur vos préférences et comportements de voyage
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {recommendations.map((rec) => (
          <Card key={rec.id} className="hover:shadow-lg transition-all duration-300 group">
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  {getTypeIcon(rec.type)}
                  <Badge variant="outline" className="text-xs">
                    {rec.type}
                  </Badge>
                </div>
                <div className="flex items-center gap-1">
                  {rec.trending && <TrendingUp className="h-4 w-4 text-orange-500" />}
                  {rec.localFavorite && <Heart className="h-4 w-4 text-red-500 fill-current" />}
                </div>
              </div>
              <CardTitle className="text-lg">{rec.title}</CardTitle>
              <p className="text-sm text-muted-foreground">{rec.description}</p>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{rec.location}</span>
                <span className="font-bold text-orange-600">{rec.price.toLocaleString()} FCFA</span>
              </div>

              {/* AI Confidence Score */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Pertinence IA</span>
                  <span className="font-medium">{rec.confidence}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${getConfidenceColor(rec.confidence)}`}
                    style={{ width: `${rec.confidence}%` }}
                  />
                </div>
              </div>

              {/* AI Reasons */}
              <div className="space-y-2">
                <p className="text-sm font-medium">Pourquoi cette recommandation :</p>
                <div className="space-y-1">
                  {rec.reasons.slice(0, 2).map((reason, index) => (
                    <div key={index} className="flex items-start gap-2 text-xs text-muted-foreground">
                      <div className="w-1.5 h-1.5 bg-purple-400 rounded-full mt-1.5 flex-shrink-0" />
                      <span>{reason}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <Button size="sm" className="flex-1">
                  Voir détails
                </Button>
                <Button size="sm" variant="outline" className="flex-1">
                  Sauvegarder
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Learning Banner */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
        <CardContent className="p-6 text-center">
          <Brain className="h-12 w-12 text-purple-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">IA qui apprend de vous</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Plus vous utilisez WEZON, plus nos recommandations deviennent précises et personnalisées
          </p>
          <Button variant="outline" size="sm">
            Configurer préférences
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default SmartRecommendations;