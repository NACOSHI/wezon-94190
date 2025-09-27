import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { VerificationBadge } from './VerificationBadge';
import { Star, MapPin, Calendar } from 'lucide-react';

interface UserProfileCardProps {
  user: {
    id: string;
    full_name?: string;
    avatar_url?: string;
    verification_level?: string;
    id_verified?: boolean;
    role?: string;
    created_at?: string;
  };
  verificationData?: {
    verification_status: string;
    verified_at?: string;
  };
  showVerificationBadge?: boolean;
  compact?: boolean;
}

export const UserProfileCard = ({ 
  user, 
  verificationData, 
  showVerificationBadge = true,
  compact = false 
}: UserProfileCardProps) => {
  const isVerified = verificationData?.verification_status === 'verified' || user.id_verified;
  const joinDate = user.created_at ? new Date(user.created_at).toLocaleDateString() : null;

  if (compact) {
    return (
      <div className="flex items-center gap-3">
        <Avatar className="h-10 w-10">
          <AvatarImage src={user.avatar_url} alt={user.full_name} />
          <AvatarFallback>
            {user.full_name?.charAt(0) || 'U'}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="font-medium truncate">{user.full_name || 'User'}</p>
            {showVerificationBadge && (
              <VerificationBadge 
                isVerified={isVerified} 
                size="sm" 
                showText={false}
              />
            )}
          </div>
          {user.role && user.role !== 'user' && (
            <Badge variant="outline" className="text-xs">
              {user.role}
            </Badge>
          )}
        </div>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start gap-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={user.avatar_url} alt={user.full_name} />
            <AvatarFallback className="text-lg">
              {user.full_name?.charAt(0) || 'U'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-semibold">{user.full_name || 'User'}</h3>
              {showVerificationBadge && (
                <VerificationBadge isVerified={isVerified} />
              )}
            </div>
            
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              {joinDate && (
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>Joined {joinDate}</span>
                </div>
              )}
              
              {user.role && user.role !== 'user' && (
                <Badge variant="outline">
                  {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </CardHeader>
      
      {isVerified && verificationData?.verified_at && (
        <CardContent className="pt-0">
          <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-lg p-3">
            <div className="flex items-center gap-2 text-sm">
              <Star className="h-4 w-4 text-green-600" />
              <span className="text-green-700 dark:text-green-300">
                ID verified on {new Date(verificationData.verified_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
};