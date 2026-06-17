import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  MessageCircle, 
  Send, 
  Bot, 
  User, 
  Home, 
  MapPin, 
  CreditCard, 
  Phone, 
  Languages,
  Sparkles,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Heart,
  Star,
  Clock,
  Zap,
  Bike
} from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from './MultiLanguageSupport';
import { speak } from '@/lib/speech';

interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  language: string;
  suggestions?: string[];
}

interface AIAssistantCapability {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<any>;
  category: 'booking' | 'support' | 'recommendations' | 'language' | 'general';
}

const LovableAIAssistant = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isMinimized, setIsMinimized] = useState(true);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { currentLanguage, t } = useLanguage();

  const capabilities: AIAssistantCapability[] = [
    {
      id: 'property-search',
      name: 'Recherche de propriétés',
      description: 'Trouvez des logements parfaits selon vos critères',
      icon: Home,
      category: 'booking'
    },
    {
      id: 'local-recommendations',
      name: 'Recommandations locales',
      description: 'Découvrez les meilleurs endroits et activités',
      icon: MapPin,
      category: 'recommendations'
    },
    {
      id: 'booking-help',
      name: 'Aide à la réservation',
      description: 'Assistance complète pour vos réservations',
      icon: CreditCard,
      category: 'booking'
    },
    {
      id: 'customer-support',
      name: 'Support client',
      description: 'Résolvez vos problèmes instantanément',
      icon: Phone,
      category: 'support'
    },
    {
      id: 'translation',
      name: 'Traduction en direct',
      description: 'Communiquez dans 13+ langues',
      icon: Languages,
      category: 'language'
    },
    {
      id: 'smart-suggestions',
      name: 'Suggestions intelligentes',
      description: 'Recommandations personnalisées IA',
      icon: Sparkles,
      category: 'general'
    }
  ];

  const predefinedResponses = {
    fr: {
      greeting: "Bonjour ! Je suis votre assistant IA WEZON. Comment puis-je vous aider aujourd'hui ?",
      property_search: "Je peux vous aider à trouver le logement parfait ! Dites-moi vos préférences : destination, dates, nombre de voyageurs, budget...",
      booking_help: "Je suis là pour vous accompagner dans votre réservation. Avez-vous déjà trouvé une propriété qui vous intéresse ?",
      recommendations: "J'ai accès à une base de données complète des meilleurs restaurants, activités et services locaux. Dans quelle ville cherchez-vous ?",
      support: "Quel problème rencontrez-vous ? Je peux vous aider avec les paiements, modifications de réservation, problèmes de logement...",
      language_change: "Interface mise à jour ! Je peux maintenant vous assister en "
    },
    en: {
      greeting: "Hello! I'm your WEZON AI assistant. How can I help you today?",
      property_search: "I can help you find the perfect accommodation! Tell me your preferences: destination, dates, number of travelers, budget...",
      booking_help: "I'm here to guide you through your booking. Have you already found a property you're interested in?",
      recommendations: "I have access to a complete database of the best restaurants, activities and local services. Which city are you looking for?",
      support: "What problem are you experiencing? I can help with payments, booking modifications, accommodation issues...",
      language_change: "Interface updated! I can now assist you in "
    },
    zh: {
      greeting: "您好！我是您的WEZON AI助手。今天我可以如何帮助您？",
      property_search: "我可以帮您找到完美的住宿！请告诉我您的偏好：目的地、日期、旅客人数、预算...",
      booking_help: "我在这里指导您完成预订。您已经找到感兴趣的房源了吗？",
      recommendations: "我拥有最佳餐厅、活动和本地服务的完整数据库。您在寻找哪个城市？",
      support: "您遇到什么问题？我可以帮助处理付款、预订修改、住宿问题...",
      language_change: "界面已更新！我现在可以用中文为您提供帮助"
    },
    ru: {
      greeting: "Привет! Я ваш ИИ-помощник WEZON. Чем могу помочь сегодня?",
      property_search: "Я могу помочь найти идеальное жилье! Расскажите о ваших предпочтениях: направление, даты, количество путешественников, бюджет...",
      booking_help: "Я здесь, чтобы помочь с бронированием. Вы уже нашли интересующую недвижимость?",
      recommendations: "У меня есть доступ к полной базе данных лучших ресторанов, мероприятий и местных услуг. В каком городе ищете?",
      support: "С какой проблемой столкнулись? Могу помочь с платежами, изменениями бронирования, проблемами с жильем...",
      language_change: "Интерфейс обновлен! Теперь я могу помочь вам на русском языке"
    },
    ar: {
      greeting: "مرحباً! أنا مساعدك الذكي في WEZON. كيف يمكنني مساعدتك اليوم؟",
      property_search: "يمكنني مساعدتك في العثور على الإقامة المثالية! أخبرني بتفضيلاتك: الوجهة، التواريخ، عدد المسافرين، الميزانية...",
      booking_help: "أنا هنا لإرشادك خلال الحجز. هل وجدت بالفعل عقاراً يثير اهتمامك؟",
      recommendations: "لدي وصول إلى قاعدة بيانات شاملة لأفضل المطاعم والأنشطة والخدمات المحلية. أي مدينة تبحث عنها؟",
      support: "ما المشكلة التي تواجهها؟ يمكنني المساعدة في المدفوعات وتعديلات الحجز ومشاكل الإقامة...",
      language_change: "تم تحديث الواجهة! يمكنني الآن مساعدتك باللغة العربية"
    }
  };

  const getCurrentLanguageResponses = () => {
    return predefinedResponses[currentLanguage as keyof typeof predefinedResponses] || predefinedResponses.fr;
  };

  useEffect(() => {
    // Initialize with greeting message only when opened
    if (messages.length === 0 && !isMinimized) {
      const greeting: Message = {
        id: 'welcome-' + Date.now(),
        type: 'ai',
        content: getCurrentLanguageResponses().greeting,
        timestamp: new Date(),
        language: currentLanguage,
        suggestions: ['Rechercher un logement', 'Obtenir de l\'aide', 'Recommandations locales']
      };
      setMessages([greeting]);
    }
  }, [isMinimized]);

  useEffect(() => {
    // Listen for language changes
    const handleLanguageChange = (event: CustomEvent) => {
      const newLanguage = event.detail.language;
      const responses = predefinedResponses[newLanguage as keyof typeof predefinedResponses] || predefinedResponses.fr;
      
      const languageChangeMessage: Message = {
        id: 'lang-change-' + Date.now(),
        type: 'ai',
        content: responses.language_change + getCurrentLanguageName(newLanguage),
        timestamp: new Date(),
        language: newLanguage,
        suggestions: getQuickActions(newLanguage)
      };
      
      setMessages(prev => [...prev, languageChangeMessage]);
    };

    window.addEventListener('languageChanged', handleLanguageChange as EventListener);
    return () => window.removeEventListener('languageChanged', handleLanguageChange as EventListener);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getCurrentLanguageName = (lang: string) => {
    const names = {
      fr: 'français', en: 'English', zh: '中文', zht: '繁體中文', 
      ru: 'русский', ar: 'العربية', ewe: 'Eʋegbe', kabye: 'Kabɩyɛ'
    };
    return names[lang as keyof typeof names] || lang;
  };

  const getQuickActions = (language: string) => {
    const actions = {
      fr: ['Rechercher un logement', 'Aide réservation', 'Support client'],
      en: ['Find accommodation', 'Booking help', 'Customer support'],
      zh: ['查找住宿', '预订帮助', '客户支持'],
      ru: ['Найти жилье', 'Помощь с бронированием', 'Поддержка клиентов'],
      ar: ['البحث عن إقامة', 'مساعدة الحجز', 'دعم العملاء']
    };
    return actions[language as keyof typeof actions] || actions.fr;
  };

  const generateAIResponse = async (userMessage: string): Promise<Message> => {
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
    
    const responses = getCurrentLanguageResponses();
    let responseContent = '';
    let suggestions: string[] = [];

    // Simple keyword-based responses (in real app, this would be actual AI)
    const lowerMessage = userMessage.toLowerCase();
    
    if (lowerMessage.includes('logement') || lowerMessage.includes('hotel') || lowerMessage.includes('appartement') || 
        lowerMessage.includes('accommodation') || lowerMessage.includes('住宿') || lowerMessage.includes('إقامة')) {
      responseContent = responses.property_search;
      suggestions = ['Lomé', 'Accra', 'Abidjan', 'Ouagadougou'];
    } else if (lowerMessage.includes('réserver') || lowerMessage.includes('booking') || lowerMessage.includes('预订') || 
               lowerMessage.includes('حجز')) {
      responseContent = responses.booking_help;
      suggestions = ['Voir les prix', 'Modifier dates', 'Contacter hôte'];
    } else if (lowerMessage.includes('restaurant') || lowerMessage.includes('activité') || lowerMessage.includes('recommendation') ||
               lowerMessage.includes('餐厅') || lowerMessage.includes('مطعم')) {
      responseContent = responses.recommendations;
      suggestions = ['Restaurants populaires', 'Activités touristiques', 'Transport local'];
    } else if (lowerMessage.includes('problème') || lowerMessage.includes('aide') || lowerMessage.includes('support') ||
               lowerMessage.includes('帮助') || lowerMessage.includes('مساعدة')) {
      responseContent = responses.support;
      suggestions = ['Paiement', 'Modification', 'Remboursement'];
    } else {
      // Generic helpful response
      responseContent = currentLanguage === 'fr' ? 
        `Je comprends que vous cherchez de l'aide avec "${userMessage}". Pouvez-vous être plus spécifique sur ce que vous souhaitez ?` :
        currentLanguage === 'en' ?
        `I understand you need help with "${userMessage}". Could you be more specific about what you'd like?` :
        currentLanguage === 'zh' ?
        `我理解您需要关于"${userMessage}"的帮助。您能更具体地说明您想要什么吗？` :
        currentLanguage === 'ru' ?
        `Я понимаю, что вам нужна помощь с "${userMessage}". Не могли бы вы быть более конкретными?` :
        currentLanguage === 'ar' ?
        `أفهم أنك تحتاج مساعدة بخصوص "${userMessage}". هل يمكنك أن تكون أكثر تحديداً؟` :
        `Je comprends que vous cherchez de l'aide avec "${userMessage}". Pouvez-vous être plus spécifique ?`;
      
      suggestions = getQuickActions(currentLanguage);
    }

    return {
      id: 'ai-' + Date.now(),
      type: 'ai',
      content: responseContent,
      timestamp: new Date(),
      language: currentLanguage,
      suggestions
    };
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: 'user-' + Date.now(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date(),
      language: currentLanguage
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    try {
      const aiResponse = await generateAIResponse(inputMessage);
      setMessages(prev => [...prev, aiResponse]);
      
      // Text-to-speech for AI responses (if enabled)
      if (isAudioEnabled && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(aiResponse.content);
        utterance.lang = currentLanguage === 'zh' ? 'zh-CN' : 
                        currentLanguage === 'zht' ? 'zh-TW' :
                        currentLanguage === 'ar' ? 'ar-SA' :
                        currentLanguage === 'ru' ? 'ru-RU' :
                        currentLanguage === 'en' ? 'en-US' : 'fr-FR';
        utterance.rate = 0.9;
        utterance.volume = 0.7;
        speechSynthesis.speak(utterance);
      }
      
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de contacter l'assistant IA",
        variant: "destructive"
      });
    } finally {
      setIsTyping(false);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputMessage(suggestion);
    inputRef.current?.focus();
  };

  const toggleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast({
        title: "Non supporté",
        description: "La reconnaissance vocale n'est pas supportée sur ce navigateur",
        variant: "destructive"
      });
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.lang = currentLanguage === 'zh' ? 'zh-CN' : 
                     currentLanguage === 'zht' ? 'zh-TW' :
                     currentLanguage === 'ar' ? 'ar-SA' :
                     currentLanguage === 'ru' ? 'ru-RU' :
                     currentLanguage === 'en' ? 'en-US' : 'fr-FR';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInputMessage(transcript);
    };

    recognition.onerror = () => {
      setIsListening(false);
      toast({
        title: "Erreur",
        description: "Erreur de reconnaissance vocale",
        variant: "destructive"
      });
    };

    recognition.start();
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    });
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (isDragging) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragStart]);

  if (isMinimized) {
    return (
      <div 
        ref={buttonRef}
        className="fixed z-50 cursor-move"
        style={{ 
          bottom: position.y !== 0 ? 'auto' : '1rem',
          right: position.x !== 0 ? 'auto' : '1rem',
          top: position.y !== 0 ? position.y : 'auto',
          left: position.x !== 0 ? position.x : 'auto'
        }}
        onMouseDown={handleMouseDown}
      >
        <Button
          onClick={() => setIsMinimized(false)}
          className="w-14 h-14 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 shadow-lg transition-all hover:scale-110"
        >
          <Bike className="h-6 w-6 text-white animate-pulse" />
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse"></span>
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 w-96 max-w-[calc(100vw-2rem)]">
      <Card className="shadow-2xl border-2 border-purple-200 bg-gradient-to-br from-white to-purple-50">
        <CardHeader className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-4 rounded-t-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Bot className="h-6 w-6" />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse"></span>
              </div>
              <div>
                <CardTitle className="text-lg">WEZON AI Assistant</CardTitle>
                <div className="text-xs opacity-90 flex items-center gap-2">
                  <Sparkles className="h-3 w-3" />
                  Powered by Lovable AI
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsAudioEnabled(!isAudioEnabled)}
                className="text-white hover:bg-white/20 p-1 h-8 w-8"
              >
                {isAudioEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMinimized(true)}
                className="text-white hover:bg-white/20 p-1 h-8 w-8"
              >
                ×
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {/* Capabilities */}
          <div className="p-3 border-b bg-gray-50">
            <div className="grid grid-cols-3 gap-2">
              {capabilities.slice(0, 6).map((capability) => {
                const IconComponent = capability.icon;
                return (
                  <div
                    key={capability.id}
                    className="text-center p-2 rounded-lg hover:bg-purple-100 cursor-pointer transition-colors"
                    onClick={() => handleSuggestionClick(capability.name)}
                  >
                    <IconComponent className="h-4 w-4 mx-auto mb-1 text-purple-600" />
                    <div className="text-xs font-medium text-gray-700 truncate">
                      {capability.name.split(' ')[0]}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Messages */}
          <ScrollArea className="h-80 p-4">
            <div className="space-y-4">
              {messages.map((message) => (
                <div key={message.id} className={`flex gap-3 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {message.type === 'ai' && (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
                      <Bot className="h-4 w-4 text-white" />
                    </div>
                  )}
                  
                  <div className={`max-w-xs ${message.type === 'user' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-800'} rounded-2xl px-4 py-2`}>
                    <div className="text-sm">{message.content}</div>
                    <div className={`text-xs mt-1 ${message.type === 'user' ? 'text-blue-100' : 'text-gray-500'}`}>
                      {message.timestamp.toLocaleTimeString(currentLanguage, { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    
                    {message.suggestions && message.suggestions.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {message.suggestions.map((suggestion, index) => (
                          <button
                            key={index}
                            onClick={() => handleSuggestionClick(suggestion)}
                            className="block w-full text-left text-xs bg-white/20 hover:bg-white/30 rounded-lg px-2 py-1 transition-colors"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  {message.type === 'user' && (
                    <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0">
                      <User className="h-4 w-4 text-white" />
                    </div>
                  )}
                </div>
              ))}
              
              {isTyping && (
                <div className="flex gap-3 justify-start">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                  <div className="bg-gray-100 rounded-2xl px-4 py-2">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div ref={messagesEndRef} />
          </ScrollArea>

          {/* Input */}
          <div className="p-4 border-t bg-white">
            <div className="flex gap-2">
              <Input
                ref={inputRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder={currentLanguage === 'fr' ? "Tapez votre message..." :
                           currentLanguage === 'en' ? "Type your message..." :
                           currentLanguage === 'zh' ? "输入您的消息..." :
                           currentLanguage === 'ru' ? "Введите сообщение..." :
                           currentLanguage === 'ar' ? "اكتب رسالتك..." : "Tapez votre message..."}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                className="flex-1"
                disabled={isTyping}
              />
              <Button
                variant="outline"
                onClick={toggleVoiceInput}
                disabled={isTyping}
                className={`p-2 ${isListening ? 'bg-red-100 text-red-600' : ''}`}
              >
                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </Button>
              <Button 
                onClick={handleSendMessage}
                disabled={!inputMessage.trim() || isTyping}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 p-2"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
            
            <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
              <div className="flex items-center gap-2">
                <Heart className="h-3 w-3 text-red-400" />
                <span>AI alimenté par Lovable</span>
              </div>
              <Badge variant="outline" className="text-xs">
                <Zap className="h-3 w-3 mr-1" />
                Temps réel
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LovableAIAssistant;