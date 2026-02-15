import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import LoginButton from '../auth/LoginButton';

interface AuthRequiredCtaProps {
  action?: string;
}

export default function AuthRequiredCta({ action = 'perform this action' }: AuthRequiredCtaProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Authentication Required</CardTitle>
        <CardDescription>Please log in to {action}</CardDescription>
      </CardHeader>
      <CardContent>
        <LoginButton />
      </CardContent>
    </Card>
  );
}
