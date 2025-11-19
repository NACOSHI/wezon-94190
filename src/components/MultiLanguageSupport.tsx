
import React, { createContext, ReactNode } from 'react';
import { Globe, Check } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const translations = {
  fr: {
    welcome: "Bienvenue sur WEZON",
    search: "Rechercher",
    destination: "Destination",
    checkin: "Arrivée",
    checkout: "Départ",
    guests: "Voyageurs",
    featured: "Logements populaires",
    restaurants: "Restaurants recommandés",
    services: "Services locaux",
    booking: "Réserver",
    contact: "Contacter",
    price: "Prix",
    night: "nuit",
    reviews: "avis",
    amenities: "Équipements",
    description: "Description",
    location: "Emplacement",
    policies: "Règlement",
    host: "Hôte",
    currency: "FCFA"
  },
  en: {
    welcome: "Welcome to WEZON",
    search: "Search",
    destination: "Destination",
    checkin: "Check-in",
    checkout: "Check-out", 
    guests: "Guests",
    featured: "Featured Properties",
    restaurants: "Recommended Restaurants",
    services: "Local Services",
    booking: "Book Now",
    contact: "Contact",
    price: "Price",
    night: "night",
    reviews: "reviews",
    amenities: "Amenities",
    description: "Description",
    location: "Location",
    policies: "House Rules",
    host: "Host",
    currency: "CFA"
  },
  ewe: {
    welcome: "Woezɔ va WEZON dzi",
    search: "Di",
    destination: "Teƒe si woayina",
    checkin: "Gbɔna",
    checkout: "Yiyi",
    guests: "Amedzroawo",
    featured: "Aƒe nyuiwo",
    restaurants: "Nuɖuƒe nyuiwo",
    services: "Teƒe ƒe dɔwɔnawo",
    booking: "Ɖo",
    contact: "Kpe ɖe eŋu",
    price: "Home",
    night: "zã",
    reviews: "numeɖeɖewo",
    amenities: "Nuwo",
    description: "Gbeƒãɖeɖe",
    location: "Teƒe",
    policies: "Sewo",
    host: "Aƒetɔ",
    currency: "FCFA"
  },
  kabye: {
    welcome: "Sɔlɛm naa WEZON",
    search: "Kparuu",
    destination: "Ŋgbɛɛtɔ",
    checkin: "Kpoluu",
    checkout: "Weluu",
    guests: "Ndaawo",
    featured: "Pere taliye",
    restaurants: "Kɔmɔ pere",
    services: "Gbɛnɔ tɔɔye",
    booking: "Paalɩ",
    contact: "Paalɩ",
    price: "Alafaa",
    night: "wɛlɛ",
    reviews: "kɔyɔɔ",
    amenities: "Taliye",
    description: "Kpaakɔ",
    location: "Ŋgbɛɛtɔ",
    policies: "Caabu",
    host: "Pere tɔɔ",
    currency: "FCFA"
  },
  hausa: {
    welcome: "Barka da zuwa WEZON",
    search: "Bincike",
    destination: "Wurin da za ku",
    checkin: "Shiga",
    checkout: "Fita",
    guests: "Baƙi",
    featured: "Wuraren zama masu daraja",
    restaurants: "Gidajen abinci",
    services: "Ayyukan gida",
    booking: "Yi ajiya",
    contact: "Tuntuɓi",
    price: "Farashi",
    night: "dare",
    reviews: "ra'ayoyi",
    amenities: "Kayan aiki",
    description: "Bayani",
    location: "Wurin",
    policies: "Dokoki",
    host: "Mai gida",
    currency: "FCFA"
  },
  twi: {
    welcome: "Akwaaba WEZON so",
    search: "Hwehwɛ",
    destination: "Baabi a wobɛkɔ",
    checkin: "Wurakɔ",
    checkout: "Wurafi",
    guests: "Ahɔhoɔ",
    featured: "Atenaeɛ a ɛyɛ fɛ",
    restaurants: "Aduaneɛ fie",
    services: "Nnwuma",
    booking: "Fa si hɔ",
    contact: "Frɛ",
    price: "Boɔ",
    night: "anadwo",
    reviews: "nsɛm a wɔaka",
    amenities: "Nneɛma",
    description: "Nkyerɛkyerɛmu",
    location: "Baabi",
    policies: "Mmara",
    host: "Ofiewura",
    currency: "FCFA"
  },
  dioula: {
    welcome: "I ni ce WEZON kan",
    search: "Ɲini",
    destination: "Yɔrɔ min bɛna taga",
    checkin: "Don",
    checkout: "Bɔ",
    guests: "Dunanw",
    featured: "Yɔrɔw ka ɲi",
    restaurants: "Dumuni yɔrɔw",
    services: "Baaraw",
    booking: "Mara",
    contact: "Kuma",
    price: "Sɔngɔ",
    night: "su",
    reviews: "hakilinaw",
    amenities: "Fɛnw",
    description: "Ɲɛfɔli",
    location: "Yɔrɔ",
    policies: "Sariyaw",
    host: "So tigi",
    currency: "FCFA"
  },
  moore: {
    welcome: "Bɔnd-taaba WEZON",
    search: "Sãam",
    destination: "Tengã n yelle",
    checkin: "Koobg",
    checkout: "Zaak",
    guests: "Sõmb-doambã",
    featured: "Yiis nins-raoogo",
    restaurants: "Bãmb-yiis",
    services: "Tõe-tõeemde",
    booking: "Sẽn-miir",
    contact: "Yɩɩbu",
    price: "Biig",
    night: "ziibu",
    reviews: "yel-koɛɛmba",
    amenities: "Rãmb-rãmba",
    description: "Wilgendã",
    location: "Tenga",
    policies: "Biig-kãngã",
    host: "Yii-soab",
    currency: "FCFA"
  },
  fon: {
    welcome: "Kú dé WEZON ji",
    search: "Dì",
    destination: "Teví é ná yì",
    checkin: "Wá",
    checkout: "Yi",
    guests: "Àmɛ̀wò",
    featured: "Xwé nyɔnuwo",
    restaurants: "Núdùxwé",
    services: "Wiwá",
    booking: "Fí tè",
    contact: "Kpé",
    price: "Akwé",
    night: "zàn",
    reviews: "gbè",
    amenities: "Nù lɛ́",
    description: "Kɔ̀n-mɛ̀",
    location: "Afí",
    policies: "Ɖoɖo",
    host: "Xwétɔ̀",
    currency: "FCFA"
  },
  wolof: {
    welcome: "Dalal ak WEZON",
    search: "Seet",
    destination: "Bur bu nga dem",
    checkin: "Dugg",
    checkout: "Génn",
    guests: "Gannaaw yi",
    featured: "Kër yi gën bees",
    restaurants: "Restoràng yi gën bees",
    services: "Liggéey yi",
    booking: "Bind",
    contact: "Jokkoo",
    price: "Jënd",
    night: "guddi",
    reviews: "xalaat yi",
    amenities: "Lu nekk",
    description: "Defaraat",
    location: "Bur",
    policies: "Yoon yi",
    host: "Kilifa",
    currency: "FCFA"
  },
  zh: {
    welcome: "欢迎来到WEZON",
    search: "搜索",
    destination: "目的地",
    checkin: "入住",
    checkout: "退房",
    guests: "客人",
    featured: "精选房源",
    restaurants: "推荐餐厅",
    services: "本地服务",
    booking: "立即预订",
    contact: "联系",
    price: "价格",
    night: "晚",
    reviews: "评价",
    amenities: "设施",
    description: "描述",
    location: "位置",
    policies: "房屋规则",
    host: "房东",
    currency: "西非法郎"
  },
  zht: {
    welcome: "歡迎來到WEZON",
    search: "搜尋",
    destination: "目的地",
    checkin: "入住",
    checkout: "退房",
    guests: "客人",
    featured: "精選房源",
    restaurants: "推薦餐廳",
    services: "本地服務",
    booking: "立即預訂",
    contact: "聯絡",
    price: "價格",
    night: "晚",
    reviews: "評價",
    amenities: "設施",
    description: "描述",
    location: "位置",
    policies: "房屋規則",
    host: "房東",
    currency: "西非法郎"
  },
  ru: {
    welcome: "Добро пожаловать в WEZON",
    search: "Поиск",
    destination: "Направление",
    checkin: "Заселение",
    checkout: "Выезд",
    guests: "Гости",
    featured: "Рекомендуемое жилье",
    restaurants: "Рекомендуемые рестораны",
    services: "Местные услуги",
    booking: "Забронировать",
    contact: "Связаться",
    price: "Цена",
    night: "ночь",
    reviews: "отзывы",
    amenities: "Удобства",
    description: "Описание",
    location: "Местоположение",
    policies: "Правила дома",
    host: "Хозяин",
    currency: "Франк КФА"
  },
  ar: {
    welcome: "مرحباً بكم في WEZON",
    search: "بحث",
    destination: "الوجهة",
    checkin: "تسجيل الوصول",
    checkout: "تسجيل المغادرة", 
    guests: "الضيوف",
    featured: "عقارات مميزة",
    restaurants: "مطاعم موصى بها",
    services: "خدمات محلية",
    booking: "احجز الآن",
    contact: "اتصل",
    price: "السعر",
    night: "ليلة",
    reviews: "التقييمات",
    amenities: "المرافق",
    description: "الوصف",
    location: "الموقع",
    policies: "قوانين المنزل",
    host: "المضيف",
    currency: "فرنك غرب أفريقيا"
  }
};

