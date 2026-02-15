import { Principal } from '@dfinity/principal';
import { useGetFriends } from '../../hooks/useInbox';
import { useGetUserProfile } from '../../hooks/useProfiles';
import UserAvatar from '../profile/UserAvatar';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface ConversationListProps {
  selectedConversation: Principal | null;
  onSelectConversation: (principal: Principal) => void;
}

function ConversationItem({ 
  principal, 
  isSelected, 
  onClick 
}: { 
  principal: Principal; 
  isSelected: boolean; 
  onClick: () => void;
}) {
  const { data: profile, isLoading } = useGetUserProfile(principal);

  if (isLoading) {
    return (
      <div className="flex items-center gap-3 border-b border-border px-4 py-3">
        <Skeleton className="h-12 w-12 rounded-full" />
        <div className="flex-1">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="mt-2 h-3 w-24" />
        </div>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <button
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-3 border-b border-border px-4 py-3 text-left transition-colors hover:bg-accent/50',
        isSelected && 'bg-accent'
      )}
    >
      <UserAvatar avatarUrl={profile.avatarUrl} displayName={profile.displayName} className="h-12 w-12" />
      <div className="flex-1 overflow-hidden">
        <p className="truncate font-medium">{profile.displayName}</p>
        <p className="truncate text-sm text-muted-foreground">@{profile.username}</p>
      </div>
    </button>
  );
}

export default function ConversationList({ selectedConversation, onSelectConversation }: ConversationListProps) {
  const { data: friends, isLoading, error } = useGetFriends();

  if (isLoading) {
    return (
      <div className="space-y-0">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center gap-3 border-b border-border px-4 py-3">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div className="flex-1">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="mt-2 h-3 w-24" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-center text-sm text-muted-foreground">
        <p>Failed to load conversations</p>
      </div>
    );
  }

  if (!friends || friends.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <p className="text-sm text-muted-foreground">No conversations yet</p>
        <p className="mt-2 text-xs text-muted-foreground">
          Follow users mutually to start messaging
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-y-auto">
      {friends.map((friendPrincipal) => (
        <ConversationItem
          key={friendPrincipal.toString()}
          principal={friendPrincipal}
          isSelected={selectedConversation?.toString() === friendPrincipal.toString()}
          onClick={() => onSelectConversation(friendPrincipal)}
        />
      ))}
    </div>
  );
}
