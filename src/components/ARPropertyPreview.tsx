import React, { useState, useRef, useEffect } from 'react';
import { 
  Camera, 
  Eye, 
  RotateCcw, 
  Maximize, 
  Info, 
  Share2, 
  Bookmark,
  Move3D,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Compass,
  Map,
  Settings,
  MapPin
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { toast } from 'sonner';

interface Property {
  id: string;
  title: string;
  location: string;
  price: number;
  images: string[];
  amenities: string[];
  description: string;
  rating: number;
  virtualTourAvailable: boolean;
  tour360Available: boolean;
  floorPlan: string[];
  roomTypes: RoomType[];
}

interface RoomType {
  id: string;
  name: string;
  type: 'bedroom' | 'bathroom' | 'kitchen' | 'living' | 'dining' | 'office';
  size: string;
  features: string[];
  image360: string;
}

interface ARHotspot {
  id: string;
  x: number;
  y: number;
  title: string;
  description: string;
  type: 'info' | 'room' | 'amenity';
  icon: React.ComponentType<any>;
}

const sampleProperties: Property[] = [
  {
    id: '1',
    title: 'Villa Moderne Lomé',
    location: 'Lomé, Togo',
    price: 85000,
    images: ['/api/placeholder/400/300'],
    amenities: ['Piscine', 'WiFi', 'Parking', 'Climatisation'],
    description: 'Belle villa moderne avec vue sur mer',
    rating: 4.8,
    virtualTourAvailable: true,
    tour360Available: true,
    floorPlan: ['/api/placeholder/600/400'],
    roomTypes: [
      { id: '1', name: 'Salon', type: 'living', size: '45m²', features: ['Grande fenêtre', 'Cheminée'], image360: '/api/placeholder/300/200' },
      { id: '2', name: 'Chambre principale', type: 'bedroom', size: '25m²', features: ['Balcon', 'Dressing'], image360: '/api/placeholder/300/200' }
    ]
  },
  {
    id: '2',
    title: 'Appartement Centre-ville',
    location: 'Kara, Togo',
    price: 45000,
    images: ['/api/placeholder/400/300'],
    amenities: ['WiFi', 'Parking', 'Sécurité'],
    description: 'Appartement confortable en centre-ville',
    rating: 4.5,
    virtualTourAvailable: true,
    tour360Available: false,
    floorPlan: ['/api/placeholder/600/400'],
    roomTypes: [
      { id: '3', name: 'Salon', type: 'living', size: '30m²', features: ['TV', 'Climatisation'], image360: '/api/placeholder/300/200' },
      { id: '4', name: 'Chambre', type: 'bedroom', size: '20m²', features: ['Placard', 'Fenêtre'], image360: '/api/placeholder/300/200' }
    ]
  }
];

const ARPropertyPreview = () => {
  const [isARActive, setIsARActive] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [viewMode, setViewMode] = useState<'ar' | '360' | 'floorplan'>('ar');
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [zoom, setZoom] = useState([1]);
  const [rotation, setRotation] = useState([0]);
  const [isVirtualTourPlaying, setIsVirtualTourPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast: toastHook } = useToast();

  const properties: Property[] = [
    {
      id: '1',
      title: 'Villa Moderne Cotonou',
      location: 'Cotonou Centre, Bénin',
      price: 65000,
      images: ['/placeholder.svg', '/placeholder.svg', '/placeholder.svg'],
      amenities: ['WiFi', 'Piscine', 'Climatisation', 'Parking', 'Cuisine équipée', 'Salle de sport'],
      description: 'Villa spacieuse avec vue sur l\'océan, parfaite pour les séjours d\'affaires.',
      rating: 4.8,
      virtualTourAvailable: true,
      tour360Available: true,
      floorPlan: ['/placeholder.svg'],
      roomTypes: [
        {
          id: 'bedroom1',
          name: 'Master Bedroom',
          type: 'bedroom',
          size: '25 m²',
          features: ['King bed', 'Ocean view', 'En-suite bathroom', 'Walk-in closet'],
          image360: '/placeholder.svg'
        },
        {
          id: 'living1',
          name: 'Living Room',
          type: 'living',
          size: '40 m²',
          features: ['Ocean view', 'Large sofa', 'Smart TV', 'Air conditioning'],
          image360: '/placeholder.svg'
        },
        {
          id: 'kitchen1',
          name: 'Modern Kitchen',
          type: 'kitchen',
          size: '20 m²',
          features: ['Full appliances', 'Island counter', 'Wine fridge', 'Dishwasher'],
          image360: '/placeholder.svg'
        }
      ]
    },
    {
      id: '2',
      title: 'Appartement Business Lomé',
      location: 'Lomé Centre, Togo',
      price: 45000,
      images: ['/placeholder.svg', '/placeholder.svg'],
      amenities: ['WiFi', 'Bureau', 'Cuisine équipée', 'Sécurité 24h', 'Climatisation', 'Balcon'],
      description: 'Appartement moderne au cœur du quartier d\'affaires de Lomé.',
      rating: 4.6,
      virtualTourAvailable: true,
      tour360Available: true,
      floorPlan: ['/placeholder.svg'],
      roomTypes: [
        {
          id: 'bedroom2',
          name: 'Bedroom',
          type: 'bedroom',
          size: '18 m²',
          features: ['Queen bed', 'City view', 'Built-in wardrobe', 'Work desk'],
          image360: '/placeholder.svg'
        },
        {
          id: 'office1',
          name: 'Home Office',
          type: 'office',
          size: '12 m²',
          features: ['Executive desk', 'Ergonomic chair', 'High-speed internet', 'Printer area'],
          image360: '/placeholder.svg'
        }
      ]
    }
  ];

  const arHotspots: ARHotspot[] = [
    {
      id: 'hotspot1',
      x: 30,
      y: 40,
      title: 'Master Bedroom',
      description: 'Spacious bedroom with ocean view and en-suite bathroom',
      type: 'room',
      icon: Eye
    },
    {
      id: 'hotspot2',
      x: 60,
      y: 25,
      title: 'Swimming Pool',
      description: 'Private infinity pool with ocean view',
      type: 'amenity',
      icon: Info
    },
    {
      id: 'hotspot3',
      x: 70,
      y: 70,
      title: 'Kitchen',
      description: 'Modern fully equipped kitchen with island',
      type: 'room',
      icon: Eye
    }
  ];

  const startARPreview = async (property: Property, mode: 'ar' | '360' | 'floorplan' = 'ar') => {
    try {
      if (mode === 'ar') {
        // Request camera access for AR mode
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }, // Use back camera
          audio: false
        });

        setCameraStream(stream);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      }

      setSelectedProperty(property);
      setViewMode(mode);
      setIsARActive(true);

      toast.success(
        mode === 'ar' 
          ? 'AR Preview activated - Point your camera to see the property' 
          : mode === '360' 
          ? '360° Virtual Tour activated' 
          : 'Floor Plan view activated'
      );

    } catch (error) {
      toast.error('Cannot access camera. Please check permissions.');
    }
  };

  const switchViewMode = (mode: 'ar' | '360' | 'floorplan') => {
    if (mode === 'ar' && !cameraStream) {
      startARPreview(selectedProperty!, 'ar');
    } else {
      setViewMode(mode);
      if (mode !== 'ar' && cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        setCameraStream(null);
      }
    }
  };

  const stopARPreview = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setIsARActive(false);
    setSelectedProperty(null);
    setSelectedRoom(null);
    setViewMode('ar');
    setZoom([1]);
    setRotation([0]);
    setIsVirtualTourPlaying(false);
  };

  const startVirtualTour = () => {
    setIsVirtualTourPlaying(true);
    // Simulate auto-progression through rooms
    selectedProperty?.roomTypes.forEach((room, index) => {
      setTimeout(() => {
        setSelectedRoom(room.id);
      }, index * 3000);
    });
  };

  const getRoomIcon = (type: string) => {
    switch (type) {
      case 'bedroom': return '🛏️';
      case 'bathroom': return '🚿';
      case 'kitchen': return '🍳';
      case 'living': return '🛋️';
      case 'dining': return '🍽️';
      case 'office': return '💼';
      default: return '🏠';
    }
  };

  const takeScreenshot = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      if (context) {
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        
        // Create download link
        const link = document.createElement('a');
        link.download = `wezon-ar-preview-${selectedProperty?.id}.png`;
        link.href = canvas.toDataURL();
        link.click();
        
        toast.success('AR screenshot saved successfully!');
      }
    }
  };

  const shareARView = async () => {
    if (navigator.share && selectedProperty) {
      try {
        await navigator.share({
          title: `Prévisualisation AR - ${selectedProperty.title}`,
          text: `Découvrez ce logement en réalité augmentée sur WEZON`,
          url: window.location.href
        });
      } catch (error) {
        // Fallback to clipboard
        navigator.clipboard.writeText(window.location.href);
        toast.success('Share link copied to clipboard!');
      }
    }
  };

  if (isARActive && selectedProperty) {
    return (
      <div className="fixed inset-0 bg-black z-50">
        <div className="relative w-full h-full">
          {/* View Mode Tabs */}
          <div className="absolute top-4 left-4 right-4 z-10">
            <Card className="bg-white/90 backdrop-blur-sm">
              <CardContent className="p-2">
                <Tabs value={viewMode} onValueChange={(value) => switchViewMode(value as any)} className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="ar" className="text-xs">AR View</TabsTrigger>
                    <TabsTrigger value="360" className="text-xs">360° Tour</TabsTrigger>
                    <TabsTrigger value="floorplan" className="text-xs">Floor Plan</TabsTrigger>
                  </TabsList>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* AR View */}
          {viewMode === 'ar' && (
            <div className="w-full h-full">
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                playsInline
                muted
              />
              
              {/* AR Hotspots */}
              <div className="absolute inset-0">
                {arHotspots.map((hotspot) => (
                  <div
                    key={hotspot.id}
                    className="absolute w-12 h-12 bg-blue-500/80 rounded-full flex items-center justify-center text-white animate-pulse cursor-pointer"
                    style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
                    onClick={() => setSelectedRoom(hotspot.id)}
                  >
                    <hotspot.icon className="h-6 w-6" />
                  </div>
                ))}
              </div>

              {/* AR Property Overlay */}
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                <div className="relative">
                  <div 
                    className="w-80 h-60 bg-gradient-to-br from-blue-400/70 to-purple-500/70 rounded-lg border-2 border-white/50 backdrop-blur-sm flex items-center justify-center"
                    style={{ transform: `scale(${zoom[0]}) rotate(${rotation[0]}deg)` }}
                  >
                    <div className="text-center text-white">
                      <Move3D className="h-16 w-16 mx-auto mb-4" />
                      <p className="font-bold text-lg">Interactive 3D Model</p>
                      <p className="text-sm">Tap and drag to explore</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 360° Tour View */}
          {viewMode === '360' && (
            <div className="w-full h-full bg-gradient-to-br from-gray-900 to-black flex items-center justify-center">
              <div className="text-center">
                {selectedRoom ? (
                  <div className="space-y-4">
                    <div className="w-80 h-60 bg-gradient-to-br from-green-400/70 to-blue-500/70 rounded-lg border-2 border-white/50 backdrop-blur-sm flex items-center justify-center">
                      <div className="text-center text-white">
                        <Eye className="h-16 w-16 mx-auto mb-4" />
                        <p className="font-bold text-lg">
                          {selectedProperty.roomTypes.find(r => r.id === selectedRoom)?.name || '360° Room View'}
                        </p>
                        <p className="text-sm">Interactive 360° experience</p>
                      </div>
                    </div>
                    
                    {/* Room Navigation */}
                    <div className="flex gap-2 justify-center">
                      {selectedProperty.roomTypes.map((room) => (
                        <Button
                          key={room.id}
                          size="sm"
                          variant={selectedRoom === room.id ? "default" : "outline"}
                          onClick={() => setSelectedRoom(room.id)}
                          className="text-xs"
                        >
                          {getRoomIcon(room.type)} {room.name}
                        </Button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="w-80 h-60 bg-gradient-to-br from-orange-400/70 to-red-500/70 rounded-lg border-2 border-white/50 backdrop-blur-sm flex items-center justify-center">
                    <div className="text-center text-white">
                      <Compass className="h-16 w-16 mx-auto mb-4" />
                      <p className="font-bold text-lg">Select a Room</p>
                      <p className="text-sm">Choose a room to start 360° tour</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Floor Plan View */}
          {viewMode === 'floorplan' && (
            <div className="w-full h-full bg-gray-100 flex items-center justify-center">
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="w-96 h-80 bg-gradient-to-br from-gray-200 to-gray-300 rounded-lg border-2 border-gray-400 flex items-center justify-center relative">
                  <div className="text-center text-gray-700">
                    <Map className="h-16 w-16 mx-auto mb-4" />
                    <p className="font-bold text-lg">Interactive Floor Plan</p>
                    <p className="text-sm">Tap rooms for details</p>
                  </div>
                  
                  {/* Interactive room areas */}
                  {selectedProperty.roomTypes.map((room, index) => (
                    <div
                      key={room.id}
                      className="absolute bg-blue-500/30 border-2 border-blue-500 rounded cursor-pointer hover:bg-blue-500/50 transition-colors flex items-center justify-center"
                      style={{
                        width: '80px',
                        height: '60px',
                        left: `${20 + (index % 3) * 90}px`,
                        top: `${50 + Math.floor(index / 3) * 80}px`
                      }}
                      onClick={() => setSelectedRoom(room.id)}
                    >
                      <span className="text-xs font-bold text-blue-800">
                        {getRoomIcon(room.type)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Property Info Header */}
          <Card className="absolute top-20 left-4 right-4 bg-white/90 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-bold text-lg">{selectedProperty.title}</h3>
                  <p className="text-sm text-muted-foreground">{selectedProperty.location}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="secondary">{selectedProperty.rating} ⭐</Badge>
                    <span className="font-bold text-orange-600">
                      {selectedProperty.price.toLocaleString()} FCFA/night
                    </span>
                  </div>
                </div>
                <Button size="sm" variant="ghost" onClick={stopARPreview}>
                  ✕
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Room Details Panel */}
          {selectedRoom && (
            <Card className="absolute bottom-32 left-4 right-4 bg-white/90 backdrop-blur-sm">
              <CardContent className="p-4">
                {(() => {
                  const room = selectedProperty.roomTypes.find(r => r.id === selectedRoom);
                  return room ? (
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg">{getRoomIcon(room.type)}</span>
                        <h4 className="font-bold">{room.name}</h4>
                        <Badge variant="outline">{room.size}</Badge>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {room.features.map((feature, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {feature}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ) : null;
                })()}
              </CardContent>
            </Card>
          )}

          {/* Enhanced Controls */}
          <div className="absolute bottom-4 left-4 right-4">
            <Card className="bg-black/50 backdrop-blur-sm">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  {/* Left Controls */}
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={takeScreenshot}
                      className="text-white hover:bg-white/20"
                    >
                      <Camera className="h-4 w-4" />
                    </Button>
                    
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={shareARView}
                      className="text-white hover:bg-white/20"
                    >
                      <Share2 className="h-4 w-4" />
                    </Button>
                    
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setIsAudioEnabled(!isAudioEnabled)}
                      className="text-white hover:bg-white/20"
                    >
                      {isAudioEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                    </Button>
                  </div>

                  {/* Center Controls */}
                  <div className="flex items-center gap-4">
                    {viewMode === '360' && (
                      <>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setIsVirtualTourPlaying(!isVirtualTourPlaying)}
                          className="text-white hover:bg-white/20"
                        >
                          {isVirtualTourPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                        </Button>
                        <span className="text-white text-sm">Auto Tour</span>
                      </>
                    )}
                    
                    {viewMode === 'ar' && (
                      <>
                        <div className="flex items-center gap-2">
                          <ZoomOut className="h-4 w-4 text-white" />
                          <Slider
                            value={zoom}
                            onValueChange={setZoom}
                            max={3}
                            min={0.5}
                            step={0.1}
                            className="w-20"
                          />
                          <ZoomIn className="h-4 w-4 text-white" />
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <RotateCcw className="h-4 w-4 text-white" />
                          <Slider
                            value={rotation}
                            onValueChange={setRotation}
                            max={360}
                            min={0}
                            step={15}
                            className="w-20"
                          />
                          <RotateCw className="h-4 w-4 text-white" />
                        </div>
                      </>
                    )}
                  </div>

                  {/* Right Controls */}
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-white hover:bg-white/20"
                    >
                      <Bookmark className="h-4 w-4" />
                    </Button>
                    
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={stopARPreview}
                      className="text-white hover:bg-white/20"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Preview en Réalité Augmentée</h2>
          <p className="text-muted-foreground">Explorez vos propriétés avec des visites virtuelles 360°</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="gap-2">
            <Settings className="h-4 w-4" />
            Paramètres AR
          </Button>
          <Button variant="outline" className="gap-2">
            <Camera className="h-4 w-4" />
            Album AR
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {sampleProperties.map((property) => (
          <Card key={property.id} className="overflow-hidden group hover:shadow-lg transition-shadow">
            <div className="relative">
              <img
                src={property.images[0]}
                alt={property.title}
                className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              
              <Badge className="absolute top-2 left-2" variant="secondary">
                {property.rating} ⭐
              </Badge>
              
              <div className="absolute top-2 right-2 flex gap-1">
                <Button
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => startARPreview(property)}
                >
                  <Eye className="h-4 w-4 mr-1" />
                  AR
                </Button>
                <Button
                  size="sm"
                  className="bg-green-600 hover:bg-green-700 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => {
                    setSelectedProperty(property);
                    setViewMode('360');
                    setIsARActive(true);
                  }}
                >
                  <Compass className="h-4 w-4 mr-1" />
                  360°
                </Button>
              </div>

              {/* Room count indicator */}
              <Badge className="absolute bottom-2 left-2 bg-white/90 text-black" variant="secondary">
                {property.roomTypes.length} pièces
              </Badge>
            </div>
            
            <CardContent className="p-4">
              <div className="space-y-2">
                <h3 className="font-semibold group-hover:text-orange-600 transition-colors">
                  {property.title}
                </h3>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {property.location}
                </p>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-orange-600">
                    {property.price.toLocaleString()} FCFA/night
                  </span>
                  <div className="flex gap-1">
                    <Button size="sm" variant="outline">
                      <Share2 className="h-3 w-3" />
                    </Button>
                    <Button size="sm" variant="outline">
                      <Bookmark className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                
                {/* Room types preview */}
                <div className="flex flex-wrap gap-1 mt-2">
                  {property.roomTypes.slice(0, 4).map((room) => (
                    <Badge key={room.id} variant="outline" className="text-xs">
                      {getRoomIcon(room.type)} {room.name}
                    </Badge>
                  ))}
                  {property.roomTypes.length > 4 && (
                    <Badge variant="outline" className="text-xs">
                      +{property.roomTypes.length - 4} more
                    </Badge>
                  )}
                </div>
                
                <div className="flex flex-wrap gap-1 mt-2">
                  {property.amenities.slice(0, 3).map((amenity, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {amenity}
                    </Badge>
                  ))}
                  {property.amenities.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{property.amenities.length - 3} amenities
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      
      {/* Enhanced Features Section */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardContent className="p-6">
            <div className="text-center space-y-4">
              <h3 className="text-lg font-semibold">AR Features</h3>
              <div className="grid grid-cols-1 gap-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <Eye className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <h4 className="font-semibold text-sm">Immersive AR View</h4>
                  <p className="text-xs text-muted-foreground">
                    Explore properties with interactive 3D models and hotspots
                  </p>
                </div>
                <div className="p-4 bg-blue-50 rounded-lg">
                  <Move3D className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <h4 className="font-semibold text-sm">3D Interaction</h4>
                  <p className="text-xs text-muted-foreground">
                    Zoom, rotate, and interact with virtual property models
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-center space-y-4">
              <h3 className="text-lg font-semibold">Virtual Tours</h3>
              <div className="grid grid-cols-1 gap-4">
                <div className="p-4 bg-green-50 rounded-lg">
                  <Compass className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <h4 className="font-semibold text-sm">360° Room Tours</h4>
                  <p className="text-xs text-muted-foreground">
                    Navigate through rooms with immersive 360° experiences
                  </p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <Map className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <h4 className="font-semibold text-sm">Interactive Floor Plans</h4>
                  <p className="text-xs text-muted-foreground">
                    Tap rooms on floor plans for detailed information
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardContent className="p-6">
          <div className="text-center space-y-4">
            <h3 className="text-lg font-semibold">Quick Actions</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Button variant="outline" className="gap-2 h-auto p-4 flex-col">
                <Camera className="h-6 w-6 text-orange-600" />
                <span className="text-sm">AR Screenshots</span>
              </Button>
              <Button variant="outline" className="gap-2 h-auto p-4 flex-col">
                <Share2 className="h-6 w-6 text-orange-600" />
                <span className="text-sm">Share Views</span>
              </Button>
              <Button variant="outline" className="gap-2 h-auto p-4 flex-col">
                <Bookmark className="h-6 w-6 text-orange-600" />
                <span className="text-sm">Save Tours</span>
              </Button>
              <Button variant="outline" className="gap-2 h-auto p-4 flex-col">
                <Volume2 className="h-6 w-6 text-orange-600" />
                <span className="text-sm">Audio Guide</span>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ARPropertyPreview;