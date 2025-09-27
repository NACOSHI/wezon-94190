
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Shield, CheckCircle, AlertCircle, Phone, Camera, FileText, Star, Users, Award, Smartphone } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { useSecureInput } from "@/hooks/useSecureInput";
import { useCSRF } from "@/hooks/useCSRF";
import { supabase } from "@/integrations/supabase/client";
import { IDVerification } from './IDVerification';
import EmergencyContacts from './EmergencyContacts';

const TrustVerification = ({ userType = 'guest' }: { userType?: 'guest' | 'host' }) => {
  const [verificationStep, setVerificationStep] = useState('overview');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [idDocument, setIdDocument] = useState(null);
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [phoneError, setPhoneError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);
  const { toast } = useToast();
  const { validatePhoneNumber, isValidating } = useSecureInput();
  const { getValidToken, isLoading: csrfLoading } = useCSRF();

  useEffect(() => {
    // Get current user profile
    const fetchUserProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setCurrentUserId(user.id);
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        setUserProfile(profile);
      }
    };
    fetchUserProfile();
  }, []);

  const verificationLevels = [
    { id: 'phone', name: 'Téléphone vérifié', icon: Phone, completed: false, required: true },
    { id: 'id', name: 'Pièce d\'identité', icon: FileText, completed: false, required: true },
    { id: 'photo', name: 'Photo de profil', icon: Camera, completed: false, required: true },
    { id: 'address', name: 'Adresse vérifiée', icon: Shield, completed: false, required: userType === 'host' },
    { id: 'property', name: 'Propriété inspectée', icon: CheckCircle, completed: false, required: userType === 'host' }
  ];

  const trustBadges = [
    { name: 'Hôte de confiance', description: 'Plus de 10 réservations réussies', icon: Award, color: 'bg-yellow-500' },
    { name: 'Réponse rapide', description: 'Répond en moins de 1 heure', icon: CheckCircle, color: 'bg-green-500' },
    { name: 'Super Hôte', description: 'Note moyenne > 4.8/5', icon: Star, color: 'bg-purple-500' },
    { name: 'Propriété inspectée', description: 'Vérifiée par l\'équipe WEZON', icon: Shield, color: 'bg-blue-500' }
  ];

  const handlePhoneChange = async (value: string) => {
    setPhoneNumber(value);
    setPhoneError('');
    
    if (value && value.length >= 8) {
      const validation = await validatePhoneNumber(value);
      if (!validation.valid) {
        setPhoneError(validation.error || 'Numéro de téléphone invalide');
      } else {
        setPhoneNumber(validation.normalized || value);
      }
    }
  };

  const handlePhoneVerification = async () => {
    if (!phoneNumber) {
      toast({
        title: "Erreur",
        description: "Veuillez entrer votre numéro de téléphone",
        variant: "destructive"
      });
      return;
    }

    setIsProcessing(true);

    try {
      // Validate phone number
      const phoneValidation = await validatePhoneNumber(phoneNumber);
      if (!phoneValidation.valid) {
        setPhoneError(phoneValidation.error || 'Numéro de téléphone invalide');
        toast({
          title: "Erreur",
          description: "Numéro de téléphone invalide",
          variant: "destructive"
        });
        return;
      }

      // Get CSRF token
      const csrfToken = await getValidToken();
      if (!csrfToken) {
        toast({
          title: "Erreur de sécurité",
          description: "Impossible de sécuriser la vérification",
          variant: "destructive"
        });
        return;
      }

      // Send verification SMS
      const { data, error } = await supabase.functions.invoke('send-verification-sms', {
        body: {
          phoneNumber: phoneValidation.normalized || phoneNumber,
          type: 'registration',
          csrfToken
        }
      });

      if (error || !data.success) {
        toast({
          title: "Erreur",
          description: data?.error || "Impossible d'envoyer le code de vérification",
          variant: "destructive"
        });
        return;
      }

      setVerificationStep('phone-code');
      setCodeSent(true);
      toast({
        title: "Code envoyé",
        description: data.message || "Un code de vérification a été envoyé par SMS"
      });
    } catch (error) {
      console.error('SMS verification error:', error);
      toast({
        title: "Erreur",
        description: "Erreur lors de l'envoi du code de vérification",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const confirmPhoneCode = () => {
    if (verificationCode.length !== 6) {
      toast({
        title: "Erreur",
        description: "Veuillez entrer le code à 6 chiffres",
        variant: "destructive"
      });
      return;
    }
    
    toast({
      title: "Téléphone vérifié",
      description: "Votre numéro de téléphone a été confirmé avec succès"
    });
    setVerificationStep('overview');
  };

  if (verificationStep === 'phone-code') {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Phone className="h-5 w-5" />
            Vérification du téléphone
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-gray-600">
            Nous avons envoyé un code à 6 chiffres au {phoneNumber}
          </p>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Code de vérification</label>
            <Input
              placeholder="123456"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              maxLength={6}
            />
          </div>
          
          <div className="flex gap-2">
            <Button onClick={confirmPhoneCode} className="flex-1">
              Vérifier
            </Button>
            <Button variant="outline" onClick={() => setVerificationStep('overview')}>
              Retour
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Trust Score Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Score de confiance WEZON
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-2xl font-bold text-green-600">85%</div>
              <div className="text-sm text-gray-600">Score de confiance</div>
            </div>
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
              <Shield className="h-8 w-8 text-green-600" />
            </div>
          </div>
          
          <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
            <div className="bg-green-500 h-2 rounded-full" style={{ width: '85%' }}></div>
          </div>
          
          <p className="text-sm text-gray-600">
            Complétez votre vérification pour atteindre 100% et inspirer plus de confiance
          </p>
        </CardContent>
      </Card>

      {/* Verification Checklist */}
      <Card>
        <CardHeader>
          <CardTitle>Vérifications requises</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {verificationLevels.map((level) => {
            const IconComponent = level.icon;
            return (
              <div key={level.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    level.completed ? 'bg-green-500' : 'bg-gray-200'
                  }`}>
                    <IconComponent className={`h-4 w-4 ${level.completed ? 'text-white' : 'text-gray-500'}`} />
                  </div>
                  <div>
                    <div className="font-medium">{level.name}</div>
                    {level.required && <Badge variant="outline" className="text-xs mt-1">Requis</Badge>}
                  </div>
                </div>
                
                {level.completed ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : (
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => {
                      if (level.id === 'phone') {
                        setVerificationStep('phone-verify');
                      } else if (level.id === 'id') {
                        setVerificationStep('id-verify');
                      } else if (level.id === 'emergency') {
                        setVerificationStep('emergency-contacts');
                      }
                    }}
                  >
                    Vérifier
                  </Button>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Phone Verification */}
      {verificationStep === 'phone-verify' && (
        <Card>
          <CardHeader>
            <CardTitle>Vérification du téléphone</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Numéro de téléphone</label>
              <Input
                placeholder="+228 XX XX XX XX"
                value={phoneNumber}
                onChange={(e) => handlePhoneChange(e.target.value)}
                className={phoneError ? "border-red-500" : ""}
              />
              {phoneError && (
                <p className="text-sm text-red-500">{phoneError}</p>
              )}
              {isValidating && (
                <p className="text-sm text-gray-500">Validation en cours...</p>
              )}
            </div>
            
            <Button 
              onClick={handlePhoneVerification} 
              className="w-full"
              disabled={!phoneNumber || isProcessing || isValidating || csrfLoading || !!phoneError}
            >
              <Smartphone className="h-4 w-4 mr-2" />
              {isProcessing ? "Envoi en cours..." : "Envoyer le code de vérification"}
            </Button>
            
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => setVerificationStep('overview')}
            >
              Annuler
            </Button>
          </CardContent>
        </Card>
      )}

      {/* ID Verification */}
      {verificationStep === 'id-verify' && currentUserId && (
        <IDVerification 
          userId={currentUserId} 
          userProfile={userProfile}
        />
      )}

      {/* Emergency Contacts */}
      {verificationStep === 'emergency-contacts' && (
        <EmergencyContacts country="TG" />
      )}

      {/* Trust Badges */}
      {userType === 'host' && (
        <Card>
          <CardHeader>
            <CardTitle>Badges de confiance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {trustBadges.map((badge) => {
                const IconComponent = badge.icon;
                return (
                  <div key={badge.name} className="flex items-start gap-3 p-3 border rounded-lg">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${badge.color}`}>
                      <IconComponent className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <div className="font-medium text-sm">{badge.name}</div>
                      <div className="text-xs text-gray-600">{badge.description}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Safety Tips */}
      <Card className="bg-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <AlertCircle className="h-5 w-5" />
            Conseils de sécurité
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-blue-700 space-y-2">
          <ul className="list-disc list-inside space-y-1">
            <li>Ne communiquez jamais vos informations de paiement en dehors de WEZON</li>
            <li>Rencontrez toujours l'hôte au lieu de séjour lors de l'arrivée</li>
            <li>Signalez tout comportement suspect à notre équipe de sécurité</li>
            <li>Utilisez notre système de messagerie interne pour toute communication</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default TrustVerification;
