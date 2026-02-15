import { useState, useEffect, useRef } from 'react';
import { Principal } from '@dfinity/principal';
import { useGetUserProfile } from '../../hooks/useProfiles';
import { useGetMessages, useSendMessage } from '../../hooks/useInbox';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import UserAvatar from '../profile/UserAvatar';
import CallInvitesPanel from './CallInvitesPanel';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Send, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import InlineError from '../common/InlineError';
import { toast } from 'sonner';

interface MessageThreadProps {
  conversationWith: Principal;
  onBack: () => void;
}

export default function MessageThread({ conversationWith, onBack }: MessageThreadProps) {
  const { identity } = useInternetIdentity();
  const { data: profile } = useGetUserProfile(conversationWith);
  const { data: messages, isLoading, refetch } = useGetMessages(conversationWith);
  const sendMessageMutation = useSendMessage();
  const [messageContent, setMessageContent] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Poll for new messages every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
    }, 3000);
    return () => clearInterval(interval);
  }, [refetch]);

  const handleSendMessage = async () => {
    if (!messageContent.trim()) return;

    try {
      await sendMessageMutation.mutateAsync({
        recipient: conversationWith,
        content: messageContent.trim(),
      });
      setMessageContent('');
      toast.success('Message sent');
    } catch (error: any) {
      toast.error(error.message || 'Failed to send message');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTimestamp = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border px-4 py-3">
        <Button variant="ghost" size="icon" onClick={onBack} className="md:hidden">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        {profile && (
          <>
            <UserAvatar avatarUrl={profile.avatarUrl} displayName={profile.displayName} className="h-10 w-10" />
            <div className="flex-1">
              <p className="font-medium">{profile.displayName}</p>
              <p className="text-xs text-muted-foreground">@{profile.username}</p>
            </div>
          </>
        )}
        <CallInvitesPanel conversationWith={conversationWith} />
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : messages && messages.length > 0 ? (
          <div className="space-y-4">
            {messages.map((message) => {
              const isSent = message.sender.toString() === identity?.getPrincipal().toString();
              return (
                <div
                  key={message.id.toString()}
                  className={cn('flex', isSent ? 'justify-end' : 'justify-start')}
                >
                  <div
                    className={cn(
                      'max-w-[70%] rounded-lg px-4 py-2',
                      isSent
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-foreground'
                    )}
                  >
                    <p className="whitespace-pre-wrap break-words text-sm">{message.content}</p>
                    <p
                      className={cn(
                        'mt-1 text-xs',
                        isSent ? 'text-primary-foreground/70' : 'text-muted-foreground'
                      )}
                    >
                      {formatTimestamp(message.timestamp)}
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        ) : (
          <div className="flex items-center justify-center py-8 text-center text-sm text-muted-foreground">
            <p>No messages yet. Start the conversation!</p>
          </div>
        )}
      </div>

      {/* Message Input */}
      <div className="border-t border-border p-4">
        {sendMessageMutation.isError && (
          <InlineError message={sendMessageMutation.error?.message || 'Failed to send message'} />
        )}
        <div className="flex gap-2">
          <Textarea
            value={messageContent}
            onChange={(e) => setMessageContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            className="min-h-[60px] resize-none"
            disabled={sendMessageMutation.isPending}
          />
          <Button
            onClick={handleSendMessage}
            disabled={!messageContent.trim() || sendMessageMutation.isPending}
            size="icon"
            className="h-[60px] w-[60px]"
          >
            {sendMessageMutation.isPending ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </Button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Press Enter to send, Shift+Enter for new line</p>
      </div>
    </div>
  );
}
