import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useUserPresence } from '@/hooks/useUserPresence';

interface UserPresenceIndicatorProps {
  userId: string | null;
  roomId?: string;
  showUserList?: boolean;
}

const UserPresenceIndicator: React.FC<UserPresenceIndicatorProps> = ({ 
  userId, 
  roomId = 'main',
  showUserList = false 
}) => {
  const { onlineUsers, userCount } = useUserPresence(userId, roomId);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
        return 'bg-green-500';
      case 'away':
        return 'bg-yellow-500';
      case 'busy':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'online':
        return 'Online';
      case 'away':
        return 'Away';
      case 'busy':
        return 'Busy';
      default:
        return 'Offline';
    }
  };

  if (!showUserList) {
    return (
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1">
          <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-muted-foreground">
            {userCount} online
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Online Users</h3>
        <Badge variant="secondary">{userCount}</Badge>
      </div>
      
      <div className="space-y-2">
        {onlineUsers.map((user) => (
          <div key={user.user_id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50">
            <div className="relative">
              <Avatar className="h-8 w-8">
                <AvatarFallback>
                  {user.user_id.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className={`absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-background ${getStatusColor(user.status)}`}></div>
            </div>
            
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                User {user.user_id.substring(0, 8)}
              </p>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  {getStatusText(user.status)}
                </span>
                {user.activity && (
                  <span className="text-xs text-muted-foreground">
                    • {user.activity}
                  </span>
                )}
              </div>
            </div>
            
            <div className="text-xs text-muted-foreground">
              {new Date(user.online_at).toLocaleTimeString([], { 
                hour: '2-digit', 
                minute: '2-digit' 
              })}
            </div>
          </div>
        ))}
        
        {onlineUsers.length === 0 && (
          <div className="text-center text-muted-foreground py-4">
            No users online
          </div>
        )}
      </div>
    </div>
  );
};

export default UserPresenceIndicator;