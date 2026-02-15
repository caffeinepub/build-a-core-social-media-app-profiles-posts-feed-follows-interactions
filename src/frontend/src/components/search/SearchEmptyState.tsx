import { Card, CardContent } from '@/components/ui/card';

interface SearchEmptyStateProps {
  hasSearched: boolean;
}

export default function SearchEmptyState({ hasSearched }: SearchEmptyStateProps) {
  return (
    <Card className="border-dashed">
      <CardContent className="flex flex-col items-center justify-center py-12 text-center">
        <img
          src="/assets/generated/empty-feed.dim_1200x600.png"
          alt="No results"
          className="mb-6 h-48 w-auto opacity-50"
        />
        <h3 className="text-lg font-semibold mb-2">
          {hasSearched ? 'No users found' : 'Search for users'}
        </h3>
        <p className="text-muted-foreground">
          {hasSearched ? 'Try a different search term' : 'Enter a username or display name to find users'}
        </p>
      </CardContent>
    </Card>
  );
}
