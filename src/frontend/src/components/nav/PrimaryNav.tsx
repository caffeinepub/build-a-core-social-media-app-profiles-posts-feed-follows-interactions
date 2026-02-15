import { Link, useRouterState } from '@tanstack/react-router';
import { Home, PlusSquare, Search, Bell, User, MessageSquare } from 'lucide-react';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { cn } from '@/lib/utils';

export default function PrimaryNav() {
  const { identity } = useInternetIdentity();
  const router = useRouterState();
  const currentPath = router.location.pathname;

  const navItems = [
    { to: '/', icon: Home, label: 'Home' },
    { to: '/create', icon: PlusSquare, label: 'Create', authRequired: true },
    { to: '/search', icon: Search, label: 'Search' },
    { to: '/inbox', icon: MessageSquare, label: 'Inbox', authRequired: true },
    { to: '/notifications', icon: Bell, label: 'Notifications', authRequired: true },
    { to: '/profile', icon: User, label: 'Profile', authRequired: true },
  ];

  const isActive = (path: string) => {
    if (path === '/') return currentPath === '/';
    return currentPath.startsWith(path);
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <nav className="hidden md:flex md:w-64 md:flex-col md:border-r md:border-border md:px-4 md:py-6">
        <div className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const disabled = item.authRequired && !identity;
            return (
              <Link
                key={item.to}
                to={item.to}
                disabled={disabled}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors',
                  isActive(item.to)
                    ? 'bg-accent text-accent-foreground'
                    : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground',
                  disabled && 'pointer-events-none opacity-50'
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background md:hidden">
        <div className="flex items-center justify-around px-2 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const disabled = item.authRequired && !identity;
            return (
              <Link
                key={item.to}
                to={item.to}
                disabled={disabled}
                className={cn(
                  'flex flex-col items-center gap-1 rounded-lg px-4 py-2 text-xs transition-colors',
                  isActive(item.to) ? 'text-primary' : 'text-muted-foreground',
                  disabled && 'pointer-events-none opacity-50'
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
