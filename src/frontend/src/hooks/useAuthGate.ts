import { useInternetIdentity } from './useInternetIdentity';

export function useAuthGate() {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;

  return {
    isAuthenticated,
    requireAuth: (action: () => void) => {
      if (!isAuthenticated) {
        return false;
      }
      action();
      return true;
    },
  };
}
