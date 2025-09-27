import React, { useRef, useEffect, useState } from 'react';
import { Camera, X, CheckCircle, RotateCcw, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface PhotoCaptureProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (photoData: string, metadata: PhotoMetadata) => void;
  stage: 'before' | 'after';
  location: string;
}

interface PhotoMetadata {
  timestamp: string;
  location: string;
  stage: 'before' | 'after';
  deviceInfo: string;
  gpsCoordinates?: { lat: number; lng: number };
}

export const PhotoCapture: React.FC<PhotoCaptureProps> = ({
  isOpen,
  onClose,
  onCapture,
  stage,
  location
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [gpsCoordinates, setGpsCoordinates] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    if (isOpen) {
      startCamera();
      getCurrentLocation();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isOpen]);

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setGpsCoordinates({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.warn('Location access denied:', error);
          // Continue without location - it's optional
        },
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 60000 }
      );
    }
  };

  const startCamera = async () => {
    try {
      setError(null);
      setIsReady(false);

      const constraints = {
        video: {
          facingMode: 'environment', // Use back camera
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        },
        audio: false
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          setIsReady(true);
        };
      }
    } catch (err) {
      console.error('Error starting camera:', err);
      setError(
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Camera permission denied. Please allow camera access and try again.'
          : 'Unable to access camera. Please check your device and try again.'
      );
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsReady(false);
    setCapturedPhoto(null);
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current || !isReady) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (!context) return;

    // Set canvas dimensions to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw the current video frame to canvas
    context.drawImage(video, 0, 0);

    // Add timestamp and location overlay
    addPhotoOverlay(context, canvas.width, canvas.height);

    // Convert to base64 string
    const photoDataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setCapturedPhoto(photoDataUrl);
  };

  const addPhotoOverlay = (context: CanvasRenderingContext2D, width: number, height: number) => {
    const fontSize = Math.max(16, width / 80);
    context.font = `${fontSize}px Arial`;
    context.fillStyle = 'rgba(0, 0, 0, 0.7)';
    context.strokeStyle = 'white';
    context.lineWidth = 2;

    // Create overlay background
    const overlayHeight = fontSize * 3;
    context.fillRect(0, height - overlayHeight, width, overlayHeight);

    // Add text
    context.fillStyle = 'white';
    const timestamp = new Date().toLocaleString();
    const stageText = `${stage.toUpperCase()} CLEANING`;
    
    context.strokeText(stageText, 10, height - overlayHeight + fontSize + 5);
    context.fillText(stageText, 10, height - overlayHeight + fontSize + 5);
    
    context.strokeText(timestamp, 10, height - overlayHeight + (fontSize * 2) + 5);
    context.fillText(timestamp, 10, height - overlayHeight + (fontSize * 2) + 5);
    
    context.strokeText(location, 10, height - overlayHeight + (fontSize * 3) + 5);
    context.fillText(location, 10, height - overlayHeight + (fontSize * 3) + 5);

    // Add "LIVE CAPTURE" watermark
    context.font = `${fontSize * 0.8}px Arial`;
    context.fillStyle = 'rgba(255, 255, 255, 0.8)';
    const watermark = 'LIVE CAPTURE - NO UPLOAD';
    const watermarkWidth = context.measureText(watermark).width;
    context.fillText(watermark, width - watermarkWidth - 10, fontSize + 10);
  };

  const confirmPhoto = () => {
    if (!capturedPhoto) return;

    const metadata: PhotoMetadata = {
      timestamp: new Date().toISOString(),
      location,
      stage,
      deviceInfo: navigator.userAgent.split(' ')[0],
      gpsCoordinates: gpsCoordinates || undefined
    };

    onCapture(capturedPhoto, metadata);
    onClose();
  };

  const retakePhoto = () => {
    setCapturedPhoto(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center">
      <div className="relative w-full h-full max-w-4xl max-h-[90vh] m-4">
        <Card className="h-full bg-black border-gray-700">
          <CardContent className="p-0 h-full flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-4 bg-gray-900 text-white">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Camera className="h-5 w-5" />
                {stage === 'before' ? 'Before Cleaning' : 'After Cleaning'} Photo
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="text-white hover:bg-gray-800"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Camera View */}
            <div className="flex-1 relative bg-black flex items-center justify-center">
              {error ? (
                <div className="text-center text-white">
                  <AlertCircle className="h-12 w-12 mx-auto mb-4 text-red-500" />
                  <p className="text-lg mb-4">{error}</p>
                  <Button onClick={startCamera} variant="outline">
                    Try Again
                  </Button>
                </div>
              ) : capturedPhoto ? (
                <div className="relative w-full h-full flex items-center justify-center">
                  <img
                    src={capturedPhoto}
                    alt={`${stage} cleaning photo`}
                    className="max-w-full max-h-full object-contain"
                  />
                  <div className="absolute top-4 left-4 bg-green-600 text-white px-3 py-1 rounded-full text-sm flex items-center gap-2">
                    <CheckCircle className="h-4 w-4" />
                    Photo Captured
                  </div>
                </div>
              ) : (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  {!isReady && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
                      <div className="text-white text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                        <p>Starting camera...</p>
                      </div>
                    </div>
                  )}
                  
                  {/* Photo guidelines overlay */}
                  {isReady && (
                    <div className="absolute top-4 left-4 right-4 bg-black bg-opacity-70 text-white p-3 rounded">
                      <h4 className="font-semibold mb-2">Photo Guidelines:</h4>
                      <ul className="text-sm space-y-1">
                        <li>• Ensure good lighting and clear view</li>
                        <li>• Include {stage === 'before' ? 'all areas to be cleaned' : 'the cleaned result'}</li>
                        <li>• Take multiple angles if needed</li>
                        <li>• Photo will be timestamped and location-tagged</li>
                      </ul>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Controls */}
            <div className="p-4 bg-gray-900 flex justify-center gap-4">
              {capturedPhoto ? (
                <>
                  <Button
                    onClick={retakePhoto}
                    variant="outline"
                    className="flex items-center gap-2"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Retake
                  </Button>
                  <Button
                    onClick={confirmPhoto}
                    className="bg-green-600 hover:bg-green-700 flex items-center gap-2"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Confirm Photo
                  </Button>
                </>
              ) : (
                <Button
                  onClick={capturePhoto}
                  disabled={!isReady}
                  className="bg-blue-600 hover:bg-blue-700 px-8 py-3 text-lg flex items-center gap-2"
                >
                  <Camera className="h-5 w-5" />
                  Capture Photo
                </Button>
              )}
            </div>

            {/* Location info */}
            <div className="px-4 pb-4 text-center text-gray-400 text-sm">
              {location} • {new Date().toLocaleString()}
              {gpsCoordinates && (
                <span className="ml-2">
                  • GPS: {gpsCoordinates.lat.toFixed(6)}, {gpsCoordinates.lng.toFixed(6)}
                </span>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Hidden canvas for photo processing */}
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );
};

export default PhotoCapture;