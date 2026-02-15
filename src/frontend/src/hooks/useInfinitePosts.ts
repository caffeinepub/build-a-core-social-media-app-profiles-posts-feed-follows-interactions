import { useState } from 'react';
import { useGetPosts } from './useQueries';

const POSTS_PER_PAGE = 10;

export function useInfinitePosts() {
  const [offset, setOffset] = useState(0);
  const { data: posts = [], isLoading, error, refetch } = useGetPosts(offset, POSTS_PER_PAGE);

  const loadMore = () => {
    setOffset((prev) => prev + POSTS_PER_PAGE);
  };

  const refresh = () => {
    setOffset(0);
    refetch();
  };

  return {
    posts,
    isLoading,
    error,
    loadMore,
    refresh,
    hasMore: posts.length === POSTS_PER_PAGE,
  };
}
