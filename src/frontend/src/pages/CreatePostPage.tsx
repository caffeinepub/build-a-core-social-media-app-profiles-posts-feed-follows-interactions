import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useCreatePost } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import RequireAuthAction from '../components/common/RequireAuthAction';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function CreatePostPage() {
  const { identity } = useInternetIdentity();
  const navigate = useNavigate();
  const createPost = useCreatePost();
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!content.trim()) {
      toast.error('Post content cannot be empty');
      return;
    }

    try {
      await createPost.mutateAsync({
        content: content.trim(),
        imageUrl: imageUrl.trim() || undefined,
      });
      toast.success('Post created successfully!');
      navigate({ to: '/' });
    } catch (error: any) {
      toast.error(error.message || 'Failed to create post');
    }
  };

  return (
    <div className="container max-w-2xl py-6">
      <RequireAuthAction action="create a post">
        <Card>
          <CardHeader>
            <CardTitle>Create Post</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="content">What's on your mind? *</Label>
                <Textarea
                  id="content"
                  placeholder="Share your thoughts..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={6}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="imageUrl">Image URL (optional)</Label>
                <Input
                  id="imageUrl"
                  type="url"
                  placeholder="https://..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={createPost.isPending} className="flex-1">
                  {createPost.isPending ? 'Posting...' : 'Post'}
                </Button>
                <Button type="button" variant="outline" onClick={() => navigate({ to: '/' })}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </RequireAuthAction>
    </div>
  );
}
