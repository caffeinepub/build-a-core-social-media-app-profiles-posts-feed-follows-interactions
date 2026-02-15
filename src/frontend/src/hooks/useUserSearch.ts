import { useState, useEffect } from 'react';
import { useSearchUsers } from './useQueries';

export function useUserSearch() {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedTerm, setDebouncedTerm] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedTerm(searchTerm);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data: results = [], isLoading, error } = useSearchUsers(debouncedTerm);

  return {
    searchTerm,
    setSearchTerm,
    results,
    isLoading,
    error,
    hasResults: results.length > 0,
    hasSearched: debouncedTerm.length > 0,
  };
}
