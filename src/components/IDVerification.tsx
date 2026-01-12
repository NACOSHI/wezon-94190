import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Upload, Shield, CheckCircle, Clock, AlertCircle } from 'lucide-react';

interface IDVerificationProps {
  userId: string;
  userProfile?: any;
  onVerificationComplete?: () => void;
}

export const IDVerification: React.FC<IDVerificationProps> = ({ userId, userProfile, onVerificationComplete }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [documentType, setDocumentType] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState(userProfile?.verification_level || 'basic');
  const { toast } = useToast();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type and size
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Erreur",
          description: "Veuillez sélectionner un fichier image",
          variant: "destructive",
        });
        return;
      }
      
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast({
          title: "Erreur",
          description: "Le fichier ne doit pas dépasser 5MB",
          variant: "destructive",
        });
        return;
      }
      
      setSelectedFile(file);
    }
  };

  const uploadDocument = async () => {
    if (!selectedFile || !documentType) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner un document et un type",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    
    try {
      // Upload file to a temporary storage for processing
      const fileExt = selectedFile.name.split('.').pop();
      const fileName = `${userId}_${Date.now()}.${fileExt}`;
      
      // Create form data for OCR processing
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('documentType', documentType);
      formData.append('userId', userId);

      // Call OCR edge function
      const { data: ocrResult, error: ocrError } = await supabase.functions.invoke('process-id-document', {
        body: formData,
      });

      if (ocrError) {
        throw new Error(ocrError.message);
      }

      // Save verification record to database
      // SECURITY: Store the file path, not the public URL
      const { error: dbError } = await supabase
        .from('id_verifications')
        .insert({
          user_id: userId,
          document_type: documentType,
          document_url: ocrResult.temporaryPreviewUrl || '', // For backwards compatibility
          document_path: ocrResult.documentPath, // Secure file path
          extracted_data: ocrResult.extractedData,
          verification_status: 'pending'
        });

      if (dbError) throw dbError;

      toast({
        title: "Document soumis",
        description: "Votre document a été soumis pour vérification. Nous vous contacterons sous 24-48h.",
      });

      setSelectedFile(null);
      setDocumentType('');
      onVerificationComplete?.();
      
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Erreur",
        description: "Erreur lors du téléchargement. Veuillez réessayer.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const getVerificationBadge = () => {
    switch (verificationStatus) {
      case 'id_verified':
        return (
          <Badge variant="default" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
            <CheckCircle className="w-3 h-3 mr-1" />
            ID Vérifié
          </Badge>
        );
      case 'enhanced':
        return (
          <Badge variant="default" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
            <Shield className="w-3 h-3 mr-1" />
            Vérification Avancée
          </Badge>
        );
      default:
        return (
          <Badge variant="outline">
            <Clock className="w-3 h-3 mr-1" />
            Non Vérifié
          </Badge>
        );
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Vérification d'Identité
            </CardTitle>
            <CardDescription>
              Vérifiez votre identité avec votre carte d'identité nationale ou votre carte d'électeur
            </CardDescription>
          </div>
          {getVerificationBadge()}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {verificationStatus === 'basic' && (
          <>
            <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-blue-900 dark:text-blue-100">
                    Pourquoi vérifier votre identité ?
                  </h4>
                  <ul className="text-sm text-blue-700 dark:text-blue-300 mt-2 space-y-1">
                    <li>• Obtenez un badge de confiance sur votre profil</li>
                    <li>• Accédez à plus de fonctionnalités</li>
                    <li>• Augmentez vos chances de réservation</li>
                    <li>• Renforcez la sécurité de la communauté</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="grid gap-4">
              <div>
                <Label htmlFor="documentType">Type de Document</Label>
                <Select value={documentType} onValueChange={setDocumentType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionnez un type de document" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="national_id">Carte d'Identité Nationale</SelectItem>
                    <SelectItem value="electoral_card">Carte d'Électeur</SelectItem>
                    <SelectItem value="passport">Passeport</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="document">Document</Label>
                <Input
                  id="document"
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="cursor-pointer"
                />
                {selectedFile && (
                  <p className="text-sm text-muted-foreground mt-1">
                    Fichier sélectionné: {selectedFile.name}
                  </p>
                )}
              </div>

              <div className="bg-yellow-50 dark:bg-yellow-950 p-3 rounded-lg border border-yellow-200 dark:border-yellow-800">
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  <strong>Conseils pour une meilleure qualité :</strong>
                  <br />• Prenez la photo dans un endroit bien éclairé
                  <br />• Assurez-vous que tous les textes sont lisibles
                  <br />• Évitez les reflets et les ombres
                  <br />• Le document doit occuper la majeure partie de l'image
                </p>
              </div>

              <Button 
                onClick={uploadDocument} 
                disabled={!selectedFile || !documentType || isUploading}
                className="w-full"
              >
                {isUploading ? (
                  <>
                    <div className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full mr-2" />
                    Traitement en cours...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Soumettre pour Vérification
                  </>
                )}
              </Button>
            </div>
          </>
        )}

        {verificationStatus !== 'basic' && (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Identité Vérifiée!</h3>
            <p className="text-muted-foreground">
              Votre identité a été vérifiée avec succès. Vous bénéficiez maintenant 
              d'un badge de confiance sur votre profil.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};