import { ReactNode } from 'react';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import AuthRequiredCta from './AuthRequiredCta';

interface RequireAuthActionProps {
  children: ReactNode;
  action?: string;
}

export default function RequireAuthAction({ children, action }: RequireAuthActionProps) {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;

  if (!isAuthenticated) {
    return <AuthRequiredCta action={action} />;
  }

  return <>{children}</>;
}
