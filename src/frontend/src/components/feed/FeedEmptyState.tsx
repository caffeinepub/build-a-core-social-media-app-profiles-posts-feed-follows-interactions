import { Link } from '@tanstack/react-router';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function FeedEmptyState() {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;

  return (
    <Card className="border-dashed">
      <CardContent className="flex flex-col items-center justify-center py-12 text-center">
        <img
          src="/assets/generated/empty-feed.dim_1200x600.png"
          alt="Empty feed"
          className="mb-6 h-48 w-auto opacity-50"
        />
        <h3 className="text-lg font-semibold mb-2">No posts yet</h3>
        <p className="text-muted-foreground mb-4">
          {isAuthenticated ? 'Be the first to share something!' : 'Log in to see posts from the community'}
        </p>
        {isAuthenticated && (
          <Link to="/create">
            <Button>Create Post</Button>
          </Link>
        )}
      </CardContent>
    </Card>
  );
}
