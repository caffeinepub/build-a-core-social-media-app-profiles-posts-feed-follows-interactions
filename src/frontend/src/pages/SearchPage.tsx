import { useNavigate } from '@tanstack/react-router';
import { useUserSearch } from '../hooks/useUserSearch';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import UserAvatar from '../components/profile/UserAvatar';
import SearchEmptyState from '../components/search/SearchEmptyState';
import LoadingState from '../components/common/LoadingState';
import { Search } from 'lucide-react';

export default function SearchPage() {
  const navigate = useNavigate();
  const { searchTerm, setSearchTerm, results, isLoading, hasResults, hasSearched } = useUserSearch();

  const handleUserClick = (principalId: string) => {
    navigate({ to: '/profile/$principalId', params: { principalId } });
  };

  return (
    <div className="container max-w-2xl py-6 space-y-6">
      <h1 className="text-2xl font-bold">Search Users</h1>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by username or display name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {isLoading ? (
        <LoadingState />
      ) : hasResults ? (
        <div className="space-y-2">
          {results.map((user) => (
            <Card
              key={user.username}
              className="cursor-pointer hover:bg-accent/50 transition-colors"
              onClick={() => handleUserClick(user.username)}
            >
              <CardContent className="flex items-center gap-3 py-4">
                <UserAvatar avatarUrl={user.avatarUrl} displayName={user.displayName} className="h-12 w-12" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold">{user.displayName}</p>
                  <p className="text-sm text-muted-foreground">@{user.username}</p>
                  {user.bio && <p className="text-sm text-muted-foreground truncate">{user.bio}</p>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <SearchEmptyState hasSearched={hasSearched} />
      )}
    </div>
  );
}
