import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useLikePost, useUnlikePost } from '../../hooks/useQueries';
import type { PostView } from '../../backend';
import { Button } from '@/components/ui/button';
import { Heart } from 'lucide-react';
import { toast } from 'sonner';

interface LikeButtonProps {
  post: PostView;
}

export default function LikeButton({ post }: LikeButtonProps) {
  const { identity } = useInternetIdentity();
  const likePost = useLikePost();
  const unlikePost = useUnlikePost();

  const isAuthenticated = !!identity;
  const isLiked = isAuthenticated && post.likesArray.some((p) => p.toString() === identity.getPrincipal().toString());

  const handleLike = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in to like posts');
      return;
    }

    try {
      if (isLiked) {
        await unlikePost.mutateAsync(post.id);
      } else {
        await likePost.mutateAsync(post.id);
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to update like');
    }
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleLike}
      disabled={likePost.isPending || unlikePost.isPending}
      className="gap-2"
    >
      <Heart className={`h-4 w-4 ${isLiked ? 'fill-current text-red-500' : ''}`} />
      {Number(post.likes)}
    </Button>
  );
}
