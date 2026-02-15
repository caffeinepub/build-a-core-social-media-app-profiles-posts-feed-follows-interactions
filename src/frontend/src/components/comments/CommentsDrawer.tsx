import { useState } from 'react';
import { useAddComment } from '../../hooks/useQueries';
import { useGetUserProfile } from '../../hooks/useProfiles';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import type { PostView, Comment } from '../../backend';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription } from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import UserAvatar from '../profile/UserAvatar';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';

interface CommentsDrawerProps {
  post: PostView;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function CommentItem({ comment }: { comment: Comment }) {
  const { data: authorProfile } = useGetUserProfile(comment.author);
  const timestamp = new Date(Number(comment.timestamp) / 1000000);

  return (
    <div className="flex gap-3 py-3">
      <UserAvatar
        avatarUrl={authorProfile?.avatarUrl}
        displayName={authorProfile?.displayName || 'Anonymous'}
        className="h-8 w-8"
      />
      <div className="flex-1 space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">{authorProfile?.displayName || 'Anonymous'}</span>
          <span className="text-xs text-muted-foreground">
            {formatDistanceToNow(timestamp, { addSuffix: true })}
          </span>
        </div>
        <p className="text-sm">{comment.content}</p>
      </div>
    </div>
  );
}

export default function CommentsDrawer({ post, open, onOpenChange }: CommentsDrawerProps) {
  const { identity } = useInternetIdentity();
  const addComment = useAddComment();
  const [commentText, setCommentText] = useState('');

  const isAuthenticated = !!identity;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error('Please log in to comment');
      return;
    }

    if (!commentText.trim()) {
      toast.error('Comment cannot be empty');
      return;
    }

    try {
      await addComment.mutateAsync({ postId: post.id, content: commentText.trim() });
      setCommentText('');
      toast.success('Comment added');
    } catch (error: any) {
      toast.error(error.message || 'Failed to add comment');
    }
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[80vh]">
        <DrawerHeader>
          <DrawerTitle>Comments</DrawerTitle>
          <DrawerDescription>{post.comments.length} comments</DrawerDescription>
        </DrawerHeader>
        <div className="px-4 pb-4 space-y-4">
          <ScrollArea className="h-[40vh]">
            <div className="divide-y">
              {post.comments.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No comments yet. Be the first!</p>
              ) : (
                post.comments.map((comment, index) => <CommentItem key={index} comment={comment} />)
              )}
            </div>
          </ScrollArea>
          {isAuthenticated && (
            <form onSubmit={handleSubmit} className="space-y-2">
              <Textarea
                placeholder="Write a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                rows={3}
              />
              <Button type="submit" disabled={addComment.isPending} className="w-full">
                {addComment.isPending ? 'Posting...' : 'Post Comment'}
              </Button>
            </form>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
