import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { 
  Search, 
  Filter, 
  MapPin, 
  Calendar, 
  Users, 
  TrendingUp,
  Zap,
  Bell,
  Star,
  Compass,
  Menu,
  X
} from 'lucide-react';
import { useLanguage } from './MultiLanguageSupport';

interface CompactHeaderProps {
  onSearchChange?: (query: string) => void;
  onFilterChange?: (filters: any) => void;
  quickActions?: Array<{
    label: string;
    action: () => void;
    icon: React.ComponentType<any>;
    badge?: string;
  }>;
}

const CompactHeader = ({ onSearchChange, onFilterChange, quickActions = [] }: CompactHeaderProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(false);
  const { t, currentLanguage } = useLanguage();

  const defaultQuickActions = [
    {
      label: 'Trending Properties',
      action: () => console.log('trending'),
      icon: TrendingUp,
      badge: '5+'
    },
    {
      label: 'Smart Deals',
      action: () => console.log('deals'),
      icon: Zap,
      badge: 'New'
    },
    {
      label: 'Near You',
      action: () => console.log('nearby'),
      icon: MapPin,
      badge: '12'
    }
  ];

  const allQuickActions = [...defaultQuickActions, ...quickActions];

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    onSearchChange?.(value);
  };

  return (
    <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-md shadow-sm border-b">
      <div className="container mx-auto px-4">
        {/* Main Header Row */}
        <div className="flex items-center justify-between py-3">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">W</span>
            </div>
            <div className="hidden sm:block">
              <h1 className="font-bold text-lg text-gray-900">WEZON</h1>
              <p className="text-xs text-gray-500 -mt-1">Smart Stays</p>
            </div>
          </div>

          {/* Compact Search */}
          <div className="flex-1 max-w-md mx-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder={currentLanguage === 'fr' ? "Où voulez-vous aller?" : 
                           currentLanguage === 'en' ? "Where do you want to go?" :
                           currentLanguage === 'zh' ? "您想去哪里？" :
                           currentLanguage === 'ar' ? "أين تريد أن تذهب؟" : "Où voulez-vous aller?"}
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10 pr-4 py-2 text-sm border-gray-200 focus:border-orange-400 rounded-full"
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0 hover:bg-orange-100"
              >
                <Filter className="h-3 w-3" />
              </Button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowQuickActions(!showQuickActions)}
              className="relative p-2 hover:bg-orange-100"
            >
              <Compass className="h-4 w-4" />
              <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 text-xs bg-orange-500">
                {allQuickActions.length}
              </Badge>
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              className="relative p-2 hover:bg-orange-100"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="p-2 hover:bg-orange-100 sm:hidden"
            >
              <Menu className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Quick Filters Row */}
        {showFilters && (
          <div className="pb-3 border-t border-gray-100">
            <div className="flex items-center gap-2 mt-3 overflow-x-auto scrollbar-hide">
              <div className="flex items-center gap-2 bg-gray-50 rounded-full px-3 py-1 text-sm whitespace-nowrap">
                <Calendar className="h-3 w-3" />
                <span>Any dates</span>
              </div>
              <div className="flex items-center gap-2 bg-gray-50 rounded-full px-3 py-1 text-sm whitespace-nowrap">
                <Users className="h-3 w-3" />
                <span>1 guest</span>
              </div>
              <div className="flex items-center gap-2 bg-gray-50 rounded-full px-3 py-1 text-sm whitespace-nowrap">
                <span>€</span>
                <span>Any price</span>
              </div>
              <Badge variant="outline" className="rounded-full text-xs whitespace-nowrap">
                More filters
              </Badge>
            </div>
          </div>
        )}

        {/* Quick Actions Dropdown */}
        {showQuickActions && (
          <div className="absolute top-full left-0 right-0 bg-white shadow-lg border-t z-50">
            <div className="container mx-auto px-4 py-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {allQuickActions.map((action, index) => {
                  const IconComponent = action.icon;
                  return (
                    <Card 
                      key={index}
                      className="p-3 hover:bg-orange-50 cursor-pointer transition-colors border-gray-100"
                      onClick={action.action}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                          <IconComponent className="h-4 w-4 text-orange-600" />
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-sm">{action.label}</div>
                        </div>
                        {action.badge && (
                          <Badge className="bg-orange-500 text-white text-xs">
                            {action.badge}
                          </Badge>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
              <Button
                variant="ghost"
                onClick={() => setShowQuickActions(false)}
                className="absolute top-2 right-2 p-1 h-6 w-6"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CompactHeader;