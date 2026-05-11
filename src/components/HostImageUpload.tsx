import React, { useState, useCallback, useRef } from 'react';
import { Upload, X, Camera, Image as ImageIcon, AlertCircle, CheckCircle, Eye, Trash2, Edit3, RotateCw } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { checkImageDuplicate } from '@/hooks/useImageDedup';

interface ImageFile {
  id: string;
  file: File;
  preview: string;
  category: 'room' | 'exterior' | 'amenity' | 'restaurant_dish' | 'car' | 'other';
  title: string;
  description: string;
  isMain: boolean;
  status: 'uploading' | 'uploaded' | 'failed' | 'processing';
  progress: number;
  quality: 'low' | 'medium' | 'high';
  dimensions: { width: number; height: number };
}

interface HostImageUploadProps {
  listingId: string;
  listingType: 'accommodation' | 'restaurant' | 'car_rental' | 'other';
  existingImages?: ImageFile[];
  onImagesUpdate?: (images: ImageFile[]) => void;
  maxImages?: number;
  required?: boolean;
}

const HostImageUpload: React.FC<HostImageUploadProps> = ({
  listingId,
  listingType,
  existingImages = [],
  onImagesUpdate,
  maxImages = 20,
  required = true
}) => {
  const [images, setImages] = useState<ImageFile[]>(existingImages);
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const categoryOptions = {
    accommodation: [
      { value: 'room', label: 'Chambres/Pièces', required: true },
      { value: 'exterior', label: 'Extérieur/Façade', required: true },
      { value: 'amenity', label: 'Équipements', required: false }
    ],
    restaurant: [
      { value: 'restaurant_dish', label: 'Plats/Menu', required: true },
      { value: 'exterior', label: 'Restaurant/Ambiance', required: true },
      { value: 'amenity', label: 'Équipements', required: false }
    ],
    car_rental: [
      { value: 'car', label: 'Véhicules', required: true },
      { value: 'exterior', label: 'Extérieur véhicule', required: true },
      { value: 'amenity', label: 'Intérieur/Équipements', required: false }
    ],
    other: [
      { value: 'other', label: 'Images principales', required: true },
      { value: 'amenity', label: 'Détails/Équipements', required: false }
    ]
  };

  const imageQualityRequirements = {
    minWidth: 800,
    minHeight: 600,
    maxFileSize: 5 * 1024 * 1024, // 5MB
    acceptedFormats: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
  };

  const validateImage = (file: File): Promise<{ valid: boolean; error?: string; dimensions?: { width: number; height: number } }> => {
    return new Promise((resolve) => {
      // Check file size
      if (file.size > imageQualityRequirements.maxFileSize) {
        resolve({ valid: false, error: 'Image trop volumineuse. Maximum 5MB.' });
        return;
      }

      // Check file format
      if (!imageQualityRequirements.acceptedFormats.includes(file.type)) {
        resolve({ valid: false, error: 'Format non supporté. Utilisez JPG, PNG ou WebP.' });
        return;
      }

      // Check image dimensions
      const img = new Image();
      img.onload = () => {
        const dimensions = { width: img.width, height: img.height };
        if (img.width < imageQualityRequirements.minWidth || img.height < imageQualityRequirements.minHeight) {
          resolve({ 
            valid: false, 
            error: `Résolution trop faible. Minimum ${imageQualityRequirements.minWidth}x${imageQualityRequirements.minHeight}px.`,
            dimensions 
          });
        } else {
          resolve({ valid: true, dimensions });
        }
      };
      img.onerror = () => {
        resolve({ valid: false, error: 'Fichier image corrompu.' });
      };
      img.src = URL.createObjectURL(file);
    });
  };

  const determineImageQuality = (dimensions: { width: number; height: number }): 'low' | 'medium' | 'high' => {
    if (dimensions.width >= 1920 && dimensions.height >= 1080) return 'high';
    if (dimensions.width >= 1280 && dimensions.height >= 720) return 'medium';
    return 'low';
  };

  const processImages = useCallback(async (files: FileList) => {
    if (images.length + files.length > maxImages) {
      toast.error(`Maximum ${maxImages} images autorisées`);
      return;
    }

    setIsProcessing(true);
    const newImages: ImageFile[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const validation = await validateImage(file);

      if (!validation.valid) {
        toast.error(`${file.name}: ${validation.error}`);
        continue;
      }

      const imageFile: ImageFile = {
        id: `img_${Date.now()}_${i}`,
        file,
        preview: URL.createObjectURL(file),
        category: 'other',
        title: file.name.replace(/\.[^/.]+$/, ''),
        description: '',
        isMain: images.length === 0 && newImages.length === 0,
        status: 'uploading',
        progress: 0,
        quality: determineImageQuality(validation.dimensions!),
        dimensions: validation.dimensions!
      };

      newImages.push(imageFile);
    }

    if (newImages.length > 0) {
      setImages(prev => [...prev, ...newImages]);
      
      // Simulate upload progress
      for (const image of newImages) {
        await simulateUpload(image.id);
      }
    }

    setIsProcessing(false);
  }, [images.length, maxImages]);

  const simulateUpload = async (imageId: string) => {
    const steps = 10;
    for (let i = 0; i <= steps; i++) {
      await new Promise(resolve => setTimeout(resolve, 200));
      setImages(prev => prev.map(img =>
        img.id === imageId
          ? { ...img, progress: (i / steps) * 100, status: i === steps ? 'uploaded' : 'uploading' }
          : img
      ));
    }

    // After upload, run duplicate detection (best-effort, non-blocking)
    const img = images.find(i => i.id === imageId);
    if (img?.preview) {
      try {
        const result = await checkImageDuplicate({ image_url: img.preview, property_id: listingId });
        if (result?.duplicate) {
          toast.warning(`Image possiblement déjà utilisée ailleurs (${result.matches.length} correspondance(s))`, {
            description: 'Cette photo ressemble à une image déjà publiée. Vérifiez avant de publier.',
          });
          setImages(prev => prev.map(i =>
            i.id === imageId ? { ...i, status: 'failed' } : i
          ));
        }
      } catch {
        // dedup is non-blocking
      }
    }
  };

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    processImages(files);
  }, [processImages]);

  const onFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      processImages(files);
    }
  }, [processImages]);

  const removeImage = (imageId: string) => {
    setImages(prev => {
      const filtered = prev.filter(img => img.id !== imageId);
      // If removing main image, set first remaining as main
      if (prev.find(img => img.id === imageId)?.isMain && filtered.length > 0) {
        filtered[0].isMain = true;
      }
      return filtered;
    });
    setSelectedImages(prev => prev.filter(id => id !== imageId));
  };

  const updateImageDetails = (imageId: string, updates: Partial<ImageFile>) => {
    setImages(prev => prev.map(img => 
      img.id === imageId ? { ...img, ...updates } : img
    ));
  };

  const setMainImage = (imageId: string) => {
    setImages(prev => prev.map(img => ({
      ...img,
      isMain: img.id === imageId
    })));
  };

  const getRequiredCategories = () => {
    return categoryOptions[listingType].filter(cat => cat.required).map(cat => cat.value);
  };

  const getImagesByCategory = (category: string) => {
    return images.filter(img => img.category === category);
  };

  const validateRequiredImages = () => {
    const requiredCategories = getRequiredCategories();
    const missingCategories = requiredCategories.filter(category => 
      getImagesByCategory(category).length === 0
    );
    return { valid: missingCategories.length === 0, missingCategories };
  };

  const renderImageCard = (image: ImageFile) => (
    <Card key={image.id} className="relative group">
      <div className="relative">
        <img
          src={image.preview}
          alt={image.title}
          className="w-full h-48 object-cover rounded-t-lg"
        />
        
        {/* Status Overlay */}
        <div className="absolute top-2 left-2 flex gap-1">
          {image.isMain && (
            <Badge className="bg-orange-500">Principal</Badge>
          )}
          <Badge variant={
            image.quality === 'high' ? 'default' : 
            image.quality === 'medium' ? 'secondary' : 'destructive'
          }>
            {image.quality === 'high' ? 'HD' : 
             image.quality === 'medium' ? 'SD' : 'Faible'}
          </Badge>
        </div>

        {/* Actions */}
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
          <Button size="sm" variant="ghost" className="bg-white/80 hover:bg-white">
            <Eye className="h-4 w-4" />
          </Button>
          <Button 
            size="sm" 
            variant="ghost" 
            className="bg-white/80 hover:bg-white"
            onClick={() => removeImage(image.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>

        {/* Upload Progress */}
        {image.status === 'uploading' && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <div className="text-center text-white">
              <Progress value={image.progress} className="w-32 mb-2" />
              <p className="text-sm">Upload... {Math.round(image.progress)}%</p>
            </div>
          </div>
        )}

        {/* Status Icon */}
        <div className="absolute bottom-2 right-2">
          {image.status === 'uploaded' && <CheckCircle className="h-5 w-5 text-green-500" />}
          {image.status === 'failed' && <AlertCircle className="h-5 w-5 text-red-500" />}
        </div>
      </div>

      <CardContent className="p-4 space-y-3">
        <Input
          value={image.title}
          onChange={(e) => updateImageDetails(image.id, { title: e.target.value })}
          placeholder="Titre de l'image"
          className="text-sm"
        />
        
        <Select 
          value={image.category} 
          onValueChange={(value: any) => updateImageDetails(image.id, { category: value })}
        >
          <SelectTrigger className="text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {categoryOptions[listingType].map(option => (
              <SelectItem key={option.value} value={option.value}>
                {option.label} {option.required && '(Obligatoire)'}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Textarea
          value={image.description}
          onChange={(e) => updateImageDetails(image.id, { description: e.target.value })}
          placeholder="Description (optionnelle)"
          className="text-sm resize-none"
          rows={2}
        />

        <div className="flex gap-2">
          {!image.isMain && (
            <Button 
              size="sm" 
              variant="outline" 
              onClick={() => setMainImage(image.id)}
              className="flex-1"
            >
              Définir comme principal
            </Button>
          )}
        </div>

        <div className="text-xs text-muted-foreground">
          {image.dimensions.width} x {image.dimensions.height}px • {(image.file.size / 1024 / 1024).toFixed(1)} MB
        </div>
      </CardContent>
    </Card>
  );

  const renderUploadArea = () => (
    <Card 
      className={`border-2 border-dashed transition-colors ${
        isDragOver ? 'border-orange-500 bg-orange-50' : 'border-gray-300 hover:border-gray-400'
      }`}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <CardContent className="p-8 text-center">
        <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">
          Ajoutez vos images
        </h3>
        <p className="text-muted-foreground mb-6">
          Glissez-déposez vos images ici ou cliquez pour sélectionner
        </p>
        
        <div className="flex gap-4 justify-center">
          <Button onClick={() => fileInputRef.current?.click()}>
            <ImageIcon className="h-4 w-4 mr-2" />
            Choisir des fichiers
          </Button>
          
          <Button variant="outline" onClick={() => cameraInputRef.current?.click()}>
            <Camera className="h-4 w-4 mr-2" />
            Prendre une photo
          </Button>
        </div>

        <div className="mt-6 text-sm text-muted-foreground">
          <p className="font-semibold">Exigences qualité:</p>
          <ul className="mt-2 space-y-1">
            <li>• Résolution minimum: {imageQualityRequirements.minWidth}x{imageQualityRequirements.minHeight}px</li>
            <li>• Taille maximum: 5MB par image</li>
            <li>• Formats: JPG, PNG, WebP</li>
            <li>• Images claires et bien éclairées</li>
          </ul>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={onFileSelect}
          className="hidden"
        />
        
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={onFileSelect}
          className="hidden"
        />
      </CardContent>
    </Card>
  );

  const renderRequirements = () => {
    const validation = validateRequiredImages();
    const requiredCategories = getRequiredCategories();

    return (
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {validation.valid ? (
              <CheckCircle className="h-5 w-5 text-green-500" />
            ) : (
              <AlertCircle className="h-5 w-5 text-orange-500" />
            )}
            Exigences d'images
          </CardTitle>
          <CardDescription>
            Images requises pour votre type de listing: {listingType}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {categoryOptions[listingType].map(category => {
              const categoryImages = getImagesByCategory(category.value);
              const isCompleted = categoryImages.length > 0 || !category.required;
              
              return (
                <div key={category.value} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {isCompleted ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                      <AlertCircle className="h-5 w-5 text-orange-500" />
                    )}
                    <div>
                      <p className="font-medium">{category.label}</p>
                      <p className="text-sm text-muted-foreground">
                        {category.required ? 'Obligatoire' : 'Optionnel'} • {categoryImages.length} image(s)
                      </p>
                    </div>
                  </div>
                  <Badge variant={isCompleted ? 'default' : 'destructive'}>
                    {isCompleted ? 'Complété' : 'Requis'}
                  </Badge>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Gestion des Images</h2>
          <p className="text-muted-foreground">
            Ajoutez des images de qualité pour attirer plus de clients
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline">
            {images.length}/{maxImages} images
          </Badge>
          {isProcessing && <RotateCw className="h-4 w-4 animate-spin" />}
        </div>
      </div>

      {renderRequirements()}

      <Tabs defaultValue="upload" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="upload">Ajouter des images</TabsTrigger>
          <TabsTrigger value="manage">Gérer les images ({images.length})</TabsTrigger>
        </TabsList>
        
        <TabsContent value="upload" className="space-y-6">
          {renderUploadArea()}
        </TabsContent>
        
        <TabsContent value="manage" className="space-y-6">
          {images.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-muted-foreground">Aucune image ajoutée</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {categoryOptions[listingType].map(category => {
                const categoryImages = getImagesByCategory(category.value);
                if (categoryImages.length === 0) return null;
                
                return (
                  <div key={category.value}>
                    <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                      {category.label}
                      <Badge variant="outline">{categoryImages.length}</Badge>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {categoryImages.map(renderImageCard)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {images.length > 0 && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold">Images prêtes</p>
                <p className="text-sm text-muted-foreground">
                  {images.filter(img => img.status === 'uploaded').length} sur {images.length} images uploadées
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline">
                  Prévisualiser
                </Button>
                <Button 
                  onClick={() => onImagesUpdate?.(images)}
                  disabled={!validateRequiredImages().valid}
                >
                  Sauvegarder
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default HostImageUpload;