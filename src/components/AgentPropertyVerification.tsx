import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Camera, 
  MapPin, 
  Shield, 
  CheckCircle, 
  XCircle, 
  Clock,
  Upload,
  User,
  Home,
  Wifi,
  Car,
  Droplets,
  Zap,
  Calendar
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import PhotoCapture from '@/components/PhotoCapture';

interface VerificationChecklist {
  exterior_matches_photos: boolean | null;
  interior_matches_photos: boolean | null;
  amenities_verified: boolean | null;
  safety_equipment_present: boolean | null;
  cleanliness_acceptable: boolean | null;
  location_accurate: boolean | null;
  host_present: boolean | null;
}

interface PropertyVerificationProps {
  propertyId: string;
  propertyName: string;
  propertyAddress: string;
  hostName: string;
  scheduledDate?: string;
  onVerificationComplete?: (status: 'verified' | 'rejected') => void;
}

const AgentPropertyVerification: React.FC<PropertyVerificationProps> = ({
  propertyId,
  propertyName,
  propertyAddress,
  hostName,
  scheduledDate,
  onVerificationComplete,
}) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPhotoCapture, setShowPhotoCapture] = useState(false);
  const [capturedPhotos, setCapturedPhotos] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [checklist, setChecklist] = useState<VerificationChecklist>({
    exterior_matches_photos: null,
    interior_matches_photos: null,
    amenities_verified: null,
    safety_equipment_present: null,
    cleanliness_acceptable: null,
    location_accurate: null,
    host_present: null,
  });

  const checklistItems = [
    { key: 'exterior_matches_photos' as keyof VerificationChecklist, label: 'Extérieur conforme aux photos', icon: Home },
    { key: 'interior_matches_photos' as keyof VerificationChecklist, label: 'Intérieur conforme aux photos', icon: Camera },
    { key: 'amenities_verified' as keyof VerificationChecklist, label: 'Équipements vérifiés (Wifi, clim, etc.)', icon: Wifi },
    { key: 'safety_equipment_present' as keyof VerificationChecklist, label: 'Équipement de sécurité présent', icon: Shield },
    { key: 'cleanliness_acceptable' as keyof VerificationChecklist, label: 'Propreté acceptable', icon: Droplets },
    { key: 'location_accurate' as keyof VerificationChecklist, label: 'Adresse/localisation correcte', icon: MapPin },
    { key: 'host_present' as keyof VerificationChecklist, label: 'Hôte présent lors de l\'inspection', icon: User },
  ];

  const handleChecklistChange = (key: keyof VerificationChecklist, value: boolean) => {
    setChecklist(prev => ({ ...prev, [key]: value }));
  };

  const handlePhotoCapture = useCallback((photoData: string, metadata: any) => {
    setCapturedPhotos(prev => [...prev, photoData]);
    setShowPhotoCapture(false);
    toast({
      title: 'Photo capturée',
      description: `${capturedPhotos.length + 1} photo(s) enregistrée(s)`,
    });
  }, [capturedPhotos.length, toast]);

  const allChecksCompleted = Object.values(checklist).every(v => v !== null);
  const allChecksPassed = Object.values(checklist).every(v => v === true);
  const hasPhotos = capturedPhotos.length >= 3;

  const submitVerification = async (status: 'verified' | 'rejected') => {
    if (!allChecksCompleted) {
      toast({
        title: 'Checklist incomplète',
        description: 'Veuillez compléter tous les points de vérification.',
        variant: 'destructive',
      });
      return;
    }

    if (status === 'verified' && !hasPhotos) {
      toast({
        title: 'Photos requises',
        description: 'Veuillez prendre au moins 3 photos de la propriété.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Non authentifié');

      const { error } = await supabase
        .from('property_verifications')
        .insert([{
          property_id: propertyId,
          agent_id: user.id,
          status,
          verified_at: status === 'verified' ? new Date().toISOString() : null,
          photos: capturedPhotos as unknown as any,
          notes,
          checklist: checklist as unknown as any,
          rejection_reason: status === 'rejected' ? notes : null,
        }]);

      if (error) throw error;

      toast({
        title: status === 'verified' ? 'Propriété vérifiée!' : 'Vérification rejetée',
        description: status === 'verified' 
          ? 'La propriété a été certifiée par un agent Wezon.'
          : 'Les détails ont été enregistrés.',
      });

      onVerificationComplete?.(status);
    } catch (error) {
      console.error('Verification error:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de soumettre la vérification.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (showPhotoCapture) {
    return (
      <PhotoCapture
        isOpen={showPhotoCapture}
        onCapture={handlePhotoCapture}
        onClose={() => setShowPhotoCapture(false)}
        stage="before"
        location={propertyAddress}
      />
    );
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Vérification Agent
            </CardTitle>
            <CardDescription>
              Inspection physique de la propriété
            </CardDescription>
          </div>
          <Badge variant="outline" className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {scheduledDate ? new Date(scheduledDate).toLocaleDateString('fr-FR') : 'Aujourd\'hui'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Property Info */}
        <div className="p-4 bg-muted/50 rounded-lg space-y-2">
          <h3 className="font-semibold">{propertyName}</h3>
          <p className="text-sm text-muted-foreground flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            {propertyAddress}
          </p>
          <p className="text-sm text-muted-foreground flex items-center gap-2">
            <User className="h-4 w-4" />
            Hôte: {hostName}
          </p>
        </div>

        {/* Verification Checklist */}
        <div className="space-y-3">
          <h4 className="font-medium flex items-center gap-2">
            <CheckCircle className="h-4 w-4" />
            Checklist de vérification
          </h4>
          
          <ScrollArea className="h-[280px] pr-4">
            <div className="space-y-3">
              {checklistItems.map((item) => {
                const Icon = item.icon;
                const value = checklist[item.key];
                
                return (
                  <div
                    key={item.key}
                    className={`p-3 border rounded-lg transition-colors ${
                      value === true ? 'border-green-500 bg-green-50 dark:bg-green-950' :
                      value === false ? 'border-red-500 bg-red-50 dark:bg-red-950' :
                      ''
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Icon className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{item.label}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant={value === true ? 'default' : 'outline'}
                          size="sm"
                          className={value === true ? 'bg-green-600 hover:bg-green-700' : ''}
                          onClick={() => handleChecklistChange(item.key, true)}
                        >
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                        <Button
                          variant={value === false ? 'destructive' : 'outline'}
                          size="sm"
                          onClick={() => handleChecklistChange(item.key, false)}
                        >
                          <XCircle className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        </div>

        {/* Photo Capture */}
        <div className="space-y-3">
          <h4 className="font-medium flex items-center gap-2">
            <Camera className="h-4 w-4" />
            Photos de vérification ({capturedPhotos.length}/3 minimum)
          </h4>
          
          <div className="flex flex-wrap gap-2">
            {capturedPhotos.map((photo, index) => (
              <div
                key={index}
                className="w-16 h-16 rounded-lg overflow-hidden border"
              >
                <img
                  src={photo}
                  alt={`Photo ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
            <Button
              variant="outline"
              className="w-16 h-16"
              onClick={() => setShowPhotoCapture(true)}
            >
              <Camera className="h-6 w-6" />
            </Button>
          </div>
          
          <p className="text-xs text-muted-foreground">
            📍 Photos avec horodatage et GPS pour authenticité
          </p>
        </div>

        {/* Notes */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Notes additionnelles</label>
          <Textarea
            placeholder="Observations, problèmes constatés, recommandations..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
          />
        </div>

        {/* Submit Buttons */}
        <div className="flex gap-3">
          <Button
            variant="destructive"
            className="flex-1"
            onClick={() => submitVerification('rejected')}
            disabled={isSubmitting || !allChecksCompleted}
          >
            <XCircle className="h-4 w-4 mr-2" />
            Rejeter
          </Button>
          <Button
            className="flex-1 bg-green-600 hover:bg-green-700"
            onClick={() => submitVerification('verified')}
            disabled={isSubmitting || !allChecksCompleted || !allChecksPassed || !hasPhotos}
          >
            <CheckCircle className="h-4 w-4 mr-2" />
            Certifier
          </Button>
        </div>

        {/* Status Indicator */}
        <div className="flex items-center justify-center gap-2 p-3 bg-accent/10 rounded-lg">
          {!allChecksCompleted ? (
            <>
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                {Object.values(checklist).filter(v => v !== null).length}/{checklistItems.length} vérifications
              </span>
            </>
          ) : allChecksPassed ? (
            <>
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span className="text-sm text-green-600">Prêt pour certification</span>
            </>
          ) : (
            <>
              <XCircle className="h-4 w-4 text-red-500" />
              <span className="text-sm text-red-600">Des problèmes ont été détectés</span>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default AgentPropertyVerification;
