import { useState } from 'react';
import { useParams } from '@tanstack/react-router';
import { Principal } from '@dfinity/principal';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile } from '../hooks/useCurrentUserProfile';
import { useGetUserProfile, useGetFollowData } from '../hooks/useProfiles';
import { useGetPosts } from '../hooks/useQueries';
import UserAvatar from '../components/profile/UserAvatar';
import FollowButton from '../components/profile/FollowButton';
import EditProfileSheet from '../components/profile/EditProfileSheet';
import PostCard from '../components/posts/PostCard';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Settings } from 'lucide-react';

export default function ProfilePage() {
  const { principalId } = useParams({ strict: false });
  const { identity } = useInternetIdentity();
  const { data: currentUserProfile } = useGetCallerUserProfile();
  const [editSheetOpen, setEditSheetOpen] = useState(false);
  const [postsOffset, setPostsOffset] = useState(0);

  const isOwnProfile = !principalId || (identity && principalId === identity.getPrincipal().toString());
  const targetPrincipal = isOwnProfile && identity ? identity.getPrincipal() : principalId ? Principal.fromText(principalId) : null;

  const { data: userProfile, isLoading: profileLoading } = useGetUserProfile(isOwnProfile ? null : targetPrincipal);
  const { data: followData } = useGetFollowData(targetPrincipal);
  const { data: allPosts = [], isLoading: postsLoading } = useGetPosts(postsOffset, 50);

  const profile = isOwnProfile ? currentUserProfile : userProfile;
  const userPosts = targetPrincipal
    ? allPosts.filter((post) => post.author.toString() === targetPrincipal.toString())
    : [];

  if (profileLoading) {
    return (
      <div className="container max-w-2xl py-6">
        <LoadingState />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="container max-w-2xl py-6">
        <ErrorState message="Profile not found" />
      </div>
    );
  }

  return (
    <div className="container max-w-2xl py-6 space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <UserAvatar avatarUrl={profile.avatarUrl} displayName={profile.displayName} className="h-20 w-20" />
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h1 className="text-2xl font-bold">{profile.displayName}</h1>
                  <p className="text-muted-foreground">@{profile.username}</p>
                </div>
                {isOwnProfile ? (
                  <Button variant="outline" size="sm" onClick={() => setEditSheetOpen(true)}>
                    <Settings className="h-4 w-4 mr-2" />
                    Edit
                  </Button>
                ) : (
                  targetPrincipal && <FollowButton userPrincipal={targetPrincipal} />
                )}
              </div>
              {profile.bio && <p className="mt-3 text-sm">{profile.bio}</p>}
              <div className="flex gap-4 mt-4 text-sm">
                <div>
                  <span className="font-semibold">{followData?.followers.length || 0}</span>{' '}
                  <span className="text-muted-foreground">Followers</span>
                </div>
                <div>
                  <span className="font-semibold">{followData?.following.length || 0}</span>{' '}
                  <span className="text-muted-foreground">Following</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="posts">
        <TabsList className="w-full">
          <TabsTrigger value="posts" className="flex-1">
            Posts
          </TabsTrigger>
        </TabsList>
        <TabsContent value="posts" className="space-y-4 mt-6">
          {postsLoading ? (
            <LoadingState />
          ) : userPosts.length === 0 ? (
            <EmptyState
              title="No posts yet"
              description={isOwnProfile ? "You haven't posted anything yet" : "This user hasn't posted anything yet"}
              illustration="/assets/generated/empty-feed.dim_1200x600.png"
            />
          ) : (
            userPosts.map((post) => <PostCard key={post.id.toString()} post={post} />)
          )}
        </TabsContent>
      </Tabs>

      {isOwnProfile && <EditProfileSheet open={editSheetOpen} onOpenChange={setEditSheetOpen} />}
    </div>
  );
}
