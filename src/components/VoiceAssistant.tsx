import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Volume2, VolumeX, MessageCircle, Languages, Phone } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface VoiceMessage {
  id: string;
  type: 'user' | 'assistant';
  text: string;
  timestamp: Date;
  language: string;
}

const VoiceAssistant = () => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [messages, setMessages] = useState<VoiceMessage[]>([]);
  const [currentLanguage, setCurrentLanguage] = useState('fr');
  const { toast } = useToast();
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  const languages = [
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
    { code: 'en', name: 'English', flag: '🇬🇧' },
    { code: 'yo', name: 'Yoruba', flag: '🇳🇬' },
    { code: 'ha', name: 'Hausa', flag: '🇳🇬' }
  ];

  useEffect(() => {
    // Initialize speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = currentLanguage === 'fr' ? 'fr-FR' : 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        handleUserSpeech(transcript);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        toast({
          title: "Erreur de reconnaissance vocale",
          description: "Veuillez réessayer ou vérifier votre microphone",
          variant: "destructive"
        });
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }

    // Initialize speech synthesis
    synthRef.current = window.speechSynthesis;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, [currentLanguage]);

  const handleUserSpeech = (transcript: string) => {
    const userMessage: VoiceMessage = {
      id: Date.now().toString(),
      type: 'user',
      text: transcript,
      timestamp: new Date(),
      language: currentLanguage
    };
    
    setMessages(prev => [...prev, userMessage]);
    processUserQuery(transcript);
  };

  const processUserQuery = (query: string) => {
    // Simple AI-like responses for common travel queries
    let response = '';
    const lowerQuery = query.toLowerCase();

    if (lowerQuery.includes('hotel') || lowerQuery.includes('logement')) {
      response = "Je vous recommande notre sélection d'hôtels vérifiés à Lomé, Cotonou et Ouagadougou. Voulez-vous voir les disponibilités pour des dates spécifiques ?";
    } else if (lowerQuery.includes('restaurant') || lowerQuery.includes('manger')) {
      response = "Nous avons d'excellents restaurants locaux ! Je peux vous suggérer des spécialités togolaises, béninoises ou burkinabé selon vos préférences.";
    } else if (lowerQuery.includes('prix') || lowerQuery.includes('coût')) {
      response = "Les prix varient selon la destination. À Lomé, comptez 15,000-60,000 FCFA par nuit. À Cotonou, 20,000-80,000 FCFA. Voulez-vous plus de détails ?";
    } else if (lowerQuery.includes('paiement') || lowerQuery.includes('payer')) {
      response = "Nous acceptons tous les portefeuilles mobiles : T-Money, Flooz, Orange Money, MTN Money, et Moov Money. Paiement 100% sécurisé !";
    } else if (lowerQuery.includes('urgence') || lowerQuery.includes('aide')) {
      response = "En cas d'urgence, contactez immédiatement le 117 (police) ou le 118 (pompiers). Notre équipe WEZON est disponible 24h/7j au +228 XX XX XX XX.";
    } else {
      response = "Je suis là pour vous aider avec vos réservations WEZON ! Demandez-moi des informations sur les logements, restaurants, prix ou paiements.";
    }

    const assistantMessage: VoiceMessage = {
      id: (Date.now() + 1).toString(),
      type: 'assistant',
      text: response,
      timestamp: new Date(),
      language: currentLanguage
    };

    setMessages(prev => [...prev, assistantMessage]);
    speakResponse(response);
  };

  const speakResponse = (text: string) => {
    if (synthRef.current && text) {
      setIsSpeaking(true);
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = currentLanguage === 'fr' ? 'fr-FR' : 'en-US';
      utterance.rate = 0.9;
      utterance.pitch = 1;
      
      utterance.onend = () => {
        setIsSpeaking(false);
      };

      synthRef.current.speak(utterance);
    }
  };

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      setIsListening(true);
      recognitionRef.current.start();
      toast({
        title: "Assistant vocal activé",
        description: "Parlez maintenant, je vous écoute..."
      });
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const stopSpeaking = () => {
    if (synthRef.current && isSpeaking) {
      synthRef.current.cancel();
      setIsSpeaking(false);
    }
  };

  const clearConversation = () => {
    setMessages([]);
    stopSpeaking();
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2">
          <MessageCircle className="h-6 w-6 text-blue-600" />
          Assistant Vocal WEZON
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Parlez pour obtenir de l'aide sur vos réservations
        </p>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Language Selector */}
        <div className="flex items-center justify-center gap-2 flex-wrap">
          {languages.map((lang) => (
            <Button
              key={lang.code}
              variant={currentLanguage === lang.code ? "default" : "outline"}
              size="sm"
              onClick={() => setCurrentLanguage(lang.code)}
              className="text-xs"
            >
              <span className="mr-1">{lang.flag}</span>
              {lang.name}
            </Button>
          ))}
        </div>

        {/* Voice Controls */}
        <div className="flex items-center justify-center gap-4">
          <Button
            size="lg"
            variant={isListening ? "destructive" : "default"}
            onClick={isListening ? stopListening : startListening}
            className="rounded-full w-16 h-16"
          >
            {isListening ? <MicOff className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
          </Button>

          <Button
            size="lg"
            variant={isSpeaking ? "destructive" : "secondary"}
            onClick={isSpeaking ? stopSpeaking : () => {}}
            className="rounded-full w-16 h-16"
            disabled={!isSpeaking}
          >
            {isSpeaking ? <VolumeX className="h-8 w-8" /> : <Volume2 className="h-8 w-8" />}
          </Button>
        </div>

        {/* Status */}
        <div className="text-center">
          {isListening && (
            <Badge variant="secondary" className="animate-pulse">
              <Mic className="h-3 w-3 mr-1" />
              En écoute...
            </Badge>
          )}
          {isSpeaking && (
            <Badge variant="secondary" className="animate-pulse">
              <Volume2 className="h-3 w-3 mr-1" />
              Réponse en cours...
            </Badge>
          )}
        </div>

        {/* Conversation History */}
        {messages.length > 0 && (
          <div className="space-y-4 max-h-64 overflow-y-auto">
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-sm">Conversation</h4>
              <Button variant="ghost" size="sm" onClick={clearConversation}>
                Effacer
              </Button>
            </div>
            
            {messages.map((message) => (
              <div
                key={message.id}
                className={`p-3 rounded-lg text-sm ${
                  message.type === 'user'
                    ? 'bg-blue-100 ml-4 text-blue-900'
                    : 'bg-gray-100 mr-4 text-gray-900'
                }`}
              >
                <p>{message.text}</p>
                <p className="text-xs opacity-70 mt-1">
                  {message.timestamp.toLocaleTimeString()}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Quick Actions */}
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground text-center">Suggestions :</p>
          <div className="flex flex-wrap gap-2 justify-center">
            {[
              "Montrez-moi des hôtels à Lomé",
              "Quel est le prix moyen ?",
              "Comment payer avec Mobile Money ?",
              "Numéros d'urgence"
            ].map((suggestion, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                onClick={() => processUserQuery(suggestion)}
                className="text-xs"
              >
                {suggestion}
              </Button>
            ))}
          </div>
        </div>

        {/* Emergency Call */}
        <Card className="bg-red-50 border-red-200">
          <CardContent className="p-4 text-center">
            <Phone className="h-8 w-8 text-red-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-red-800 mb-2">Urgence 24h/7j</p>
            <Button variant="destructive" size="sm" className="w-full">
              Appeler Support WEZON
            </Button>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
};

export default VoiceAssistant;