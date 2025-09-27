import React, { useState, useEffect } from 'react';
import { Camera, MapPin, Star, Calendar, Clock, CheckCircle, AlertCircle, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

interface CleaningRequest {
  id: string;
  bookingId: string;
  hostId: string;
  guestId: string;
  propertyAddress: string;
  scheduledDate: string;
  status: 'pending' | 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
  cleanerId?: string;
  cleanerName?: string;
  beforePhotos: string[];
  afterPhotos: string[];
  rating?: number;
  notes?: string;
  paymentAmount: number;
  city: string;
  isAutomaticRequest: boolean;
}

interface CleaningServicesProps {
  userRole: 'host' | 'cleaner' | 'guest';
  userId: string;
  bookingData?: {
    bookingId: string;
    checkoutDate: string;
    propertyAddress: string;
    city: string;
    guestId: string;
  };
}

const BIG_CITIES = [
  'New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia',
  'San Antonio', 'San Diego', 'Dallas', 'San Jose', 'Austin', 'Jacksonville',
  'Fort Worth', 'Columbus', 'Charlotte', 'San Francisco', 'Indianapolis',
  'Seattle', 'Denver', 'Washington', 'Boston', 'El Paso', 'Nashville',
  'Detroit', 'Oklahoma City', 'Portland', 'Las Vegas', 'Memphis', 'Louisville',
  'Baltimore', 'Milwaukee', 'Albuquerque', 'Tucson', 'Fresno', 'Mesa',
  
  // International big cities
  'London', 'Paris', 'Tokyo', 'Dubai', 'Singapore', 'Hong Kong', 'Sydney',
  'Toronto', 'Vancouver', 'Berlin', 'Madrid', 'Rome', 'Amsterdam', 'Barcelona',
  'Vienna', 'Prague', 'Zurich', 'Munich', 'Stockholm', 'Copenhagen'
];

export const CleaningServices: React.FC<CleaningServicesProps> = ({
  userRole,
  userId,
  bookingData
}) => {
  const [cleaningRequests, setCleaningRequests] = useState<CleaningRequest[]>([]);
  const [activeRequest, setActiveRequest] = useState<CleaningRequest | null>(null);
  const [isCapturingPhotos, setIsCapturingPhotos] = useState(false);
  const [photoStage, setPhotoStage] = useState<'before' | 'after' | null>(null);

  // Check if city requires mandatory cleaning
  const isBigCity = (city: string): boolean => {
    return BIG_CITIES.some(bigCity => 
      city.toLowerCase().includes(bigCity.toLowerCase()) ||
      bigCity.toLowerCase().includes(city.toLowerCase())
    );
  };

  // Automatic cleaning request creation for big cities
  useEffect(() => {
    if (bookingData && userRole === 'host' && isBigCity(bookingData.city)) {
      createAutomaticCleaningRequest();
    }
  }, [bookingData]);

  const createAutomaticCleaningRequest = async () => {
    if (!bookingData) return;

    const newRequest: CleaningRequest = {
      id: `cleaning_${Date.now()}`,
      bookingId: bookingData.bookingId,
      hostId: userId,
      guestId: bookingData.guestId,
      propertyAddress: bookingData.propertyAddress,
      scheduledDate: bookingData.checkoutDate,
      status: 'pending',
      beforePhotos: [],
      afterPhotos: [],
      paymentAmount: calculateCleaningFee(bookingData.propertyAddress),
      city: bookingData.city,
      isAutomaticRequest: true
    };

    setCleaningRequests(prev => [...prev, newRequest]);
    
    toast.success(
      `Automatic cleaning service scheduled for ${bookingData.city}. Professional cleaning will be arranged after checkout.`,
      { duration: 5000 }
    );

    // Simulate API call to create cleaning request
    await mockApiCall('create-cleaning-request', newRequest);
  };

  const calculateCleaningFee = (address: string): number => {
    // Base cleaning fee calculation (could be based on property size, location, etc.)
    const baseFee = 150;
    const cityMultiplier = 1.5; // Big cities have higher rates
    return Math.round(baseFee * cityMultiplier);
  };

  const capturePhoto = async (stage: 'before' | 'after') => {
    setIsCapturingPhotos(true);
    setPhotoStage(stage);

    try {
      // Use device camera directly - no file upload
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' }, // Use back camera
        audio: false 
      });

      // Create a video element to show camera feed
      const video = document.createElement('video');
      video.srcObject = stream;
      video.play();

      // Create canvas to capture photo
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');

      // Wait for video to be ready
      video.onloadedmetadata = () => {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        // Capture the photo
        setTimeout(() => {
          if (context) {
            context.drawImage(video, 0, 0);
            const photoDataUrl = canvas.toDataURL('image/jpeg', 0.8);
            
            // Add timestamp and location metadata
            const photoWithMetadata = {
              dataUrl: photoDataUrl,
              timestamp: new Date().toISOString(),
              location: activeRequest?.propertyAddress || 'Unknown',
              stage: stage
            };

            // Update the active request with new photo
            if (activeRequest) {
              const updatedRequest = {
                ...activeRequest,
                [stage === 'before' ? 'beforePhotos' : 'afterPhotos']: [
                  ...(stage === 'before' ? activeRequest.beforePhotos : activeRequest.afterPhotos),
                  photoDataUrl
                ]
              };
              setActiveRequest(updatedRequest);
              updateCleaningRequest(updatedRequest);
            }

            toast.success(`${stage === 'before' ? 'Before' : 'After'} photo captured successfully!`);
          }

          // Stop camera stream
          stream.getTracks().forEach(track => track.stop());
          setIsCapturingPhotos(false);
          setPhotoStage(null);
        }, 100);
      };

    } catch (error) {
      console.error('Error accessing camera:', error);
      toast.error('Unable to access camera. Please check permissions.');
      setIsCapturingPhotos(false);
      setPhotoStage(null);
    }
  };

  const updateCleaningRequest = async (updatedRequest: CleaningRequest) => {
    setCleaningRequests(prev => 
      prev.map(req => req.id === updatedRequest.id ? updatedRequest : req)
    );
    
    // Simulate API call
    await mockApiCall('update-cleaning-request', updatedRequest);
  };

  const completeCleaningJob = async (requestId: string, rating: number, notes: string) => {
    const request = cleaningRequests.find(r => r.id === requestId);
    if (!request) return;

    const completedRequest = {
      ...request,
      status: 'completed' as const,
      rating,
      notes
    };

    await updateCleaningRequest(completedRequest);
    setActiveRequest(null);
    
    toast.success('Cleaning job completed successfully! Payment has been processed.');
  };

  const mockApiCall = async (endpoint: string, data: any) => {
    // Simulate API delay
    return new Promise(resolve => setTimeout(resolve, 1000));
  };

  const renderHostView = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Cleaning Services</h2>
        <Badge variant="secondary" className="bg-blue-100 text-blue-800">
          Host Dashboard
        </Badge>
      </div>

      {cleaningRequests.filter(req => req.hostId === userId).map(request => (
        <Card key={request.id} className="border-l-4 border-l-blue-500">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                {request.propertyAddress}
              </CardTitle>
              <Badge 
                variant={request.status === 'completed' ? 'default' : 'secondary'}
                className={
                  request.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  request.status === 'in-progress' ? 'bg-blue-100 text-blue-800' :
                  request.status === 'completed' ? 'bg-green-100 text-green-800' :
                  'bg-gray-100 text-gray-800'
                }
              >
                {request.status.replace('-', ' ').toUpperCase()}
              </Badge>
            </div>
            <CardDescription>
              {request.isAutomaticRequest && (
                <div className="flex items-center gap-2 text-blue-600 mb-2">
                  <AlertCircle className="h-4 w-4" />
                  Automatic cleaning required for {request.city} (big city policy)
                </div>
              )}
              <div className="flex items-center gap-4 text-sm">
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {new Date(request.scheduledDate).toLocaleDateString()}
                </span>
                <span className="flex items-center gap-1">
                  <DollarSign className="h-4 w-4" />
                  ${request.paymentAmount} (paid by guest)
                </span>
              </div>
            </CardDescription>
          </CardHeader>
          <CardContent>
            {request.cleanerName && (
              <p className="text-sm text-gray-600 mb-2">
                Cleaner: {request.cleanerName}
              </p>
            )}
            
            {request.status === 'completed' && request.rating && (
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm">Service Rating:</span>
                <div className="flex">
                  {[1, 2, 3, 4, 5].map(star => (
                    <Star
                      key={star}
                      className={`h-4 w-4 ${
                        star <= request.rating! ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-gray-600">({request.rating}/5)</span>
              </div>
            )}

            {request.beforePhotos.length > 0 && (
              <div className="mb-2">
                <p className="text-sm font-medium mb-1">Before Photos: {request.beforePhotos.length}</p>
              </div>
            )}

            {request.afterPhotos.length > 0 && (
              <div className="mb-2">
                <p className="text-sm font-medium mb-1">After Photos: {request.afterPhotos.length}</p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderCleanerView = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Available Cleaning Jobs</h2>
        <Badge variant="secondary" className="bg-green-100 text-green-800">
          Cleaner Dashboard
        </Badge>
      </div>

      {activeRequest && (
        <Card className="border-l-4 border-l-green-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Active Job
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="font-medium">{activeRequest.propertyAddress}</p>
              <p className="text-sm text-gray-600">
                Scheduled: {new Date(activeRequest.scheduledDate).toLocaleDateString()}
              </p>
              <p className="text-sm text-gray-600">Payment: ${activeRequest.paymentAmount}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-medium mb-2">Before Photos ({activeRequest.beforePhotos.length})</h4>
                <Button
                  onClick={() => capturePhoto('before')}
                  disabled={isCapturingPhotos}
                  className="w-full"
                  variant="outline"
                >
                  <Camera className="h-4 w-4 mr-2" />
                  {isCapturingPhotos && photoStage === 'before' ? 'Capturing...' : 'Take Before Photo'}
                </Button>
              </div>

              <div>
                <h4 className="font-medium mb-2">After Photos ({activeRequest.afterPhotos.length})</h4>
                <Button
                  onClick={() => capturePhoto('after')}
                  disabled={isCapturingPhotos || activeRequest.beforePhotos.length === 0}
                  className="w-full"
                  variant="outline"
                >
                  <Camera className="h-4 w-4 mr-2" />
                  {isCapturingPhotos && photoStage === 'after' ? 'Capturing...' : 'Take After Photo'}
                </Button>
              </div>
            </div>

            {activeRequest.beforePhotos.length > 0 && activeRequest.afterPhotos.length > 0 && (
              <Button
                onClick={() => {
                  // This would open a completion dialog with rating
                  completeCleaningJob(activeRequest.id, 5, 'Job completed successfully');
                }}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                Complete Job
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Available jobs */}
      {cleaningRequests
        .filter(req => req.status === 'pending' && !req.cleanerId)
        .map(request => (
          <Card key={request.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  {request.propertyAddress}
                </span>
                <Badge className="bg-yellow-100 text-yellow-800">
                  ${request.paymentAmount}
                </Badge>
              </CardTitle>
              <CardDescription>
                Scheduled: {new Date(request.scheduledDate).toLocaleDateString()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => {
                  const updatedRequest = { ...request, cleanerId: userId, cleanerName: 'Professional Cleaner', status: 'scheduled' as const };
                  setActiveRequest(updatedRequest);
                  updateCleaningRequest(updatedRequest);
                }}
                className="w-full"
              >
                Accept Job
              </Button>
            </CardContent>
          </Card>
        ))}
    </div>
  );

  const renderGuestView = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Cleaning Services</h2>
        <Badge variant="secondary" className="bg-purple-100 text-purple-800">
          Guest View
        </Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Cleaning Service Information</CardTitle>
          <CardDescription>
            Professional cleaning services are automatically arranged for properties in major cities
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span>Automatic scheduling after checkout</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span>Professional certified cleaners</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span>Photo verification (before & after)</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span>Service quality rating system</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {cleaningRequests
        .filter(req => req.guestId === userId)
        .map(request => (
          <Card key={request.id}>
            <CardHeader>
              <CardTitle>{request.propertyAddress}</CardTitle>
              <CardDescription>
                Cleaning service for your booking
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="text-sm">Status: <Badge>{request.status}</Badge></p>
                <p className="text-sm">Amount: ${request.paymentAmount}</p>
                <p className="text-sm">Scheduled: {new Date(request.scheduledDate).toLocaleDateString()}</p>
                {request.rating && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm">Your Rating:</span>
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map(star => (
                        <Star
                          key={star}
                          className={`h-4 w-4 ${
                            star <= request.rating! ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto p-6">
      {userRole === 'host' && renderHostView()}
      {userRole === 'cleaner' && renderCleanerView()}
      {userRole === 'guest' && renderGuestView()}
    </div>
  );
};

export default CleaningServices;