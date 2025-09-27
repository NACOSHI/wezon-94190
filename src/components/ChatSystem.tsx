import React, { useState, useRef, useEffect } from 'react';
import { useRealtimeChat } from '@/hooks/useRealtimeChat';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { MessageCircle, Send, Users, Phone, Video } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatSystemProps {
  bookingId?: string;
  participantIds?: string[];
  className?: string;
}

export const ChatSystem: React.FC<ChatSystemProps> = ({
  bookingId,
  participantIds = [],
  className
}) => {
  const {
    conversations,
    messages,
    currentConversationId,
    loading,
    loadMessages,
    sendMessage,
    createConversation,
    markAsRead
  } = useRealtimeChat();

  const [newMessage, setNewMessage] = useState('');
  const [showConversations, setShowConversations] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (currentConversationId) {
      markAsRead(currentConversationId);
    }
  }, [currentConversationId, markAsRead]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !currentConversationId) return;

    await sendMessage(currentConversationId, newMessage.trim());
    setNewMessage('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleCreateConversation = async () => {
    if (participantIds.length === 0) return;
    
    const conversationId = await createConversation(participantIds, bookingId);
    if (conversationId) {
      loadMessages(conversationId);
      setShowConversations(false);
    }
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getUnreadCount = (conversationId: string) => {
    return messages.filter(m => 
      m.conversation_id === conversationId && 
      !m.is_read && 
      m.sender_id !== 'current-user-id' // Replace with actual user ID logic
    ).length;
  };

  return (
    <div className={cn("flex h-[600px] border rounded-lg overflow-hidden", className)}>
      {/* Conversations List */}
      {showConversations && (
        <div className="w-1/3 border-r bg-muted/50">
          <div className="p-4 border-b">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold flex items-center gap-2">
                <MessageCircle className="h-4 w-4" />
                Conversations
              </h3>
              {participantIds.length > 0 && (
                <Button 
                  size="sm" 
                  onClick={handleCreateConversation}
                  className="h-8"
                >
                  <Users className="h-3 w-3 mr-1" />
                  New
                </Button>
              )}
            </div>
          </div>
          
          <ScrollArea className="flex-1">
            {conversations.map((conversation) => (
              <div
                key={conversation.id}
                className={cn(
                  "p-3 border-b cursor-pointer hover:bg-accent/50 transition-colors",
                  currentConversationId === conversation.id && "bg-accent"
                )}
                onClick={() => {
                  loadMessages(conversation.id);
                  setShowConversations(false);
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">
                      {conversation.title || `Conversation ${conversation.id.slice(0, 8)}`}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatTime(conversation.last_message_at)}
                    </p>
                  </div>
                  {getUnreadCount(conversation.id) > 0 && (
                    <Badge variant="destructive" className="ml-2">
                      {getUnreadCount(conversation.id)}
                    </Badge>
                  )}
                </div>
              </div>
            ))}
            
            {conversations.length === 0 && (
              <div className="p-8 text-center text-muted-foreground">
                <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No conversations yet</p>
                {participantIds.length > 0 && (
                  <Button 
                    onClick={handleCreateConversation}
                    className="mt-4"
                    variant="outline"
                  >
                    Start Conversation
                  </Button>
                )}
              </div>
            )}
          </ScrollArea>
        </div>
      )}

      {/* Chat Messages */}
      {currentConversationId && (
        <div className="flex-1 flex flex-col">
          {/* Chat Header */}
          <div className="p-4 border-b bg-background">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {!showConversations && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowConversations(true)}
                  >
                    ← Back
                  </Button>
                )}
                <div>
                  <h3 className="font-semibold">
                    {conversations.find(c => c.id === currentConversationId)?.title || 'Chat'}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {conversations.find(c => c.id === currentConversationId)?.participant_ids.length} participants
                  </p>
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button variant="ghost" size="sm">
                  <Phone className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Video className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Messages */}
          <ScrollArea className="flex-1 p-4">
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn(
                      "flex gap-3",
                      message.sender_id === 'current-user-id' ? 'justify-end' : 'justify-start'
                    )}
                  >
                    {message.sender_id !== 'current-user-id' && (
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs">
                          {message.sender_id.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    )}
                    
                    <div
                      className={cn(
                        "max-w-[70%] rounded-lg px-3 py-2",
                        message.sender_id === 'current-user-id'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted'
                      )}
                    >
                      <p className="text-sm">{message.content}</p>
                      <p
                        className={cn(
                          "text-xs mt-1",
                          message.sender_id === 'current-user-id'
                            ? 'text-primary-foreground/70'
                            : 'text-muted-foreground'
                        )}
                      >
                        {formatTime(message.created_at)}
                      </p>
                    </div>
                    
                    {message.sender_id === 'current-user-id' && (
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs">You</AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            )}
          </ScrollArea>

          {/* Message Input */}
          <div className="p-4 border-t bg-background">
            <div className="flex gap-2">
              <Input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type a message..."
                className="flex-1"
              />
              <Button 
                onClick={handleSendMessage}
                disabled={!newMessage.trim()}
                size="sm"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* No Conversation Selected */}
      {!currentConversationId && !showConversations && (
        <div className="flex-1 flex items-center justify-center text-center text-muted-foreground">
          <div>
            <MessageCircle className="h-16 w-16 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">No conversation selected</h3>
            <p>Choose a conversation to start chatting</p>
            <Button 
              onClick={() => setShowConversations(true)}
              className="mt-4"
              variant="outline"
            >
              View Conversations
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};