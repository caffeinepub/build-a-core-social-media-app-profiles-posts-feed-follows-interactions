import { Link } from '@tanstack/react-router';
import LoginButton from '../auth/LoginButton';

export default function AppHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <img src="/assets/generated/app-logo.dim_512x512.png" alt="App Logo" className="h-10 w-10" />
          <span className="text-xl font-bold text-foreground">Social</span>
        </Link>
        <LoginButton />
      </div>
    </header>
  );
}
