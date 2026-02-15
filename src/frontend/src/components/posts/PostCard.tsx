import { useState } from 'react';
import { Principal } from '@dfinity/principal';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useDeletePost } from '../../hooks/useQueries';
import { useGetUserProfile } from '../../hooks/useProfiles';
import type { PostView } from '../../backend';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical, Trash2 } from 'lucide-react';
import UserAvatar from '../profile/UserAvatar';
import LikeButton from './LikeButton';
import CommentsDrawer from '../comments/CommentsDrawer';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';

interface PostCardProps {
  post: PostView;
}

export default function PostCard({ post }: PostCardProps) {
  const { identity } = useInternetIdentity();
  const navigate = useNavigate();
  const deletePost = useDeletePost();
  const { data: authorProfile } = useGetUserProfile(post.author);
  const [showComments, setShowComments] = useState(false);

  const isAuthor = identity?.getPrincipal().toString() === post.author.toString();
  const timestamp = new Date(Number(post.timestamp) / 1000000);

  const handleDelete = async () => {
    try {
      await deletePost.mutateAsync(post.id);
      toast.success('Post deleted successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete post');
    }
  };

  const handleAuthorClick = () => {
    navigate({ to: '/profile/$principalId', params: { principalId: post.author.toString() } });
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
          <div className="flex items-start gap-3 flex-1 cursor-pointer" onClick={handleAuthorClick}>
            <UserAvatar
              avatarUrl={authorProfile?.avatarUrl}
              displayName={authorProfile?.displayName || 'Anonymous'}
              className="h-10 w-10"
            />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm">{authorProfile?.displayName || 'Anonymous'}</p>
              <p className="text-xs text-muted-foreground">@{authorProfile?.username || 'unknown'}</p>
              <p className="text-xs text-muted-foreground">{formatDistanceToNow(timestamp, { addSuffix: true })}</p>
            </div>
          </div>
          {isAuthor && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleDelete} className="text-destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm whitespace-pre-wrap">{post.content}</p>
          {post.imageUrl && (
            <img src={post.imageUrl} alt="Post image" className="rounded-lg w-full max-h-96 object-cover" />
          )}
          <div className="flex items-center gap-4 pt-2">
            <LikeButton post={post} />
            <Button variant="ghost" size="sm" onClick={() => setShowComments(true)}>
              💬 {post.comments.length}
            </Button>
          </div>
        </CardContent>
      </Card>
      <CommentsDrawer post={post} open={showComments} onOpenChange={setShowComments} />
    </>
  );
}
