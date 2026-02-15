import EmptyState from '../components/common/EmptyState';
import RequireAuthAction from '../components/common/RequireAuthAction';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';

export default function NotificationsPage() {
  return (
    <div className="container max-w-2xl py-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Notifications</h1>
        <Button variant="ghost" size="icon">
          <RefreshCw className="h-5 w-5" />
        </Button>
      </div>

      <RequireAuthAction action="view notifications">
        <EmptyState
          title="Notifications Coming Soon"
          description="We're working on bringing you notifications for likes, comments, and follows. Check back soon!"
          illustration="/assets/generated/empty-feed.dim_1200x600.png"
        />
      </RequireAuthAction>
    </div>
  );
}
