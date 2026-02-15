import { ReactNode } from 'react';
import AppHeader from './AppHeader';
import PrimaryNav from '../nav/PrimaryNav';

interface AppLayoutProps {
  children: ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <div className="flex">
        <PrimaryNav />
        <main className="flex-1 pb-20 md:pb-0">{children}</main>
      </div>
    </div>
  );
}