interface LanguageContextType {
  currentLanguage: string;
  setCurrentLanguage: (language: string) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider = ({ children }: LanguageProviderProps) => {
  const [currentLanguage, setCurrentLanguage] = React.useState('fr');
  
  const t = (key: string) => {
    return translations[currentLanguage as keyof typeof translations]?.[key as keyof typeof translations.fr] || translations.fr[key as keyof typeof translations.fr] || key;
  };

  const handleLanguageChange = (language: string) => {
    setCurrentLanguage(language);
    
    // Apply RTL for Arabic
    if (language === 'ar') {
      document.documentElement.dir = 'rtl';
      document.documentElement.lang = 'ar';
    } else {
      document.documentElement.dir = 'ltr';
      document.documentElement.lang = language;
    }
    
    // Store language preference
    localStorage.setItem('wezon-language', language);
    
    // Dispatch custom event for real-time updates
    window.dispatchEvent(new CustomEvent('languageChanged', { 
      detail: { language, translations: translations[language as keyof typeof translations] } 
    }));
  };

  // Load saved language on init
  React.useEffect(() => {
    const savedLanguage = localStorage.getItem('wezon-language') || 'fr';
    if (savedLanguage !== currentLanguage) {
      handleLanguageChange(savedLanguage);
    }
  }, []);

  return (
    <LanguageContext.Provider value={{ currentLanguage, setCurrentLanguage: handleLanguageChange, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = React.useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

const MultiLanguageSupport = () => {
  const { currentLanguage, setCurrentLanguage, t } = useLanguage();
  const [isChanging, setIsChanging] = React.useState(false);
  
  const languages = [
    { code: 'fr', name: 'Français', flag: '🇫🇷', region: 'International' },
    { code: 'en', name: 'English', flag: '🇬🇧', region: 'International' },
    { code: 'zh', name: '简体中文', flag: '🇨🇳', region: 'China' },
    { code: 'zht', name: '繁體中文', flag: '🇹🇼', region: 'Taiwan/Hong Kong' },
    { code: 'ru', name: 'Русский', flag: '🇷🇺', region: 'Russia' },
    { code: 'ar', name: 'العربية', flag: '🇸🇦', region: 'Arabic Countries' },
    { code: 'ewe', name: 'Eʋegbe', flag: '🇹🇬', region: 'Togo & Ghana' },
    { code: 'kabye', name: 'Kabɩyɛ', flag: '🇹🇬', region: 'Togo Nord' },
    { code: 'hausa', name: 'Hausa', flag: '🇳🇬', region: 'Ghana Nord' },
    { code: 'twi', name: 'Twi (Akan)', flag: '🇬🇭', region: 'Ghana Centre' },
    { code: 'dioula', name: 'Dioula', flag: '🇨🇮', region: 'Côte d\'Ivoire Nord' },
    { code: 'moore', name: 'Mooré', flag: '🇧🇫', region: 'Burkina Faso' },
    { code: 'fon', name: 'Fon (Fɔ̀ngbè)', flag: '🇧🇯', region: 'Bénin Sud' }
  ];

  return (
    <Card className="w-full">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <Globe className="h-5 w-5 text-orange-600" />
          <h3 className="font-semibold">Choisir la langue</h3>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {languages.map((language) => (
            <Button
              key={language.code}
              variant={currentLanguage === language.code ? "default" : "outline"}
              className={`justify-start h-auto p-3 transition-all duration-300 ${
                currentLanguage === language.code 
                  ? 'bg-orange-500 hover:bg-orange-600 transform scale-105' 
                  : 'hover:bg-orange-50 hover:scale-102'
              } ${language.code === 'ar' ? 'text-right' : 'text-left'}`}
              onClick={() => {
                setIsChanging(true);
                setTimeout(() => {
                  setCurrentLanguage(language.code);
                  setIsChanging(false);
                }, 150);
              }}
              disabled={isChanging}
            >
              <div className={`flex items-center gap-3 w-full ${language.code === 'ar' ? 'flex-row-reverse' : ''}`}>
                <span className="text-lg">{language.flag}</span>
                <div className="flex-1">
                  <div className="font-medium">{language.name}</div>
                  <div className="text-xs opacity-75">{language.region}</div>
                </div>
                {currentLanguage === language.code && (
                  <Check className="h-4 w-4 text-white" />
                )}
                {isChanging && currentLanguage !== language.code && (
                  <div className="h-4 w-4 animate-spin border-2 border-orange-500 border-t-transparent rounded-full" />
                )}
              </div>
            </Button>
          ))}
        </div>

        <div className={`mt-4 p-3 bg-blue-50 rounded-lg transition-all duration-500 ${currentLanguage === 'ar' ? 'text-right' : 'text-left'}`}>
          <div className="text-sm text-blue-700">
            <strong>{currentLanguage === 'ar' ? 'مثال على الترجمة:' : currentLanguage === 'zh' ? '翻译示例:' : currentLanguage === 'zht' ? '翻譯示例:' : currentLanguage === 'ru' ? 'Пример перевода:' : 'Exemple de traduction:'}</strong>
            <div className="mt-2 space-y-1">
              <div className="font-medium text-lg">"{t('welcome')}"</div>
              <div className="text-xs opacity-75">
                {currentLanguage === 'ar' ? 'دعم العملاء متوفر بلغتك' :
                 currentLanguage === 'zh' ? '客服支持提供您的语言' :
                 currentLanguage === 'zht' ? '客服支援提供您的語言' :
                 currentLanguage === 'ru' ? 'Поддержка клиентов доступна на вашем языке' :
                 'Support client disponible dans votre langue'}
              </div>
            </div>
          </div>
          {isChanging && (
            <div className="mt-2 flex items-center gap-2 text-orange-600">
              <div className="h-3 w-3 animate-spin border-2 border-orange-500 border-t-transparent rounded-full" />
              <span className="text-xs">
                {currentLanguage === 'ar' ? 'تغيير اللغة...' :
                 currentLanguage === 'zh' ? '切换语言中...' :
                 currentLanguage === 'zht' ? '切換語言中...' :
                 currentLanguage === 'ru' ? 'Смена языка...' :
                 'Changement de langue...'}
              </span>
            </div>
          )}
        </div>

        <div className="mt-4 text-xs text-gray-600">
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">13 langues</Badge>
            <Badge variant="outline">Interface traduite</Badge>
            <Badge variant="outline">Support RTL</Badge>
            <Badge variant="outline">Support client</Badge>
            <Badge variant="outline">Changement temps réel</Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default MultiLanguageSupport;
