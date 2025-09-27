import React, { useState } from 'react';
import { Users, MessageSquare, Camera, Heart, Share2, MapPin, Calendar, Star, UserPlus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface TravelStory {
  id: string;
  user: {
    name: string;
    avatar: string;
    location: string;
    isLocal: boolean;
    verified: boolean;
  };
  content: string;
  images: string[];
  location: string;
  tags: string[];
  likes: number;
  comments: number;
  timestamp: Date;
  isLiked: boolean;
}

interface LocalInsight {
  id: string;
  author: {
    name: string;
    avatar: string;
    isLocal: boolean;
  };
  category: 'food' | 'transport' | 'culture' | 'safety' | 'business';
  title: string;
  content: string;
  location: string;
  rating: number;
  helpful: number;
  isHelpful: boolean;
}

const SocialTravel = () => {
  const [activeTab, setActiveTab] = useState<'stories' | 'insights' | 'community'>('stories');
  const [newPost, setNewPost] = useState('');
  const { toast } = useToast();

  const travelStories: TravelStory[] = [
    {
      id: '1',
      user: {
        name: 'Amélie Koné',
        avatar: '/placeholder.svg',
        location: 'Cotonou, Bénin',
        isLocal: true,
        verified: true
      },
      content: 'Magnifique coucher de soleil depuis ma terrasse à Cotonou ! Les couleurs du ciel béninois sont incomparables. Parfait après une journée de travail intense. #CotinouVibes #BeninBeauty',
      images: ['/placeholder.svg'],
      location: 'Cotonou, Bénin',
      tags: ['sunset', 'cotonou', 'business'],
      likes: 24,
      comments: 8,
      timestamp: new Date('2024-01-15T18:30:00'),
      isLiked: false
    },
    {
      id: '2',
      user: {
        name: 'Marcus Johnson',
        avatar: '/placeholder.svg',
        location: 'Londres, UK',
        isLocal: false,
        verified: false
      },
      content: 'Premier voyage d\'affaires au Togo, et je suis impressionné par l\'hospitalité ! Le marché de Lomé est vibrant, et les négociations se sont très bien passées. Merci aux équipes locales pour leur accueil chaleureux.',
      images: [],
      location: 'Lomé, Togo',
      tags: ['business', 'firsttime', 'lome'],
      likes: 15,
      comments: 12,
      timestamp: new Date('2024-01-14T14:20:00'),
      isLiked: true
    }
  ];

  const localInsights: LocalInsight[] = [
    {
      id: '1',
      author: {
        name: 'Fatou Diallo',
        avatar: '/placeholder.svg',
        isLocal: true
      },
      category: 'food',
      title: 'Meilleurs restaurants pour déjeuner d\'affaires à Ouagadougou',
      content: 'Pour vos rendez-vous professionnels, je recommande Le Verdoyant (cuisine française, cadre calme) et Chez Simporé (spécialités locales, parfait pour impressionner vos partenaires burkinabé). Réservation conseillée !',
      location: 'Ouagadougou, Burkina Faso',
      rating: 5,
      helpful: 32,
      isHelpful: false
    },
    {
      id: '2',
      author: {
        name: 'Jean-Baptiste Togo',
        avatar: '/placeholder.svg',
        isLocal: true
      },
      category: 'transport',
      title: 'Transport depuis l\'aéroport de Lomé - Options et prix',
      content: 'Taxi officiel : 8000-12000 FCFA selon destination. Uber/Yango disponibles. Location voiture : 25000 FCFA/jour. Pour le business, je recommande les taxis officiels ou la location avec chauffeur.',
      location: 'Lomé, Togo',
      rating: 4,
      helpful: 28,
      isHelpful: true
    }
  ];

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'food': return '🍽️';
      case 'transport': return '🚗';
      case 'culture': return '🎭';
      case 'safety': return '🛡️';
      case 'business': return '💼';
      default: return '💡';
    }
  };

  const handleLike = (storyId: string) => {
    toast({
      title: "Reaction ajoutée",
      description: "Votre like a été enregistré"
    });
  };

  const handleShare = (story: TravelStory) => {
    if (navigator.share) {
      navigator.share({
        title: `Histoire de ${story.user.name}`,
        text: story.content,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: "Lien copié",
        description: "Le lien a été copié dans le presse-papiers"
      });
    }
  };

  const handlePost = () => {
    if (newPost.trim()) {
      toast({
        title: "Histoire partagée",
        description: "Votre expérience a été publiée dans la communauté"
      });
      setNewPost('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-4">Communauté Voyage WEZON</h2>
        <p className="text-muted-foreground">
          Partagez vos expériences, découvrez les conseils locaux et connectez-vous avec d'autres voyageurs
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="flex justify-center">
        <div className="flex bg-gray-100 rounded-lg p-1">
          {[
            { id: 'stories', label: 'Histoires', icon: Camera },
            { id: 'insights', label: 'Conseils Locaux', icon: MapPin },
            { id: 'community', label: 'Communauté', icon: Users }
          ].map(({ id, label, icon: Icon }) => (
            <Button
              key={id}
              variant={activeTab === id ? "default" : "ghost"}
              size="sm"
              onClick={() => setActiveTab(id as any)}
              className="flex items-center gap-2"
            >
              <Icon className="h-4 w-4" />
              {label}
            </Button>
          ))}
        </div>
      </div>

      {/* Create Post */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-3">
            <Avatar>
              <AvatarFallback>U</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-3">
              <Textarea
                placeholder="Partagez votre expérience de voyage..."
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
                className="min-h-20"
              />
              <div className="flex justify-between items-center">
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Camera className="h-4 w-4 mr-1" />
                    Photo
                  </Button>
                  <Button variant="outline" size="sm">
                    <MapPin className="h-4 w-4 mr-1" />
                    Lieu
                  </Button>
                </div>
                <Button onClick={handlePost} disabled={!newPost.trim()}>
                  Publier
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Content based on active tab */}
      {activeTab === 'stories' && (
        <div className="space-y-6">
          {travelStories.map((story) => (
            <Card key={story.id}>
              <CardContent className="p-6">
                <div className="flex items-start gap-3 mb-4">
                  <Avatar>
                    <AvatarImage src={story.user.avatar} />
                    <AvatarFallback>{story.user.name[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold">{story.user.name}</h4>
                      {story.user.isLocal && <Badge variant="secondary">Local</Badge>}
                      {story.user.verified && <Star className="h-4 w-4 text-yellow-500 fill-current" />}
                    </div>
                    <p className="text-sm text-muted-foreground">{story.user.location}</p>
                    <p className="text-xs text-muted-foreground">
                      {story.timestamp.toLocaleDateString()} à {story.timestamp.toLocaleTimeString()}
                    </p>
                  </div>
                </div>

                <p className="mb-4">{story.content}</p>

                {story.images.length > 0 && (
                  <div className="mb-4">
                    <img 
                      src={story.images[0]} 
                      alt="Travel story" 
                      className="w-full h-64 object-cover rounded-lg"
                    />
                  </div>
                )}

                <div className="flex items-center gap-2 mb-4">
                  <MapPin className="h-4 w-4 text-gray-500" />
                  <span className="text-sm font-medium">{story.location}</span>
                  {story.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      #{tag}
                    </Badge>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-3 border-t">
                  <div className="flex items-center gap-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleLike(story.id)}
                      className={story.isLiked ? "text-red-500" : ""}
                    >
                      <Heart className={`h-4 w-4 mr-1 ${story.isLiked ? 'fill-current' : ''}`} />
                      {story.likes}
                    </Button>
                    <Button variant="ghost" size="sm">
                      <MessageSquare className="h-4 w-4 mr-1" />
                      {story.comments}
                    </Button>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => handleShare(story)}>
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'insights' && (
        <div className="space-y-4">
          {localInsights.map((insight) => (
            <Card key={insight.id}>
              <CardContent className="p-6">
                <div className="flex items-start gap-3 mb-4">
                  <Avatar>
                    <AvatarImage src={insight.author.avatar} />
                    <AvatarFallback>{insight.author.name[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-lg">{getCategoryIcon(insight.category)}</span>
                      <h4 className="font-semibold">{insight.title}</h4>
                      {insight.author.isLocal && <Badge variant="secondary">Local Expert</Badge>}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>{insight.author.name}</span>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {insight.location}
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="h-3 w-3 fill-current text-yellow-500" />
                        {insight.rating}/5
                      </div>
                    </div>
                  </div>
                </div>

                <p className="mb-4">{insight.content}</p>

                <div className="flex items-center justify-between pt-3 border-t">
                  <div className="text-sm text-muted-foreground">
                    {insight.helpful} personnes ont trouvé cela utile
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className={insight.isHelpful ? "bg-green-50 text-green-700" : ""}
                  >
                    👍 Utile
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'community' && (
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Membres Actifs
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { name: "Marie Kouassi", location: "Abidjan", type: "Local Guide", posts: 45 },
                { name: "David Chen", location: "Shanghai", type: "Business Traveler", posts: 23 },
                { name: "Aminata Traoré", location: "Bamako", type: "Cultural Expert", posts: 67 }
              ].map((member, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback>{member.name[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{member.name}</p>
                      <p className="text-sm text-muted-foreground">{member.location} • {member.type}</p>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-blue-600">{member.posts}</p>
                    <p className="text-xs text-muted-foreground">posts</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Discussions Populaires
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { title: "Meilleurs quartiers pour loger à Lomé", replies: 15, category: "logement" },
                { title: "Négociation commerciale : conseils culturels", replies: 23, category: "business" },
                { title: "Transport fiable pour aéroport Cotonou", replies: 8, category: "transport" }
              ].map((discussion, index) => (
                <div key={index} className="p-3 border rounded-lg hover:bg-gray-50">
                  <h5 className="font-medium mb-1">{discussion.title}</h5>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Badge variant="outline" className="text-xs">{discussion.category}</Badge>
                    <span>{discussion.replies} réponses</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default SocialTravel;