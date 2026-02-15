import { useGetPosts } from '../hooks/useQueries';
import PostCard from '../components/posts/PostCard';
import FeedEmptyState from '../components/feed/FeedEmptyState';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';
import { useState } from 'react';

const POSTS_PER_PAGE = 10;

export default function HomeFeedPage() {
  const [offset, setOffset] = useState(0);
  const { data: posts = [], isLoading, error, refetch } = useGetPosts(offset, POSTS_PER_PAGE);

  const handleRefresh = () => {
    setOffset(0);
    refetch();
  };

  const handleLoadMore = () => {
    setOffset((prev) => prev + POSTS_PER_PAGE);
  };

  return (
    <div className="container max-w-2xl py-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Home Feed</h1>
        <Button variant="ghost" size="icon" onClick={handleRefresh} disabled={isLoading}>
          <RefreshCw className={`h-5 w-5 ${isLoading ? 'animate-spin' : ''}`} />
        </Button>
      </div>

      {isLoading && offset === 0 ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message="Failed to load posts" onRetry={handleRefresh} />
      ) : posts.length === 0 ? (
        <FeedEmptyState />
      ) : (
        <>
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard key={post.id.toString()} post={post} />
            ))}
          </div>
          {posts.length === POSTS_PER_PAGE && (
            <div className="flex justify-center">
              <Button onClick={handleLoadMore} variant="outline">
                Load More
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
