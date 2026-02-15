import { Principal } from '@dfinity/principal';
import { useFollowUser, useUnfollowUser, useGetFollowData } from '../../hooks/useProfiles';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface FollowButtonProps {
  userPrincipal: Principal;
}

export default function FollowButton({ userPrincipal }: FollowButtonProps) {
  const { identity } = useInternetIdentity();
  const followUser = useFollowUser();
  const unfollowUser = useUnfollowUser();
  const { data: followData } = useGetFollowData(identity?.getPrincipal() || null);

  const isAuthenticated = !!identity;
  const isSelf = identity?.getPrincipal().toString() === userPrincipal.toString();
  const isFollowing = followData?.following.some((p) => p.toString() === userPrincipal.toString()) || false;

  if (isSelf) {
    return null;
  }

  const handleFollow = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in to follow users');
      return;
    }

    try {
      if (isFollowing) {
        await unfollowUser.mutateAsync(userPrincipal);
        toast.success('Unfollowed successfully');
      } else {
        await followUser.mutateAsync(userPrincipal);
        toast.success('Followed successfully');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to update follow status');
    }
  };

  return (
    <Button
      onClick={handleFollow}
      variant={isFollowing ? 'outline' : 'default'}
      size="sm"
      disabled={followUser.isPending || unfollowUser.isPending}
    >
      {isFollowing ? 'Unfollow' : 'Follow'}
    </Button>
  );
}
